const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try {
  for(const [width,height] of [[1366,768],[1280,720],[1024,576],[1280,480]]){
   const ctx=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[];
   p.setDefaultTimeout(8000);
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   for(const plan of ['signal','steady']){
    await p.evaluate(()=>{
     s=freshState();s.scene=story.findIndex(sc=>sc.loc==='Robby'&&sc.stage===6);
     Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,bod:70,stageSeen:6,step:9,monthN:4});
     s.f.interstateRoadShared=true;
     s.q=[{t:'tag-plan',ctx:{loc:SALTLINE,place:'After the bell',bg:'backstage'}}];s.qi=0;
     showScreen('play');buildTimeline();show();finishTyping();save();
    });
    const signal=p.locator('#choices button').filter({hasText:/spend the evening rehearsing/i});
    const steady=p.locator('#choices button').filter({hasText:/save his legs for the hot tag/i});
    assert.match(await signal.innerText(),/−2 Body.*referee starts the next tag match watching your corner/is);
    assert.match(await steady.innerText(),/\+1 Stamina.*No extra Body cost/is);
    for(const card of [signal,steady]){
     const b=await card.boundingBox();
     assert.ok(b&&b.y>=0&&b.y+b.height<=height+1,'Tag plan visible');
    }
    await (plan==='signal'?signal:steady).click();
    await p.reload();await p.locator('#contBtn').click();
    const state=await p.evaluate(()=>{
     const it=genPost({venue:'interstate',win:false,tag:true},story[s.scene]).find(row=>row.t==='bout');
     return [s.tagTeam.plan,s.bod,it.b.tag.wind,it.b.tag.lane];
    });
    assert.deepEqual(state,plan==='signal'?['signal',68,4,true]:['steady',70,5,false]);
   }
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log(width+'×'+height+': tag prep costs and next match effects match the cards after reload.');
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
