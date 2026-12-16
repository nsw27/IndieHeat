const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height,hot] of [[1366,768,true],[1024,576,false]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url+(hot?'':'?fast'));
   const words=()=>p.locator('#dialogue').textContent();
   const click=async(selector)=>{
    const button=typeof selector==='string' && selector.startsWith('[') ? p.locator(selector):
      p.getByRole('button',{name:selector,exact:typeof selector==='string'});
    await button.scrollIntoViewIfNeeded();
    const bounds=await button.boundingBox();
    assert.ok(bounds && bounds.y>=0 && bounds.y+bounds.height<=height+1);
    await button.click();await p.evaluate(()=>finishTyping());
   };
   await p.evaluate(hot=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,mon:110,bod:hot?75:27});
    Object.assign(s.f,{promoteNext:true,showPath:true,builtLocals:true,tnt:true,warShowBooked:true,warDoorTeam:hot});
    s.scene=story.findIndex(sc=>sc.loc==='Your Show Night');
    s.step=story[s.scene].steps.findIndex(st=>st.beats===warRookieOpener);s.stageSeen=7;
    showScreen('play');updateBars();buildTimeline();show();finishTyping();
   },hot);
   assert.match(await words(),/could put yourself over/);await click('Continue');
   assert.match(await words(),/leave you the opening for the pin/);await click('Continue');
   assert.match(await words(),/calls his name/);await click('Continue');
   await p.waitForFunction(()=>s.q[s.qi].b?.storySpot==='warRookie');
   assert.deepEqual(await p.evaluate(()=>{
    const it=s.q[s.qi]; return [it.opp,it.b.finish,boutPhaseOrder(it.b),validBout(it)];
   }),['Nate Vale','loss',[0,1,3],true]);
   await click(hot?'[data-move="war-show-the-room"]':'[data-move="war-let-lead"]');
   await click(/^Next exchange/);
   await p.reload();await p.locator('#contBtn').click();await p.evaluate(()=>finishTyping());
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.phase),1);
   if(!hot)assert.equal(await p.locator('[data-move="war-give-the-nearfall"]').count(),0);
   await click(hot?'[data-move="war-give-the-nearfall"]':'[data-move="war-find-the-cue"]');
   if(hot)await p.waitForFunction(()=>$('pinCount').dataset.beat==='2');
   await click(/^Next exchange/);
   await click(hot?'[data-move="war-payoff"]':'[data-move="war-cradle"]');
   if(hot)await p.waitForFunction(()=>$('pinCount').dataset.beat==='3');
   await p.waitForFunction(()=>$('choices').querySelector('button')?.disabled===false);
   assert.deepEqual(await p.evaluate(()=>[s.q[s.qi].b.last.result.won,!!s.q[s.qi].b.last.result.changedFinish]),[false,false]);
   await p.locator('#choices button').first().click();await p.evaluate(()=>finishTyping());
   assert.deepEqual(await p.evaluate(()=>[s.f.warRookieResult,s.mon,s.bod,s.q.some(it=>it.t==='pay')]),[hot?'breakout':'clean',110,hot?72:25,false]);
   assert.match(await words(),hot?/Nate\. Nate\. Nate\./:/It’s his win all the same/);
   await click('Continue');
   if(hot) {
    assert.equal(await p.locator('#vn').getAttribute('data-scene'),'warNateHandRaise');
    await p.evaluate(async()=>{const i=new Image();i.src=artworkURL(MOMENTS.warNateHandRaise.src);await i.decode();});
   }
   await click('Continue');await click('Continue');
   assert.match(await words(),/funded when you booked the card/);
   await click(/^Hand out the envelopes/);
   assert.equal(await p.evaluate(()=>s.mon),110);
   const copy=await p.evaluate(()=>[5,3].map(stage=>{
    s=freshState(); s.scene=story.findIndex(sc=>sc.stage===stage);
    const it=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'awf',w:0,ctx:{loc:'WAL',place:'At the bell',bg:'walHall'}});
    const q=finishBout(it,{won:false,rep:2});
    return [q.filter(it=>it.ringBilling).length,q.filter(it=>it.t==='pay').length,q.filter(it=>it.t==='door').length];
   }));
   assert.deepEqual(copy,[[1,1,1],[2,1,1]]);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': '+(hot?'breakout, live two- and three-count, artwork':'sore player, no extra bump')+', resume, and no duplicate purse');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
