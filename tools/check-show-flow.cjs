const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [width,height] of [[1366,768],[1280,480]]){
  const p=await b.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.stack));
  p.setDefaultTimeout(8000);
  await p.addInitScript(()=>{Math.random=()=>.91;});
  await p.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
  const init=()=>p.evaluate(()=>{
   window.seedCall=(circuit=false,special=false)=>{
    if(circuit){
     startCircuitRun('Sam','Test','original');s.monthN=2;
    }else{s=freshState();Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(sc=>sc.stage===4),stageSeen:4,monthN:2});}
    Object.assign(s,{mode:'month',mon:300,bod:80,sk:5,rp:30});
    const date=circuit?circuitHeadline(s.monthN,s):{id:'o0',v:'bcw',w:0,name:'Redgum local',vague:false};
    const w=date.w,fare=dueFare(date);
    s.mo={n:s.monthN,offers:[date],notices:[],cal:[{},{},{},{}],picked:[date.id],played:0};s.mo.cal[w].show=date.id;
    const ctx={loc:date.name,place:'Before the bell',bg:'hall'};
    const it=makeBout({opp:'Rocco Steel',caller:'bully',finish:'win',venue:date.v,w,ctx});
    Object.assign(it.b,{format:'feature',position:'centre',bushidoGear:true,production:SHOW_CARDS[date.v].production});
    if(circuit)it.b.circuitHeadline=date.headline;
    if(special)it.b.politics='finish';
    if(!circuit){const k=entranceMicKey(it);if(k)s.f[micFlag(k,false)]=true;}
    s.q=[{t:'call',w,ctx,bout:it,history:null,fare}];s.qi=0;busy=false;showScreen('play');buildTimeline();show();finishTyping();
    return {fare,pay:date.pay,venue:date.v};
   };
   window.agendaCall=(kind='cutoff',history=null)=>{
    // Find a real generated headline and opponent without overriding either.
    startCircuitRun('Sam','Test','original');
    const opp=kind==='reel'?'Shane Danger':'Rocco Steel';
    for(let seed=1;seed<=100;seed++)for(let month=2;month<12;month++){
     s.circuit.seed=seed;
     const date=circuitHeadline(month,s),w=date.w;
     if((date.format!=null && !['standard','feature'].includes(date.format)) ||
        !(kind==='reel'?['camera','walkup']:['local','community']).includes(SHOW_CARDS[date.v].production))continue;
     const pool=bookingOpponentPool(s,date.v);
     if(!pool.includes(opp))continue;
     Object.assign(s,{mode:'month',monthN:month,mon:300,bod:80,sk:5,rp:18});
     s.peers=history?{[opp]:history}:{};
     s.mo={n:month,offers:[date],notices:[],cal:[{},{},{},{}],picked:[date.id],played:0};s.mo.cal[w].show=date.id;
     const call=genShow(w).find(q=>q.t==='call');
     if(call?.bout.opp!==opp || call.bout.b.politics || call.bout.b.liberty)continue;
     s.q=[call];s.qi=0;busy=false;showScreen('play');buildTimeline();show();finishTyping();
     return {opp,fare:dueFare(date),pay:date.pay,cut:!!call.bout.b.heelCut,reel:!!call.bout.b.reelAgenda};
    }
    throw Error('No actual headline booking for '+kind);
   };
  });
  const call=k=>p.locator('[data-show-approach='+k+']');
  const opening=()=>p.evaluate(()=>({type:s.q[s.qi]?.t,mon:s.mon,skill:s.sk,played:s.mo.played,b:s.q[s.qi]?.b,valid:validState(s)}));
  const next=()=>p.locator('#choices [data-primary=cont]').click();
  async function move(key){
   await p.evaluate(key=>{
    const box=$('choices'),target=box.querySelector('button[data-move='+key+']:not([data-locked])');
    if(!target)throw Error('No '+key+' in '+box.innerText);
    if(box.querySelector('.match-call-pages'))box.querySelector('.match-call-pages').reveal(target);
   },key);
   const paged=p.locator('.move-slide-confirm');
   if(await paged.count())await paged.click();else await p.locator('#choices [data-move='+key+']').click();
  }
  await init();
  const classic=await p.evaluate(()=>seedCall());
  await call('talk').click();
  const start=await opening();
  assert.deepEqual([start.type,start.mon,start.skill,start.played,start.valid],['bout',300-classic.fare,6,1,true]);
  await p.reload();await p.locator('#contBtn').click();assert.equal((await opening()).mon,start.mon);
  await p.evaluate(()=>{s.q[s.qi].b.phase=3;renderQ();finishTyping();});
  await move('safe-singles');await next();
  const afterStory=await p.evaluate(()=>s.q.slice(s.qi));
  assert.equal(afterStory[0].kind,'match');
  assert.ok(afterStory.some(it=>it.t==='pay')&&afterStory.some(it=>it.t==='backstage'));
  assert.ok(!afterStory.some(it=>it.ctx?.place==='Ringside · After the bell'),'Generic duplicate reactions remained');
  await init();
  await p.evaluate(()=>seedCall(false,true));
  await call('do-finish').click();
  assert.equal(await p.evaluate(()=>s.q[s.qi].t),'res','Disputed finish response should remain');

  const friendly=await p.evaluate(()=>agendaCall('cutoff','trusted'));
  assert.equal(friendly.cut,false,'Established trusted partner should not cut on this repeat');
  const angles=['talk','check','fire','circuit-heel'];
  for(const angle of angles){
   const circuit=await p.evaluate(()=>agendaCall());
   assert.equal(circuit.cut,true,'Opponent should have his agenda before player input');
   assert.equal(await call('circuit-selfish').count(),0);
   assert.match(await p.locator('#dialogue').textContent(),/agree on one comeback/);
   await call(angle).click();
   if((await opening()).type==='res')await next();
   if(await p.evaluate(()=>s.q[s.qi].t)==='circuit-mic')
    await p.evaluate(()=>{s.q.splice(s.qi,1);renderQ();finishTyping();save();});
   const annual=await opening();
   assert.deepEqual([annual.type,annual.mon,annual.played,annual.b.heelCut,annual.valid],['bout',300-circuit.fare,1,true,true]);
   assert.equal(await p.evaluate(opp=>s.peers[opp],circuit.opp),undefined,'Preparation must not create the feud');
   if(angle==='talk'){await p.reload();await p.locator('#circuitBtn').click();await p.locator('#resumeCircuit').click();assert.equal((await opening()).b.heelCut,true);await init();}
   await p.evaluate(()=>{Object.assign(s.q[s.qi].b,{phase:2,wind:4,heat:4});renderQ();finishTyping();});
   assert.match(await p.locator('#choices').textContent(),/Accept the short match/);
   await move(angle==='talk'?'call-comeback':'concede-cut');await next();
   const response=await opening();
   assert.equal(response.b.cutoffState,angle==='talk'?'recovered':'conceded');
   assert.equal(response.b.phase,angle==='talk'&&response.b.format==='feature'?4:3);
   if(response.b.phase===4){await move('go-home');await next();}
   await move('safe-singles');await next();
   assert.deepEqual(await p.evaluate(()=>[s.q[s.qi].kind,s.q[s.qi].real.mon,s.q.slice(s.qi).filter(x=>x.kind==='env').length]),['match',circuit.pay,0]);
  }
  const reel=await p.evaluate(()=>agendaCall('reel'));
  assert.deepEqual([reel.cut,reel.reel],[false,true]);
  assert.match(await p.locator('#dialogue').textContent(),/runs through the moves he wants for his reel/);
  await call('reel-trade').click();
  await next();
  if(await p.evaluate(()=>s.q[s.qi].t)==='circuit-mic')
   await p.evaluate(()=>{s.q.splice(s.qi,1);renderQ();finishTyping();save();});
  assert.equal((await opening()).valid,true);
  await p.evaluate(()=>{Object.assign(s.q[s.qi].b,{phase:2,wind:4,heat:4,trust:3});renderQ();finishTyping();});
  await move('trade-his-reel');
  assert.equal((await opening()).b.reelDelivered,'trade');

  // Keep the opening as a distinct show and keep the Invisible Man
  // exhibition on the way into episode three.
  await p.evaluate(()=>{
   openKayfabe();kayfabeRun=newKayfabe('merc',0);
   kayfabeRun.round=2;kayfabeRun.backstage={shot:kayfabeBackstageScenes(kayfabeRun).length,after:false};
   renderKayfabe();
  });
  const heel=p.locator('#ktvControls button').filter({hasText:/Dare them to boo/});
  await heel.click();await p.waitForSelector('#ktvContent[data-episode=match]');
  assert.deepEqual(await p.evaluate(()=>[kayfabeRun.wind,kayfabeRun.momentum,kayfabeRun.angles[2],kayfabeRun.turn]),[3,2,'heel',0]);
  assert.match(await p.locator('.ktv-callout').textContent(),/At the bell/);
  await p.evaluate(()=>{openKayfabe();kayfabeRun=newKayfabe('merc',0);kayfabeRun.round=0;renderKayfabe();});
  await p.locator('#ktvControls button').filter({hasText:/Dare them to boo/}).click();
  assert.ok(await p.getByRole('button',{name:'Start match',exact:true}).isVisible());
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height+': Story direct prep, retained pay and backstage choices; Circuit pays once, opponents initiate cutoff and reel disputes; Kayfabe angle to bell, premiere intact.');
  await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
