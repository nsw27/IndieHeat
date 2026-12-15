const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args:['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport:{width:1366,height:768} });
    const errors = [];
    const audio404s = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', request => {
      if (/\/assets\/audio\//.test(request.url())) audio404s.push(request.url());
    });
    await page.addInitScript(() => {
      const AudioElement = window.Audio;
      window.audioProbe = [];
      window.playedAudio = [];
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function(){
        if (this instanceof AudioElement) playedAudio.push(this.src);
        return play.call(this);
      };
      window.Audio = function Audio(src) {
        const player = src ? new AudioElement(src) : new AudioElement();
        window.audioProbe.push(player);
        return player;
      };
    });
    const packaged = !!process.env.PACKAGED_GAME_URL;
    await page.goto((process.env.PACKAGED_GAME_URL || pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
    const playing = (i, loop) => page.evaluate(({i,loop,packaged}) =>
      audioProbe.filter(node => !!node.loop === loop && (packaged ? node.src.startsWith('data:audio/ogg') : node.src.includes(i)) &&
        !node.paused && node.readyState >= 2).length, {i,loop,packaged});
    const sounds = () => page.evaluate(() => audioProbe.map(a=>[a.loop,a.paused,a.readyState,a.error?.message]));
    assert.equal((await sounds()).length,0,'No autoplay before input');
    const music = page.locator('#title [data-audio-music]');
    await page.locator('#aboutBtn').click();
    await page.waitForFunction(packaged => audioProbe.some(a=>a.loop && a.readyState>=2 && !a.paused &&
      (packaged ? a.src.startsWith('data:audio/ogg') : a.src.includes('menu-rock.ogg'))),packaged);
    await page.keyboard.press('Escape');
    await music.click();
    assert.equal(await music.textContent(),'Music: Off');
    assert.equal(await playing('menu-rock',true),0);
    // Music-only mute must still play gameplay feedback.
    await page.evaluate(()=>playCues(['slam','pinSlap','bell','ringRoar','ringRise','strike','mat','success','blockedMove']));
    await page.waitForFunction(() => audioProbe.some(a=>!a.loop && a.readyState>=2 && !a.paused));
    await page.waitForFunction(() => audioProbe.filter(a=>!a.loop).length>=10 &&
       audioProbe.filter(a=>!a.loop).every(a=>a.readyState>=2 && !a.error));
    if (!packaged) {
      await page.waitForFunction(()=>[
        'ring-heavy-bump','pin-slap','ring-finish','ringside-roar','ringside-rise','ring-punch','ring-mat-bump'
      ].every(file=>playedAudio.some(src=>src.endsWith('/'+file+'.ogg'))));
    }
    const master = page.locator('#title [data-audio-master]');
    await master.click();
    assert.equal(await master.textContent(),'Sound: Off');
    assert.ok((await sounds()).every(([,paused])=>paused));
    const n = await page.evaluate(()=>__chimes);
    await page.evaluate(()=>playCues(['bell','success']));
    assert.equal(await page.evaluate(()=>__chimes),n);
    await page.reload();
    assert.equal(await master.textContent(),'Sound: Off');
    assert.equal(await music.textContent(),'Music: Off');
    await master.click();
    assert.equal(await playing('menu-rock',true),0);
    await music.click();
    await page.waitForFunction(() => audioProbe.some(a=>a.loop && a.readyState>=2 && !a.paused));
    await page.evaluate(()=>{
      s=freshState();
      Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(row=>row.stage===5),stageSeen:5,monthN:4,mode:'month'});
      s.mo={n:4,wk:0,stage:5,offers:[],picked:[],played:0,cal:[{},{},{},{}]};
      s.q=[{t:'gap',w:0,ctx:weekCtx(0,'Your Week','home')}];s.qi=0;
      showScreen('play');show();finishTyping();
    });
    await page.waitForFunction(packaged => audioProbe.filter(a=>a.loop).length===2 &&
      audioProbe.some(a=>a.loop && a.readyState>=2 && !a.paused &&
      (packaged ? a.src.startsWith('data:audio/ogg') : a.src.includes('week-planner.ogg'))),packaged);
    assert.equal(await page.evaluate(()=>audioProbe.filter(a=>a.loop&&!a.paused).length),1);
    await page.locator('#notebookBtn').click();
    assert.ok((await sounds()).filter(([loop])=>loop).every(([,paused])=>paused));
    await page.locator('#notebookClose').click();
    await page.waitForFunction(() => audioProbe.some(a=>a.loop && !a.paused));
    await page.evaluate(()=>{
      const ctx={loc:'Kestrel',place:'Ringside',bg:'show'};
      s.q=[makeBout({opp:'WAL Regular',caller:'veteran',finish:'loss',venue:'awf',ctx})];s.qi=0;
      renderQ();
    });
    assert.ok((await sounds()).filter(([loop])=>loop).every(([,paused])=>paused),'No soundtrack masking match cues');
    if (!packaged) await page.waitForFunction(()=>playedAudio.some(src=>src.endsWith('/ring-opening.ogg')));

    await page.waitForFunction(() => audioProbe.some(a=>!a.loop && !a.paused && a.readyState>=2));
    await page.evaluate(()=>{
      s=freshState();s.name='Ari';s.scene=story.findIndex(sc=>sc.loc==='Ternhaven');s.stageSeen=6;s.step=0;s.mon=120;
      s.q=genPost({venue:'widebay',win:true,tag:true},story[s.scene]);s.qi=0;
      buildTimeline();showScreen('play');show();finishTyping();
    });
    await page.getByRole('button',{name:/play the drive/i}).click();
    assert.ok((await sounds()).filter(([loop])=>loop).every(([,paused])=>paused));
    await page.getByRole('button',{name:'Start driving',exact:true}).click();
    await page.waitForFunction(packaged => audioProbe.some(a=>a.loop && !a.paused && a.readyState>=2 &&
      (packaged ? a.src.startsWith('data:audio/ogg') : a.src.includes('menu-rock.ogg'))),packaged);
    await page.getByRole('button',{name:'Skip drive',exact:true}).click();
    assert.ok((await sounds()).filter(([loop])=>loop).every(([,paused])=>paused),'Driving music ends on skip');
    assert.deepEqual(errors,[]);
    assert.deepEqual(audio404s,[]);
    console.log('Audio decoded; independent mute persists; title, planner and driving tracks switch cleanly; Pause and ringside stop music; match SFX still play.');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
