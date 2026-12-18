const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../bout.js'),'utf8')+
  '\nA={startBout,boutOptions,matchChoiceReadout,wrestleBeat,matchBodyBill};',ctx);
const A=ctx.A;
const setup=(patch={})=>({...A.startBout({body:75,caller:'bully',finish:'win'}),
  sixBeat:true,phase:2,format:'feature',opponentStyle:'rocco',wind:0,heat:3,trust:3,position:'centre',ring:'standard',...patch});
const move=(key,from,roll)=>{
 const b=structuredClone(from);
 assert.equal(A.wrestleBeat(b,key,{random:()=>roll}),true,key);
 return b;
};
for(const [caller,trust,wind,chance] of [['bully',3,0,50],['bully',3,1,50],['bully',3,2,35],
 ['showboat',2,0,35],['showboat',2,2,20],['showboat',3,0,0],['veteran',1,0,0]]){
 const before=setup({caller,trust,wind}), forecast=A.matchChoiceReadout(before,'wait-crowd');
 assert.equal(forecast.breatherChance,chance);
 const good=move('wait-crowd',before,.99), bad=move('wait-crowd',before,0);
 assert.equal(good.wind,wind+1);assert.equal(good.wear,0);
 assert.equal(bad.wear,chance?(wind<=1?3:2):0);
 assert.equal(forecast.body.max,bad.wear);assert.equal(forecast.body.min,0);
 if(chance){
   assert.equal(bad.last.npcAction,'slam');assert.equal(bad.wind,wind);
   assert.equal(bad.last.holdPhase,false);assert.equal(bad.finish,before.finish);
 } else assert.equal(bad.wind,wind+1);
}
assert.equal(move('wait-crowd',setup({wear:11}),0).wear,12,'Respect the save validator cap');
const protectedReset=move('audible',setup(),0);
assert.equal(protectedReset.wear,0);assert.ok(protectedReset.wind>0);
const ready=setup({wind:3,caller:'veteran'});
const slam=move('suplex',ready,0);
assert.deepEqual([slam.wind,slam.heat,slam.wear,slam.last.motion],[1,5,1,'slam']);
assert.equal(A.matchBodyBill(slam)-A.matchBodyBill(ready),1);
for(const patch of [{wind:1},{trust:2},{position:'ropes'},{regional:{back:6}},{restricted:true}])
 assert.ok(!A.boutOptions({...ready,...patch}).some(([key])=>key==='suplex'),JSON.stringify(patch));
console.log('Body damage, all breather odds, clean reset, save cap and suplex requirements verified.');

if(process.env.GAME_URL)(async()=>{
 const {chromium}=require('playwright');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 for(const [width,height] of [[1366,768],[1280,480]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  const seed=(wind,caller)=>page.evaluate(({wind,caller})=>{
   s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true});
   showScreen('play');buildTimeline();
   const it=makeBout({opp:'Rocco Steel',caller,finish:'win',venue:'bcw',ctx:{loc:'The hall'}});
   Object.assign(it.b,{phase:2,sixBeat:true,format:'feature',opponentStyle:'rocco',wind,heat:3,trust:3,position:'centre',ring:'standard'});
   s.q=[it];s.qi=0;s.mode='month';it.entranced=true;show();finishTyping();
  },{wind,caller});
  await seed(0,'bully');
  const card=async key=>{
   await page.evaluate(key=>{
    const root=$('choices'), button=root.querySelector('[data-move='+key+']');
    root.querySelector('.match-call-pages').reveal(button);
   },key);
   return page.locator('#choices .move-slide-card[data-current-call]');
  };
  assert.match(await (await card('wait-crowd')).textContent(),/50%: they slam you instead/);
  assert.match(await (await card('wait-crowd')).textContent(),/Up to −3 Body/);
  await seed(3,'veteran');
  const suplex=await card('suplex');
  assert.match(await suplex.textContent(),/snap suplex/i);
  assert.ok(await suplex.locator('[data-move-preview]').count());
  assert.ok(await page.evaluate(()=>{
   const root=$('choices'), choice=root.querySelector('[data-move=suplex]'), deck=root.querySelector('.match-call-pages');
   if(deck){deck.reveal(choice);root.querySelector('.move-slide-confirm').click();}else choice.click();
   return s.q[0].b.last?.move==='suplex';
  }));
  assert.equal(await page.locator('#boutArt').getAttribute('data-action-fx'),'slam');
  assert.equal(await page.locator('#boutArt[data-snap-suplex]').count(),1);
  assert.match(await page.locator('.ring-sfx').first().textContent(),/SUPLEX/);
  const k=await page.evaluate(()=>{
    const hit=(wind,turn=0,other=8)=>{
     const run=newKayfabe('merc',1);kayfabeAngle(run,'focus');kayfabeBell(run);run.active.opponent='rocco';
     Object.assign(run,{wind,turn,other,body:10,momentum:0});
     const forecast=kayfabeMovePreview(run,'recover');kayfabeCall(run,'recover');
     return [10-run.body,forecast.effects.map(e=>e.text)];
    };
    return [hit(0),hit(2),hit(0,1),hit(0,0,0)];
  });
  assert.deepEqual(k.map(x=>x[0]),[2,1,0,0]);
  assert.ok(k[0][1].includes('−2 Health')&&k[0][1].includes('Gassed: hit hurts more'));
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width+'×'+height+': visible risk card, selectable suplex and impact cue, Kayfabe Health preview.');
 }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
