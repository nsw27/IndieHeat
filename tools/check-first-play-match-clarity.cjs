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
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});p.setDefaultTimeout(10000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url+'?fast');
   const setup=(mode,patch={})=>p.evaluate(({mode,patch})=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,bod:78,sk:22,stageSeen:5});
    s.scene=story.findIndex(x=>x.stage===5);
    const [opp,venue,caller,flag]={
      gabe:['Gabe Ward','pcyc','veteran',{hallAudition:true}],
      dense:['Tex Wilde','country','veteran',{ropeRunEnabled:true}],
      crimson:['Crimson Star','awf','veteran',{storySpot:'torch'}],
      merc:['Tex Wilde','awf','veteran',{mask:true,storySpot:'recoveryHeel'}],
      changed:['Tex Wilde','country','veteran',{ropeRunEnabled:true,finishSwerve:true}]
    }[mode];
    const it=makeBout({opp,venue,caller,finish:mode==='changed'||mode==='crimson'?'win':'loss',...(mode==='changed'?{w:2}:{}),ctx:{loc:'Playtest',place:'Ringside',bg:'show'}});
    Object.assign(it.b,{phase:mode==='changed'?3:mode==='crimson'||mode==='merc'?0:2,format:'feature',wind:4,heat:3,trust:mode==='changed'?1:3,position:'centre',ring:'standard',...flag,...patch});
    s.q=[it];s.qi=0;showScreen('play');updateBars();buildTimeline();renderQ();finishTyping();save();
    return validBout(it);
   },{mode,patch});
   const choose=k=>chooseMove(p,k);
   const next=()=>p.locator('#choices button[data-primary=cont]').click();
   const job=()=>p.locator('#matchJob').innerText();
   async function fit(){
    const result=await p.evaluate(()=>Array.from(document.querySelectorAll('#choices[data-call-deck=carousel] .move-slide-card:not([hidden]),#choices .move-slide-confirm:not(:disabled),#matchJob:not([hidden])')).map(el=>{
      const r=el.getBoundingClientRect();
      const x=r.left+r.width/2,y=r.top+r.height/2;
      return {label:el.getAttribute('aria-label')||el.textContent, fits:r.top>=0 && r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1&&el.contains(document.elementFromPoint(x,y)),bottom:r.bottom,height:innerHeight};
    }));
    assert.ok(result.length>1,JSON.stringify(result));assert.ok(result.every(x=>x.fits),JSON.stringify(result));
   }
   assert.ok(await setup('gabe'));
   assert.match(await job(),/let Gabe win/);
   await fit();
   assert.equal(await p.locator('#choices .move-slide-card:visible').count(),1);
   assert.match(await p.locator('#ringCue').innerText(),/GABE: NOW!/);
   assert.equal(await p.evaluate(()=>{
     const r=$('boutScore').getBoundingClientRect(), phases=[...$('boutSteps').children];
     return phases.every(phase=>{const box=phase.getBoundingClientRect();return box.left>=r.left-1 && box.right<=r.right+1 && box.bottom<=r.bottom+1;});
   }),true,'The phase rail fits, including Finish');
   await p.screenshot({path:'/tmp/ih-gabe-clarity-'+width+'.png'});
   await choose(width===1024?'gabe-reset':'gabe-catch');
   const beat=await p.evaluate(()=>s.q[s.qi].b.last);
   assert.equal(beat.result,null);
   assert.equal(beat.motion,width===1024?'lock':'strike');
   await next();
   await choose('go-home');await next();
   await choose('safe-singles');await next();
   assert.match(await p.locator('.recap-verdict').innerText(),/Loss by pinfall/i);
   assert.match(await p.locator('.recap-job').innerText(),/Job done.*Gabe gets the pin/i);
   await setup('dense'); await fit();
   const preview=p.locator('#choices .move-slide-card:visible');
   assert.equal(await preview.count(),1);
   const before=await preview.getAttribute('aria-label');
   await p.getByRole('button',{name:'Next move',exact:true}).click();await fit();
   assert.notEqual(await preview.getAttribute('aria-label'),before);
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.last),null,'Browsing must not commit');
   await p.keyboard.press('ArrowLeft');
   assert.equal(await preview.getAttribute('aria-label'),before);
   assert.equal(await p.locator('#boutHeat').locator('..').locator('.stat-blocks i').count(),6);
   assert.ok(await p.locator('#boutHeat').locator('..').locator('.stat-blocks').isVisible());
   await p.evaluate(()=>{
     const it=makeBout({opp:'Gabe Ward',caller:'veteran',finish:'win',drill:true,ctx:{loc:'Training',place:'Practice',bg:'trainingHall'}});
     s.q=[it];s.qi=0;showScreen('play');buildTimeline();renderQ();finishTyping();
   });
   await fit();
   assert.match(await p.locator('#boutCrowdLabel').textContent(),/Watching the drill/);
   assert.ok(await p.locator('#boutHeat').locator('..').locator('.stat-blocks').isVisible());
   await setup('crimson');await fit();
   await setup('merc',{format:'sprint'});await fit();
   await setup('changed');await choose('swerve-witness');await next();
   assert.match(await p.locator('.recap-job').innerText(),/Opponent broke the agreement/i);
   assert.doesNotMatch(await p.locator('.recap-job').innerText(),/job done/i);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': Gabe’s cue and booked loss, shared move picker and Crowd meter, Crimson and Merc fit, stolen result is not credited');
   await p.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
