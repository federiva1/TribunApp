const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const C=require('../js/campanas-core.js'),catalog=require('../data/campanas/catalog.json').collections;
const root=path.resolve(__dirname,'..'),base='http://campanas.test/campanas.html',KEY='tribunapp.futbolero.progress.v1';
const boca=require('../data/campanas/boca-libertadores-2007.json');
// The search box starts closed on phones: open it from the tool bar before typing.
async function guessBox(page){const input=page.locator('#guess-input');if(await input.count()&&!await input.isVisible())await page.locator('.bar-search-btn').click();return input;}
async function assets(page){await page.route('**/*',async route=>{
  const url=new URL(route.request().url());if(url.hostname!=='campanas.test')return route.abort();
  const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:''});
  const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
  return route.fulfill({body:fs.readFileSync(file),contentType:types[path.extname(file)]||'application/octet-stream'});
});}
const stamp='2026-10-31T10:00:00Z';
function entry(collection,match,mode='formation',extra={}){return {collectionId:collection.id,matchId:match.id,mode,bestScore:mode==='formation'?11:4,attempts:1,completedAt:stamp,updatedAt:stamp,...extra};}
async function seed(page,entries){await page.evaluate(({KEY,entries})=>localStorage.setItem(KEY,JSON.stringify({schemaVersion:1,entries})),{KEY,entries});}
async function open(page,data){await page.goto(base+'?collection='+data.id+'&route=complete');await page.locator('[data-action="campaign-play"]').waitFor();}
async function solve(page,match,sides){for(const side of sides)for(const p of match[side+'XI']){
  const input=(await guessBox(page));if(!await input.count())return;
  await input.fill(p.accepted_answers?.at(-1)||p.name);await input.press('Enter');
}}
// Give up on every remaining player through the hint ladder (3rd hint reveals him: 0 points).
async function hintAll(page){let uses=0;while(await page.locator('[data-select]').count()){
  assert(++uses<200);const fig=page.locator('[data-select]').first();
  if(await fig.getAttribute('aria-pressed')!=='true')await fig.click();
  await page.locator('.play-bar [data-action="hint"]').click();
}}
const pts=async page=>page.locator('.points').textContent();
async function result(page,home,away){await page.locator('#result-form input[name="home"]').fill(String(home));await page.locator('#result-form input[name="away"]').fill(String(away));await page.locator('#result-form .primary').click();}
async function goal(page,id){await page.locator('[data-goal]').evaluateAll((buttons,id)=>buttons.find(b=>b.dataset.goal===id).click(),id);}
async function centered(page){
  const boxes=await page.evaluate(()=>{
    const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {center:r.left+r.width/2,top:r.top,bottom:r.bottom,width:r.width};};
    return {score:rect('.score-value'),separator:rect('.result-separator'),inputs:rect('.result-inputs'),button:rect('#result-form .primary')};
  });
  assert(Math.abs(boxes.score.center-boxes.separator.center)<1,'score and editable separator share the center');
  assert(Math.abs(boxes.score.center-boxes.button.center)<1,'button is centered below');
  assert(boxes.button.top>boxes.inputs.bottom);assert(boxes.button.width<300);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
}
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.PW_CHANNEL?{channel:process.env.PW_CHANNEL}:{})});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await assets(page);
  await page.goto(base);await page.locator('.historical-library').waitFor();
  assert.equal(await page.locator('.historical-card').count(),26);assert.equal(await page.locator('.crest-wall img').count(),30);
  assert.equal(await page.locator('[data-mode],[data-action="random-play"]').count(),0);
  await page.locator('[data-action="medals"]').click();assert.equal(await page.locator('.medal-card').count(),0);
  await page.locator('.section-bar [data-action="quick-play"]').click();
  assert.equal(await page.locator('#quick-mode').count(),0);
  await page.locator('[data-quick-club="bocajuniors"]').click();await page.locator(`[data-quick-collection="${boca.id}"]`).click();await page.locator('[data-quick-route="complete"]').click();
  await page.locator('.quick-submit').click();await page.locator('[data-select]').first().waitFor();
  assert.equal(await page.locator('[data-select]').count(),11);assert.equal(await page.locator('.score-value').textContent(),'? — ?');
  assert.equal(await page.locator('.fig .kit-figura').count(),11,'every player wears a kit figure');
  await page.locator('[data-action="medals"]').click();assert.equal(await page.locator('.medal-card').count(),1);
  assert.equal(await page.locator('.medal-hero script').count(),0);
  // Every collection enters formation with a hidden result; no standalone/random choices remain.
  for(const item of [{id:'apertura-2026'},...catalog]){
    await open(page,item);assert.equal(await page.locator('[data-mode],[data-action="random-play"]').count(),0);
    await page.locator('[data-action="campaign-play"]').click();await page.locator('[data-select]').first().waitFor();
    assert.equal(await page.locator('[data-select]').count(),item.id==='apertura-2026'?22:11,item.id);
    assert.equal(await page.locator('.score-value').textContent(),'? — ?');
    assert.equal(await page.locator('[data-bonus]').count(),0);
    assert(await page.evaluate(()=>[...document.querySelectorAll('.fig')].every(f=>{const r=f.getBoundingClientRect(),p=f.closest('.pitch').getBoundingClientRect();return r.left>=p.left-2&&r.right<=p.right+2;})),item.id+': figures stay inside the pitch');
  }
  // Reported Toluca match: draft preservation, aligned opponent, one hint still scores.
  const target=boca.matches.find(m=>m.id==='espn-213122');
  const rest=boca.matches.filter(m=>m.id!==target.id).map(m=>entry(boca,m));
  await seed(page,rest);await open(page,boca);await page.locator('[data-action="campaign-play"]').click();
  assert.equal(await page.locator('[data-select^="away-"]').count(),11);assert.equal(await page.locator('[data-select^="home-"]').count(),0);
  await (await guessBox(page)).fill('borrador');await page.locator('[data-action="toggle-rival"]').click();
  assert.equal(await (await guessBox(page)).inputValue(),'borrador');
  const sheets=await page.locator('.team-pitch').evaluateAll(els=>els.map(el=>({top:el.getBoundingClientRect().top,width:el.getBoundingClientRect().width})));
  assert.equal(sheets.length,2);assert(Math.abs(sheets[0].top-sheets[1].top)<1);assert(Math.abs(sheets[0].width-sheets[1].width)<1);
  assert.equal(await page.locator('.team-pitch.reference [data-select]').count(),0);
  await page.locator('[data-action="toggle-rival"]').click();
  await page.locator('[data-select="away-6"]').click();await page.locator('.play-bar [data-action="hint"]').click();
  await solve(page,target,['away']);
  assert.match(await page.locator('.completion h2').textContent(),/11 de 11/);assert.equal(await page.locator('.perfect-badge').count(),0);
  assert.equal(await pts(page),'11 pts');
  assert.equal(await page.locator('.score-value').textContent(),'? — ?');
  assert.equal(await page.locator('[data-bonus="result"]').count(),1);assert.equal(await page.locator('[data-bonus="scorers"]').count(),0);
  // Archive/reload must not spoil a result whose bonus has not been attempted.
  await page.locator('[data-action="archive"]').click();
  assert.equal(await page.locator('.archive-card').filter({has:page.locator(`[data-open-match="${target.id}"]`)}).locator('.archive-score b').textContent(),'? — ?');
  await page.reload();await page.locator('[data-action="archive"]').click();await page.locator(`[data-open-match="${target.id}"]`).click();
  assert.equal(await page.locator('.score-value').textContent(),'? — ?');
  assert.equal(await page.locator('[data-select]').count(),0,'a saved 11 opens solved');
  await page.locator('[data-bonus="result"]').click();
  assert.equal(await page.locator('.team-pitch.reference').count(),1,'the solved 11 stays as reference');assert.equal(await page.locator('[data-select]').count(),0);
  await centered(page);await page.screenshot({path:path.join(os.tmpdir(),'campanas-bonus-resultado-desktop.png'),fullPage:true});
  await page.setViewportSize({width:390,height:844});await centered(page);
  await page.screenshot({path:path.join(os.tmpdir(),'campanas-bonus-resultado-mobile.png'),fullPage:true});
  await result(page,99,99);assert.equal(await pts(page),'11 pts','a wrong result does not deduct');
  assert.equal(await page.locator('.completion.neutral').count(),1);assert.equal(await page.locator('.score-value').textContent(),'2 — 0');
  assert.equal(await page.locator('[data-bonus="result"]').count(),0);await page.locator('[data-bonus="scorers"]').click();
  const actual=C.actualScorers(target),wrong=C.scorerCandidates(target).find(p=>!actual.includes(p.id)).id;
  await goal(page,actual[0]);await goal(page,wrong);await page.locator('[data-action="confirm-scorers"]').click();
  assert.match(await page.locator('.completion h2').textContent(),/1 de 2/);
  assert.equal(await pts(page),'12 pts');
  assert.equal(await page.locator('.goal-wrong').count(),1);assert.equal(await page.locator('.goal-correct').count(),2);
  assert.match(await page.locator('.points-breakdown .total').textContent(),/12 \/ 17/,'11 + 4 + min(4, 2 goals)');
  assert.equal(await page.locator('[data-bonus]').count(),0);assert.equal(await page.locator('[data-replay]').count(),0);
  await page.screenshot({path:path.join(os.tmpdir(),'campanas-bonus-parcial-mobile.png'),fullPage:true});
  let saved=await page.evaluate(KEY=>JSON.parse(localStorage.getItem(KEY)).entries,KEY);
  assert.equal(saved.find(e=>e.matchId===target.id&&e.mode==='result').bestScore,0);
  assert.equal(saved.find(e=>e.matchId===target.id&&e.mode==='scorers').bestScore,1);
  await page.locator('.completion [data-action="next"]').click();assert.equal(await page.locator('.medal-badge.earned').count(),2);
  // A 0–0 gets a result bonus but never a scorer bonus. Optional means no medal prerequisite.
  const zero=boca.matches[0];await seed(page,[entry(boca,zero)]);await open(page,boca);
  await page.locator('[data-action="archive"]').click();await page.locator(`[data-open-match="${zero.id}"]`).click();
  await page.locator('[data-bonus="result"]').click();await result(page,0,0);
  assert.equal(await pts(page),'15 pts');assert.equal(await page.locator('[data-bonus]').count(),0);
  await page.locator('.completion [data-action="next"]').click();await page.locator('[data-select]').first().waitFor();
  assert.equal(await page.locator('[data-select]').count(),11);
  assert.equal(await page.locator('.score-value').textContent(),'? — ?');
  // Explicitly skipping result locks it before displaying scorer candidates; three helps leave no points.
  await seed(page,[entry(boca,target)]);await open(page,boca);await page.locator('[data-action="archive"]').click();await page.locator(`[data-open-match="${target.id}"]`).click();
  await page.locator('[data-action="skip-result"]').click();
  saved=await page.evaluate(KEY=>JSON.parse(localStorage.getItem(KEY)).entries,KEY);
  assert(saved.find(e=>e.mode==='result').skipped);assert.equal(await page.locator('.score-value').textContent(),'2 — 0');
  let helps=0;for(let i=0;i<3;i++){const help=page.locator('[data-action="scorer-hint"]');if(await help.isEnabled()){await help.click();helps++;}}
  for(const id of actual)await goal(page,id);await page.locator('[data-action="confirm-scorers"]').click();
  const capped=C.scoreScorers(actual,target,helps).score;assert.equal(capped,0,'two goals, two or more helps: nothing left to win');
  assert.equal(await pts(page),(11+capped)+' pts');
  await page.reload();await page.locator('[data-action="archive"]').click();await page.locator(`[data-open-match="${target.id}"]`).click();
  assert.equal(await page.locator('[data-bonus]').count(),0);
  // A saved formation opens without displaying the score, and still offers the result first.
  await seed(page,[entry(boca,target)]);await open(page,boca);await page.locator('[data-action="archive"]').click();await page.locator(`[data-open-match="${target.id}"]`).click();
  assert.equal(await page.locator('[data-bonus="result"]').count(),1);assert.equal(await page.locator('[data-bonus="scorers"]').count(),0);
  assert.equal(await page.locator('.score-value').textContent(),'? — ?','even a saved formation opens without displaying the score');
  // There is no 'see the result' button during the 11: the score stays hidden until the bonus.
  await seed(page,rest);await open(page,boca);await page.locator('[data-action="campaign-play"]').click();
  assert.equal(await page.locator('.score-value').textContent(),'? — ?');
  assert.equal(await page.locator('[data-action="reveal-result"]').count(),0);
  assert.equal(await page.locator('#rules-strip').isVisible(),false,'the game description stays behind the ? button');
  await page.locator('[data-action="rules"]').click();assert(await page.locator('#rules-strip').isVisible());
  // A result already seen (skipped bonus) keeps the score visible while playing the 11.
  await seed(page,[...rest,entry(boca,target,'result',{bestScore:0,skipped:true,detail:'salteado'})]);
  // After a reload the already-seen score stays visible and cannot create another attempt.
  await page.reload();await page.locator('[data-action="campaign-play"]').click();
  assert.equal(await page.locator('.score-value').textContent(),target.score);
  assert.equal(await pts(page),'0 pts');
  saved=await page.evaluate(KEY=>JSON.parse(localStorage.getItem(KEY)).entries,KEY);
  assert.equal(saved.find(e=>e.matchId===target.id&&e.mode==='result').attempts,1);
  // An 11 fully revealed through hints (0 points) still offers scorers before Next.
  await hintAll(page);
  assert.match(await page.locator('.completion h2').textContent(),/0 de 11/);
  assert.equal(await page.locator('[data-bonus="result"]').count(),0);
  assert.equal(await page.locator('[data-bonus="scorers"]').count(),1);
  assert.equal(await page.locator('.completion [data-action="next"]').count(),0);
  await page.screenshot({path:path.join(os.tmpdir(),'campanas-formacion-bonus-mobile.png'),fullPage:true});
  await page.locator('[data-bonus="scorers"]').click();
  for(const id of actual)await goal(page,id);await page.locator('[data-action="confirm-scorers"]').click();
  assert.equal(await pts(page),'2 pts');
  assert.equal(await page.locator('.completion [data-action="next"]').count(),1);
  await page.locator('.completion [data-action="next"]').click();
  assert.equal(await page.locator('.medal-badge.earned').count(),2);
  // Previously earned bonus points count from the start of an unfinished formation.
  await seed(page,[...rest,entry(boca,target,'result')]);await open(page,boca);
  await page.locator('[data-action="campaign-play"]').click();
  assert.equal(await page.locator('.score-value').textContent(),target.score);
  assert.equal(await pts(page),'4 pts');
  // A goalless match must not leak its 0–0 through the stage trail before reveal.
  await seed(page,[]);await open(page,boca);await page.locator('[data-action="campaign-play"]').click();
  assert.equal(await page.locator('.score-value').textContent(),'? — ?');
  assert.doesNotMatch(await page.locator('.stage-trail').textContent(),/Sin goles/);
  assert.match(await page.locator('.stage-trail').textContent(),/hasta 4 pts/);
  await solve(page,zero,['away']);
  assert.equal(await page.locator('.score-value').textContent(),'? — ?','finishing the 11 still hides the score');
  await page.locator('.completion [data-action="skip-result"]').click();
  assert.equal(await page.locator('.score-value').textContent(),zero.score);
  assert.equal(await page.locator('[data-bonus]').count(),0);
  assert.match(await page.locator('.completion').textContent(),/erminó sin goles/);
  assert.equal(await page.locator('.completion [data-action="next"]').count(),1);
  // Madrid's optional two-XI challenge still completes and saves the all-teams scope.
  const river=require('../data/campanas/river-libertadores-2018.json'),final=river.matches.find(m=>m.id==='espn-528144');
  await seed(page,river.matches.filter(m=>m.id!==final.id).map(m=>entry(river,m)));await open(page,river);
  await page.locator('[data-action="campaign-play"]').click();await page.locator('[data-action="both-teams"]').click();
  assert.equal(await page.locator('[data-select]').count(),22);await solve(page,final,['home','away']);
  assert.match(await page.locator('.completion h2').textContent(),/Once perfecto/);assert.equal(await pts(page),'22 pts');
  assert.equal(await page.locator('.team-pitch').first().locator('.kit-note.confirmado').count(),1,'River\'s Madrid kit is confirmed');
  saved=await page.evaluate(KEY=>JSON.parse(localStorage.getItem(KEY)).entries,KEY);
  assert.equal(saved.find(e=>e.matchId===final.id&&e.mode==='formation').formationClub,'all');
  // Storage failure keeps a playable in-memory campaign and reports the limitation.
  const blocked=await browser.newPage();await assets(blocked);
  await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked');}}));
  await open(blocked,boca);await blocked.locator('[data-action="campaign-play"]').click();await blocked.locator('[data-select]').first().waitFor();
  assert(await blocked.locator('#storage-notice').isVisible());await solve(blocked,zero,['away']);
  await blocked.locator('[data-bonus="result"]').click();await result(blocked,0,0);
  assert.equal(await blocked.locator('.points').textContent(),'15 pts');await blocked.close();
  // Phone keyboard (the visual viewport shrinks, the page does not): typing in a player's box hides the bottom
  // bar and keeps the box and its player above the keyboard; the bar's search box rests on the keyboard.
  const phone=await browser.newContext({viewport:{width:390,height:664},isMobile:true,hasTouch:true}),kbPage=await phone.newPage();await assets(kbPage);
  await kbPage.addInitScript(()=>{const vv=new EventTarget();Object.assign(vv,{offsetTop:0,scale:1,kb:0});
    Object.defineProperty(vv,'height',{get:()=>innerHeight-vv.kb});Object.defineProperty(window,'visualViewport',{get:()=>vv,configurable:true});});
  const keyboard=async px=>kbPage.evaluate(px=>{visualViewport.kb=px;visualViewport.dispatchEvent(new Event('resize'));},px);
  const box=async sel=>kbPage.locator(sel).evaluate(e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom};});
  await open(kbPage,boca);await kbPage.locator('[data-action="campaign-play"]').click();await kbPage.locator('[data-select]').first().waitFor();
  const lowest=await kbPage.locator('[data-select]').evaluateAll(bs=>bs.sort((a,b)=>b.getBoundingClientRect().top-a.getBoundingClientRect().top)[0].dataset.select);
  await kbPage.locator(`[data-select="${lowest}"]`).click();await keyboard(330);
  assert.equal(await kbPage.locator('.play-bar').evaluate(e=>getComputedStyle(e).visibility),'hidden','no floating bar over the pitch while typing');
  const pop=await box('.fig-pop'),gk=await box('.fig:has(.fig-pop) .fig-main'),visible=await kbPage.evaluate(()=>visualViewport.height);
  assert(pop.top>=0&&gk.bottom<=visible-7,`box and player above the keyboard (${pop.top}-${gk.bottom} of ${visible})`);
  await keyboard(0);await kbPage.locator('[data-action="deselect"]').click();
  assert.equal(await kbPage.locator('.play-bar').evaluate(e=>getComputedStyle(e).visibility),'visible');
  await kbPage.locator('.bar-search-btn').click();await keyboard(330);
  const bar=await box('.play-bar');assert(Math.abs(bar.bottom-(664-330-6))<2,'search bar rests on the keyboard');
  assert.equal(await kbPage.locator('.play-bar .bar-tools').isVisible(),false);
  await phone.close();
  assert.deepEqual(errors,[]);
  console.log('PASS: 27 campaign starts on the pitch; unified flow; hidden result and archive reload; centered desktop/mobile inputs; partial/zero/skip bonuses; medals; aligned rival; revealed results; Madrid 22; blocked storage; phone keyboard.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
