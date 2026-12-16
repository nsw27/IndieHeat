const {previewMove,confirmMove,chooseMove}=require('./move-picker-test.cjs');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[1024,576]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(12000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url+'?fast');
   const setup=(name,fields={})=>p.evaluate(({name,fields})=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:80,sk:8,stageSeen:5});
    s.scene=story.findIndex(x=>x.stage===5);
    const [opp,caller,venue,phase]={shane:['Shane Danger','showboat','bcw',2],declan:['Cleric Declan','veteran','tntInter',1],rocco:['Rocco Steel','bully','bcw',1],bully:['Brayden “The Bull” Hart','bully','bcw',1]}[name];
    const it=makeBout({opp,caller,finish:'win',venue,...(name==='declan'?{}:{w:1}),
      ctx:{loc:'Playtest',place:'In the ring',bg:'hall'}});
    Object.assign(it.b,{phase,format:'feature',ring:'standard',wind:4,heat:3,trust:2,position:'centre',...fields});
    s.q=[it];s.qi=0;showScreen('play');updateBars();buildTimeline();renderQ();finishTyping();save();
    return {valid:validBout(it),live:it.b.liveRingTactics===true};
   },{name,fields});
   const button=k=>p.locator('#choices button[data-move="'+k+'"]');
   async function fits(el) {
    const box=await el.boundingBox();
    assert.ok(box&&box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,'Action must fit the window');
   }
   const act=async k=>{await previewMove(p,k);await fits(p.locator('#choices .move-slide-confirm'));await confirmMove(p);};
   const next=()=>p.locator('#choices button[data-primary=cont]').click();
   const prompt=()=>p.locator('#matchPrompt').innerText();
   const state=()=>p.evaluate(()=>{
     const it=s.q[s.qi], b=it.b;return {heat:b.heat,wind:b.wind,trust:b.trust,wear:b.wear,phase:b.phase,position:b.position,
     finish:b.finish,last:b.last?.move,declan:b.declanRepeat,rocco:b.roccoCutRing,saved:!!parseSave(localStorage.getItem(SAVE_KEY))};
   });
   assert.deepEqual(await setup('shane'),{valid:true,live:true});
   await act('shane-steal-focus');
   await fits(p.getByRole('button',{name:'Watch Shane'}));
   await p.evaluate(()=>{
    const panel=document.querySelector('.shane-turn');
    const observer=new MutationObserver(()=>{
     if(panel.dataset.tell!=='open')return;
     observer.disconnect();
     panel.querySelector('.timing-hit').click();
    });
    observer.observe(panel,{attributes:true,attributeFilter:['data-tell']});
   });
   await p.getByRole('button',{name:'Watch Shane'}).click();
   await p.locator('#choices button[data-primary=cont]').waitFor();
   assert.equal((await state()).heat,6);assert.equal((await state()).trust,1);
   await setup('shane');
   await act('shane-steal-focus');
   await p.getByRole('button',{name:'Watch Shane'}).click();
   await p.getByRole('button',{name:'Take the opening'}).click();
   await p.locator('#choices button[data-primary=cont]').waitFor();
   assert.equal((await state()).heat,2);assert.equal((await state()).position,'corner');
   await setup('shane');
   await act('shane-steal-focus');
   await p.getByRole('button',{name:'Take a steady opening'}).click();
   assert.equal((await state()).heat,4);
   console.log(width+'×'+height+': Shane’s real turn, early read and steady route');
   assert.deepEqual(await setup('declan'),{valid:true,live:true});
   await act('declan-yield-finish');
   let b=await state();
   assert.equal(b.wear,2);assert.equal(b.declan,'pending');assert.ok(b.saved);
   await p.reload({waitUntil:'domcontentloaded'});
   await p.evaluate(()=>{
     const restored=loadSave();
     if(!restored) throw Error('Could not resume Declan’s in-progress pressure from the save');
     s=restored;showScreen('play');updateBars();buildTimeline();renderQ();finishTyping();
   });
   assert.equal((await state()).declan,'pending');
   await next();
   assert.match(await prompt(),/another lift/);
   const routesAtZero=await p.evaluate(()=>{
     const b={...s.q[s.qi].b,wind:0};
     return boutOptions(b).map(([key])=>key);
   });
   assert.deepEqual(routesAtZero,['declan-break']);
   await act('declan-break');
   b=await state();
   assert.equal(b.wear,2);assert.equal(b.position,'ropes');assert.equal(b.declan,'spent');assert.ok(b.saved);
   await next();
   assert.equal(await button('declan-break').count(),0);
   await setup('declan',{storySpot:'ash'});
   assert.equal(await button('declan-give').count(),0);
   console.log(width+'×'+height+': giving Declan the first lift costs wear and creates a one-time rope escape');
   assert.deepEqual(await setup('rocco'),{valid:true,live:true});
   const routes=await p.evaluate(()=>{
    const it=s.q[s.qi], b=it.b;
    const raw=JSON.parse(JSON.stringify(b)); delete raw.last;
    const normal={...raw,phase:2};
    const read=()=>({matchOptions:boutOptions(it.b).map(x=>x[0]),valid:validBout(it)});
    const got=wrestleBeat(b,'ropes',{delivery:{kind:'rope',quality:'hit'}});
    const watched=b.roccoCutRing;
    Object.assign(b,{last:null,phase:2,wind:4,heat:3,trust:2});
    return {got,watched,...read(),normal:boutOptions(normal).map(x=>x[0])};
   });
   assert.equal(routes.got,true);assert.equal(routes.watched,'pending');assert.ok(routes.valid);
   assert.deepEqual(await p.evaluate(()=>boutOptions({...s.q[s.qi].b,wind:0}).map(([key])=>key)),['rocco-talk']);
   assert.deepEqual(routes.matchOptions,['rocco-switch','rocco-talk','rocco-stand']);
   assert.ok(!routes.normal.includes('rocco-stand'));
   await p.evaluate(()=>renderQ());
   assert.match(await prompt(),/remembers where you went/);
   await act(width===1024?'rocco-talk':'rocco-switch');
   b=await state();assert.equal(b.wear,0);assert.equal(b.rocco,'spent');assert.equal(b.finish,'win');assert.ok(b.saved);
   assert.equal(b.position,width===1024?'ropes':'centre');
   assert.deepEqual(await setup('bully',{phase:2,roccoCutRing:'pending'}),{valid:true,live:true});
   assert.match(await prompt(),/^He remembers/);
   assert.equal(await button('rocco-switch').count(),1);
   assert.deepEqual(await setup('bully',{phase:2,roccoCutRing:'pending',liberty:true}),{valid:true,live:true});
   assert.equal(await button('rocco-switch').count(),0);
   assert.deepEqual(errors,[]);
   await p.screenshot({path:'/tmp/ih-rocco-tactics-'+width+'.png'});
   await p.close();
   console.log(width+'×'+height+': Rocco cuts off a repeated escape; actual response changes ring position');
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
