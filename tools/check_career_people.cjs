const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try {
    for(const [width,height] of [[360,640],[720,540],[1366,768]]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      page.setDefaultTimeout(7500);
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
      const press=n=>page.getByRole('button',{name:n,exact:true}).click();
      const people=page.locator('#peopleBody');
      const person=id=>people.locator('[data-person='+id+']');
      await page.evaluate(()=>{
        s=freshState();s.name='Logan';s.babyfaceNamed=true;
        s.scene=0;s.stageSeen=0;s.step=0;buildTimeline();show();
      });
      await page.locator('#notebookBtn').click(); await press('People');
      assert.match(await people.innerText(),/No profiles yet/);
      assert.equal(await person('johnny').count(),0);
      await press('Resume');
      const seed=which=>page.evaluate(which=>{
        s=freshState();s.name='Logan';s.babyfaceNamed=true;
        const loc=which==='early'?'The Kitchen':'Robby';
        s.scene=story.findIndex(sc=>sc.loc===loc);s.stageSeen=story[s.scene].stage;s.step=0;
        if(which==='new'){
          const ctx={loc:'Tag Night',bg:'show'};
          s.q=[L('johnny','What time are we on?','n',{ctx}),L('opp','Good luck.','n',{nm:'Nate Vale',ctx})];
          s.qi=0;
        }
        if(which==='old')s.f.johnnyTurn=true;
        buildTimeline();show();
      },which);
      await seed('early');await page.locator('#notebookBtn').click();await press('People');
      assert.match(await person('pwife').innerText(),/Redgum co-owner/);
      assert.equal(await person('johnny').count(),0);
      assert.equal(await person('cobra').count(),0);
      await press('Resume');
      await seed('new');await page.getByRole('button',{name:'About Robby',exact:true}).click();
      assert.equal(await people.locator('.person-card').count(),1);
      assert.match(await person('johnny').innerText(),/half a day in a car/);
      assert.equal(await person('nate').count(),0);
      assert.doesNotMatch(await person('johnny').innerText(),/turned on you/);
      const expected=await page.evaluate(()=>artworkURL(castArt('johnny','n')));
      assert.equal(await person('johnny').locator('img').getAttribute('src'),expected);
      await press('Resume');
      assert.match(await page.locator('#dialogue').textContent(),/What time are we on/);
      await page.locator('#choices').getByRole('button',{name:'Continue',exact:true}).click();
      await page.locator('#notebookBtn').click();await press('People');
      assert.match(await person('nate').innerText(),/one cue/);
      await press('Main menu');await page.reload();
      const raw=await page.evaluate(()=>localStorage.getItem(SAVE_KEY));
      await press('Career recap');await press('People');assert.match(await person('nate').innerText(),/Rookie wrestler/);
      assert.equal(await page.evaluate(()=>localStorage.getItem(SAVE_KEY)),raw);
      assert.ok(await people.evaluate(x=>x.scrollWidth<=x.clientWidth+1));
      assert.equal(await page.locator('#viewDetails').isVisible(),false);
      await press('Close recap');await press('Continue');
      await seed('old');await page.locator('#notebookBtn').click();await press('People');
      assert.match(await person('johnny').innerText(),/turned on you/);
      assert.equal(await person('mack').count(),0);
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': discovery, named portraits, spoiler gates, old saves and title access passed.');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
