const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
 const browser = await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  const page = await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  await page.goto(process.env.GAME_URL);
  for (const [name,rep,bumps,film] of [
    [/Take every bump/, 15,126,false],
    [/Sit out the extra rounds/,9,24,false],
    [/Film a few reps/,10,42,true]
  ]){
   await page.evaluate(()=>{
    s=freshState();s.name='Ari';s.ringName='North';s.babyfaceNamed=true;
    s.scene=story.findIndex(sc=>sc.loc==='The Bumps');s.stageSeen=story[s.scene].stage;s.step=story[s.scene].steps.findIndex(st=>st.label==='How hard do you train?');
    s.f.yardLesson_pressure=true; // Start at the decision, after the separate pressure drill.
    buildTimeline();showScreen('play');show();finishTyping();
   });
   await page.getByRole('button',{name}).click();
   const actual=await page.evaluate(()=>[s.rp,s.bumpCount,!!s.f.reviewedTrainingTape]);
   assert.deepEqual(actual,[rep,bumps,film]);
   await page.reload();
   await page.locator('#contBtn').click();
   assert.deepEqual(await page.evaluate(()=>[s.rp,s.bumpCount,!!s.f.reviewedTrainingTape]),actual);
   await page.evaluate(()=>{
    const it=makeBout({opp:'Training Partner',caller:'veteran',finish:'loss',drill:true,tutorial:true,ctx:{loc:'Practice',bg:'trainingYard'}});
    it.b.phase=1;
    s.res=null;s.q=[it];s.qi=0;show();
   });
   const cue=await page.locator('#prepStatus').textContent();
   assert.equal(cue.includes('Listen for “Cutoff.”'),film);
  }
  console.log('Extra rounds earn approval; sitting out costs Rep; tape study gives only a personal cue, including after reload.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
