const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [mode,width,height] of [['story',1366,768],['circuit',1280,480]]){
   const p=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(9000);
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast&live-match',{waitUntil:'domcontentloaded'});
   const seed=(route)=>p.evaluate(([route,mode])=>{
    $('careerNotebook').close();
    if(mode==='circuit')startCircuitRun('Sam','Bushido','original');
    else{s=freshState();Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(sc=>sc.stage===4)});}
    Object.assign(s,{mon:300,bod:90,sk:10,mode:'month'});
    const date=mode==='circuit'?Array.from({length:10},(_,i)=>circuitHeadline(i+2,s)).find(o=>o.format==='feature'&&SHOW_CARDS[o.v].production==='local'):
      {id:'ring',v:'bcw',w:1,name:'Redgum show'};
    if(mode==='circuit')s.monthN=date.headline;
    const w=date.w;
    s.mo={n:s.monthN||1,offers:[date],notices:[],picked:[date.id],cal:[{},{},{},{}],played:1};s.mo.cal[w].show=date.id;
    const it=makeBout({opp:route.opp,caller:route.caller,finish:route.finish,venue:date.v,w,ctx:{loc:date.name,place:'In the ring',bg:'hall'}});
    it.entranced=true;
    Object.assign(it.b,{format:'feature',wind:5,trust:2,heat:2,sixBeat:true,production:'local',position:'centre'});
    if(mode==='circuit')it.b.circuitHeadline=date.headline;
    for(const blocked of [{format:'sprint'},{storySpot:'warRookie'},{production:'camera'},{production:'curfew'},{careerAccess:{restricted:true}},{mask:true},{tag:{}}]){
      if(bellRhythm({...it.b,...blocked}))throw Error('Protected match changed');
    }
    s.q=[it];s.qi=0;busy=false;showScreen('play');buildTimeline();show();finishTyping();save();
   },[route,mode]);
   async function choose(key){
    const button=p.locator('#choices[data-call-deck=live] button[data-move='+key+']:visible');
    for(let i=0;i<5&&!(await button.count());i++){
     const more=p.locator('.live-calls-more:visible').last();
     if(!await more.count())throw Error(key+' missing: '+await p.locator('#choices').innerText());
     await more.click();
    }
    const rect=await button.boundingBox();assert.ok(rect&&rect.y>=0&&rect.y+rect.height<=height+1,JSON.stringify(rect));
    await button.click();
   }
   const phase=(n)=>p.waitForFunction(n=>s.q[s.qi].b?.phase===n && !s.q[s.qi].b.last,n);
   const read=()=>p.evaluate(()=>{const b=s.q[s.qi].b;return [b.phase,b.bellRoute||null,b.bellPace||null,boutPhaseOrder(b),validState(s)];});
   const routes=[
    {caller:'bully',opp:'Rocco Steel',finish:'win',open:'bell-sidestep',step:'bell-run-line',kind:'power',cue:/lean forward/,next:4},
    {caller:'veteran',opp:'Tex Wilde',finish:'loss',open:'bell-bait-wrist',step:'bell-wrist-two',kind:'wrist',cue:/same wrist twice/,next:3},
    {caller:'showboat',opp:'Shane Danger',finish:'win',open:'bell-borrow-rail',step:'bell-show-line',kind:'show',cue:/first cheer/,next:3},
    {caller:'bully',opp:'Rocco Steel',finish:'loss',open:'bell-sidestep',step:'bell-run-hold',kind:'power',cue:/lean forward/,next:5}
   ];
   for(const route of routes){
    await seed(route);
    const baseline=(await read())[3];
    assert.match(await p.locator('#matchPrompt').textContent(),route.cue);
    await choose(route.open);await phase(1);
    assert.deepEqual((await read()).slice(0,3),[1,route.kind,null]);
    assert.equal((await read())[4],true);
    const replies=await p.evaluate(()=>boutOptions(s.q[s.qi].b).map(([k])=>k));
    assert.equal(replies.length,2);assert.ok(replies.includes(route.step));
    if(route.kind==='power' && route.next===4){
     await p.reload({waitUntil:'domcontentloaded'});
     if(mode==='circuit'){await p.locator('#circuitBtn').click();await p.locator('#resumeCircuit').click();}
     else await p.locator('#contBtn').click();
     await phase(1);assert.equal((await read())[1],'power');
    }
    await choose(route.step);
    if(route.kind==='wrist'){
     await p.locator('.nearfall-hit').waitFor();
     assert.match(await p.locator('#nearfall-instruction').textContent(),/on ONE/);
     await p.evaluate(()=>new Promise((resolve,reject)=>{
      const beat=document.querySelector('.nearfall-beat'),btn=beat.querySelector('.nearfall-hit');
      const timer=setTimeout(()=>{observer.disconnect();reject(Error('No live count'));},6000);
      const observer=new MutationObserver(()=>{
       if(beat.dataset.count!=='1'||beat.dataset.live!=='true')return;
       observer.disconnect();clearTimeout(timer);btn.click();resolve();
      });
      observer.observe(beat,{attributes:true});btn.click();
     }));
    }
    await phase(route.next);
    const order=route.next===4?[0,1,4,3]:route.next===3?[0,1,3]:baseline;
    assert.deepEqual(await read(),[route.next,null,route.next===5?null:route.kind,order,true]);
    if(route.next===4){await choose('go-home');await phase(3);}
    if(route.next===5){
     for(let i=0;i<7&&(await read())[0]!==3;i++){
      const keys=await p.evaluate(()=>boutOptions(s.q[s.qi].b).map(([key])=>key));
      const key=['hope-reach','hope-flurry','cut-breathe','cut-stick','cut-rest','vet-cut','payoff-plant-go-home','steady-comeback','suplex','ground-back-off','go-home'].find(k=>keys.includes(k));
      assert.ok(key,JSON.stringify(keys));await choose(key);
      await p.waitForSelector('#choices[data-call-deck=live] button[data-move]:visible');
     }
    }
    await phase(3);await choose('safe-singles');
    assert.deepEqual(await p.evaluate(()=>[s.q[s.qi].b.last.result.won,validState(s)]),[route.finish==='win',true]);
    await p.locator('#choices [data-primary=cont]').click();
    assert.equal(await p.evaluate(()=>s.q[s.qi].kind),'match');
   }
   assert.deepEqual(errors,[]);
   await p.close();console.log(mode+' '+width+'×'+height+': three opponent-led openings, three short paths, one full route, live count, save/load and all booked results kept.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
