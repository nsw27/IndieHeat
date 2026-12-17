const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>r.request().resourceType()!=='image'||/assets\/(action-poses|wrestlers\/(?:shane|down)|referee|comic-moves)\//.test(r.request().url())?r.continue():r.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"/>'}));
   await page.goto((process.env.GAME_URL||'http://localhost:8935/index.html')+'?fast=1',{waitUntil:'domcontentloaded'});
   await page.evaluate(()=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(r=>r.stage===4),stageSeen:4,bod:80});
     showScreen('play');buildTimeline();
     const ctx={loc:'Framehouse',place:'Ring · Before the bell',bg:'framehouse'};
     const match=makeBout({opp:'Shane Danger',caller:'showboat',finish:'loss',venue:'av',ctx});
     match.b.bushidoGear=true;s.q=[match];s.qi=0;renderQ();
   });
   const check=async (f)=>await page.evaluate(f);
   assert.deepEqual(await check(()=>[s.q[0].b.groundDropEnabled,!!document.querySelector('[data-move="ground-leg-drop"]')]),[true,false]);
   await page.locator('button[data-move="rush"]').evaluate(e=>e.click());
   assert.deepEqual(await check(()=>[s.q[0].b.groundDrop,s.q[0].b.last.holdPhase,validBout(s.q[0],s)]),['open',true,true]);
   await page.locator('button[data-primary="cont"]').filter({hasText:/next|continue|choose a follow-up/i}).evaluate(e=>e.click());
   await page.waitForFunction(()=>document.querySelector('#boutArt').dataset.opponentDown==='ground');
   const opts=await check(()=>[...document.querySelectorAll('#choices button[data-move]')].map(x=>x.dataset.move));
   assert.deepEqual(opts,['ground-elbow-drop','ground-leg-drop','ground-back-off']);
   const move=width===1366?'ground-leg-drop':'ground-elbow-drop';
   await page.waitForFunction(key=>!!matchPoseReady[key]?.aspect,move.replace('ground-','bushido-'));
   await page.locator('button[data-move="'+move+'"]').evaluate(e=>e.click());
   assert.deepEqual(await check(()=>[s.q[0].b.groundDrop,s.q[0].b.last.move,s.q[0].b.last.result,s.q[0].b.finish,s.q[0].b.phase,validBout(s.q[0],s)]),['spent',move,null,'loss',0,true]);
   const visual=await check(()=>{const a=document.querySelector('#boutArt'),pose=document.querySelector('#boutActionArt'),opp=document.querySelector('#opponentDownArt');return [a.dataset.actionPose,a.dataset.opponentDown,pose.getAttribute('href'),opp.getAttribute('href')];});
   assert.equal(visual[0],move.replace('ground-',''));
   assert.equal(visual[1],'ground');assert.ok(visual[2]?.endsWith(move.replace('ground-','bushido-')+'.webp'));
   assert.ok(visual[3]?.endsWith('/shane-ring.webp'));
   await page.locator('button[data-primary="cont"]').filter({hasText:/next|continue|choose a follow-up/i}).evaluate(e=>e.click());
   assert.deepEqual(await check(()=>[s.q[0].b.phase,s.q[0].b.finish,!!document.querySelector('[data-move="ground-leg-drop"]')]),[1,'loss',false]);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'×'+height+': real match options, follow-up acceptance, sprite and phase passed');
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
