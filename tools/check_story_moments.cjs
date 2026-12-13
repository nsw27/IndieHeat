// Run against source served with python3 -m http.server. Uses temporary browser saves only.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const url = process.env.GAME_URL || 'http://127.0.0.1:8768/';
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  try {
    for (const [width,height,paid] of [[360,640,false],[720,540,true],[1366,768,true]]) {
      const page = await browser.newPage({ viewport:{width,height},reducedMotion:'no-preference' });
      const errors = []; page.on('pageerror',e=>errors.push(e.message));
      await page.goto(url);
      const seed = label => page.evaluate(label => {
        s = freshState(); s.name = 'Logan West'; s.babyfaceNamed = true; s.ringName = 'Kid Breakwater'; s.mon = 100;
        s.scene = story.findIndex(sc=>sc.steps.some(st=>st.label===label || st.sceneBeat===label));
        s.step = story[s.scene].steps.findIndex(st=>st.label===label || st.sceneBeat===label);
        s.stageSeen = story[s.scene].stage;
        updateBars(null); buildTimeline(); show();
      },label);
      const read = async()=>{ await page.evaluate(()=>finishTyping()); return page.locator('#dialogue').textContent(); };
      const press = label => page.getByRole('button',{name:label,exact:true}).click();
      const panel = page.locator('#storyBeat');
      async function verifyPanel(key) {
        assert.equal(await page.locator('#vn').getAttribute('data-story-beat'),key);
        assert.ok(await panel.isVisible());
        const layout = await page.evaluate(() => {
          const card = $('storyBeat').getBoundingClientRect(), d = $('dialogue').getBoundingClientRect();
          return {fits:card.left>=0 && card.right<=innerWidth && d.top>=card.bottom, overflow:$('storyBeat').scrollWidth-$('storyBeat').clientWidth};
        });
        assert.ok(layout.fits && layout.overflow<=1,key+' layout at '+width);
      }

      await seed('Footage and photos');
      await verifyPanel('pitch');
      const option = page.getByRole('button',{name:paid ? /Pay \$55/ : /clean phone photo/});
      await option.click(); // typing only
      assert.match(await page.locator('#dialogue').textContent(),/photo doesn’t buy a match/);
      await option.click();
      await verifyPanel('take');
      await read();
      await page.locator('#dialogue').click();
      await verifyPanel('take'); // prose tap doesn't skip the moment
      await press('Send the photo and match');
      assert.match(await read(),paid ? /spent fifty-five/ : /Nobody writes back that night/);
      await verifyPanel('send');
      assert.equal(await page.evaluate(()=>s.mon),100);
      await page.reload();
      await press('Continue');
      assert.match(await read(),paid ? /spent fifty-five/ : /Nobody writes back that night/);
      await verifyPanel('send');
      // The saved briefing is restored, then the separately paced reply applies costs once.
      await press('Read the reply');
      assert.match(await read(),paid ? /trial slot/ : /audition, not a place/);
      assert.equal(await page.locator('#resultHeading').textContent(),'A trial at Kestrel');
      assert.equal(await page.evaluate(()=>s.mon),paid ? 45 : 100);
      assert.ok(!(await panel.isVisible()));
      await page.reload();
      await press('Continue');
      await read();
      assert.equal(await page.evaluate(()=>s.mon),paid ? 45 : 100);

      await seed('The photo');
      await read(); await verifyPanel('redgumProof');
      await page.getByRole('button',{name:/Wear the singlet/}).click();
      await read(); await press('Continue');
      assert.match(await read(),/dressed as somebody else/);
      assert.equal(await page.evaluate(()=>s.f.photoSinglet),true);
      await press('Continue');
      assert.match(await read(),/Thursday night/);
      assert.ok(!(await panel.isVisible()));

      await seed('redgumPoster');
      assert.match(await read(),/same as being booked/);
      await verifyPanel('redgumPoster');
      await press('Decide whether to share it');
      assert.match(await read(),/How do you use the attention/);
      await seed('daybreakPoster'); await read(); await verifyPanel('daybreakPoster');
      await press('Hear Robby out'); assert.match(await read(),/full card/);
      assert.ok(!(await panel.isVisible()));
      // An unpaid night or fully withheld envelope must not consume the first paid moment.
      const pay = await page.evaluate(() => {
        const ctx = {loc:'Backstage',bg:'backstage'};
        const amount = mon => R({kind:'env',speaker:'Pay',head:'An envelope',txt:'You check the envelope.',e:{mon},
          firstPayEligible:mon>0,ctx});
        s.q = [amount(0),amount(25),amount(20)]; s.qi=0; show();
        const observed = [s.f.paidInRing || false];
        s.qi=1; show(); observed.push(s.q[1].head);
        show(); observed.push((s.q[1].txt.match(/petrol receipts/g)||[]).length);
        s.qi=2; show(); observed.push(s.q[2].head);
        return observed;
      });
      assert.deepEqual(pay,[false,'Your first wrestling pay',1,'An envelope']);
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': promo choice, pacing, saved reply, Redgum, Robby and first pay passed');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
