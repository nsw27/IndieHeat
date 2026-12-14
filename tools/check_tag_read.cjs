const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try {
    for(const [width,height] of [[360,640],[720,540],[1366,768]]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      page.setDefaultTimeout(7000);
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
      const seed=(dance,circuit=false)=>page.evaluate(({dance,circuit})=>{
        s=freshState();s.name='Logan';s.babyfaceNamed=true;s.circuit=circuit;
        s.scene=story.findIndex(sc=>sc.loc==='The Locals');s.stageSeen=story[s.scene].stage;
        if(dance)s.f.entranceRibChoice='dance';
        s.q=genPost(story[s.scene].steps.find(st=>st.post?.entranceRib).post,story[s.scene]);s.qi=0;buildTimeline();show();
      },{dance,circuit});
      const action=n=>page.getByRole('button',{name:n});
      await seed(true);
      assert.equal(await page.locator('#boutSteps [role=listitem]').filter({hasText:'Opening'}).count(),1);
      assert.match(await page.locator('#prepStatus').textContent(),/Dance entrance · \+2 opening Heat/);
      assert.match(await page.locator('#tagStatus').textContent(),/Legal: You.*Robby stamina.*Teamwork.*Ref looking away/);
      assert.match(await action(/Clap Robby in/).textContent(),/Ref watches your corner/);
      await action(/Clap Robby in/).click();
      assert.match(await page.locator('#tagStatus').textContent(),/Legal: Robby.*Ref sees your corner/);
      assert.match(await page.locator('#choices').textContent(),/Crowd \+1.*Teamwork \+1/);
      await action('Next exchange').click();
      assert.match(await action(/Offer Robby the tag now/).textContent(),/Tag will count/);
      await action(/Offer Robby the tag now/).click();
      assert.match(await page.locator('#tagStatus').textContent(),/Legal: You.*Ref looking away/);
      await action('Next exchange').click();
      assert.match(await action(/Make the hot tag/).textContent(),/Choose how to make a legal tag/);
      const tagState=await page.evaluate(()=>[s.q[s.qi].b.wind,s.q[s.qi].b.tag.legal]);
      await action(/Make the hot tag/).click();
      assert.match(await page.locator('.hot-tag-options').textContent(),/No Stamina cost/);
      await action('Back to match choices').click();
      assert.deepEqual(await page.evaluate(()=>[s.q[s.qi].b.wind,s.q[s.qi].b.tag.legal]),tagState);
      assert.equal(await action(/Clap Robby in/).count(),0);
      assert.ok(await page.locator('#tagStatus').evaluate(el=>Array.from(el.children).every(x=>x.getBoundingClientRect().right<=el.getBoundingClientRect().right+1)));
      await seed(false);
      assert.equal(await action(/Clap Robby in/).count(),0);
      await action(/Let Robby start/).click();
      assert.match(await page.locator('#choices').textContent(),/Robby stamina −1/);
      await action('Next exchange').click();
      assert.match(await action(/Offer Robby the tag now/).textContent(),/This tag won’t count/);
      await seed(false,true);
      assert.equal(await page.locator('#tagStatus').getAttribute('data-tag-guide'),null);
      assert.equal(await page.locator('#boutSteps [role=listitem]').filter({hasText:'Opening'}).count(),0);
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(width+'×'+height+': encore, ref sightline, tag meter effects, action costs and Circuit isolation passed.');
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
