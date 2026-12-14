const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  p.setDefaultTimeout(9000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
  for(const [fits,hit,method,pay,opening] of [[2,false,'pointer',1,false],[0,false,'button',0,false],[3,true,'both',6,true]]){
   await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Ari',ringName:'Bushido',bod:75,ca:9,mon:250,monthN:4,
      stageSeen:5,scene:story.findIndex(x=>x.stage===5),mode:'month'});
    s.mo={n:4,wk:0,stage:5,offers:[],picked:[],played:0,cal:[{gap:'promo'},{},{},{}]};
    s.q=genGap('promo',0);s.qi=0;show();finishTyping();save();
   });
   await p.getByRole('button',{name:'Do it straight. No jokes.'}).click();
   for(let n=0;n<3;n++){
    await p.locator('.promo-line').first().waitFor();
    await p.evaluate(({n,good})=>{
      const option=PROMO_TAKES.serious.lines[n][good?0:1];
      [...document.querySelectorAll('.promo-line')].find(b=>b.textContent.includes(option)).click();
    },{n,good:n<fits});
    const scored=await p.evaluate(async ({hit,method,n})=>{
      const panel=document.querySelector('.promo-timing .timing-beat'),track=panel.querySelector('.timing-track'),action=panel.querySelector('.timing-hit');
      const pressBar=()=>track.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,button:0}));
      const pressBtn=()=>action.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,cancelable:true,key:' '}));
      if(method==='pointer')pressBar();else action.click();
      if(!hit){if(method==='pointer')pressBar();else action.click();return panel.dataset.result;}
      await new Promise(done=>{
       function test(){
        if(!panel.hasAttribute('data-hit-window')){requestAnimationFrame(test);return;}
        if(n%2===0)pressBar();else pressBtn();
        done();
       }
       requestAnimationFrame(test);
      });
      const needle=Number.parseFloat(panel.querySelector('.timing-marker').style.left);
      const zone=panel.querySelector('.timing-zone');
      const lo=Number.parseFloat(zone.style.left),hi=lo+Number.parseFloat(zone.style.width);
      if(needle<lo-.01||needle>hi+.01)throw Error('Scored marker not in gold');
      return panel.dataset.result;
    },{hit,method,n});
    assert.equal(scored,hit?'hit':'miss');
   }
   await p.getByRole('button',{name:'Post the video'}).waitFor();
   assert.match(await p.locator('.promo-rewards').textContent(),new RegExp(pay ? '\\+'+pay+' Crowd Appeal':'No Crowd Appeal gained'));
   await p.getByRole('button',{name:'Post the video'}).click();
   assert.deepEqual(await p.evaluate(()=>[s.ca,s.q[0].real.ca,matchPrepFor(s.mo.cal,1).promo]),[9+pay,pay,opening]);
   await p.reload();await p.locator('#contBtn').click();
   assert.equal(await p.evaluate(()=>s.ca),9+pay,'reopening did not pay again');
  }
  assert.deepEqual(errors,[]);
  console.log('Pointer bar and keyboard hit the displayed gold; rough +1, failed +0, clean +6; opening crowd and save verified.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
