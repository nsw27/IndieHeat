const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [mode,width,height] of [['story',1366,768],['circuit',1280,480]].filter(([mode])=>!process.env.ONLY_MODE || mode===process.env.ONLY_MODE)){
   const p=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(9000);
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast&live-match',{waitUntil:'domcontentloaded'});
   const seed=(finish)=>p.evaluate(([finish,mode])=>{
    $('careerNotebook').close();
    if(mode==='circuit')startCircuitRun('Sam','Bushido','original');
    else {s=freshState();Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(sc=>sc.stage===4)});}
    Object.assign(s,{mon:300,bod:90,sk:10,mode:'month'});
    const date=mode==='circuit'?Array.from({length:10},(_,i)=>circuitHeadline(i+2,s)).find(o=>o.format==='feature'&&SHOW_CARDS[o.v].production==='local'):
      {id:'ring',v:'bcw',w:1,name:'Redgum show'};
    if(mode==='circuit')s.monthN=date.headline;
    const w=date.w;
    s.mo={n:s.monthN||1,offers:[date],notices:[],picked:[date.id],cal:[{},{},{},{}],played:1};s.mo.cal[w].show=date.id;
    const it=makeBout({opp:'Tex Wilde',caller:'veteran',finish,venue:date.v,w,ctx:{loc:date.name,place:'In the ring',bg:'hall'}});
    it.entranced=true;
    Object.assign(it.b,{phase:4,format:'feature',wind:5,trust:2,heat:2,sixBeat:true,production:'local',position:'centre'});
    if(mode==='circuit')it.b.circuitHeadline=date.headline;
    const fresh=()=>structuredClone(it.b);
    const exclusions=[
      {production:'curfew'},{production:'camera'},{position:'ropes'},{finishSwerve:true},{awardCard:'tag'},{restricted:true},{drill:true},{wind:1}
    ];
    if(exclusions.some(fields=>canEarnKickoutScramble(Object.assign(fresh(),fields))))throw Error('An authored or ineligible situation qualified');
    s.q=[it];s.qi=0;busy=false;showScreen('play');buildTimeline();show();finishTyping();save();
   },[finish,mode]);
   const visible=(k)=>p.locator('#choices[data-call-deck=live] button[data-move='+k+']:visible');
   async function choose(key){
    const button=visible(key);
    for(let i=0;i<5&&!(await button.count());i++){
     const more=p.locator('.live-calls-more:visible').last();
     if(!(await more.count()))throw Error(key+' missing: '+await p.locator('#choices').innerText());
     await more.click();
    }
    const rect=await button.boundingBox();
    assert.ok(rect&&rect.y>=0&&rect.y+rect.height<=height+1,JSON.stringify(rect));
    await button.click();
   }
   const has=(k)=>p.evaluate(k=>boutOptions(s.q[s.qi].b).some(([key])=>key===k),k);
   const phase=()=>p.waitForFunction(()=>s.q[s.qi].b?.phase===3 && !s.q[s.qi].b.last);
   for(const [finish,quality,pick] of [['win','hit','scramble-cradle'],['loss','hit','scramble-cradle'],['loss','early','safe-singles'],['win','hit','scramble-wrist']]){
    await seed(finish);await choose('give-two');
    await p.locator('.nearfall-hit').waitFor();
    assert.match(await p.locator('.nearfall-status').textContent(),/opens a counter/);
    await p.evaluate(quality=>new Promise((resolve,reject)=>{
     const beat=document.querySelector('.nearfall-beat'),btn=beat.querySelector('.nearfall-hit');
     const timer=setTimeout(()=>{observer.disconnect();reject(Error('No count cue'));},6000);
     const observer=new MutationObserver(()=>{
      if(beat.dataset.count!==(quality==='hit'?'2':'1'))return;
      if(quality==='hit' && beat.dataset.live!=='true')return;
      observer.disconnect();clearTimeout(timer);btn.click();resolve();
     });
     observer.observe(beat,{attributes:true});btn.click();
    }),quality);
    await phase();
    assert.equal(await has('scramble-cradle'),quality==='hit');
    assert.equal(await has('scramble-wrist'),quality==='hit');
    assert.equal(await has('safe-singles'),true);
    assert.equal(await p.evaluate(()=>validState(s)),true);
    if(quality==='hit'){
     assert.match(await p.locator('#matchPrompt').textContent(),/still have the arm/);
     await p.reload({waitUntil:'domcontentloaded'});
     if(mode==='circuit'){
      await p.locator('#circuitBtn').click();await p.locator('#resumeCircuit').click();
     }else await p.locator('#contBtn').click();
     await phase();assert.equal(await has(pick),true);
     const arena=await p.locator('#boutArt').boundingBox();
     assert.ok(arena&&arena.height>=60,JSON.stringify(arena));
    }
    if(pick==='scramble-wrist'){
     const before=await p.evaluate(()=>s.q[s.qi].b.wind);
     await choose(pick);await phase();
     assert.equal(await p.evaluate(()=>s.q[s.qi].b.wind),before+1);
     assert.equal(await has('scramble-wrist'),false);
     assert.equal(await has(mode==='circuit'?'roster-signature':'bushido-360'),true);
     await choose('safe-singles');
    }else if(pick==='scramble-cradle'&&finish==='loss'){
     await choose(pick);await phase();
     assert.equal(await has('scramble-cradle'),false);
     assert.equal(await p.evaluate(()=>s.q[s.qi].b.comebackStandout),true);
     await choose('safe-singles');
    }else await choose(pick);
    assert.deepEqual(await p.evaluate(()=>{const b=s.q[s.qi].b;return [b.finish,b.last.result.won,b.last.result.changedFinish||false,validState(s)];}),
     [finish,finish==='win',false,true]);
    await p.locator('#choices [data-primary=cont]').click();
    assert.equal(await p.evaluate(()=>s.q[s.qi].kind),'match');
   }
   assert.deepEqual(errors,[]);
   await p.close();console.log(mode+' '+width+'×'+height+': on-time and early kick-outs, genuine roll-through pin, booked loss stays a loss, wrist recovery, live cards and save/load.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
