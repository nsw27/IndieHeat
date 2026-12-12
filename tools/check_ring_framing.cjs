// Serve the game locally, then run with Playwright installed as a test dependency.
// GAME_URL can also point to a packaged standalone HTML file.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const url = process.env.GAME_URL || 'http://127.0.0.1:8877/';
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM || undefined, headless:true,args:['--no-sandbox']});
  try {
    const page = await browser.newPage({viewport:{width:1638,height:832},reducedMotion:'reduce'});
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.evaluate(() => {
      s = freshState(); s.name='Andrew'; s.ringName='Bushido'; s.babyfaceNamed=true;
      buildTimeline();
      const it = makeBout({opp:'The Veteran',caller:'veteran',finish:'loss',w:0,venue:'widebay',
        ctx:{loc:'Training Hall',place:'Your Name on a Card',bg:'show'}});
      Object.assign(it.b,{phase:1,wind:5,heat:3,trust:4,position:'corner',
        last:{motion:'bump',move:'feed',text:'You give him the bump and let the crowd react.',heatBefore:1,trustBefore:4}});
      s.q=[it];s.qi=0;show();
    });
    await page.waitForFunction(() => $('oppGlow').dataset.ready==='true' && $('boutArt').dataset.bushidoPose);
    const inspect = () => page.evaluate(() => {
      const art=$('boutArt'), image=$('oppGlow'), path=$('portSvgR').querySelector('img').getAttribute('src');
      const [,top,,tall] = PORTRAIT_FRAMES[opponentArtwork('The Veteran', 'vet', 'a')];
      const feet=Number(image.getAttribute('y')) + Number(image.getAttribute('height'))*(top+tall);
      const k=art.viewBox.baseVal, contact=$('paintedContact');
      const clip=$('arenaCameraRect');
      return { portrait:$('portSvg').querySelector('img').getAttribute('src'),
        readyPortrait:artworkURL('assets/bushido/wrestler/Angry Bushido comic portrait-5.png'),
        sameOpp:path===image.getAttribute('href')||artworkURL(path)===image.getAttribute('href'),
        apron:getComputedStyle(document.querySelector('.arena-apron')).display,
        planted:art.dataset.paintedFeet, feet, contactY:Number(contact.getAttribute('cy')), viewWidth:k.width,
        headsFit: Number(image.getAttribute('y'))+Number(image.getAttribute('height'))*top>=k.y,
        croppedAtCamera:Number(clip.getAttribute('y'))+Number(clip.getAttribute('height'))===k.y+k.height };
    });
    const desktop=await inspect();
    assert.equal(desktop.portrait,desktop.readyPortrait,'After selling an ordinary bump the nameplate must not look defeated');
    assert.ok(desktop.sameOpp);
    assert.equal(desktop.apron,'none');
    assert.equal(desktop.planted,'planted');
    assert.ok(Math.abs(desktop.feet-desktop.contactY)<.05);
    assert.ok(desktop.headsFit && desktop.croppedAtCamera);
    await page.setViewportSize({width:2560,height:420});
    await page.waitForFunction(width => $('boutArt').viewBox.baseVal.width>width,desktop.viewWidth,{timeout:4000});
    await page.setViewportSize({width:390,height:844});
    await page.evaluate(() => new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const phone=await inspect();
    assert.ok(phone.sameOpp && phone.headsFit && phone.croppedAtCamera);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.evaluate(() => {
      const it=s.q[s.qi]; it.b.phase=2; it.b.position='centre';
      Object.assign(it.b.last,{motion:'strike',move:'strike',text:'The crowd rises as you strike back.'});
      renderBout(it,true);
    });
    const animated=await page.evaluate(() => getComputedStyle($('paintedOpponent')).animationName);
    assert.equal(animated,'painted-reel','The rendered cut-out, not only its hidden fallback silhouette, must react');
    await page.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await page.evaluate(() => getComputedStyle($('paintedOpponent')).animationName),'none');
    assert.deepEqual(errors,[]);
    console.log('RING FRAMING PASS: portrait, roster identity, planted boots, adaptive crop and visible strike reaction');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
