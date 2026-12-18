const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, headless:true, args:['--no-sandbox'] });
  try {
    for (const [width,height] of [[1366,768],[1024,576],[1280,480],[1920,1080]]) {
      const page = await browser.newPage({ viewport:{width,height}, reducedMotion:'reduce' });
      await page.goto(process.env.GAME_URL);
      await page.locator('#circuitBtn').click();
      await page.locator('#showCircuitRoster').click();
      await page.locator('[data-circuit-wrestler=original]').click();
      await page.locator('#startCircuit').click();
      await page.locator('#nameIn').fill('Circuit Test');
      const select = page.locator('#circuitPath');
      assert.deepEqual(await select.locator('option').evaluateAll(options => options.map(o => o.value)), ['craft','heat','grit','pace','brief','heatheel']);
      for (const [key,expect] of [['pace',/Stamina 3\+/],['brief',/booker/],['heatheel',/home crowd/]]) {
        await select.selectOption(key);
        assert.match(await page.locator('#circuitPathHelp').innerText(), expect);
        for (const control of [select, page.locator('#circuitPathHelp'), page.locator('#beginBtn')]) {
          const b = await control.boundingBox();
          assert.ok(b && b.x >= 0 && b.y >= 0 && b.y+b.height <= height && b.x+b.width <= width,
            width+'x'+height+' control fell outside viewport '+JSON.stringify(b));
        }
      }
      await page.locator('#beginBtn').click();
      assert.equal(await page.evaluate(() => s.circuit.path), 'heatheel');
      await page.evaluate(() => storeCareer(CIRCUIT_SAVE_KEY, JSON.stringify({v:SAVE_V, at:Date.now(), s})));
      await page.reload();
      assert.equal(await page.evaluate(() => loadSave(CIRCUIT_SAVE_KEY)?.circuit.path), 'heatheel');
      console.log(width+'x'+height+' selection, on-screen help/Continue, save/reload passed');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => {console.error(error); process.exitCode=1;});
