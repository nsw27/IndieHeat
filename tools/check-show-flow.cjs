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

  const circuit=await p.evaluate(()=>seedCall(true));
  await call('circuit-selfish').click();
  // A genuine mic segment remains a choice; skip its test fixture only
  // after proving it is still present, rather than a generic prep receipt.
  if(await p.evaluate(()=>s.q[s.qi].t)==='circuit-mic'){
   await p.evaluate(()=>{s.q.splice(s.qi,1);renderQ();finishTyping();});
  }
  const annual=await opening();
  assert.deepEqual([annual.type,annual.mon,annual.played,annual.b.circuitPersona],['bout',300-circuit.fare,1,'selfish']);
  assert.equal(await p.evaluate(()=>s.peers['Rocco Steel']),'overruled');
  // Confirm that the shared pressure resolver can act on a normal Circuit
  // card in a non-camera/curfew house, independent of the seed's venue.
  assert.deepEqual(await p.evaluate(()=>{
   const card={...s.q[s.qi].b,circuitHeadline:3,phase:2,production:'local',politics:null,liberty:false};
   card.heelCut=circuitShortchangesComeback(card);
   return [card.heelCut,boutOptions(card).some(([key])=>key==='call-comeback')];
  }),[true,true]);
  await p.evaluate(()=>{s.q[s.qi].b.phase=3;renderQ();finishTyping();});
  await move('safe-singles');await next();
  assert.deepEqual(await p.evaluate(()=>[s.q[s.qi].kind,s.q[s.qi].real.mon,s.q.slice(s.qi).filter(x=>x.kind==='env').length]),['match',circuit.pay,0]);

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
  console.log(width+'×'+height+': Story direct prep, retained pay and backstage choices; Circuit pays once on recap and keeps pressure; Kayfabe angle to bell, premiere intact.');
  await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
