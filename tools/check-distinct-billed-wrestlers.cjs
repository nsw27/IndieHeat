const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
 for(const [width,height,wrestler,key] of [
  [1366,768,'Dazza Blaze','dazza'],[1280,480,'Nico Voss','nico'],[1366,768,'Brother Cade','cade']
 ]){
  if(process.env.IH_IDENTITY && key!==process.env.IH_IDENTITY)continue;
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process']});
  try{
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
   page.setDefaultTimeout(13000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>{
    const url=r.request().url();
    if(r.request().resourceType()!=='image'||/assets\/(wrestlers\/(?:dazza|nico|cade|action\/(?:dazza|nico|cade)|downed\/(?:dazza|nico|cade))|action-poses\/bushido|action-poses\/pin|bushido\/match\/result-loss|arenas\/framehouse)/.test(url))return r.continue();
    return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"/>'});
   });
   await page.goto(process.env.GAME_URL||'http://localhost:8939/index.html',{waitUntil:'domcontentloaded'});
   await page.evaluate(opponent=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(r=>r.stage===4),stageSeen:4,bod:80});
     showScreen('play');buildTimeline();
     const ctx={loc:'Framehouse',place:'In the ring',bg:'framehouse'};
     const match=makeBout({opp:opponent,caller:'showboat',finish:'loss',venue:'av',ctx});
     Object.assign(match.b,{bushidoGear:true,heat:0,wind:5});
     s.q=[match];s.qi=0;renderQ();finishTyping();
     if(entranceRun)dismissRingEntrance(true);
   },wrestler);
   await page.waitForFunction(code=>$('oppGlow').getAttribute('href')?.endsWith('/'+code+'-ring.webp'),key);
   assert.equal(await page.evaluate(()=>s.q[0].b.opponentStyle),'','A new kit cannot inherit another wrestler’s signature moves');
   await page.locator('button[data-move="chest-chop"]').evaluate(e=>e.click());
   const beat=page.locator('.timing-beat[data-tag=chop]');
   await beat.getByRole('button',{name:'Raise arm'}).evaluate(e=>e.click());
   await beat.evaluate(el=>{
    const needle=el.querySelector('.timing-marker');
    needle.style.animation='none';needle.style.left='50%';
    el.querySelector('.timing-hit').dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true,cancelable:true}));
   });
   await page.waitForFunction(code=>{
    return $('boutArt').dataset.opponentSell==='chop-stun'&&$('oppGlow').getAttribute('href')?.endsWith('/'+code+'-sell.webp');
   },key);
   await page.waitForFunction(code=>$('oppGlow').getAttribute('href')?.endsWith('/'+code+'-ring.webp'),key);
   const same=await page.evaluate(()=>{const it=s.q[0];return [it.b.finish,it.b.last?.move,pinnedOpponentStance(it)];});
   assert.deepEqual(same,['loss','chest-chop','assets/wrestlers/'+key+'-ring.webp']);
   // The same preparations used by the interactive pin, without forcing a
   // different match outcome to test the second camera arrangement.
   await page.evaluate(()=>beginRingCover(s.q[0],'under','setup'));
   await page.waitForFunction(code=>$('boutArt').dataset.coverGear===code && $('coverPressArt').getAttribute('href')?.endsWith('/'+code+'-cover.webp'),key);
   await page.evaluate(()=>beginRingCover(s.q[0],'over','setup'));
   await page.waitForFunction(code=>$('boutArt').dataset.coverGear==='bushido' && $('coverVictimArt').getAttribute('href')?.endsWith('/downed/'+code+'.webp'),key);
   const replay=await page.evaluate(()=>{
    const it=s.q[0];return comicActors({kind:'pin',partner:'bushido',opponent:pinnedOpponentStance(it),under:true});
   });
   assert.equal(replay[1][1],'assets/wrestlers/action/'+key+'-cover.webp');
   await page.evaluate(()=>{clearRingCover();const it=s.q[0];it.b.last=null;it.b.wind=5;it.b.heat=0;renderBout(it);finishTyping();});
   await page.locator('button[data-move="rush"]').evaluate(e=>e.click());
   assert.equal(await page.locator('#exchangePanel').getAttribute('data-reaction'),'named-reel');
   assert.match(await page.locator('#exchangePanel img').getAttribute('src'),new RegExp('/'+key+'-sell\\.webp$'));
   assert.equal(await page.locator('#exchangePanel figcaption').textContent(),wrestler);
   assert.deepEqual(errors,[]);
   console.log(wrestler+' '+width+'×'+height+': matched stance, sell, cover, down sprite and replay');
  }finally{await browser.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
