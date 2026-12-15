const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const mode of ['comeback','near','birthday','boos','quiet']){
   const reduced=mode==='birthday', width=reduced?1024:1366, height=reduced?576:768;
   const p=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(url);
   const resolved=await p.evaluate(mode=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:3,
      scene:story.findIndex(row=>row.stage===3),bod:63,sk:4,rp:38,ca:17});
    const party=mode==='birthday';
    const it=makeBout({opp:'Shane Danger',caller:'showboat',finish:'loss',venue:party?'party':'pcyc',
      ctx:{loc:'Show',place:'Before the bell',bg:'show'}});
    const common={wind:5,trust:2,heat:3,bushidoGear:true};
    const setup={comeback:[{phase:2,trust:1,reelAgenda:true,reelPlan:'trade',reelDelivered:false},'reel-take-back'],
      near:[{phase:4},'give-two'],boos:[{phase:1,mask:true,heelLed:true,heelCharacter:true,heelSupport:1,heelCued:false},'heel-heat-shortcut'],birthday:[{phase:0,carny:'party'},'party-high-five'],
      quiet:[{phase:0,heat:0},'lock']}[mode];
    Object.assign(it.b,common,setup[0]);s.q=[it];s.qi=0;buildTimeline();updateBars();showScreen('play');show();finishTyping();
    if(!wrestleBeat(it.b,setup[1]))throw Error('expected playable call '+setup[1]);
    renderBout(it,true);finishTyping();
    return {gain:it.b.heat-it.b.last.heatBefore,finish:it.b.finish,startHidden:$('crowdInsert').hidden};
   },mode);
   assert.equal(resolved.finish,'loss');
   const insert=p.locator('#crowdInsert'), controls=p.locator('#choices button').first();
   assert.equal(resolved.startHidden,true,'do not show before the action');
   if(mode==='near') {
    await p.locator('#pinCount:not([hidden])').waitFor();
    assert.equal(await insert.isVisible(),false,'never enter the frame during the count');
   }
   if(mode==='quiet'){
    await p.waitForTimeout(850);
    assert.equal(await insert.isVisible(),false);
   }else{
    await insert.waitFor({state:'visible',timeout:8000});
    await p.waitForFunction(()=>$('crowdInsert').querySelector('img').naturalWidth>0);
    assert.equal(await p.locator('#pinCount').isVisible(),false);
    assert.equal(await insert.getAttribute('data-scene'),mode==='boos'?'boos':reduced?'birthday':'front-row');
    assert.equal(await insert.getAttribute('data-call'),mode==='boos'?'boo':mode==='near'?'two':'rally');
    assert.equal(await controls.isEnabled(),true);
    assert.equal(await insert.evaluate(x=>getComputedStyle(x).pointerEvents),'none');
    assert.equal(await insert.evaluate(x=>getComputedStyle(x).animationName),reduced?'none':'front-row-cut');
    const ring=await p.locator('.bout-stage').boundingBox(),pop=await insert.boundingBox();
    assert.ok(pop.x>=ring.x+ring.width*.74 && pop.y>=ring.y+ring.height*.53,'only the lower-right corner');
    if(mode==='boos')assert.equal(await insert.locator('figcaption').textContent(),'BOOO!');
    if(process.env.CAPTURE_CROWD && mode==='boos'){
     await p.waitForTimeout(265);
     await p.screenshot({path:process.env.CAPTURE_CROWD});
    }
    if(mode==='near')await insert.waitFor({state:'hidden',timeout:2500});
    await controls.click();
    assert.equal(await insert.isVisible(),false,'a quick next call clears the insert');
   }
   assert.deepEqual(errors,[]);
   console.log(mode,width+'×'+height, 'crowd timing and placement verified; finish unchanged');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
