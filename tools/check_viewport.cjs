// Serve the source locally or set GAME_URL to the *offline packaged* file.
const assert = require('node:assert/strict');
const {chromium}=require('playwright');
const url=process.env.GAME_URL || 'http://127.0.0.1:8874/';
const sizes=[[360,640],[390,844],[844,390],[720,540],[1024,576],[1366,768],[1638,832],[1920,1080],[2560,1080]];
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox']});
  try {
    for(const [width,height] of sizes){
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
      await page.addInitScript(()=>{Object.defineProperty(window,'indieHeatDesktop',{value:{
        quit:()=>{}, getFullscreen:()=>Promise.resolve(false), toggleFullscreen:()=>Promise.resolve(), onFullscreenChanged:()=>{}
      },configurable:true});});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(url);await page.evaluate(()=>document.fonts.ready);
      const at=width+'×'+height;
      const assertInside=async(selector)=>{
        const b=await page.locator(selector).boundingBox();
        assert.ok(b && b.x>=-1 && b.y>=-1 && b.x+b.width<=width+1 && b.y+b.height<=height+1,
                  at+' clipped '+selector+' '+JSON.stringify(b));
      };
      const noShellScroll=async()=>assert.ok(await page.evaluate(()=>{
        for(const el of [document.documentElement,document.body,$('game'),document.querySelector('.screen.active'),$('title').querySelector('.poster-copy'),$('vn').querySelector('.main')]) {
          if(!el.getClientRects().length) continue;
          const css=getComputedStyle(el);
          if(!['hidden','clip','visible'].includes(css.overflowY) || el.scrollTop || el.scrollLeft) return false;
        }
        return document.documentElement.scrollHeight<=innerHeight+1;
      }),at+' shell scrolls');
      const shot=async(name)=>{if(process.env.SCREENSHOTS && [360,844,1366,1638].includes(width))await page.screenshot({path:process.env.SCREENSHOTS+'/'+width+'-viewport-'+name+'.png',animations:'disabled'});};
      await page.evaluate(()=>{for(const id of ['contBtn','savedRecapBtn','saveNote'])$(id).hidden=false;
        $('saveNote').textContent='Career save · Chapter Four';});
      await noShellScroll();
      for(const selector of ['#contBtn','#startBtn','#circuitBtn','#quitBtn','#saveFilesBtn','#aboutBtn','#savedRecapBtn','#title [data-desktop-fullscreen]'])await assertInside(selector);
      assert.ok(await page.locator('.poster-copy').evaluate(e=>e.scrollHeight<=e.clientHeight+2),at+' title copy is crowded');
      await shot('title');
      await page.locator('#aboutBtn').click();
      assert.match(await page.locator('#aboutGame').innerText(),/not a documentary/);
      await assertInside('#aboutGame button');await page.locator('#aboutGame button').click();
      await page.locator('#circuitBtn').click();await assertInside('#startCircuit');
      await page.locator('#circuitMenu .ghostbtn').click();
      await page.locator('#startBtn').click();await assertInside('#beginBtn');
      await page.evaluate(()=>{
        s=freshState();s.name='Alexander Montgomery';s.ringName='The Longest Name on the Card';s.babyfaceNamed=true;
        s.known={widebay:true,bcw:true};s.owSeen=true;$('row-ow').classList.remove('locked');
        $('nm').textContent=s.name;buildTimeline();
        const ctx={loc:'A full crew waiting at the training yard',place:'Crimson Star’s backyard',bg:'yard'};
        s.q=[L('wife','The electricity bill came today. '.repeat(80),'a',{ctx,nm:'A deliberately long name for the speaker'})];s.qi=0;show();
        $('dialogue').textContent='The electricity bill came today. '.repeat(80);
      });
      await assertInside('#choices button');
      const read=await page.locator('#dbox').evaluate(e=>{e.scrollTop=500; return e.scrollTop;});
      assert.ok(read>0,at+' long dialogue cannot scroll');
      await noShellScroll();await shot('dialogue');
      await page.evaluate(()=>{openMonth();show();});
      await assertInside('#lockBtn');await noShellScroll();await shot('booking');
      await page.evaluate(()=>{
        const match=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',drill:true,tutorial:true,w:0,venue:'widebay',
          ctx:{loc:'Ternhaven',place:'Practice match',bg:'show'}});
        Object.assign(match.b,{phase:3,format:'feature',production:'walkup',prep:{drilled:true,timing:true,rested:true,promo:true},trust:3,wind:4,heat:6});
        s=freshState();s.name='Alex';s.babyfaceNamed=true;buildTimeline();s.q=[match];s.qi=0;show();
      });
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      await noShellScroll();await assertInside('#boutArt');
      assert.ok((await page.locator('#boutArt').boundingBox()).height>=(height<420?80:100),at+' collapsed ring');
      const last=page.locator('#choices button:visible').last();await last.scrollIntoViewIfNeeded();
      assert.ok(await last.evaluate(e=>{const a=e.getBoundingClientRect(),b=$('choices').getBoundingClientRect();return a.top>=b.top-1 && a.bottom<=b.bottom+1;}),at+' bottom move is unreachable');
      const move=page.locator('#choices .choice-btn:visible').first();
      await move.scrollIntoViewIfNeeded();
      // Reduced motion still paints high-contrast focus and hover states.
      if(width>=700) await move.hover();
      else { await page.keyboard.press('Tab'); await move.focus(); }
      // Entry animations can move a card briefly; assert the settled state.
      await page.waitForFunction(e=>getComputedStyle(e).backgroundColor==='rgb(255, 229, 168)',await move.elementHandle(),{timeout:3000});
      const selected=await move.evaluate(e=>{
        const card=getComputedStyle(e), child=e.querySelector('.bout-action-copy');
        return [card.color,card.backgroundColor,child&&getComputedStyle(child).color];
      });
      assert.deepEqual(selected,['rgb(38, 18, 12)','rgb(255, 229, 168)','rgb(38, 18, 12)'],at+' choice highlight contrast');
      assert.ok(await page.evaluate(()=>{
        const d=$('dbox').getBoundingClientRect(),c=$('choices').getBoundingClientRect();
        return d.bottom<=c.top+1;
      }),at+' choice list overlaps reading');
      await noShellScroll();await shot('match');
      await page.evaluate(()=>{
        const ctx={loc:'Kestrel Youth Hall',place:'An hour before doors',bg:'hall'};
        const it=makeBout({opp:'The Veteran',caller:'veteran',finish:'loss',ctx,venue:'awf'});
        it.b.hallAudition=true;it.b.wear=8;it.b.impactSite='back';
        const recap=finishBout(it,{won:false,rep:0})[0];
        // Exercise a legacy save that still carries the pre-match context.
        recap.ctx=ctx;s.q=[recap];s.qi=0;show();
      });
      assert.match(await page.locator('#place').textContent(),/Behind the curtain/);
      for (const selector of ['#momentPanel','#practiceCoach','#prepStatus','#boutBrief','#tagStatus'])
        assert.equal(await page.locator(selector).isVisible(),false,at+' stale art or coaching '+selector);
      await assertInside('#choices [data-primary=cont]');await noShellScroll();
      await shot('aftermath');
      await page.evaluate(()=>{showScreen('end');$('endTitle').textContent='You kept your spot';
        $('endText').textContent='Another town, another crowd. '.repeat(120);});
      await assertInside('#againBtn');await noShellScroll();
      assert.deepEqual(errors,[],at+' browser errors');console.log(at+' title, name, long dialogue, booking, match and ending fit');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
