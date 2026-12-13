const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 try {
   for(const [width,height] of [[2048,1152],[1366,768],[1024,768],[720,540],[390,844],[360,640]]) {
     const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
     const errors=[];page.on('pageerror',err=>errors.push(err.message));
     await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
     for(const masked of [false,true]){
       await page.evaluate(masked=>{
         s=freshState();s.name='Andrew';s.babyfaceNamed=true;s.ringName='Bushido';s.heelName='The Merc';s.sk=1;
         s.mon=196;s.bod=18;s.rp=46;s.ca=11;s.stageSeen=3;
         s.q=[R({kind:'match',speaker:'After the bell',head:'Win by pinfall',look:'wrestler',mood:'h',
           txt:'You can still hear the front row from behind the curtain. Someone on the next match leans out to see what happened.\n\nThe timekeeper points at the clock and gives you a thumbs-up. The birthday kid boos at the right time. His aunt asks if this is your real job.',
           matchCard:{opp:'Shane Danger',tone:'win',line:'Won as agreed',masked},e:{bod:-2,rp:4,ca:2},
           ctx:{loc:'A kid’s birthday party',place:'Behind the curtain',bg:'backstage'}})];s.qi=0;
         updateBars();show();
       },masked);
       await page.waitForFunction(()=>Array.from(document.querySelectorAll('.match-recap img')).length===2&&
         Array.from(document.querySelectorAll('.match-recap img')).every(i=>i.complete&&i.naturalWidth>0));
       await page.evaluate(()=>document.fonts.ready);
       const current=await page.evaluate(()=>{
         const r=el=>{const b=el.getBoundingClientRect();return {x:b.x,w:b.width,y:b.y,b:b.bottom,h:b.height};};
         const q=x=>document.querySelector(x);
         return {
           portrait:r(q('#pcard')),rail:r(q('#bars')),skill:r(q('#row-sk')),fill:r(q('#skBar')),track:r(q('.skill-track')),
           left:r(q('.recap-player')), right:r(q('.recap-opponent')),vs:r(q('.recap-vs')),
           leftName:q('.recap-player b').textContent,rightName:q('.recap-opponent b').textContent,
           leftSrc:q('.recap-player img').getAttribute('src'),rightSrc:q('.recap-opponent img').getAttribute('src'),
           sidebarSrc:q('#portSvg img')?.getAttribute('src'), skillNumber:q('#skL').textContent,
           continuation:r(q('#choices button')), rewards:r(q('.recap-rewards')), icons:document.querySelectorAll('.recap-stat-icon').length, lights:document.querySelectorAll('.recap-light-rail i').length, page:q('#game').scrollWidth, rw:r(q('#game')).w
         };
       });
       assert.ok(current.skill.y>=current.rail.y && current.skill.b<=current.rail.b+1,'entire Skill card visible');
       if(width>=881) assert.ok(current.rail.y-current.portrait.b<=16,'career rail follows portrait');
       assert.equal(current.skillNumber,'1');assert.ok(current.track.h>=8&&current.fill.w>0);
       assert.ok(Math.abs(current.left.w-current.right.w)<1,'equal billing');
       assert.ok(current.left.x+current.left.w<=current.vs.x+current.vs.w/2&&current.vs.x+current.vs.w/2<=current.right.x,'VS stands between identities');
       assert.ok(current.vs.w>=19,'readable VS');
       assert.match(await page.locator('.recap-verdict').textContent(),/ wins!$/);
       assert.equal(await page.locator('#pcard').evaluate(el=>el.classList.contains('masked')),masked);
       assert.equal(current.rightName,'Shane Danger');assert.match(current.rightSrc,/shane-ring.png$/);
       if(!masked) assert.match(current.leftSrc,/triumphant victory pose/,'a win earns the victory pose');
       else assert.match(current.leftSrc,/Triumphant Camouflage Heel Taunt/,'Merc wins with his taunt');
       if(current.sidebarSrc) assert.match(current.sidebarSrc,masked?/merc\//:/bushido\//,'sidebar keeps the player portrait');
       assert.ok(current.continuation.b<=height+1&&current.continuation.h>19,'Continue fits');
       assert.equal(current.icons,3,'earned changes have icons');assert.equal(current.lights,10);
       if(width>=1024) assert.ok(Math.abs(current.rewards.y+current.rewards.h/2-current.continuation.y-current.continuation.h/2)<4 && current.rewards.x+current.rewards.w<current.continuation.x,'rewards and Continue share the footer');
       assert.ok(current.page<=current.rw+1,'no page overflow');
     }
     await page.evaluate(()=>{const it=s.q[s.qi];it.head='Loss by pinfall';it.matchCard.tone='';show();});
     assert.equal(await page.locator('.recap-crown').count(),0,'no victory crown on a loss');
     assert.equal(await page.locator('.recap-verdict').textContent(),'Loss by pinfall');
     assert.deepEqual(errors,[]);
     if(process.env.CAPTURE&&width===2048) {await page.waitForTimeout(600);await page.screenshot({path:process.env.CAPTURE});}
     await page.close(); console.log(width+'×'+height+': Skill visible, balanced recap with matching art, Continue fits.');
   }
 } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
