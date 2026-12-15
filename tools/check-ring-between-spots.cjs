const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [gear,width,height,reduced] of [['bushido',1366,768,false],['merc',1024,576,false],['bushido',1024,576,true]]) {
   const p=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'});
   p.setDefaultTimeout(8000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url);
   await p.evaluate(gear=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',mercName:'Merc',babyfaceNamed:true,stageSeen:3,
      scene:story.findIndex(row=>row.stage===3),bod:63,sk:4,rp:38,ca:17});
    const it=makeBout({opp:'Shane Danger',caller:'showboat',finish:'loss',venue:'pcyc',
      ctx:{loc:'Kestrel Youth Hall',place:'Before the bell',bg:'show'}});
    Object.assign(it.b,{mask:gear==='merc',wind:4,bushidoGear:true});
    s.q=[it];s.qi=0;buildTimeline();updateBars();showScreen('play');show();finishTyping();
   },gear);
   const ring=p.locator('#boutArt'), result=p.locator('#boutResultArt');
   await p.waitForFunction(gear=>['ready','kneel'].every(key=>matchPoseReady[gear+'-'+key]?.aspect>0),gear);
   assert.equal(await ring.getAttribute('data-ring-life'),'circle');
   assert.equal(await p.locator('#boutBushido').evaluate(el=>getComputedStyle(el).animationName),reduced?'none':'ring-feel-out');
   const stage=async(motion,move,phase=1)=>p.evaluate(({motion,move,phase})=>{
    const it=s.q[s.qi];Object.assign(it.b,{phase,last:{motion,move,text:'Stay with the call.',heatBefore:it.b.heat,trustBefore:it.b.trust,windBefore:it.b.wind}});
    renderBout(it,true);finishTyping();
   },{motion,move,phase});
   await stage('reset','audible');
   assert.equal(await ring.getAttribute('data-ring-life'),'reset');
   assert.equal(await p.locator('#paintedOpponent').evaluate(el=>getComputedStyle(el).animationName),reduced?'none':'ring-give-space');
   await stage('bump','sell');
   if(reduced) {
    assert.equal(await ring.getAttribute('data-get-up'),null);
    assert.equal(await p.evaluate(()=>ringRecovery),null);
   }else{
    await p.locator('#boutArt[data-bump-down=true]').waitFor();
    await p.locator('#boutArt[data-get-up=bump]').waitFor();
    assert.match(await result.getAttribute('href'),new RegExp(gear+'-kneel\\.webp$'));
    assert.equal(await p.locator('#boutBushido').evaluate(el=>getComputedStyle(el).display),'none');
    assert.equal(await result.evaluate(i=>+i.getAttribute('y') + +i.getAttribute('height')),143);
    if(gear==='bushido'&&process.env.RING_SHOT) await p.screenshot({path:'/tmp/ih-bushido-knee-test.png'});
    await p.locator('#boutArt[data-get-up]').waitFor({state:'hidden'});
    assert.equal(await ring.getAttribute('data-result-pose'),null);
    await stage('near-you','give-two',4);
    await p.locator('#boutArt[data-cover-state=escape]').waitFor();
    await p.locator('#boutArt[data-get-up=kickout]').waitFor();
    assert.equal(await p.locator('#choices button').first().isEnabled(),true,'get-up does not extend the input lock');
    await stage('reset','audible');
    assert.equal(await ring.getAttribute('data-get-up'),null);
    await p.waitForTimeout(540);
    assert.equal(await ring.getAttribute('data-result-pose'),null,'stale recovery never overwrites a later beat');
   }
   assert.deepEqual(errors,[]);
   console.log(gear,width+'×'+height,reduced?'reduced motion':'grounded mat to knee, then stand; near fall and fast input verified');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
