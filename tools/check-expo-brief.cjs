const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const ctx=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const p=await ctx.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.GAME_URL || pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   for(const [heat,changed,expected] of [[4,false,true],[3,false,false],[6,true,false]]){
    const found=await p.evaluate(({heat,changed})=>{
     s=freshState();s.name='Sam';s.ringName='Sam';s.f.supa=true;s.babyfaceNamed=true;s.bod=60;s.mon=20;
     s.scene=story.findIndex(sc=>sc.loc==='Art & Comic Expo');
     s.step=story[s.scene].steps.findIndex(st=>st.bout==='expo');
     s.stageSeen=3;buildTimeline();showScreen('play');show();finishTyping();
     const bout=s.q.find(it=>it.t==='bout');s.qi=s.q.indexOf(bout);
     bout.b.finish='loss';bout.b.heat=heat;
     renderBout(bout);finishTyping();
     return {week:bout.w,call:$('briefRequest').textContent,show:!$('boutBrief').hidden,progress:$('briefProgress').textContent};
    },{heat,changed});
    assert.equal(found.week,undefined,'Scripted show has no calendar slot');
    assert.ok(found.show);
    assert.equal(found.call,'Finish as booked with Crowd 4/6 or higher');
    assert.equal(found.progress,'Crowd '+heat+'/6');
    const wrap=await p.locator('#boutBrief').boundingBox();
    assert.ok(wrap && wrap.y>=0 && wrap.y+wrap.height<=height+1);
    const outcome=await p.evaluate(({heat,changed})=>{
     const it=s.q[s.qi];
     const result={won:changed,changedFinish:changed,rep:0};
     it.b.phase=3;it.b.last={move:'safe-singles',result,motion:'pin-loss',text:'The ref counts three.'};
     const list=finishBout(it,result);
     const recap=list[0];
     s.q=list;s.qi=0;renderQRes(recap);finishTyping();
     return {kept:s.f.expoHeldCrowd,robby:list.find(x=>x.who==='johnny')?.txt,receipt:recap.matchCard.careerReceipt};
    },{heat,changed});
    assert.equal(outcome.kept,expected);
    assert.equal(outcome.receipt.brief.kept,expected);
    assert.match(outcome.robby, expected?/stayed for the three-count/:/aisle got thin/);
    const receipt=p.getByRole('group',{name:'Career results'});
    assert.match(await receipt.innerText(),expected?/Booker’s brief delivered/:/Booker’s brief missed/);
    assert.match(await receipt.innerText(),/Finish as booked with Crowd 4\/6 or higher/);
    const card=await receipt.boundingBox();
    assert.ok(card&&card.y>=0&&card.y+card.height<=height+1);
   }
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log(width+'×'+height+': scripted Expo brief stays visible, and delivered/missed receipts and Robby agree with the finish.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
