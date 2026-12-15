const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height,opponent,key,expected] of [
    [1366,768,'Shane Danger','snap',[3,2]],
    [1024,576,'Rocco Steel','fans',[2,3]],
    [390,844,'Tex Wilde','work',[1,4]]
  ]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const gates=await p.evaluate(opponent=>{
    s=freshState();
    Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,
      scene:story.findIndex(row=>row.stage===4),mon:240,bod:80,sk:10,rp:45,ca:20,monthN:2,mode:'month'});
    s.known.av=true;
    const offer={...offerLabel('av'),id:'show',v:'av',w:0,earnedFeature:true};
    s.mo={n:2,stage:4,wk:0,played:0,offers:[offer],picked:[offer.id],cal:[{show:offer.id},{},{},{}]};
    const ctx={loc:'Framehouse',place:'Before the show',bg:'show'};
    const bout=makeBout({opp:opponent,caller:OPP_CALLERS[opponent],finish:'loss',venue:'av',ctx,w:0});
    Object.assign(bout.b,{format:'feature',heat:1,trust:3});
    const base=entranceMicKey(bout);
    const gate=['sprint','rumble','timed'].map(format=>entranceMicKey({...bout,b:{...bout.b,format}}));
    gate.push(entranceMicKey({...bout,b:{...bout.b,carny:'party'}}));
    s.q=[{t:'call',w:0,ctx,bout,fare:dueFare(offer)}];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
    takeShowCall(s.q[0],'check');finishTyping();
    // The UI shows the usual paid call before the entrance.
    return {base,gate,pre:s.q[0].t,original:s.q[2].b.finish};
   },opponent);
   assert.ok(gates.base);assert.deepEqual(gates.gate,['','','','']);assert.equal(gates.pre,'res');
   const next=async()=>{await p.locator('#choices [data-primary=cont]').click();await p.evaluate(()=>finishTyping());};
   await next();
   const panel=p.locator('.entrance-mic-card');
   assert.equal(await panel.getAttribute('data-live-mic'),'walkout');
   await panel.getByRole('button',{name:'Step through the ropes'}).click();
   assert.equal(await panel.getAttribute('data-live-mic'),'answer');
   assert.equal(await panel.locator('figcaption').textContent(),opponent);
   assert.equal(await panel.locator('[data-entrance-answer]').count(),3);
   const invalid=await p.evaluate(()=>!validState(parseSave(localStorage.getItem(SAVE_KEY)).s));
   assert.equal(invalid,false);
   if(width===1024) {
    await p.reload();
    await p.evaluate(()=>{s=parseSave(localStorage.getItem(SAVE_KEY)).s;showScreen('play');buildTimeline();updateBars();renderQ();});
    assert.equal(await panel.getAttribute('data-live-mic'),'answer');
   }
   const controls=await panel.locator('[data-entrance-answer]').evaluateAll(bs=>bs.every(b=>b.getBoundingClientRect().bottom<=innerHeight+1));
   assert.equal(controls,true,'all replies visible');
   if(process.env.CAPTURE_MIC && width===1366){
    await panel.locator('img').evaluate(i=>i.decode());
    await p.screenshot({path:process.env.CAPTURE_MIC});
   }
   await panel.locator('[data-entrance-answer="'+key+'"]').click();await p.evaluate(()=>finishTyping());
   assert.match(await p.locator('#dialogue').textContent(),/booked finish still stands/i);
   const state=await p.evaluate(()=>{const bout=s.q[s.qi+1];return [bout.b.heat,bout.b.trust,bout.b.finish,bout.b.wind,entranceMicKey(bout),validState(s)];});
   assert.deepEqual(state,[...expected,gates.original,6,'',true]);
   await next();assert.equal(await panel.isVisible(),false);assert.ok(await p.locator('#boutArt').isVisible());
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': entrance, reply, one set of effects, booked finish retained');
   await p.close();
  }
  const check=await browser.newPage();
  await check.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
  const consequence=await check.evaluate(()=>{
   const b=startBout({body:60,finish:'loss',caller:'showboat'});Object.assign(b,{phase:1,botchedSpot:true,sixBeat:true,wind:2,trust:1,heat:3});
   const played=wrestleBeat(b,'retry-spot');
   const next=nextBoutPhase(b);b.phase=next;b.last=null;
   const options=boutOptions(b).map(row=>row[0]);
   const finish=wrestleBeat(b,'safe-singles') && b.last.result;
   return [played,b.wear,b.fullSpotSaved||false,next,options,b.finish,finish?.won];
  });
  assert.deepEqual(consequence,[true,1,false,3,['safe-singles'],'loss',false]);
  console.log('Cal’s one extra attempt can cost a bump and moves the match on, with no reset');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
