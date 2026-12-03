const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const core=require('../js/campanas-core.js');
// The search box starts closed on phones: open it from the tool bar before typing.
async function guessBox(page){const input=page.locator('#guess-input');if(await input.count()&&!await input.isVisible())await page.locator('.bar-search-btn').click();return input;}
const root=path.resolve(__dirname,'..');
const url='http://campanas.test/campanas.html';
const KEY='tribunapp.futbolero.progress.v1';
async function solve(page,match,side){for(const p of match[side+'XI']){const input=(await guessBox(page));await input.fill(p.accepted_answers?.at(-1)||p.name);await input.press('Enter');}}
function entry(collection,match,mode='formation',score=11) {
  return {collectionId:collection.id,matchId:match.id,mode,bestScore:score,lastScore:score,attempts:1,
    completedAt:'2026-10-01T10:00:00.000Z',updatedAt:'2026-10-01T10:00:00.000Z'};
}
(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.PW_CHANNEL?{channel:process.env.PW_CHANNEL}:{})});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844}}), errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',async route=>{
      const target=new URL(route.request().url());
      if(target.hostname!=='campanas.test') return route.abort();
      const file=path.resolve(root,'.'+decodeURIComponent(target.pathname));
      if(!file.startsWith(root+path.sep)||!fs.existsSync(file)) return route.fulfill({status:404,body:''});
      const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp'};
      return route.fulfill({body:fs.readFileSync(file),contentType:types[path.extname(file)]||'application/octet-stream'});
    });
    const collection=require('../data/campanas/argentinos-clausura-2010.json');
    const classic=core.routeMatches(collection.matches,'all','classic');
    await page.goto(url);await page.locator('.historical-library').waitFor();
    await page.evaluate(({KEY,record})=>localStorage.setItem(KEY,JSON.stringify({schemaVersion:1,entries:[record]})),{KEY,record:entry(collection,classic[0])});
    await page.goto(url+'?collection='+collection.id+'&route=express');
    await page.locator('[data-route="classic"]').waitFor();
    assert.equal(await page.locator('[data-route="express"]').count(),0);
    assert.equal(await page.locator('[data-route="classic"]').getAttribute('aria-pressed'),'true');
    assert.equal(new URL(page.url()).searchParams.get('route'),'classic');
    assert.match(await page.locator('section[aria-label="Recorrido"] h2').textContent(),/¿Cómo querés jugar\?/);
    for(const [key,count] of [['classic',10],['complete',19]]) assert.match(await page.locator(`[data-route="${key}"]`).textContent(),new RegExp(count+' partidos'));
    assert.match(await page.locator('.route-status').textContent(),/1 de 10/);
    assert.equal(await page.locator('.nickname').count(),0,'guests see no account name');
    // Logged-in TribunApp account: its username links to the profile and is rendered as text.
    await page.evaluate(()=>{window.TA_CUENTA.perfil={username:'<Fede>'};});
    await page.locator('[data-route="classic"]').click();
    assert.equal(await page.locator('.nickname').textContent(),'<Fede>','username must be rendered as text');
    assert.equal(await page.locator('.nickname fede').count(),0);
    assert.equal(await page.locator('.nickname').getAttribute('href'),'cuenta.html');
    await page.locator('[data-action="campaign-play"]').click();
    assert.equal(await page.locator('#nickname-dialog').count(),0,'no nickname gate before playing');
    await page.locator('[data-select]').first().waitFor();
    assert.equal(await page.evaluate(KEY=>JSON.parse(localStorage.getItem(KEY)).entries.length,KEY),1,'old records survive');
    const seen=new Set([classic[0].id]);let bonusPoints=0;
    for(let i=1;i<classic.length;i++) {
      const names=await page.locator('.score-team span').allTextContents();
      const match=classic.find(m=>m.home===names[0]&&m.away===names[1]);
      assert(match);assert(!seen.has(match.id),'next must prioritize an unplayed route match');seen.add(match.id);
      const side=match.homeSlug===collection.clubSlug?'home':'away';
      await solve(page,match,side);
      if(i===1) {
        bonusPoints=core.scoreResult(99,99,match).points;
        await page.locator('[data-bonus="result"]').click();
        await page.locator('#result-form input[name="home"]').fill('99');await page.locator('#result-form input[name="away"]').fill('99');
        await page.locator('#result-form .primary').click();
      }
      assert.match(await page.locator('.journey-strip').textContent(),new RegExp((i+1)+' / 10'));
      await page.locator('.completion [data-action="skip-bonuses"], .completion [data-action="next"]').click();
    }
    await page.locator('.medal-hero').waitFor();
    const medal=page.locator(`[data-medal-collection="${collection.id}"]`);
    assert(await medal.evaluate(el=>el.classList.contains('complete')));
    assert.equal(await medal.locator('.medal-badge.earned').count(),1);
    assert.equal(await medal.locator('.medal-badge.started').count(),1);
    assert.match(await medal.textContent(),/10 \/ 19 partidos/);
    assert.doesNotMatch(await medal.textContent(),/Expreso/);
    assert.match(await page.locator('.medal-hero').textContent(),new RegExp((110+bonusPoints)+' PUNTOS'),'a failed bonus cannot deduct formation points');
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.screenshot({path:path.join(os.tmpdir(),'campanas-medallero-mobile.png'),fullPage:true});
    await page.locator('#medal-club').selectOption('all');
    assert.equal(await page.locator('.medal-card').count(),1,'only played campaigns belong in the medal cabinet');
    await page.setViewportSize({width:1440,height:1100});
    await page.screenshot({path:path.join(os.tmpdir(),'campanas-medallero-desktop.png'),fullPage:true});
    await page.locator('#medal-state').selectOption('complete');
    assert.equal(await page.locator('.medal-card').count(),1);
    await page.locator('#medal-route').selectOption('complete');
    assert.equal(await page.locator('.medal-card').count(),0);
    await page.locator('#medal-state').selectOption('started');
    assert.equal(await page.locator('.medal-card').count(),1);
    await page.locator('[data-medal-open]').click();
    assert.equal(await page.locator('[data-route="complete"]').getAttribute('aria-pressed'),'true');
    assert.match(await page.locator('.route-status').textContent(),/10 de 19/);
    await page.screenshot({path:path.join(os.tmpdir(),'campanas-recorridos-desktop.png'),fullPage:true});
    await page.setViewportSize({width:390,height:844});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.screenshot({path:path.join(os.tmpdir(),'campanas-recorridos-mobile.png'),fullPage:true});
    await page.locator('[data-action="archive"]').click();
    const firstRecord=page.locator('.archive-card').first();
    assert.equal(await firstRecord.locator('[data-replay-mode="result"]').count(),0,'archive offers only unplayed challenges');
    await firstRecord.locator('[data-open-match]').click();
    assert.equal(await page.locator('[data-select]').count(),0,'a completed formation opens its saved pitch');
    await page.locator('[data-action="home"]').click();
    assert.equal(await page.locator('[data-action="profile"]').count(),0,'no local nickname editor');
    await page.reload();await page.locator('.route-status').waitFor();
    assert.match(await page.locator('.route-status').textContent(),/10 de 19/);

    // A 0–0 still advances with its formation; no scorer bonus or repeat trap.
    const central=require('../data/campanas/central-copaargentina-2018.json');
    const zero=central.matches.find(m=>!m.scorers.length);
    await page.evaluate(({KEY,records})=>localStorage.setItem(KEY,JSON.stringify({schemaVersion:1,entries:records})),{KEY,records:central.matches.filter(m=>m.id!==zero.id).map(m=>entry(central,m))});
    await page.goto(url+'?collection='+central.id+'&route=complete');await page.locator('[data-action="campaign-play"]').click();
    const side=zero.homeSlug===central.clubSlug?'home':'away';
    await solve(page,zero,side);
    assert.equal(await page.locator('[data-bonus="scorers"]').count(),0);
    await page.locator('[data-bonus="result"]').click();await page.locator('#result-form input[name="home"]').fill('0');await page.locator('#result-form input[name="away"]').fill('0');await page.locator('#result-form .primary').click();
    assert.match(await page.locator('.medal-earned').textContent(),/Completaste el recorrido Completo/);
    await page.locator('.completion [data-action="next"]').click();
    assert.equal(await page.locator(`[data-medal-collection="${central.id}"] .medal-badge.earned`).count(),2);

    // No profile or storage access must still allow a complete in-memory session.
    const blocked=await browser.newPage();
    await blocked.route('**/*',async route=>{
      const target=new URL(route.request().url());if(target.hostname!=='campanas.test') return route.abort();
      const file=path.resolve(root,'.'+decodeURIComponent(target.pathname));
      if(!file.startsWith(root+path.sep)||!fs.existsSync(file)) return route.fulfill({status:404,body:''});
      const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp'};
      return route.fulfill({body:fs.readFileSync(file),contentType:types[path.extname(file)]||'application/octet-stream'});
    });
    await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}));
    await blocked.goto(url+'?collection=central-copaargentina-2018&route=express');
    await blocked.locator('[data-action="campaign-play"]').click();
    await blocked.locator('[data-select]').first().waitFor();
    assert(await blocked.locator('#storage-notice').isVisible());
    assert.equal(await blocked.locator('[data-select]').count(),11);
    await blocked.close();
    assert.deepEqual(errors,[]);
    console.log('PASS: route completion, all medal states/filters, old progress, account name without XSS, resume, responsive layouts, 0–0 transition and blocked storage.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
