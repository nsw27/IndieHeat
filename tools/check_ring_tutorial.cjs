// Exercise the visual coaching through real button clicks, not mock UI.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const url = process.env.GAME_URL || 'http://127.0.0.1:8768/';
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try {
    for (const [width,height] of [[360,640],[720,540],[1366,768]]) {
      const page = await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      const errors = [];
      page.on('pageerror',err=>errors.push(err.message));
      page.setDefaultTimeout(7000);
      await page.goto(url);
      const seed = (mode) => page.evaluate(mode => {
        s = freshState(); s.name='Logan West'; s.babyfaceNamed=true;
        if (mode === 'circuit') s.circuit = {shows:0,venues:[]};
        const practice = mode === 'practice';
        const match = makeBout({opp:practice?'Training Partner':'Tex Wilde',caller:'veteran',
          finish:'loss',drill:practice,tutorial:practice,venue:practice?undefined:'awf',
          ctx:{loc:'WAL',place:'Backyard practice',bg:'trainingYard'}});
        if (mode === 'heel') {
          s.mercName='Night Shift';
          Object.assign(match.b,{mask:true,heelCharacter:true,heelLed:true,heelSupport:0});
        }
        s.q=[match]; s.qi=0; busy=false; buildTimeline(); updateBars(null); show();
      },mode);
      const active = page.locator('#boutSteps [aria-current=step]');
      const click = name => page.getByRole('button',{name}).click();
      await seed('practice');
      assert.equal(await page.locator('#boutSteps [role=listitem]').count(),6);
      assert.match(await page.locator('#practiceBeat').innerText(),/1\/6.*Shine/);
      assert.match(await page.locator('#choices').innerText(),/Costs 2 stamina/i);
      assert.match(await active.innerText(),/Shine/i);
      const before = await page.locator('#boutWind').evaluate(m=>m.value);
      await click(/^Go straight to the dropkick/);
      assert.equal(await page.locator('#boutWind').evaluate(m=>m.value),before-2);
      assert.match(await page.locator('#choices').innerText(),/Stamina −2/i);
      assert.match(await page.locator('#practiceTip').innerText(),/cost you breath/);
      assert.match(await page.locator('#practiceBeat').innerText(),/Shine → Heat/);
      await click('Next exchange');
      assert.match(await active.innerText(),/Heat/i);
      await click(/^Step into his forearm and go down/);
      await click('Next exchange');
      assert.match(await active.innerText(),/Hope/i);
      await click(/^Reach for the rope and make/);
      await click('Next exchange');
      assert.match(await active.innerText(),/Cutoff/i);
      await click(/^Stay down for a breath/);
      await click('Next exchange');
      assert.match(await active.innerText(),/Comeback/i);
      await click(/^Stay down and catch your breath/);
      assert.ok(await page.evaluate(()=>validBout(s.q[s.qi])),'practice wait must be saveable');
      await click('Make the comeback call');
      assert.match(await active.innerText(),/Comeback/i);
      await click(/^Fight back with a quick escape/);
      await click('Next exchange');
      assert.match(await active.innerText(),/Finish/i);
      await click(/^Work the agreed pin sequence/);
      assert.match(await page.locator('#practiceBeat').innerText(),/After the bell/);
      await seed('heel');
      assert.ok(await page.locator('#supportMeter').isVisible());
      await click(/^Pull the handshake/);
      assert.match(await page.locator('#choices').innerText(),/Babyface support \+1/i);
      const meter = await page.locator('#supportMeter').evaluate(row=>({filled:row.querySelectorAll('.filled').length,value:$('boutSupport').value,barHeight:row.querySelector('.filled').getBoundingClientRect().height,bar:row.querySelector('.filled').getBoundingClientRect().width,w:row.getBoundingClientRect().width}));
      assert.equal(meter.filled,1); assert.equal(meter.value,1); assert.ok(meter.w>70 && meter.bar>10 && meter.barHeight>=7,JSON.stringify(meter));
      await click('Next exchange');
      if (process.env.SCREEN_DIR) await page.screenshot({path:process.env.SCREEN_DIR+'/ring-heel-'+width+'.png'});
      await seed('practice');
      const fits = await page.evaluate(() => [...$('boutSteps').children].every(e=>e.scrollWidth<=e.clientWidth+1)
        && $('boutSteps').getBoundingClientRect().right<=$('ringBoard').getBoundingClientRect().right+1);
      assert.ok(fits,'beat strip fits the ring');
      if (process.env.SCREEN_DIR) await page.screenshot({path:process.env.SCREEN_DIR+'/ring-practice-'+width+'.png'});
      await seed('circuit');
      assert.ok(await page.locator('#supportMeter').isHidden());
      assert.ok(await page.locator('.stat-blocks').first().isHidden());
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(width+'×'+height+': six beats, choice notes, coaching feedback, heel support and Circuit isolation passed.');
    }
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
