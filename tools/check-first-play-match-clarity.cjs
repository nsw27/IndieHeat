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
   const card=k=>p.locator('#choices button[data-move="'+k+'"]');
   const next=()=>p.locator('#choices button[data-primary=cont]').click();
   const job=()=>p.locator('#matchJob').innerText();
   async function fit(){
    const result=await p.evaluate(()=>Array.from(document.querySelectorAll('#choices[data-call-deck=quick] button[data-move]:not([hidden]),#matchJob:not([hidden])')).map(el=>{
      const r=el.getBoundingClientRect();
      const x=r.left+r.width/2,y=r.top+r.height/2;
      return {label:el.getAttribute('aria-label')||el.textContent, fits:r.top>=0 && r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1&&el.contains(document.elementFromPoint(x,y)),bottom:r.bottom,height:innerHeight};
    }));
    assert.ok(result.length>1,JSON.stringify(result));assert.ok(result.every(x=>x.fits),JSON.stringify(result));
   }
   assert.ok(await setup('gabe'));
   assert.match(await job(),/let Gabe win/);
   await fit();
   assert.equal(await p.locator('#choices button[data-move]:visible').count(),3);
   assert.match(await p.locator('#ringCue').innerText(),/GABE: NOW!/);
   assert.equal(await p.evaluate(()=>{
     const r=$('boutScore').getBoundingClientRect(), phases=[...$('boutSteps').children];
     return phases.every(phase=>{const box=phase.getBoundingClientRect();return box.left>=r.left-1 && box.right<=r.right+1 && box.bottom<=r.bottom+1;});
   }),true,'The phase rail fits, including Finish');
   await p.screenshot({path:'/tmp/ih-gabe-clarity-'+width+'.png'});
   await card(width===1024?'gabe-reset':'gabe-catch').click();
   const beat=await p.evaluate(()=>s.q[s.qi].b.last);
   assert.equal(beat.result,null);
   assert.equal(beat.motion,width===1024?'lock':'strike');
   await next();
   await card('go-home').click();await next();
   const cover=card('safe-singles');
   if(!(await cover.isVisible()))await p.getByRole('button',{name:/More calls/}).click();
   await cover.click();await next();
   assert.match(await p.locator('.recap-verdict').innerText(),/Loss by pinfall/i);
   assert.match(await p.locator('.recap-job').innerText(),/Job done.*Gabe gets the pin/i);
   await setup('dense'); await fit();
   const before=await p.locator('#choices button[data-move]:visible').evaluateAll(els=>els.map(x=>x.dataset.move));
   assert.equal(before.length,3);
   const more=p.getByRole('button',{name:/More calls/});
   assert.ok(await more.isVisible());
   await more.click();await fit();
   const after=await p.locator('#choices button[data-move]:visible').evaluateAll(els=>els.map(x=>x.dataset.move));
   assert.ok(after.length&&after.every(k=>!before.includes(k)));
   await p.getByRole('button',{name:'Details',exact:true}).click();
   assert.equal(await p.locator('#choices').getAttribute('data-call-deck'),'full');
   await setup('crimson');await fit();
   await setup('merc',{format:'sprint'});await fit();
   await setup('changed');await card('swerve-witness').click();await next();
   assert.match(await p.locator('.recap-job').innerText(),/Opponent broke the agreement/i);
   assert.doesNotMatch(await p.locator('.recap-job').innerText(),/job done/i);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': Gabe’s cue and booked loss, visible paged choices, Crimson and Merc fit, stolen result is not credited');
   await p.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
