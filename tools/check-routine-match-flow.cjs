const {previewMove,confirmMove,chooseMove}=require('./move-picker-test.cjs');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:1024,height:576},reducedMotion:'no-preference'});
  p.setDefaultTimeout(10000);await p.goto(url);
  const setup=patch=>p.evaluate(patch=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,bod:75,stageSeen:5});
    s.scene=story.findIndex(sc=>sc.stage===5);
    const it=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'country',w:1,ctx:{loc:'Match',place:'Ringside',bg:'hall'}});
    Object.assign(it.b,{wind:4,trust:3,heat:3,phase:1,format:'sprint',ring:'standard',...patch});
    s.q=[it];s.qi=0;showScreen('play');updateBars();buildTimeline();renderQ();finishTyping();
  },patch);
  const choose=k=>chooseMove(p,k);
  const read=()=>p.evaluate(()=>({phase:s.q[s.qi].b.phase,last:s.q[s.qi].b.last?.move,has:!!loadSave()}));
  await setup({});
  await choose('turn-centre');
  await p.locator('#previousExchange:not([hidden])').waitFor();
  assert.deepEqual(await read(),{phase:3,last:undefined,has:true});
  assert.match(await p.locator('#previousExchange summary').innerText(),/Back in centre ring/);
  await p.locator('#previousExchange summary').click();
  assert.match(await p.locator('#previousExchange p').innerText(),/follows you into the middle/);
  await choose('safe-singles');
  assert.match((await read()).last,/safe-singles/);
  await p.waitForTimeout(3000);
  assert.equal((await read()).phase,3,'The pin result waits for the player');
  assert.equal(await p.getByRole('button',{name:'Hold to read'}).count(),0);
  assert.deepEqual(await p.evaluate(()=>{
   const b=s.q[s.qi].b, base={move:'go-home',motion:'reset',wearBefore:b.wear};
   const dry={...b,last:null,phase:4,finishSwerve:null};
   return [
     ordinaryQuickExchange(dry,base),
     ordinaryQuickExchange(dry,{...base,moveStrain:{back:1}}),
     ordinaryQuickExchange(dry,{...base,motion:'near-opp'}),
     ordinaryQuickExchange({...dry,storySpot:'torch'},base),
     ordinaryQuickExchange({...dry,wear:dry.wear+2},base),
     ordinaryQuickExchange(dry,{...base,result:{won:true}}),
     ordinaryQuickExchange({...dry,finishSwerve:true},base)
   ];
  }),[true,false,false,false,false,false,false]);
  await setup({});
  await choose('turn-centre');
  await p.getByRole('button',{name:'Hold to read'}).click();
  await p.waitForTimeout(3100);
  assert.equal((await read()).phase,1);
  assert.equal((await read()).last,'turn-centre');
  await p.locator('#choices button[data-primary=cont]').click();
  assert.equal((await read()).phase,3);
  console.log('Routine handoff and saved receipt; hold-to-read, wear, pins and story beats retain stops');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
