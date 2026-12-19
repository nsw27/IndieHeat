const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-shm-usage','--disable-dev-shm-usage']});
 try {
  for(const [width,height] of [[1366,768],[1280,480]]){
   const p=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8500);
   await p.addInitScript(()=>{Math.random=()=>.98;});
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast&live-match');
   const seed=(caller,opp,mode)=>p.evaluate(([caller,opp,mode])=>{
    $('careerNotebook').close();
    if(mode==='circuit'){
     startCircuitRun('Sam','Bushido','original');s.monthN=2;
    }else{s=freshState();Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(sc=>sc.stage===4)});}
    Object.assign(s,{mon:300,bod:90,sk:10,mode:'month'});
    const date=mode==='circuit'?Array.from({length:10},(_,i)=>circuitHeadline(i+2,s)).find(o=>o.format==='feature'&&SHOW_CARDS[o.v].production==='local'):
      {id:'ring',v:'bcw',w:1,name:'Redgum show'};
    if(mode==='circuit')s.monthN=date.headline;
    const w=date.w;
    s.mo={n:s.monthN||1,offers:[date],notices:[],picked:[date.id],cal:[{},{},{},{}],played:1};
    s.mo.cal[w].show=date.id;
    const it=makeBout({opp,caller,finish:'loss',venue:date.v,w,ctx:{loc:date.name,place:'In the ring',bg:'hall'}});
    it.entranced=true;
    Object.assign(it.b,{format:'feature',wind:5,trust:3,heat:2,sixBeat:true,production:'local',position:'centre'});
    if(mode==='circuit')it.b.circuitHeadline=date.headline;
    s.q=[it];s.qi=0;busy=false;showScreen('play');buildTimeline();show();finishTyping();
   },[caller,opp,mode]);
   const observe=()=>p.evaluate(()=>{
    const b=s.q[s.qi].b;return {phase:b?.phase,read:b&&comebackScouting(b),wind:b?.wind,heat:b?.heat,trust:b?.trust,delivered:b?.delivered,ground:b?.groundDrop,move:b?.last?.move,finish:b?.finish,valid:validState(s)};
   });
   const ready=()=>p.waitForSelector('#choices[data-call-deck=live] button[data-move]:visible');
   async function choose(key){
    const button=p.locator('#choices[data-call-deck=live] button[data-move='+key+']:visible');
    for(let i=0;i<5&&!(await button.count());i++){
     const more=p.locator('.live-calls-more:visible').last();
     if(!await more.count())throw Error(key+' not offered at '+JSON.stringify(await observe())+' — '+await p.locator('#choices').innerText());
     await more.click();
    }
    const rect=await button.boundingBox();assert.ok(rect&&rect.y>=0&&rect.y+rect.height<=height+1,JSON.stringify(rect));
    await button.click();
   }
   const outcomes=[];
   for (const route of [
    {caller:'bully',opp:'Rocco Steel',mode:'story',open:'rush',give:'cutoff',read:'planted',tell:/plants both boots/,response:'payoff-go-behind',follow:'ground-wrist-ride'},
    {caller:'bully',opp:'Rocco Steel',mode:'story',open:'lock',give:'cutoff',read:'planted',tell:/plants both boots/,response:'payoff-plant-go-home'},
    {caller:'veteran',opp:'Tex Wilde',mode:'circuit',open:'lock',give:'sell',read:'wrist',tell:/reaches for the wrist/,response:'wrist-payoff-ride'},
    {caller:'showboat',opp:'Dazza Blaze',mode:'story',open:'lock',give:'cutoff',read:'pose',tell:/lead the chant himself/,response:'payoff-share-rail'}
   ]){
    await seed(route.caller,route.opp,route.mode);
    await choose(route.open);await ready();
    let step=await observe();
    if(step.ground==='open'){await choose('ground-wrist-ride');await ready();}
    assert.equal((await observe()).phase,1);
    await choose(route.give);await ready();
    for(let i=0;i<8&&(await observe()).phase!==2;i++){
     const options=await p.evaluate(()=>boutOptions(s.q[s.qi].b).map(row=>row[0]));
     const key=['squeeze-slow','hope-reach','hope-flurry','cut-breathe','cut-stick','cut-rest','vet-cut'].find(k=>options.includes(k));
     assert.ok(key,JSON.stringify(options));await choose(key);await ready();
    }
    const before=await observe();assert.equal(before.read,route.read,JSON.stringify(before));
    assert.equal(before.valid,true,JSON.stringify({route,before}));
    assert.match(await p.locator('#matchPrompt').textContent(),route.tell);
    await choose(route.response);await ready();
    let after=await observe();assert.equal(after.valid,true);
    if(route.follow){assert.equal(after.ground,'open');await choose(route.follow);await ready();after=await observe();}
    if(route.response==='payoff-plant-go-home'){assert.equal(after.phase,3);assert.ok(after.wind>before.wind);}
    else assert.equal(after.delivered,true);
    if(after.phase===4){await choose('go-home');await ready();}
    assert.equal((await observe()).phase,3);
    await choose('safe-singles');
    assert.deepEqual(await p.evaluate(()=>[s.q[s.qi].b.finish,s.q[s.qi].b.last.result.won]),['loss',false]);
    await p.locator('#choices [data-primary=cont]').click();
    assert.equal(await p.evaluate(()=>s.q[s.qi].kind),'match');
    outcomes.push(route.read+' '+route.response);
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': four matches, bell to recap, '+outcomes.join('; ')+'.');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
