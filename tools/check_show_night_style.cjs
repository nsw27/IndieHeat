const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[2048,1152],[1366,768],[1024,576],[720,540],[390,844],[360,640]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});page.setDefaultTimeout(6000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
   const stage=async(heat,drill=false)=>{
    await page.evaluate(({heat,drill})=>{
     s=freshState();s.name='Andrew';s.ringName='Bushido';s.babyfaceNamed=true;s.f.sheetLesson=true;
     s.scene=story.findIndex(sc=>sc.stage===3);s.stageSeen=3;
     $('nm').textContent=s.name;buildTimeline();
     const ctx={loc:'Kestrel Youth Hall',bg:'kestrelHall'};
     const it=makeBout({opp:'Shane Danger',caller:'showboat',finish:'win',venue:'pcyc',ctx,drill,tutorial:drill});
     it.b.heat=heat;s.q=[it];s.qi=0;show();
    },{heat,drill});
   };
   const call=async({mask=false,vague=false,rumble=false}={})=>{
    await page.evaluate(({mask,vague,rumble})=>{
     s=freshState();s.name='Andrew';s.ringName='Bushido';s.babyfaceNamed=true;s.f.sheetLesson=true;
     s.scene=story.findIndex(sc=>sc.stage===3);s.stageSeen=3;s.monthN=2;s.mon=200;
     s.mo={n:2,wk:0,offers:[],cal:[0,1,2,3].map(()=>({home:true})),played:0};
     const ctx={loc:'Kestrel Youth Hall',place:'Before the bell',bg:'kestrelHall'};
     const bout=makeBout({opp:'Shane Danger',caller:'showboat',finish:'win',venue:'pcyc',vague,ctx,w:0});
     if(mask) bout.b.mask=true;
     if(rumble) bout.b.format='rumble';
     s.q=[{t:'call',w:0,bout,fare:0,ctx}];s.qi=0;show();
    },{mask,vague,rumble});
   };
   for (const mask of [false,true]){
    await call({mask});
    const poster=page.locator('.match-preview');
    assert.equal(await poster.count(),1);
    await page.waitForFunction(()=>Array.from(document.querySelectorAll('.match-preview img')).length===2&&
     [...document.querySelectorAll('.match-preview img')].every(x=>x.complete&&x.naturalWidth>0));
    assert.match(await poster.locator('.recap-player img').getAttribute('src'),mask?/merc\/bust.png/:/Determined Bushido/);
    assert.equal(await poster.locator('.recap-opponent b').textContent(),'Shane Danger');
    assert.equal(await poster.locator('.recap-verdict').count(),0);
    const choices=page.getByRole('button',{name:/Walk through the match together/});
    assert.equal(await choices.count(),1);
    await choices.scrollIntoViewIfNeeded();
   }
   await call({rumble:true});assert.equal(await page.locator('.match-preview').count(),0);
   await call({vague:true});assert.equal(await page.locator('.match-preview').count(),0);
   for(const [heat,drill,mood] of [[1,false,'quiet'],[3,false,'warm'],[6,false,'roaring'],[5,true,'practice']]){
    await stage(heat,drill);const frame=page.locator('#ringFrame');assert.equal(await frame.getAttribute('data-show-mood'),mood);
    assert.ok(await frame.isVisible());
    const expectedGlow={quiet:.19,warm:.30,roaring:.46,practice:0}[mood];
    await page.waitForFunction(n=>Math.abs(parseFloat(getComputedStyle(document.querySelector('.bout-stage'),'::after').opacity)-n)<.001,expectedGlow);
    const current=await page.evaluate(()=>{
     const q=x=>document.querySelector(x),box=x=>q(x).getBoundingClientRect();
     return {glow:parseFloat(getComputedStyle(q('.bout-stage'),'::after').opacity),
       art:box('#boutArt').height,cameraY:box('#boutCamera').top,cameraB:box('#boutCamera').bottom,stepsB:box('#boutSteps').bottom,
       screen:box('#game').width,scroll:q('#game').scrollWidth};
    });
    assert.equal(current.glow,{quiet:.19,warm:.30,roaring:.46,practice:0}[mood]);
    assert.ok(current.art>=47 && current.stepsB<=height && current.cameraY>=0 && current.cameraB<=height,'ring and score stay visible');
    assert.ok(current.scroll<=current.screen+1,'no page overflow');
    if(!drill){
     const camera=page.locator('#boutCamera');const before=await camera.getAttribute('aria-pressed');
     await camera.click();assert.notEqual(await camera.getAttribute('aria-pressed'),before);
    }
   }
   assert.deepEqual(errors,[]);await page.close();console.log(width+'×'+height+': pre-bell billing, ring lighting, action choices, camera and compact layout passed.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
