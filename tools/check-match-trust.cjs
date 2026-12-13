const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] });
  try {
    const game = process.env.GAME_URL || pathToFileURL(resolve(__dirname, '../index.html')).href;
    for (const [width, height] of [[2048, 1152], [1366, 768], [1024, 576], [390, 844], [360, 640]]) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(game + '?fast');
      await page.evaluate(() => {
        s = freshState();
        Object.assign(s, { name:'Alex', ringName:'Bushido', scene:story.findIndex(sc => sc.stage === 3),
          stageSeen:3, monthN:2, mon:250, mode:'month' });
        s.mo = {n:2, wk:0, stage:3, offers:[], picked:[], played:0, cal:[{},{},{},{}]};
        const ctx = {loc:'Show',place:'Before the bell',bg:'hall'};
        const bout = makeBout({opp:'WAL Regular',caller:'veteran',finish:'loss',venue:'awf',ctx,w:0});
        Object.assign(bout.b,{trust:2,wind:2,heat:5,production:'community'});
        s.q = [{t:'call',w:0,ctx,bout,fare:0}]; s.qi = 0; show();
      });
      await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
      const badge = page.locator('.starting-trust');
      assert.equal(await badge.textContent(), 'Current Trust 2/4');
      assert.ok(await badge.isVisible());
      const talk = page.getByRole('button', { name:/Walk through the match together/ });
      assert.match(await talk.textContent(), /\+1 Starting Trust/);
      assert.equal(await page.locator('.starting-pace').textContent(),'Stamina 2/6 · Crowd 5/6');
      const fire = page.getByRole('button',{name:/Work the aisle/});
      assert.match(await fire.textContent(),/\+1 Opening Crowd.*Costs 1 Stamina/);
      const caps=await page.evaluate(()=>{
        const live=s.q[s.qi].bout.b;
        const full={...live,wind:0,heat:6,trust:4,tag:{sync:3}};
        const read=showCallPrepRead(full,'fire');
        const team=showCallPrepRead(full,'talk');
        const branch={...live,carny:'party',wind:5,ring:'soft',sixBeat:true,scouted:false};
        const check=showCallPrepRead(branch,'check');
        applyShowCallPrep(branch,'check');
        return {read,team,check,branch,live:{wind:live.wind,heat:live.heat},original:full.tag.sync};
      });
      assert.match(caps.read,/full volume.*empty/);
      assert.match(caps.team,/Trust already full.*\+1 Teamwork/);
      assert.match(caps.check,/firm footing.*\+1 Starting Stamina/);
      assert.equal(caps.branch.wind,6);
      assert.deepEqual(caps.live,{wind:2,heat:5});
      assert.equal(caps.original,3);
      if (width >= 1024) assert.ok(await fire.evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight));
      await talk.click();
      assert.match(await page.locator('#dialogue').textContent(), /When you hear ‘comeback’/);
      await page.getByRole('button', { name:'Continue', exact:true }).click();
      const gauge = page.locator('#boutTrustLabel');
      assert.match(await gauge.textContent(), /^3\/4/);
      assert.ok(await gauge.isVisible());
      assert.ok(await gauge.evaluate(e => {
        const rect=e.getBoundingClientRect(), clipping=e.closest('.bout-meters').getBoundingClientRect();
        return rect.top>=0 && rect.bottom<=innerHeight && rect.bottom<=clipping.bottom+1 && rect.right<=innerWidth;
      }), 'Trust is in view without scrolling');
      for (const circuit of [false,true]) {
        const result = await page.evaluate(classic => {
          s.circuit=classic; buildTimeline();
          const it=s.q[s.qi];
          it.b.trust=0;
          show();
          return $('boutTrustLabel').textContent;
        }, circuit);
        assert.match(result, /^0\/4/);
      }
      const dialogue = await page.evaluate(() => [PLANNED_HOPE.face.cue, Object.values(STORY_EXCHANGES).find(spot => spot.moves?.['give-cradle']).moves['give-cradle'].text]);
      assert.match(dialogue[0], /Ready\? Hope one/);
      assert.match(dialogue[1], /squeeze.*check you’re all right/);
      assert.deepEqual(errors, []);
      console.log(width+'×'+height+': pre-bell preview, preparation, live Trust, classic mode and cues passed');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
