const assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const base=process.env.GROUNDED_GAME_ROOT||path.resolve(__dirname,'..');
const overlay=process.env.GROUNDED_GAME_OVERLAY;
const fallback=process.env.GROUNDED_GAME_FALLBACK;
const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 let rel=decodeURIComponent(req.url.split('?')[0]).replace(/^\//,'')||'index.html';
 if(rel.includes('..')){res.writeHead(400).end();return;}
 let f=[overlay,base,fallback].filter(Boolean).map(root=>path.join(root,rel)).find(f=>fs.existsSync(f)&&fs.statSync(f).isFile());
 if(!f){res.writeHead(404).end();return;}
 res.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');
 fs.createReadStream(f).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   if(!process.env.GROUNDED_PROOF_DIR)await page.route('**/*',r=>r.request().resourceType()!=='image'||/assets\/(action-poses|wrestlers\/(?:downed)|referee|comic-moves)\//.test(r.request().url())?r.continue():r.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"/>'}));
   await page.goto('http://127.0.0.1:'+server.address().port+'/?fast=1',{waitUntil:'domcontentloaded'});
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
   await page.waitForFunction(key=>[key,key+'-prep',key+'-recover'].every(k=>matchPoseReady[k]?.aspect>0),move.replace('ground-','bushido-'));
   await page.locator('button[data-move="'+move+'"]').evaluate(e=>e.click());
   assert.deepEqual(await check(()=>[s.q[0].b.groundDrop,s.q[0].b.last.move,s.q[0].b.last.result,s.q[0].b.finish,s.q[0].b.phase,validBout(s.q[0],s)]),['spent',move,null,'loss',0,true]);
   const visual=await check(()=>{const a=document.querySelector('#boutArt'),pose=document.querySelector('#boutActionArt'),opp=document.querySelector('#opponentDownArt');return [a.dataset.actionPose,a.dataset.opponentDown,pose.getAttribute('href'),opp.getAttribute('href')];});
   assert.equal(visual[0],move.replace('ground-',''));
   assert.equal(visual[1],'ground');assert.ok(visual[2]?.endsWith(move.replace('ground-','bushido-')+'.webp'));
   assert.ok(visual[3]?.endsWith('/shane-ring.webp'));
   {
     const result=await check(()=>{
       const stages=['groundDropPrepArt','boutActionArt','groundDropRecoverArt'].map(id=>document.getElementById(id));
       const group=document.querySelector('#boutActionFigure'), victim=document.querySelector('#opponentDownPose');
       const foreground=document.querySelector('.depth-front-ropes');
       const labels=[];const animations=group.getAnimations({subtree:true});
       for(const a of animations)a.pause();
       for(const fraction of [.12,.47,.77]){
         for(const a of animations){
           const duration=a.effect.getComputedTiming().duration;
           if(Number.isFinite(duration))a.currentTime=duration*fraction;
         }
         labels.push(stages.map(e=>Number(getComputedStyle(e).opacity)));
       }
       return {labels,paths:stages.map(x=>x.getAttribute('href')),behind:!!(group.compareDocumentPosition(foreground)&Node.DOCUMENT_POSITION_FOLLOWING),
         victimBelow:!!(victim.compareDocumentPosition(group)&Node.DOCUMENT_POSITION_FOLLOWING)};
     });
     assert.deepEqual(result.labels,[[1,0,0],[0,1,0],[0,0,1]]);
     assert.ok(result.paths[0].endsWith('-prep.webp')&&result.paths[2].endsWith('-recover.webp'));
     assert.ok(result.behind&&result.victimBelow);
     if(process.env.GROUNDED_PROOF_DIR){
       for(const [step,fraction] of [['prep',.12],['contact',.47],['recovery',.77]]){
         await page.evaluate(f=>{
           for(const a of document.querySelector('#boutActionFigure').getAnimations({subtree:true})){
             a.pause();const d=a.effect.getComputedTiming().duration;if(Number.isFinite(d))a.currentTime=d*f;
           }
         },fraction);
         await page.screenshot({path:path.join(process.env.GROUNDED_PROOF_DIR,move+'-'+step+'.png')});
       }
     }
   }
   if(width===1280){
     await page.emulateMedia({reducedMotion:'reduce'});
     const reduced=await check(()=>['groundDropPrepArt','boutActionArt','groundDropRecoverArt'].map(id=>getComputedStyle(document.getElementById(id)).display));
     assert.deepEqual(reduced,['none','inline','none']);
     if(process.env.GROUNDED_PROOF_DIR)await page.screenshot({path:path.join(process.env.GROUNDED_PROOF_DIR,move+'-reduced.png')});
   }
   await page.locator('button[data-primary="cont"]').filter({hasText:/next|continue|choose a follow-up/i}).evaluate(e=>e.click());
   assert.deepEqual(await check(()=>[s.q[0].b.phase,s.q[0].b.finish,!!document.querySelector('[data-move="ground-leg-drop"]')]),[1,'loss',false]);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'×'+height+': grounded choices and sprite animation passed');
 }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
