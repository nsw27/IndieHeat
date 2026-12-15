const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height,reduced] of [[1366,768,false],[1024,576,true],[390,844,false]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href);
   await p.evaluate(()=>{
    s=freshState();
    Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(sc=>sc.stage===4),bod:80,ca:24});
    const it=makeBout({opp:'Rocco Steel',caller:'veteran',finish:'loss',venue:'bcw',ctx:{loc:'Redgum',place:'In the ring',bg:'shed'}});
    Object.assign(it.b,{phase:0,wind:6,trust:4,heat:4,format:'feature',sixBeat:true,ring:'standard'});
    s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
   });
   const line=sel=>p.locator(sel).evaluate(el=>getComputedStyle(el).display);
   const exchange=phase=>p.evaluate(phase=>{
    const it=s.q[s.qi];Object.assign(it.b,{phase,wind:6,trust:4,last:null});
    renderBout(it);finishTyping();
   },phase);
   const shot=async name=>{if(process.env.SHOTS&&width===1366)await p.screenshot({path:'/tmp/Indie-Heat-'+name+'.png'});};
   async function impactTest(move,fx,trail){
    await p.locator('[data-move="'+move+'"]').click();
    if(move==='slam')await p.getByRole('button',{name:'Continue without timing'}).click();
    await p.waitForFunction(fx=>$('boutArt').dataset.actionFx===fx,fx);
    assert.equal(await line(trail),reduced?'none':'inline');
    if(!reduced){
     const timing=await p.evaluate(({fx,trail})=>{
      const root=$('boutArt'), prec=root.querySelector(trail), hit=root.querySelector('.fx-'+fx);
      const delay=el=>el.getAnimations()[0].effect.getTiming().delay;
      return [delay(prec),delay(hit),Number($('ringFrame').style.getPropertyValue('--move-contact').replace('s',''))*1000];
     },{fx,trail});
     assert.equal(timing[1],timing[2]);
     assert.equal(Math.round(timing[0]-timing[1]),fx==='slam'?70:-140);
     await p.waitForFunction(fx=>Number(getComputedStyle(document.querySelector('.fx-'+fx)).opacity)>.7,fx);
     await shot(fx==='slam'?'canvas-impact':'dropkick-impact');
    }
   }
   await impactTest('rush','dropkick','.fx-kick-anticipation');
   await exchange(2);
   await impactTest('slam','slam','.fx-canvas-dust');
   await exchange(4);
   await p.locator('[data-move="give-two"]').click();
   await p.getByRole('button',{name:'Start the count'}).click();
   await p.waitForFunction(()=>document.querySelector('.nearfall-beat')?.dataset.count==='2');
   assert.equal(await p.locator('.nearfall-word').textContent(),'TWO!');
   assert.equal(await p.locator('#pinCount span').nth(1).textContent(),'TWO!');
   await shot('near-fall-two');
   await p.waitForFunction(()=>s.q[s.qi]?.b?.last?.motion==='near-you');
   await exchange(3);
   assert.equal(await p.evaluate(()=>{const b=s.q[s.qi].b;return wrestleBeat(b,'booked')&&b.last.result.won;}),false);
   assert.deepEqual(errors,[]);
   await p.close();
   console.log(width+'×'+height+': contact, near-fall cue and booked loss'+(reduced?' with reduced motion':''));
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
