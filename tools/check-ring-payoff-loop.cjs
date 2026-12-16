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
   const setup=(fields={})=>p.evaluate(fields=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:80,sk:8,stageSeen:3});
    s.scene=story.findIndex(x=>x.stage===3);
    const it=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'win',venue:'country',w:2,
       ctx:{loc:'Local hall',place:'In the ring',bg:'hall'}});
    Object.assign(it.b,{phase:0,format:'feature',ring:'standard',wind:5,heat:1,trust:2,...fields});
    s.q=[it];s.qi=0;showScreen('play');updateBars();buildTimeline();renderQ();finishTyping();save();
    return it.b.payoffLoop && validBout(it);
   },fields);
   const call=key=>p.locator('#choices button[data-move="'+key+'"]');
   const spot=key=>p.locator('.in-ring-targets button[data-target="'+key+'"]');
   const next=()=>p.locator('#choices button[data-primary=cont]').click();
   const state=()=>p.evaluate(()=>{
     const b=s.q[s.qi].b;return {phase:b.phase,wear:b.wear,trust:b.trust,wind:b.wind,heat:b.heat,motion:b.last?.motion,thread:b.matchThread,
      position:b.position,finish:b.finish,result:b.last?.result?.won,saved:!!loadSave()};
   });
   async function headToComeback(open){
    assert.equal(await setup(),true);
    assert.match(await call(open).textContent(),/Sets up an? |Starts a chant/);
    await chooseMove(p,open);await next();
    await p.evaluate(()=>{
      const it=s.q[s.qi],b=it.b;
      // Pass the middle using real calls; free up test time without crossing a UI clock.
      for(const picks of [['sell'],['hope-reach','hope-flurry','squeeze-slow','squeeze-ok'],['cut-rest']]){
        const key=picks.find(k=>boutOptions(b).some(([choice])=>k===choice));
        if(!key)throw Error('Missing '+picks+' in '+b.phase);
        if(!wrestleBeat(b,key))throw Error('Did not resolve '+key);
        b.phase=nextBoutPhase(b);b.last=null;
      }
      renderQ();save();
    });
    assert.equal((await state()).phase,2);
    const rects=await p.locator('.in-ring-targets button').evaluateAll(els=>els.map(e=>{
      const r=e.getBoundingClientRect();
      const unblocked=e.contains(document.elementFromPoint(r.left+4,r.top+r.height/2)) &&
        e.contains(document.elementFromPoint(r.right-4,r.top+r.height/2));
      return [r.x,r.y,r.right,r.bottom,unblocked];
    }));
    assert.equal(rects.length,3);
    await p.screenshot({path:'/tmp/ih-ring-payoff-'+width+'-'+open+'.png'});
    for(const [x,y,right,bottom,unblocked] of rects)assert.ok(unblocked&&x>=0&&y>=0&&right<=width+1&&bottom<=height+1,'ring control must fit without the phase rail over it');
   }
   await headToComeback('lock');
   assert.equal((await state()).thread,'wrist');
   await p.reload({waitUntil:'domcontentloaded'});
   await p.evaluate(()=>{s=loadSave();showScreen('play');updateBars();buildTimeline();renderQ();finishTyping();});
   await spot('payoff-wrist').waitFor();
   const wrist=await state();
   await spot('payoff-wrist').click();
   assert.deepEqual(await state(),wrist,'Ring hotspot is a preview');
   await confirmMove(p);
   assert.deepEqual(Object.assign({},await state(),{saved:true}),{...wrist,heat:Math.min(6,wrist.heat+1),wind:wrist.wind-1,
       trust:Math.min(4,wrist.trust+1),position:'centre',motion:'lock',saved:true});
   await next();assert.equal((await state()).phase,4,'The escape is not a pin and leaves the separate near-fall phase');
   await chooseMove(p,'go-home');await next();assert.equal((await state()).phase,3);
   await chooseMove(p,'safe-singles');
   assert.equal((await state()).result,true);
   await headToComeback('rush');
   assert.equal((await state()).thread,'ropes');
   await p.evaluate(()=>{s.q[s.qi].b.wind=3;renderQ();});
   const rope=await state();
   await spot('payoff-ropes').click();await confirmMove(p);
   let b=await state();
   assert.equal(b.position,'ropes');assert.equal(b.wear,rope.wear+1);assert.equal(b.wind,rope.wind-2);
   await headToComeback('play');
   assert.equal((await state()).thread,'crowd');
   await p.evaluate(()=>{const b=s.q[s.qi].b;b.wind=0;b.heat=3;renderQ();});
   assert.equal(await spot('payoff-crowd').getAttribute('aria-disabled'),'true');
   assert.equal(await spot('payoff-ground').getAttribute('aria-disabled'),'false');
   await p.keyboard.press('3');
   await expectVisible(p.locator('#choices .move-slide-confirm:not(:disabled)'));
   await confirmMove(p);
   b=await state();
   assert.equal(b.wind,1);assert.equal(b.heat,2);assert.equal(b.motion,'reset');
   await setup({phase:2,matchThread:'crowd',heat:3});
   await spot('payoff-crowd').click();await confirmMove(p);
   assert.equal((await state()).heat,6);
   assert.equal((await state()).finish,'win');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': three different payoffs, opener persists on reload, true finish, readable controls and zero-stamina exit');
   await p.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function expectVisible(locator){await locator.waitFor({state:'visible'});}
