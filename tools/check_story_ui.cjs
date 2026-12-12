// Launch the source locally (python3 -m http.server 8768), then run:
// NODE_PATH=/path/to/node_modules CHROMIUM=/path/to/chromium node tools/check_story_ui.cjs
// Playwright is a test-only dependency. This script never reads a player's saves.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const url = process.env.GAME_URL || 'http://127.0.0.1:8768/';
const widths = [[360,640],[390,844],[720,540],[768,900],[900,620],[1024,576],[1280,720],[1366,768],[1920,1080]];

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || undefined, headless: true, args: ['--no-sandbox']
  });
  try {
    for (const [width, height] of widths) {
      const page = await browser.newPage({ viewport:{width,height}, reducedMotion:'reduce' });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      for (const screen of ['talk','practice','robby','veteran','tag','finish','board','week']) {
        await page.evaluate(screen => {
          s = freshState();
          s.name = 'Alexander Montgomery'; s.ringName = 'The Longest Name on the Card'; s.babyfaceNamed = true;
          s.known = {widebay:true,bcw:true}; s.f.heelCurious = true; s.owSeen = true;
          $('row-ow').classList.remove('locked'); updateBars(null);
          $('nm').textContent = s.name; buildTimeline();
          const ctx = {loc:'The long road back to Ternhaven',place:'Ternhaven · Openweight title',bg:'show'};
          const drill = screen === 'practice';
          const match = makeBout({opp:screen === 'robby' ? 'Robby' : drill ? 'Training Partner' : 'Tex Wilde',
            caller:'veteran',finish:'loss',drill,tutorial:drill,w:0,venue:'widebay',ctx});
          if (screen === 'robby') match.b.storySpot = 'johnny';
          if (screen === 'tag') { startTag(match.b, 3); match.b.tag.legal = 'johnny'; }
          if (screen === 'finish') Object.assign(match.b,{phase:3,format:'feature',production:'walkup',
            prep:{drilled:true,timing:true,rested:true,promo:true},trust:3,wind:4,heat:6});
          if (screen === 'board') { openMonth(); show(); return; }
          if (screen === 'week') { openMonth(); s.mode = 'month'; }
          const line = 'The electricity bill came today. We can pay it, or you can drive out and help set up the ring for a match no one has promised you. Tell me which before they put my name on the invoice.';
          s.q = [screen === 'talk' ? L('wife',line,'a',{ctx,nm:'A deliberately long name for the speaker'})
            : screen === 'week' ? {t:'gap',w:0,ctx} : match];
          s.qi = 0; show();
          if (screen === 'finish') $('boutDetails').open = true;
        },screen);
        const match = ['practice','robby','veteran','tag','finish'].includes(screen);
        if (screen === 'robby' || screen === 'veteran' || screen === 'tag') {
          await page.waitForFunction(() => $('oppGlow').dataset.ready === 'true');
          const [portrait, ring, card] = await page.evaluate(() => {
            const it = s.q[s.qi];
            return [$('portSvgR').querySelector('img').getAttribute('src'), $('oppGlow').getAttribute('href'),
              matchCard(it.opp,'Test card','Booked match').querySelector('img').getAttribute('src')];
          });
          assert.equal(portrait, ring, screen + ' ring / profile');
          if (screen === 'robby') {
            assert.match(portrait, /assets\/robby\//);
            assert.match(card, /assets\/robby\//);
          } else assert.equal(card, ring);
        }
        const geometry = await page.evaluate(async () => {
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          const panel = id => $(id).getBoundingClientRect();
          const speaker = panel('speaker'), hint = panel('skiphint');
          const main = $('vn').querySelector('.main');
          const overlaps = (a,b) => a.width && b.width && a.height && b.height &&
            Math.min(a.right,b.right)-Math.max(a.left,b.left) > 2 &&
            Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top) > 2;
          return {
            ringSize: panel('boutArt').height, coach: getComputedStyle($('practiceCoach')).display,
            speakerClash: overlaps(speaker,hint), callClash: overlaps(panel('ringBoard'),panel('dbox')),
            buttonClash: overlaps(panel('choices'),panel('dbox')),
            railClash: overlaps(panel('pcard'),panel('bars')),
            chantClash: overlaps(panel('crowdBar'),panel('boutArt')),
            clippedStats: $('bars').offsetWidth && $('bars').scrollWidth-$('bars').clientWidth,
            horizontalOverflow: Math.max(0, ...['dialogue','choices','speaker','dbox'].map(id=>{
              const x=panel(id), frame=main.getBoundingClientRect();
              return x.width ? Math.max(frame.left-x.left,x.right-frame.right) : 0;
            }))
          };
        });
        const at = width+'×'+height+' '+screen;
        assert.ok(!geometry.speakerClash && !geometry.buttonClash, at+' text overlaps');
        assert.ok(geometry.horizontalOverflow <= 2, at+' horizontal overflow: '+geometry.horizontalOverflow);
        if (!match && width >= 700) {
          assert.ok(!geometry.railClash, at+' portrait overlaps career stats');
          assert.ok(geometry.clippedStats <= 2, at+' cut-off stat text');
        }
        if (match) {
          assert.ok(!geometry.chantClash, at+' chant overlaps ring art');
          assert.ok(geometry.ringSize >= 100, at+' squeezed ring');
          assert.ok(!geometry.callClash, at+' call overlaps ring');
          assert.equal(geometry.coach !== 'none', screen === 'practice', at+' wrong coach visibility');
        }
        const last = page.locator('#choices button:visible').last();
        await last.scrollIntoViewIfNeeded();
        const box = await last.boundingBox();
        assert.ok(box && box.y >= 0 && box.y+box.height <= height+1, at+' bottom action unreachable');
        if (process.env.SCREENSHOTS && ['talk','robby','finish'].includes(screen)) {
          await page.evaluate(() => { $('vn').querySelector('.main').scrollTop = 0; });
          await page.screenshot({path:`${process.env.SCREENSHOTS}/${width}-${screen}.png`,animations:'disabled'});
        }
      }
      // Play actual choices, then check the attributed reactions, not just meters.
      if (width === 390 || width === 1366) {
        const fixture = async (type) => page.evaluate(type => {
          s=freshState(); s.name='Alex'; s.ringName='Blue Comet'; s.babyfaceNamed=true;
          const tex = type === 'cut';
          const it = makeBout({opp:tex?'Tex Wilde':'Rocco Steel',caller:'veteran',finish:'loss',venue:tex?'av':'bcw',w:1,
            ctx:{loc:'Saturday show',bg:'show'}});
          Object.assign(it.b,{phase:type==='finish'?3:2,heat:3,wind:3,production:tex?'camera':type==='finish'?'local':undefined});
          if (tex) it.b.storySpot='veteran';
          if (type==='finish') it.b.delivered=true;
          s.q=[it];s.qi=0;buildTimeline();show();
        },type);
        const choose = label => page.getByRole('button',{name:label,exact:false}).first().click();
        const voice = async label => assert.ok((await page.locator('#boutPayoff b').allTextContents()).includes(label));
        await fixture('cut');
        await choose('Take the one hope spot he agreed to');
        await voice('Tex Wilde'); await voice('You think');
        await fixture('crowd');
        await choose('Stay down and catch your breath');
        await voice('You think'); assert.match(await page.locator('#boutPayoff').innerText(), /kids at the rail/);
        await choose('Make the comeback call');
        await choose('Fight back with a quick escape');
        await voice('The crowd');
        await fixture('finish');
        await choose('Work the agreed pin sequence');
        await voice('The booker');
        assert.ok(await page.locator('#dialogue').isVisible());
        await page.locator('#choices [data-primary=cont]').scrollIntoViewIfNeeded();
        console.log(width+'×'+height+': crowd, private thought, opponent and booker reactions verified from actual choices');
      }
      if (width === 360 || width === 1366) {
        const pacing = await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
        pacing.on('pageerror', e => errors.push(e.message));
        const normal = new URL(url); normal.searchParams.delete('fast');
        await pacing.goto(normal.toString());
        await pacing.evaluate(() => {
          s=freshState(); s.name='Alex'; s.babyfaceNamed=true;
          s.scene=story.findIndex(scene=>scene.loc==='The Veteran’s Plan');
          s.stageSeen=story[s.scene].stage;
          s.step=story[s.scene].steps.findIndex(step=>step.label==='Psychology');
          buildTimeline(); show();
        });
        const option = pacing.getByRole('button',{name:'Push for a more even structure.'});
        await option.click();
        assert.ok(await pacing.evaluate(()=>!s.res && !typing && s.rp===10),'First tap should only reveal the setup');
        await option.click();
        await pacing.evaluate(() => {
          $('dbox').click(); $('dbox').click();
          document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',repeat:true,bubbles:true,cancelable:true}));
        });
        assert.ok(await pacing.evaluate(()=>!!s.res && !typing && s.rp===14),'The payoff must stay put');
        await pacing.reload();
        await pacing.locator('#contBtn').click();
        await pacing.evaluate(()=>finishTyping());
        const advance = pacing.locator('#choices [data-primary=cont]');
        await advance.scrollIntoViewIfNeeded();
        assert.ok(await pacing.locator('#resultHeading').isVisible());
        const end = await advance.boundingBox();
        assert.ok(end && end.y >= 0 && end.y+end.height<=height+1,'Continue must be fully reachable');
        await advance.click();
        assert.ok(await pacing.evaluate(()=>!s.res && s.rp===14),'Continue closes the payoff without repeating stat changes');
        await pacing.close();
      }
      assert.deepEqual(errors, [], width+'×'+height+' browser errors');
      console.log(width+'×'+height+': 8 screens, matching portrait/ring/card artwork and reachable choices');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
