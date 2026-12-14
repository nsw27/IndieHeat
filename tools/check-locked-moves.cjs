const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] });
  try {
    const game = process.env.GAME_URL || pathToFileURL(resolve(__dirname, '../index.html')).href;
    for (const [width,height] of [[2048,1152],[1366,768],[390,844],[360,640]]) {
      const page = await browser.newPage({ viewport:{width,height}, reducedMotion:'reduce' });
      const errors=[];page.on('pageerror', e => errors.push(e.message));
      await page.goto(game+'?fast');
      const render = (condition,trust,phase,skill=0) => page.evaluate(({condition,trust,phase,skill})=>{
        s=freshState();
        Object.assign(s,{name:'Alex',ringName:'Bushido',bod:condition,sk:skill,stageSeen:5,
          scene:story.findIndex(sc=>sc.stage===5)});
        const it=makeBout({opp:'WAL Regular',caller:'veteran',finish:'loss',venue:'awf',
          ctx:{loc:'Show',place:'The ring',bg:'hall'}});
        Object.assign(it.b,{phase, trust, wind:3, heat:3, format:'feature'});
        s.q=[it];s.qi=0;show();finishTyping();
        return JSON.stringify(it.b);
      },{condition,trust,phase,skill});
      const before=await render(51,1,2,3);
      const slam = page.locator('[data-move="slam"]');
      const details = () => page.evaluate(()=>JSON.stringify(s.q[s.qi].b));
      assert.equal(await slam.getAttribute('aria-disabled'),'true');
      assert.match(await slam.textContent(),/Locked Body 51\/56 · Trust 1\/2/);
      assert.match(await slam.textContent(),/Big Crowd reaction if it lands/);
      assert.equal(await page.locator('[data-move="skill-chain"]').getAttribute('aria-disabled'),'true');
      assert.equal(await page.locator('[data-move="body-rebound"]').getAttribute('aria-disabled'),'true');
      const beforeCue = await page.evaluate(()=>window.__chimes);
      const reveal=async option=>{
        if(!await option.isVisible()){
          const before=await page.evaluate(()=>window.__chimes);
          await page.keyboard.press(await option.getAttribute('aria-keyshortcuts'));
          assert.ok(await option.isVisible());
          assert.equal(await page.evaluate(()=>window.__chimes),before,'A hidden shortcut must reveal without executing');
        }
      };
      await reveal(slam);
      await slam.click({force:true});
      await page.waitForFunction(()=>document.querySelector('.match-lock-announcement')?.textContent.includes('unavailable'));
      assert.equal(await slam.getAttribute('data-denied'),'true');
      assert.equal(await page.evaluate(()=>window.__chimes),beforeCue+1);
      assert.equal(await details(),before);
      const key = await slam.getAttribute('aria-keyshortcuts');
      await page.keyboard.press(key);
      assert.equal(await page.evaluate(()=>window.__chimes),beforeCue+2);
      assert.equal(await details(),before);
      await page.evaluate(()=>{muted=true;});
      await slam.focus();
      await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(()=>window.__chimes),beforeCue+2);
      assert.equal(await details(),before);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1));
      const flash = page.locator('[data-move="flash"]');
      await reveal(flash);
      await flash.click();
      await page.getByRole('button',{name:'Continue without timing'}).click();
      assert.equal(await page.evaluate(()=>s.q[s.qi].b.last.move),'flash');
      await render(76,3,2,18);
      assert.equal(await slam.getAttribute('aria-disabled'),null);
      assert.equal(await page.locator('[data-move="skill-chain"]').getAttribute('aria-disabled'),null);
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': locked rewards, click/key rejection, audio, mute and unlocking passed');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
