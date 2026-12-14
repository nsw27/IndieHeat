const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height,reduced] of [[1024,576,false],[390,844,false],[360,640,false],[1024,576,true],[390,844,true],[360,640,true]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'});
   p.setDefaultTimeout(8000);
   const errs=[];p.on('pageerror',e=>errs.push(e.message));
   await p.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href);
   async function init(caller,wind,trust,heat=4){
    await p.evaluate(({caller,wind,trust,heat})=>{
     s=freshState(); const scene=story.findIndex(x=>x.stage===4);
     Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene,mon:175,bod:75,ca:23});
     const opp={veteran:'Tex Wilde',bully:'Rocco Steel',showboat:'Shane Danger'}[caller];
     const it=makeBout({opp,caller,finish:'loss',venue:'bcw',ctx:{loc:'Redgum',place:'Ring',bg:'shed'}});
     Object.assign(it.b,{phase:2,heat,wind,trust,position:'centre',format:'feature',ring:'standard'});
     s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
    },{caller,wind,trust,heat});
   }
   const move=k=>p.locator('[data-move="'+k+'"]');
   const state=()=>p.evaluate(()=>{const b=s.q[0].b;return [b.wind,b.trust,b.heat,b.wear,b.last?.motion,b.last?.result];});
   const motion=()=>p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1);
   async function slam(){
    await p.waitForFunction(()=>$('oppGlow').dataset.ready==='true' && matchPoseReady.slam);
    await move('slam').click(); await p.getByRole('button',{name:'Continue without timing'}).click();
    await p.waitForFunction(()=>s.q[0].b.last);
   }
   await init('veteran',6,3); await slam();
   assert.deepEqual(await state(),[3,3,6,0,'slam',null]);
   const fall=await p.evaluate(reduced=>{
    const art=$('boutArt'), opp=$('paintedOpponent'), fall=$('slamOpponent'), cut=fall.querySelector('.slam-fall'), floor=fall.querySelector('.slam-ground');
    const stance=opp.getAnimations().find(a=>a.animationName==='slam-stance-swap');
    if(reduced)return {visible:getComputedStyle(fall).display!=='none',stance:!!stance};
    const actor=cut.getAnimations().find(a=>a.animationName==='slam-flat-fall');
    const contact=floor.getAnimations().find(a=>a.animationName==='slam-ground');
    for(const a of [stance,actor,contact])a.pause();
    const at=t=>{
     for(const a of [stance,actor,contact])a.currentTime=t;
     return [Number(getComputedStyle(opp).opacity),Number(getComputedStyle(cut).opacity),Number(getComputedStyle(floor).opacity)];
    };
    const early=at(10), rise=at(275), hit=at(400), end=at(1030);
    return {visible:getComputedStyle(fall).display!=='none',early,rise,hit,end,
      camera:art.viewBox.baseVal.height,
      contactY:Number(fall.getAttribute('transform').match(/ (\d+)/)[1])};
   },reduced);
   if(reduced)assert.deepEqual(fall,{visible:false,stance:false});
   else {
    assert.equal(fall.visible,true);
    assert.deepEqual(fall.early,[1,0,0]); assert.deepEqual(fall.end,[1,0,0]);
    assert.equal(fall.rise[0],0); assert.equal(fall.rise[1],1); assert.ok(fall.rise[2]<.2);
    assert.equal(fall.hit[1],1); assert.ok(fall.hit[2]>.6);
    assert.ok([123,125].includes(fall.contactY));
   }
   if(process.env.CAPTURE && width===1024 && !reduced){
    await p.evaluate(()=>{for(const a of $('ringFrame').getAnimations({subtree:true})){a.pause();a.currentTime=430;}});
    await p.screenshot({path:process.env.CAPTURE});
   }
   assert.ok(await motion());
   await init('bully',6,3);
   assert.match(await p.locator('#matchPrompt').textContent(),/won’t help/);
   assert.match(await move('slam').textContent(),/2 Body later/);
   await slam(); assert.deepEqual(await state(),[3,3,6,2,'slam',null]);
   await init('bully',1,1);
   assert.equal(await move('slam').getAttribute('aria-disabled'),'true');
   await move('steady-comeback').click();
   assert.deepEqual(await state(),[1,2,5,0,'strike',null]);
   await init('showboat',4,3,3);
   assert.match(await move('catch-showboat').textContent(),/losing the spotlight/);
   await move('catch-showboat').click();
   assert.deepEqual(await state(),[3,2,6,0,'strike',null]);
   await p.reload();
   await p.locator('#contBtn').click();
   assert.deepEqual(await state(),[3,2,6,0,'strike',null]);
   await p.getByRole('button',{name:'Next exchange'}).click();
   await p.evaluate(()=>{const b=s.q[0].b;b.phase=3;b.last=null;b.position='centre';renderQ();});
   await move('booked').click();
   await p.getByRole('button',{name:'Continue without timing'}).click();
   await p.waitForFunction(()=>s.q[0].b.last?.result);
   assert.equal(await p.evaluate(()=>s.q[0].b.last.result.won),false);
   for(const heat of [1,4]){
    await init('showboat',4,3,heat); assert.equal(await move('catch-showboat').count(),0);
   }
   assert.deepEqual(errs,[]); console.log(width+'×'+height+(reduced?' reduced':'')+': lift, canvas contact, three opponent reads, save/reload and agreed finish');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
