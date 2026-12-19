const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try {
  for(const [width,height] of [[1366,768],[1280,480]]){
   const context=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   const results=await p.evaluate(()=>{
    const base=()=>({...startBout({body:83,finish:'loss',caller:'veteran'}),phase:2,sixBeat:true,format:'feature',
      matchThread:'wrist',payoffLoop:true,groundDropEnabled:true,bushidoGear:true,position:'centre',heat:3,wind:3,trust:2});
    const advance=(b,key)=>{
     const offered=boutOptions(b).some(row=>row[0]===key);
     if(!offered)throw Error('Missing '+key);
     const quote=matchChoiceReadout(b,key);
     const before=[b.wind,b.trust,b.heat];
     if(!wrestleBeat(b,key,{random:()=>.97}))throw Error('Cannot call '+key);
     return {quote,actual:[b.wind-before[0],b.trust-before[1],b.heat-before[2]],last:b.last};
    };
    const shared={...base(),ringTrade:'shared',production:'camera'}, selfish={...base(),ringTrade:'took',production:'camera'};
    const cooperation=advance(shared,'payoff-wrist').actual;
    const reset=advance(selfish,'payoff-ground').actual;
    const attack=base(), power=advance(attack,'payoff-push'), afterPower=attack.groundDrop;
    attack.last=null;
    const menu=boutOptions(attack).map(row=>row[0]);
    const elbow=advance({...attack},'ground-elbow-drop').actual;
    const backed={...attack,wind:0}, ridden={...attack,wind:0}, pulled={...attack,wind:3};
    const low=boutOptions(ridden).map(row=>row[0]);
    const breath=advance(backed,'ground-back-off').actual;
    const wrist=advance(ridden,'ground-wrist-ride').actual;
    const drag=advance(pulled,'ground-centre-cover');
    const dragged=[pulled.position,drag.actual[0],drag.last.result,drag.last.motion,pulled.finish];
    const staged=base();staged.position='centre';staged.groundDrop='open';
    const cover=advance(staged,'ground-press-cover');
    return {cooperation,reset,power,afterPower,menu,elbow,breath,wrist,low,dragged,positions:[backed.position,ridden.position],coverResult:cover.last.result,booked:staged.finish};
   });
   assert.deepEqual(results.cooperation,[0,1,1]);
   assert.deepEqual(results.reset,[1,2,-1]);
   assert.equal(results.power.quote.next,'ground-follow-up');
   assert.equal(results.afterPower,'open');
   assert.ok(results.menu.includes('ground-elbow-drop')&&results.menu.includes('ground-back-off'));
   assert.ok(!results.menu.includes('ground-press-cover'),'Near the ropes, do not offer a pin they can immediately break');
   assert.ok(results.elbow[1]>0&&results.breath[0]>0);
   assert.deepEqual(results.low,['ground-wrist-ride','ground-back-off'],'Out of breath still gives two different choices');
   assert.deepEqual(results.positions,['ropes','centre']);
   assert.equal(results.wrist[0],1);assert.equal(results.wrist[2],0);
   assert.equal(results.breath[0],2);assert.equal(results.breath[2],-1);
   assert.deepEqual(results.dragged,['centre',-2,null,'near-opp','loss']);
   assert.equal(results.coverResult,null,'A quick two does not change the booked winner');
   assert.equal(results.booked,'loss');
   const route=await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,bod:85,stageSeen:4});
    const cfg={tag:true,venue:'widebay',win:true,foundingTagTitle:true};
    const values={};
    for(const key of ['none','ternhavenStreamDecoy','ternhavenStreamWorked']){
      delete s.f.ternhavenStreamDecoy;delete s.f.ternhavenStreamWorked;
      if(key!=='none')s.f[key]=true;
      const b=genPost(cfg,{loc:'Ternhaven'}).find(it=>it.t==='bout').b;
      values[key]=[b.trust,b.heat,b.finish,b.awardCard];
    }
    return values;
   });
   const [baseTrust,baseCrowd]=route.none;
   assert.deepEqual(route.ternhavenStreamDecoy,[baseTrust+1,baseCrowd,'win','tag']);
   assert.deepEqual(route.ternhavenStreamWorked,[baseTrust,baseCrowd+2,'win','tag']);
   await p.evaluate(()=>{
    s=freshState();const index=story.findIndex(sc=>sc.stage===4);
    Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,mon:160,bod:85,stageSeen:4,scene:index,step:0});
    const it=makeBout({opp:'Cal Mercer',caller:'veteran',finish:'loss',venue:'bcw',ctx:{loc:'Club show',place:'In the ring',bg:'hall'}});
    Object.assign(it.b,{format:'feature',phase:2,sixBeat:true,wind:4,trust:3,ropeRunEnabled:true,reboundRun:'incoming',bushidoGear:true});
    if(!it.b.groundDropEnabled)throw Error('There is no downed Cal cel');
    if(!wrestleBeat(it.b,'rebound-clothesline',{random:()=>.97}) || it.b.groundDrop!=='open')throw Error('Follow-up failed');
    s.q=[it];s.qi=0;
    showScreen('play');buildTimeline();save();show();
   });
   await p.reload();await p.locator('#contBtn').click();
   await p.getByRole('button',{name:'Choose a follow-up'}).click();
   const follow=await p.evaluate(()=>[s.q[s.qi].b.phase,s.q[s.qi].b.groundDrop,s.q[s.qi].b.finish]);
   assert.deepEqual(follow,[2,'open','loss']);
   assert.ok(await p.locator('#choices button[data-move=ground-press-cover]').count());
   assert.ok(await p.locator('#choices button[data-move=ground-back-off]').count());
   // Play both knockdowns in one match. The opening shouldn't consume the comeback.
   await p.evaluate(()=>{
    const b=s.q[s.qi].b;
    Object.assign(b,{phase:0,groundDrop:'open',position:'ropes',wind:3,heat:4,trust:2});
    renderQ();finishTyping();
   });
   async function pick(key){
    const deck=p.locator('.match-call-pages');
    if(await deck.count()){
     await p.evaluate(key=>$('choices').querySelector('.match-call-pages').reveal($('choices').querySelector('button[data-move='+key+']')),key);
     await p.locator('.move-slide-confirm').click();
    }else await p.locator('#choices button[data-move='+key+']').click();
   }
   const next=()=>p.locator('#choices button[data-primary=cont]').click();
   await pick('ground-wrist-ride');
   assert.deepEqual(await p.evaluate(()=>{const b=s.q[s.qi].b;return [b.last.move,b.position,b.wind,validState(s)];}),['ground-wrist-ride','centre',4,true]);
   await next();
   assert.deepEqual(await p.evaluate(()=>[s.q[s.qi].b.phase,s.q[s.qi].b.groundDrop]),[1,undefined]);
   await p.evaluate(()=>{
    const b=s.q[s.qi].b;
    Object.assign(b,{phase:2,position:'centre',wind:6,heat:2,trust:3,reboundRun:'incoming'});
    renderQ();finishTyping();
   });
   await pick('rebound-dropkick');
   await p.getByRole('button',{name:'Choose a follow-up'}).click();
   await pick('ground-centre-cover');
   assert.deepEqual(await p.evaluate(()=>{const b=s.q[s.qi].b;return [b.last.move,b.last.motion,b.last.result,b.finish,validState(s)];}),['ground-centre-cover','near-opp',null,'loss',true]);
   await next();
   await pick('safe-singles');
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.last.result.won),false);
   const tv=await p.evaluate(()=>{
    openKayfabe();const run=kayfabeRun=newKayfabe('merc',0);
    const choices=kayfabeAngleKeys(run);if(choices.length)kayfabeAngle(run,choices[0]);
    if(!kayfabeBell(run))throw Error('Cannot ring bell');
    Object.assign(run,{other:2,wind:3,momentum:2,position:'ropes',theirDamage:{ribs:0,legs:0,shoulder:0}});
    renderKayfabe();
    const options=kayfabeChoices(run), free={...run,wind:0}, quick=JSON.parse(JSON.stringify(run)), throwDown=JSON.parse(JSON.stringify(run));
    kayfabeCall(quick,'centre');const prediction=kayfabeMovePreview(run,'suplex');kayfabeCall(throwDown,'suplex');kayfabeCall(free,'pin');
    return {options,fullWind:kayfabeChoices({...run,wind:5}),quick:[quick.other,quick.wind,quick.position],thrown:[throwDown.other,throwDown.wind,throwDown.position],
      free:[free.other,free.wind,free.position],prediction:prediction.effects.map(row=>row.text)};
   });
   assert.ok(tv.options.includes('centre')&&tv.options.includes('suplex')&&tv.options.includes('pin')&&!tv.fullWind.includes('pin'));
   assert.deepEqual(tv.quick,[2,2,'centre']);
   assert.deepEqual(tv.thrown,[0,1,'centre']);
   assert.deepEqual(tv.free,[3,1,'centre']);
   assert.ok(tv.prediction.includes('−2 Stamina') && !tv.prediction.includes('Pin available in centre'));
   const screen=p.locator('#ktvControls [data-move=suplex]');
   const box=await screen.boundingBox();assert.ok(box&&box.y>=0&&box.y+box.height<=height+1,JSON.stringify(box));
   await screen.click();assert.equal(await p.evaluate(()=>kayfabeRun.other),0);
   assert.deepEqual(errors,[]);
   await context.close();
   console.log(width+'×'+height+': earlier calls change the comeback, knockdowns branch, and the rope escape has real choices.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
