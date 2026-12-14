// Fresh save: the flier hand-out and the ring-crew lift are mini-beats opened
// straight from a story step. Picking one must play its result and move the
// story on, not throw and leave every later click ignored.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const GAME = process.env.GAME_URL || 'http://127.0.0.1:8768/';
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM, args: ['--no-sandbox']});
  try {
    for (const [flag, pick] of [['flyerBeat', /trolley/], ['crewBeat', /Start timing/i]]) {
      const page = await browser.newPage({viewport: {width: 1366, height: 768}, reducedMotion: 'reduce'});
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.goto(GAME + (GAME.includes('?') ? '&' : '?') + 'fast');
      const start = await page.evaluate(flag => {
        s = freshState(); s.name = 'Andrew';
        let found = null;
        story.forEach((sc, i) => sc.steps.forEach((st, j) => {
          for (const k in st) if (!found && Array.isArray(st[k]) && st[k].some(o => o && o[flag])) found = {i, j, k};
        }));
        s.scene = found.i; s.step = found.j; s.stageSeen = story[found.i].stage; s.q = null;
        buildTimeline(); show(); finishTyping();
        const index = story[found.i].steps[found.j][found.k].findIndex(o => o[flag]);
        return {scene: found.i, step: found.j, index};
      }, flag);
      await page.locator('#choices button').nth(start.index).click();
      await page.evaluate(() => finishTyping());
      const target = page.locator('#choices button', {hasText: pick}).first();
      await target.waitFor({timeout: 5000});
      await target.click();
      if (flag === 'crewBeat') { await page.waitForTimeout(500); await page.locator('#choices .timing-hit').click(); await page.waitForTimeout(900); }
      await page.waitForTimeout(300);
      for (let i = 0; i < 12; i++) {
        const done = await page.evaluate(start => s.scene !== start.scene || s.step > start.step && !s.q, start);
        if (done) break;
        await page.evaluate(() => finishTyping());
        const next = page.locator('#choices button:visible').first();
        if (!(await next.count())) break;
        await next.click(); await page.waitForTimeout(150);
      }
      const state = await page.evaluate(() => ({busy, scene: s.scene, step: s.step, q: !!s.q}));
      assert.deepEqual(errors, [], flag + ' threw');
      assert.equal(state.busy, false, flag + ' left the game busy');
      assert.ok(state.scene !== start.scene || state.step > start.step, flag + ' did not move the story on: ' + JSON.stringify({start, state}));
      console.log(flag + ': result played, story moved on from step ' + start.step + ' to ' + state.step + (state.scene !== start.scene ? ' (next scene)' : ''));
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
