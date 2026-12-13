const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try {
    for(const [width,height] of [[360,640],[1366,768]]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      page.setDefaultTimeout(7000);
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
      const press=name=>page.getByRole('button',{name}).click();
      const dialogue=()=>page.locator('#dialogue').textContent();
      for(const dance of [true,false]){
        await page.evaluate(()=>{
          s=freshState();s.name='Logan';s.babyfaceNamed=true;s.f.workedAsh=true;s.ca=5;
          s.scene=story.findIndex(sc=>sc.loc==='The Locals');
          const sc=story[s.scene];s.stageSeen=sc.stage;s.step=sc.steps.findIndex(st=>st.label==='The finish');
          show();
        });
        await press(dance?/ask the booker for different opponents/:/Avoid the drama/);
        const before=await page.evaluate(()=>window.__chimes);
        await press('Continue');
        assert.match(await dialogue(),/girl-group pop hook/);
        assert.ok(await page.evaluate(()=>window.__chimes)>before);
        await press('Look at Robby');
        assert.match(await dialogue(),/are we making them up/);
        await press('Continue');
        await page.reload();await press('Continue');
        assert.match(await dialogue(),/chorus is about to come round/);
        await press(dance?/dance out together/:/usual music/);
        assert.match(await dialogue(),dance?/nearly take each other out/:/right riff comes on/);
        await press('Continue');
        if(dance){
          assert.match(await dialogue(),/rehearsed that/);
          await press('Continue');
          assert.equal(await page.locator('#resultHeading').textContent(),'Leave that track on');
          await page.reload();await press('Continue');
          assert.equal(await page.evaluate(()=>s.ca),6);
          await press('Continue');
        }
        const entry=()=>page.evaluate(()=>{
          const it=s.q[s.qi];
          return {type:it.t,heat:it.b.heat,finish:it.b.finish,sync:it.b.tag.sync,ca:s.ca,cue:boutCue(it.b),angle:it.b.johnnyAngle};
        });
        const opening=await entry();
        assert.deepEqual({...opening,sync:undefined,cue:undefined},{type:'bout',heat:dance?2:0,finish:dance?'win':'loss',sync:undefined,ca:dance?6:5,cue:undefined,angle:true});
        assert.equal(opening.cue.includes('clapping the beat'),dance);
        await page.reload();await press('Continue');
        assert.deepEqual(await entry(),opening);
      }
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(width+'×'+height+': intentional rib, both entrances, audio trigger, match heat, agreed finish, and save/resume passed.');
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
