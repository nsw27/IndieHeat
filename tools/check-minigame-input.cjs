const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args:['--no-sandbox'] });
  try {
    for (const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]) {
      const p = await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      const errors = [];
      p.on('pageerror',e=>errors.push(e.message));
      await p.goto((process.env.GAME_URL || pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
      await p.evaluate(() => {
        s = freshState();
        Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(x=>x.stage===4)});
        s.q=[{t:'pay',v:'widebay',carny:'party',partyId:'balloons',ctx:{loc:'A kid’s birthday party',place:'By the driveway',bg:'partyLawn'}}];
        s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
      });
      const mount = (name, opts) => p.evaluate(({name,opts})=>{
        window.result = 'pending';
        const finish = (_,q)=>{window.result=q;};
        if (name==='timing') runTimingBeat($('choices'),'Hit the gold.',finish,{...opts,button:'Say it'});
        if (name==='clap') runComebackClap($('choices'),q=>{window.result=q;},opts);
        if (name==='rope') runRopeBreak($('choices'),q=>{window.result=q;},opts);
      },{name,opts});
      await mount('timing',{});
      const marker = p.locator('.timing-marker');
      assert.equal(await marker.evaluate(e=>getComputedStyle(e).animationPlayState),'paused');
      const before = await marker.evaluate(e=>e.offsetLeft);
      await p.waitForTimeout(360);
      assert.equal(await marker.evaluate(e=>e.offsetLeft),before);
      assert.equal(await p.evaluate(()=>result),'pending');
      await p.keyboard.press('Enter');
      assert.equal(await marker.evaluate(e=>getComputedStyle(e).animationPlayState),'running');
      assert.equal(await p.locator('.timing-hit').textContent(),'Say it');
      await p.evaluate(()=>{
        const marker=document.querySelector('.timing-marker');
        const a=marker.getAnimations()[0]; a.pause(); a.currentTime=a.effect.getTiming().duration/4;
      });
      await p.locator('.timing-beat[data-hit-window]').waitFor();
      await p.keyboard.press('Space');
      await p.waitForFunction(()=>window.result==='perfect');
      await mount('clap',{gap:155});
      await p.keyboard.press('Enter');
      await p.getByRole('button',{name:'Wait for GO',exact:true}).waitFor();
      await p.keyboard.press('Space');
      await p.waitForFunction(()=>window.result==='early');
      await mount('clap',{gap:110});
      await p.evaluate(() => new Promise(done => {
        const wrap=document.querySelector('.clap-beat'), go=wrap.querySelector('.clap-go');
        let lagged=false;
        const beats=[];
        const watch=new MutationObserver(()=>{
          const lit=wrap.querySelectorAll('.clap-row i.on').length;
          if(lit>beats.length) beats.push(performance.now());
          if (!lagged && lit) {
            lagged=true;
            const until=performance.now()+360;
            while(performance.now()<until) {}
          }
          if (wrap.classList.contains('go-now')) {
            watch.disconnect();
            if (go.textContent!=='GO! Fire up' || wrap.querySelectorAll('.clap-row i.on').length!==4)
              throw Error('GO prompt out of sync');
            const intervals=beats.slice(2).map((time,i)=>time-beats[i+1]);
            if (intervals.length!==2 || intervals.some(ms=>Math.abs(ms-110)>45))
              throw Error('Clap tempo broke: '+intervals.join(', '));
            setTimeout(()=>{go.click();done();},280);
          }
        });
        watch.observe(wrap,{attributes:true,subtree:true});go.click();
      }));
      await p.waitForFunction(()=>window.result==='hit');
      await mount('clap',{gap:75});
      await p.keyboard.press('Enter');
      await p.waitForFunction(()=>window.result==='late');
      await mount('rope',{time:360,taps:2});
      await p.evaluate(()=>{
        const go=document.querySelector('.rope-go');go.click();
        const until=performance.now()+400;
        while(performance.now()<until) {}
        go.click(); // The main thread couldn't repaint the clock. The deadline still counts.
      });
      await p.waitForFunction(()=>window.result===false);
      assert.match(await p.locator('.rope-clock span').textContent(),/1 \/ 2 pulls · 0.0 s left/);
      await p.evaluate(()=>{show();finishTyping();});
      await p.locator('[data-party-choice="crew"]').click();
      assert.match(await p.locator('.pack-beat p').textContent(),/clean load inside the clock saves 1 Body/i);
      for (const [column,job] of ['ropes','canvas','boards','steel'].entries()) {
        assert.equal(await p.locator('.pack-slot[data-next]').count(),1);
        assert.match(await p.locator('.pack-slot[data-next]').textContent(),new RegExp('^'+(column+1)+'Next'));
        await p.locator('.pack-job[data-job="'+job+'"]').click();
      }
      await p.waitForFunction(()=>s.q[s.qi].t==='res');
      assert.equal(await p.evaluate(()=>s.q[s.qi].e.bod),-1);
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': keyboard-ready timing, steady clap, early/missed inputs and a fair GO window, lag-safe rope deadline, clean pack-down');
      await p.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
