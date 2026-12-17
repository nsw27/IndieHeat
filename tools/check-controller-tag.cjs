/* This drives the real control loop via a standard Gamepad API fixture. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 for(const [width,height] of [[1366,768],[1280,480]]){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--renderer-process-limit=1','--single-process']});
  try{
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   page.setDefaultTimeout(7000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{
    const pad={index:0,connected:true,mapping:'standard',axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
    window.testPad=pad;
    Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
   });
   await page.route("**/*",r=>r.request().resourceType()==="image"?r.fulfill({contentType:"image/gif",body:Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7","base64")}):r.continue());
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   async function press(button){
    await page.evaluate(i=>testPad.buttons[i].pressed=true,button);
    await page.waitForTimeout(109);
    await page.evaluate(i=>testPad.buttons[i].pressed=false,button);
    await page.waitForTimeout(45);
   }
   async function seed(){
    await page.evaluate(()=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(r=>r.stage===5),stageSeen:5});
     s.f.sheetLesson=true;showScreen('play');buildTimeline();updateBars();preloadMatchPoses();
     const it=makeBout({opp:'Ternhaven Challengers',caller:'veteran',finish:'loss',venue:'bcw',ctx:{loc:'Tag challenge',place:'Comeback',bg:'show'}});
     Object.assign(it.b,{phase:2,wind:5,trust:3,heat:2,sixBeat:true,bushidoGear:true});
     startTag(it.b,3,'signal');it.b.tag.wind=5;it.b.tag.legal='johnny';
     s.q=[it];s.qi=0;renderQ();
     document.querySelector('.match-call-pages').reveal(document.querySelector('[data-move="pair-hot"]'));
    });
    await page.locator('.move-slide-confirm').waitFor();
    await page.waitForTimeout(950);
    await page.locator('.move-slide-confirm').focus();
    assert.equal(await page.locator('.move-slide-confirm').evaluate(e=>document.activeElement===e),true);
   }
   await seed();
   await press(0);
   await page.locator('.hot-tag-beat[data-stage=read]').waitFor();
   await press(1);
   await page.locator('.move-slide-confirm').waitFor();
   assert.equal(await page.locator('#careerNotebook').evaluate(el=>el.open),false,'Back from the tag setup should not open Pause');
   assert.equal(await page.locator('.hot-tag-beat').count(),0);
   assert.equal(await page.evaluate(()=>s.q[s.qi].b.last),null,'Backing out must not spend a move');
   await press(0);
   await page.locator('.hot-tag-beat[data-stage=read]').waitFor();
   await press(15);
   const focused=await page.evaluate(()=>document.activeElement.textContent);
   assert.match(focused,/^Timed tag/);
   await press(0);
   await page.locator('.hot-tag-beat[data-stage=ready]').waitFor();
   await press(0);
   await page.waitForFunction(()=>s.q[s.qi].b.last?.move==='pair-hot');
   assert.deepEqual(await page.evaluate(()=>{const b=s.q[s.qi].b;return [b.heat,b.tag.legal,!!b.tag.hotRun];}),[5,'you',true]);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': Gamepad API navigation, back from unopened tag, on-cue tag and momentum result passed.');
  }finally{await browser.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
