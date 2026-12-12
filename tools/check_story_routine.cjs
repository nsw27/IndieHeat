// Browser smoke test of Story Mode's weekly choices, art and match-day consequences.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const url = process.env.GAME_URL || 'http://127.0.0.1:8768/';

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || undefined, args:['--no-sandbox']
  });
  try {
    for (const [width,height] of [[360,640],[720,540],[1366,768]]) {
      const page = await browser.newPage({ viewport:{width,height}, reducedMotion:'reduce' });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(url);
      async function seed(gaps = [], body = 78, circuit = false) {
        await page.evaluate(({gaps,body,circuit}) => {
          s = freshState(); s.name = 'Logan West'; s.bod = body; s.mon = 300;
          s.scene = story.findIndex(sc => sc.stage === 3);
          s.monthN = 1;
          if (circuit) s.circuit = {shows:0,venues:[]};
          s.mode = 'month';
          const offer = {id:'local',v:'awf',name:'WAL at the hall',w:2};
          s.mo = {n:1,stage:3,offers:[offer],picked:['local'],cal:[0,1,2,3].map((w) =>
            ({w,gap:gaps[w] || null, show:w === 2 ? 'local' : null})),wk:2,played:0};
          s.q = [{t:'gap',w:2,ctx:weekCtx(2,'Your Week','home')},{t:'show',w:2}];
          s.qi = 0; busy = false; updateBars(null); buildTimeline(); show();
        }, {gaps,body,circuit});
      }
      async function read() {
        await page.evaluate(() => finishTyping());
        return page.locator('#dialogue').textContent();
      }
      async function choose(k, location, art) {
        await page.locator('#choices button[data-k="' + k + '"]').click();
        const prose = await read();
        const seen = await page.evaluate(() => {
          const box = id => $(id).getBoundingClientRect();
          const x = box('choices'), d = box('dbox'), p = box('pcard'), b = box('bars');
          const overlaps = (a,b) => Math.min(a.right,b.right)-Math.max(a.left,b.left)>2 &&
            Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2;
          return { title:$('loc').textContent, activity:$('vn').dataset.activity, scene:curBg,
            body:s.bod, money:s.mon, overlap:overlaps(x,d), rail:overlaps(p,b),
            portrait:$('portSvg').querySelector('img')?.getAttribute('src') };
        });
        assert.equal(seen.title,location);
        assert.equal(seen.scene,art);
        assert.ok(!seen.overlap && (width < 700 || !seen.rail), 'routine geometry at '+width);
        const button = page.getByRole('button',{name:'Continue',exact:true});
        await button.scrollIntoViewIfNeeded();
        const r = await button.boundingBox();
        assert.ok(r.y >= 0 && r.y + r.height <= height + 1, 'continue unreachable');
        return {...seen,prose};
      }
      await seed(['light','promo']);
      const card = page.locator('.week-brief');
      const hits = k => page.locator('#acts [data-k="'+k+'"] .hits').textContent();
      assert.match(await card.innerText(), /Third weekend · WAL at the hall/);
      assert.match(await card.innerText(), /Prep saved: timing, promo/);
      await page.evaluate(() => { s.mon=1; s.ca=99; renderGap(s.q[s.qi]); });
      assert.match(await card.innerText(), /short right now/);
      assert.ok(await page.locator('#acts [data-k="weights"]').isDisabled());
      assert.equal(await hits('promo'), '+1 Crowd Appeal');
      await page.locator('#notebookBtn').click();
      await page.getByRole('button',{name:'Stats & notebook'}).click();
      assert.match(await page.locator('#notebookBody').innerText(), /Physical condition, not appearance or wrestling skill/);
      assert.match(await page.locator('#notebookBody').innerText(), /Crowd Heat.*right now/);
      await page.evaluate(() => $('careerNotebook').close());
      await seed([],98);
      assert.equal(await hits('rest'), '+2 Body');
      await seed();
      assert.match(await hits('work'), /\+\$56–\$80/);
      assert.match(await hits('weights'), /\+3 Body/);
      const tidy = await choose('weights','Weights Gym','gymStrong');
      assert.equal(tidy.body,81); assert.equal(tidy.money,290);
      await seed(['weights','promo']);
      assert.match(await hits('weights'), /−2 Body/);
      const heavy = await choose('weights','Weights Gym','gymHurt');
      assert.equal(heavy.body,76); assert.match(heavy.prose,/legs/);
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      assert.match(await read(),/stacking weight sessions/);
      await seed(['work','promo']);
      assert.match(await page.locator('#acts [data-k=work]').innerText(), /1 starting Stamina/);
      const shift = await choose('work','Day Job','dayJob');
      assert.equal(shift.body,76); assert.ok(shift.money > 300); assert.match(shift.portrait,/\/work\//);
      assert.match(shift.prose,/drive and the meetings.*lower back/);
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      await read();
      await page.locator('#choices button[data-k="home"]').click();
      await read();
      assert.equal(await page.locator('#loc').textContent(),'Home');
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      assert.match(await read(),/shifts.*legs.*less Stamina.*haven’t run the calls/s);
      const before = await page.evaluate(() => ({trust:s.q[s.qi].bout.b.trust,win:s.q[s.qi].bout.b.finish}));
      await page.reload();
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      assert.match(await read(),/less Stamina/);
      await page.getByRole('button',{name:'Walk through the match together'}).click();
      await read();
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      assert.deepEqual(await page.evaluate(() => ({trust:s.q[s.qi].b.trust,win:s.q[s.qi].b.finish})),
        {...before,trust:before.trust+1});
      await seed(['work','weights']);
      const ring = await choose('gym','Wrestling Training','trainingHall');
      assert.match(ring.prose,/cutoff.*rope/s);
      assert.equal(ring.activity,'ring');
      await seed(['work','weights'],45);
      assert.doesNotMatch(await hits('gym'), /Rep/);
      await choose('gym','Wrestling Training','trainingHall');
      assert.deepEqual(await page.evaluate(() => {
        const prep = matchPrepFor(s.mo.cal,2); return [prep.timing,prep.drilled];
      }), [true,false]);
      await seed(['promo','light']);
      await choose('rest','Your Week','home');
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      assert.match(await read(),/three weeks without weights or hard drills/);
      assert.ok(!(await read()).includes('haven’t run the calls'));
      await seed(['weights','weights']);
      await choose('rest','Your Week','home');
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      assert.ok(!(await read()).includes('one less Stamina'));
      assert.deepEqual(await page.evaluate(() => {
        closeMonth(); return s.recentWeeks;
      }), ['weights','rest',null]);
      await seed([],78,true);
      assert.equal(await page.locator('#choices button[data-k="weights"]').count(),0);
      assert.match(await page.locator('#choices button[data-k="gym"]').textContent(),/Full bumps/);
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': work/gym/ring art, costs, overtime/conditioning, rest, ring rust, save/resume and Circuit isolation passed.');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
