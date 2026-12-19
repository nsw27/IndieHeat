const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  const modes=process.env.ONLY_MODE?[process.env.ONLY_MODE]:['story','circuit'];
  for(const mode of modes){
   const [width,height]=mode==='story'?[1366,768]:[1280,480];
   const p=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(9500);
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast&live-match',{waitUntil:'domcontentloaded'});
   const seed=route=>p.evaluate(([route,mode])=>{
    $('careerNotebook').close();
    if(mode==='circuit')startCircuitRun('Sam','Bushido','original');
    else{s=freshState();Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(sc=>sc.stage===4)});}
    Object.assign(s,{mon:300,bod:90,sk:10,mode:'month'});
    const date=mode==='circuit'?Array.from({length:10},(_,i)=>circuitHeadline(i+2,s)).find(o=>o.format==='feature'&&SHOW_CARDS[o.v].production==='local'):
      {id:'ring',v:'bcw',w:1,name:'Redgum show'};
    if(mode==='circuit')s.monthN=date.headline;
    const w=date.w;s.mo={n:s.monthN||1,offers:[date],notices:[],picked:[date.id],cal:[{},{},{},{}],played:1};s.mo.cal[w].show=date.id;
    const it=makeBout({opp:route.opp,caller:route.caller,finish:route.finish,venue:date.v,w,ctx:{loc:date.name,place:'In the ring',bg:'hall'}});
    Object.assign(it.b,{format:'feature',wind:5,trust:2,heat:2,sixBeat:true,production:'local',position:'centre',ring:'standard'});
    if(mode==='circuit')it.b.circuitHeadline=date.headline;
    it.entranced=true;s.q=[it];s.qi=0;busy=false;showScreen('play');buildTimeline();show();finishTyping();save();
   },[route,mode]);
   async function choose(key){
    const button=p.locator('#choices[data-call-deck=live] button[data-move='+key+']:visible');
    for(let i=0;i<5&&!(await button.count());i++){
     const more=p.locator('.live-calls-more:visible').last();
     if(!await more.count())throw Error(key+' missing: '+await p.locator('#choices').innerText());
     await more.click();
    }
    const rect=await button.boundingBox();assert.ok(rect&&rect.y>=0&&rect.y+rect.height<=height+1,JSON.stringify(rect));
    const title=await button.innerText();await button.click();return title;
   }
   const phase=n=>p.waitForFunction(n=>s.q[s.qi].b?.phase===n && !s.q[s.qi].b.last,n);
   const observe=()=>p.evaluate(()=>{const b=s.q[s.qi].b;return [b.phase,b.bellPromise||null,b.groundDrop||null,!!b.comebackStandout,validState(s)];});
   const available=()=>p.evaluate(()=>boutOptions(s.q[s.qi].b).map(([key])=>key));
   const routes=[
    {caller:'bully',opp:'Rocco Steel',finish:'win',open:'bell-sidestep',hold:'bell-run-hold',promise:'power',payoff:'earned-bait-drag',preview:/second-rush counter/},
    {caller:'veteran',opp:'Tex Wilde',finish:'loss',open:'bell-bait-wrist',hold:'bell-wrist-trade',promise:'wrist',payoff:'earned-wrist-suplex',preview:/snap suplex/},
    {caller:'showboat',opp:'Shane Danger',finish:'win',open:'bell-borrow-rail',hold:'bell-show-share',promise:'show',payoff:'earned-rail-clothesline',preview:/crowd-timed clothesline/},
    {caller:'showboat',opp:'Shane Danger',finish:'loss',open:'bell-borrow-rail',hold:'bell-show-share',promise:'show',payoff:'earned-rail-clothesline',preview:/crowd-timed clothesline/,miss:true}
   ];
   for(const route of routes){
    await seed(route);await choose(route.open);await phase(1);
    assert.match(await choose(route.hold),route.preview);
    await p.waitForFunction(()=>s.q[s.qi].b.phase!==1 && !s.q[s.qi].b.last);
    for(let i=0;i<5&&(await observe())[0]!==2;i++){
     const keys=await available(), key=['hope-reach','hope-flurry','cut-breathe','cut-stick','cut-rest','vet-cut'].find(k=>keys.includes(k));
     assert.ok(key,JSON.stringify(keys));await choose(key);
     await p.waitForSelector('#choices[data-call-deck=live] button[data-move]:visible');
    }
    await phase(2);
    assert.deepEqual(await observe(),[2,route.promise,null,false,true]);
    assert.ok((await available()).includes(route.payoff));
    if(route.promise==='wrist'){
     const guard=await p.evaluate(()=>{
      const b=s.q[s.qi].b, worn={...b,ring:'soft',checked:false};
      return [matchMoveRequirements(worn,'earned-wrist-suplex'),boutOptions(worn).map(([key])=>key)];
     });
     assert.match(guard[0].join(' '),/soft mat/);assert.ok(!guard[1].includes(route.payoff)&&guard[1].length>0);
     await p.reload({waitUntil:'domcontentloaded'});
     if(mode==='story')await p.locator('#contBtn').click();
     else{await p.locator('#circuitBtn').click();await p.locator('#resumeCircuit').click();}
     await phase(2);
     assert.deepEqual(await observe(),[2,route.promise,null,false,true]);
    }
    const beforeWind=await p.evaluate(()=>s.q[s.qi].b.wind);
    await choose(route.payoff);
    if(route.promise==='show'){
     await p.locator('.clap-go').waitFor();
     await p.evaluate(miss=>new Promise((resolve,reject)=>{
      const beat=document.querySelector('.clap-beat'),btn=beat.querySelector('.clap-go');
      const timer=setTimeout(()=>{observer.disconnect();reject(Error('No live clap cue'));},6000);
      const observer=new MutationObserver(()=>{
       if(beat.dataset.phase!==(miss?'counting':'go'))return;
       observer.disconnect();clearTimeout(timer);btn.click();resolve();
      });
      observer.observe(beat,{attributes:true});btn.click();
     }),!!route.miss);
    }
    await p.waitForSelector('#choices[data-call-deck=live] button[data-move]:visible');
    const after=await observe();
    assert.equal(after[1],null);assert.equal(after[3],!route.miss);assert.equal(after[4],true);
    assert.equal(await p.evaluate(()=>s.q[s.qi].b.wind),beforeWind-(route.promise==='wrist'?2:1));
    if(after[2]==='open'){await choose('ground-back-off');await phase(4);}
    if((await observe())[0]===4){await choose('go-home');await phase(3);}
    await choose('safe-singles');
    assert.deepEqual(await p.evaluate(()=>{const b=s.q[s.qi].b;return [b.finish,b.last.result.won,validState(s)];}),
     [route.finish,route.finish==='win',true]);
    await p.locator('#choices [data-primary=cont]').click();assert.equal(await p.evaluate(()=>s.q[s.qi].kind),'match');
   }
   assert.deepEqual(errors,[]);await p.close();
   console.log(mode+' '+width+'×'+height+': three promised comebacks, an unsafe lift lock, a missed chant, live finish and save/resume.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
