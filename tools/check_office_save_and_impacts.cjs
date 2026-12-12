const assert = require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[390,844],[844,390],[1366,768],[2048,1137]]) {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   await page.goto(process.env.GAME_URL);
   await page.evaluate(()=>{
    s=freshState();s.name='Playtest';s.scene=story.findIndex(sc=>sc.stage===3);s.stageSeen=3;s.mon=72;s.bod=20;s.mode='month';s.monthN=2;
    s.mo={n:2,stage:3,offers:[],picked:[],wk:0,played:0,cal:[0,1,2,3].map(w=>({w,gap:w===0?'work':null,show:null}))};
    const ctx=weekCtx(0,'Day Job','dayJob');
    s.q=[R({kind:'wage',head:'Running on the shift',speaker:'Day Job',amt:32,
     txt:'The last pallet goes through before knock-off. You put your weight on the pallet jack for a second. The pay will clear. You’re less sure your legs will come back by Saturday. Food and getting to work come out first. $32 goes into your wallet. The month’s bills are still coming.',
     e:{mon:32,bod:-2},mood:'tired',done:true,real:{mon:32,bod:-2},ctx,w:0}),{t:'ot',w:0,ctx}];
    s.qi=0;save();initTitle();showScreen('title');
   });
   await page.locator('#contBtn').click();
   await page.evaluate(()=>finishTyping());
   assert.match(await page.locator('#dialogue').innerText(),/last client signs.*back-to-back meetings.*\$32/s);
   assert.doesNotMatch(await page.locator('#dialogue').innerText(),/pallet/);
   assert.deepEqual(await page.evaluate(()=>[s.mon,s.bod,s.qi,s.q[0].done]),[72,20,0,true]);
   await page.getByRole('button',{name:'Continue',exact:true}).click();
   const card=page.locator('#otActs [data-k="stay"]');
   assert.equal(await card.locator('[data-impact="gain"]').innerText(),'+$28–$40 Cash');
   assert.equal(await card.locator('[data-impact="cost"]').innerText(),'−2 Body');
   await card.scrollIntoViewIfNeeded();
   const r=await card.boundingBox();
   assert.ok(r.x>=0 && r.x+r.width<=width+1 && r.y+r.height<=height+1,JSON.stringify(r));
   if(width>=1366) await card.hover();
   assert.equal(await card.locator('[data-impact="gain"]').evaluate(node=>getComputedStyle(node).color),'rgb(161, 255, 192)');
   await card.click();
   await page.evaluate(()=>finishTyping());
   const state=await page.evaluate(()=>[s.mon,s.bod,s.q[s.qi].amt,s.mo.cal[1].gap]);
   assert.ok(state[0]>=100&&state[0]<=112); assert.deepEqual(state.slice(1),[18,state[0]-72,'ot']);
   const course=await page.evaluate(()=>courseButtons({block:1,shifts:0,side:false,didMonth:false,ctx:{loc:'Training'}}).map(o=>o.label));
   assert.ok(course.some(t=>t.includes('weekend quoting job'))&&course.some(t=>t.includes('late client accounts')));
   await page.close();
  }
 } finally{await browser.close();}
 console.log('Old career Continue, cash and Body preserved, overtime labels/hover/pay, and corporate training-fee choices passed at four screen sizes.');
})().catch(e=>{console.error(e);process.exitCode=1});
