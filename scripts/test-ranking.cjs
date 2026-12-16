// Sólo base efímera. Ejecutar con PGlite y Playwright en NODE_PATH.
const {PGlite}=require('@electric-sql/pglite');
const {chromium}=require(process.env.PW || 'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const data=require('../data/campanas/previa-trofeo-2026.json');
const core=require('../js/campanas-core.js');
const users=['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222'];
const db=new PGlite();
const read=file=>fs.readFileSync(file,'utf8');
const rows=async (sql,args=[])=> (await db.query(sql,args)).rows;
const role=async i=>db.exec(`reset role;set role ${i===null?'anon':'authenticated'};set test.uid='${users[i]||''}'`);
const ranking=(club='riverplate')=>rows('select * from trofeo_ranking($1)',[club]);
const save=async (id,mode,answers,hints=0)=>(await rows('select trofeo_guardar($1,$2,$3,$4) as pts',[id,mode,answers,hints]))[0].pts;
let browser;
async function run(){
 await db.exec(`create role anon;create role authenticated;create schema auth;
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
 create table public.perfiles(id uuid primary key,username text,equipo_hincha text);
 insert into perfiles values ('${users[0]}','Uno','riverplate'),('${users[1]}','Dos','belgrano');`);
 const sql=read('db/004_previa_trofeo.sql');
 await db.exec(sql);await db.exec(sql);
 const first=data.matches[0],id=first.id;
 await role(null);
 await assert.rejects(save(id,'formation',[]));
 await assert.rejects(rows('select * from trofeo_mios()'));
 await role(0);
 await assert.rejects(rows('select * from trofeo_marcas'));
 await assert.rejects(save(id,'result',['2','0']));
 await assert.rejects(save(id,'formation',['inventado']));
 await assert.rejects(save('otro','formation',[]));
 await assert.rejects(save(id,'formation',[], -1));
 assert.deepEqual(await ranking(),[]);
 await save(id,'formation',[]);
 assert.equal(Number((await ranking())[0].puntos),0);
 assert.deepEqual(await ranking('belgrano'),[]);
 for(const m of data.matches){
   const ids=m[m.homeSlug===m.previa.club?'homeXI':'awayXI'].map(p=>p.playerId);
   assert.equal(await save(m.id,'formation',[ids[0],ids[0]]),1);
   assert.equal(await save(m.id,'formation',ids),11);
   assert.equal(await save(m.id,'result',[String(m.homeGoals),String(m.awayGoals)]),4);
   assert.equal(await save(m.id,'scorers',core.actualScorers(m),1),core.scorerMax(m)-1);
   assert.equal(await save(m.id,'scorers',core.actualScorers(m)),core.scorerMax(m));
   assert.equal(await save(m.id,'formation',[]),11);
 }
 for(const club of ['riverplate','belgrano']){
   const [me]=await ranking(club);
   assert.deepEqual([Number(me.puesto),me.alias,Number(me.puntos),me.propio],[1,'Uno',91,true]);
 }
 await role(1);
 assert.deepEqual(await rows('select * from trofeo_mios()'),[]);
 for(const m of data.matches.slice(0,5)){
   await save(m.id,'formation',m[m.homeSlug==='riverplate'?'homeXI':'awayXI'].map(p=>p.playerId));
   await save(m.id,'result',[String(m.homeGoals),String(m.awayGoals)]);
   await save(m.id,'scorers',core.actualScorers(m));
 }
 await role(null);
 assert.deepEqual((await ranking()).map(r=>[r.alias,Number(r.puesto)]),[['Dos',1],['Uno',1]]);
 assert.deepEqual((await ranking('belgrano')).map(r=>[r.alias,r.propio]),[['Uno',false]]);
 await role(0);
 assert.equal((await rows('select * from trofeo_mios()')).length,30);
 await db.exec(`reset role;delete from perfiles where id='${users[0]}'`);
 assert.equal((await rows('select * from trofeo_marcas')).length,15);
 await db.exec(`delete from trofeo_marcas;insert into perfiles values ('${users[0]}','Uno','riverplate')`);
 console.log('OK SQL · 91 por equipo, empates, repeticiones, acceso, participación automática por campaña, baja y privacidad');
 browser=await chromium.launch();
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(4500);
 let identity=null, offline=false;
 // Adaptador local. Ninguna solicitud sale del navegador de prueba.
 await page.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url()),path=url.pathname.slice(1);
   if(url.hostname!=='pruebas.invalid')return route.abort();
   if(path==='js/cuenta.js'){
     const user=users[identity];
     return route.fulfill({contentType:'application/javascript',body:`window.TA_CUENTA={habilitado:true,estadoListo:true,listo:Promise.resolve(),url:location.origin,
       user:${user?JSON.stringify({id:user}):'null'},perfil:{username:'${identity===0?'Uno':'Dos'}'},perfilCompleto(){return !!this.user},
       cabecerasPublicas(){return {}},firmaVoto(){return {headers:{},extra:{user_id:this.user.id}}},onCambio(){}}`});
   }
   if(path.startsWith('rest/v1/rpc/')){
     const body=req.postDataJSON();
     if(offline)return route.abort();
     try {
       const fn=path.split('/').at(-1);
       const val=fn==='trofeo_guardar'?await save(body.partido,body.etapa,body.respuestas,body.ayudas):
         fn==='trofeo_mios'?await rows('select * from trofeo_mios()'):
         await ranking(body.equipo);
       return route.fulfill({json:val});
     }catch(e){errors.push(e.message);return route.fulfill({status:500})}
   }
   if(!fs.existsSync(path))return route.fulfill({status:404});
   return route.fulfill({path});
 });
 const visit=async i=>{
   identity=i;await role(i);
   await page.goto('https://pruebas.invalid/previa.html?equipo=river');
   await page.waitForSelector('.clubtop');
 };
 const score=async n=>assert.match(await page.innerText('.clubtop p'),new RegExp('· '+n+' pts'));
 async function play(n){
   await page.locator('.rowgame').first().click();
   for(const p of first.awayXI.slice(0,n)){
     if(!await page.isVisible('#guess-input'))await page.click('.bar-search-btn');
     await page.fill('#guess-input',p.name);await page.press('#guess-input','Enter');
   }
   await page.click('[data-action=give-up]');await page.click('[data-action=give-up]');
   await page.waitForSelector('.completion');
 }
 await visit(null);await play(2);await visit(null);await score(2);
 const invite=page.locator('.ranking-registro');
 assert.equal(await invite.getAttribute('href'),'cuenta.html');
 assert.deepEqual(await ranking(),[]);
 await page.click('.ranking-tabs .belgrano');
 assert.equal(await invite.count(),1);
 await visit(0);await score(0);
 assert.equal(await invite.count(),0);
 await play(3);
 await page.waitForFunction(()=>document.querySelector('#previa-sync').textContent.includes('guardado en tu cuenta'));
 await page.click('[data-bonus=result]');await page.fill('[name=home]','2');await page.fill('[name=away]','0');
 await page.click('#result-form .primary');await page.click('[data-bonus=scorers]');
 for(const x of core.actualScorers(first))await page.click('[data-goal="'+x+'"]');
 await page.click('[data-action=confirm-scorers]');
 await page.waitForFunction(()=>document.querySelector('#previa-sync').textContent.includes('guardado en tu cuenta'));
 await visit(0);await score(9);
 await page.waitForSelector('.soy-yo');
 assert.deepEqual(await page.locator('.trofeo-tabla p').allTextContents(),['Top 100 · Máximo 91 puntos']);
 assert.equal(await page.locator('.ranking-tabs img, a[href="#ranking"], .trofeo-tabla>button').count(),0);
 assert.equal(await page.locator('.soy-yo').count(),1);
 assert.match(await page.innerText('.soy-yo'),/9 pts/);
 await page.click('.ranking-tabs button:last-child');
 assert.equal(await page.locator('.soy-yo').count(),0);
 assert.deepEqual(await ranking('belgrano'),[]);
 // 105 rivales empatados por encima de Uno: la fila propia queda fuera del Top 100.
 await db.exec(`reset role;
   insert into perfiles select md5(i::text)::uuid,'Rival'||i,'riverplate' from generate_series(1,105) i;
   insert into trofeo_marcas select id,'${id}','formation',11 from perfiles where username like 'Rival%';`);
 await role(null);
 assert.equal((await ranking()).length,100);
 assert.ok((await ranking()).every(r=>!r.propio && r.alias!=='Uno'));
 await visit(0);
 const ranked=await ranking();
 assert.equal(ranked.length,101);
 assert.equal(ranked.at(-1).propio,true);
 await page.waitForSelector('.mi-puesto .soy-yo');
 assert.equal(await page.locator('.trofeo-tabla ol:first-of-type li').count(),5);
 assert.deepEqual(await page.locator('.mi-puesto span').allTextContents(),['106°','UnoVos','9 pts']);
 await page.click('.ranking-mas');
 assert.equal(await page.locator('.trofeo-tabla ol:first-of-type li').count(),100);
 assert.equal(await page.locator('.soy-yo').count(),1);
 await page.click('.ranking-tabs .belgrano');
 assert.equal(await page.locator('.mi-puesto').count(),0);
 await db.exec(`reset role;delete from perfiles where username like 'Rival%' and substring(username from 6)::int>6`);
 await visit(0);
 await page.waitForSelector('.mi-puesto .soy-yo');
 assert.deepEqual(await page.locator('.mi-puesto span').allTextContents(),['7°','UnoVos','9 pts']);
 await page.click('.ranking-mas');
 assert.equal(await page.locator('.trofeo-tabla li').count(),7);
 assert.equal(await page.locator('.soy-yo').count(),1);
 assert.equal(await page.locator('.mi-puesto').count(),0);
 await page.click('.ranking-mas');
 await page.waitForSelector('.mi-puesto .soy-yo');
 await visit(1);await score(0);offline=true;await play(1);
 await page.waitForFunction(()=>document.querySelector('#previa-sync').textContent.includes('local'));
 offline=false;await visit(1);await score(1);
 await page.waitForFunction(()=>document.querySelector('#previa-sync').textContent.includes('guardado en tu cuenta'));
 await visit(null);await score(2);
 await page.waitForSelector('.trofeo-tabla li');
 assert.equal(await invite.count(),1);
 assert.equal(await page.locator('.soy-yo').count(),0);
 await page.click('.ranking-mas');
 assert.equal(await page.locator('.trofeo-tabla > :last-child').getAttribute('class'),'ranking-registro');
 await page.evaluate(()=>localStorage.clear());
 await visit(0);await score(9);await visit(1);await score(1);
 assert.deepEqual(errors,[]);
 console.log('OK navegador · invitado 2, cuenta A 9, cuenta B 1, sin conexión, recuperación, cambio de cuenta, Top 5 y puesto propio dentro y fuera del Top 100');
}
run().catch(e=>{console.error(e.message,e.stack?.slice(0,600));process.exitCode=1}).finally(async()=>{await browser?.close();await db.close()});
