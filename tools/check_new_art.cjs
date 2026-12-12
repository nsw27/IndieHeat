const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM, args:['--no-sandbox']});
  try {
    for (const viewport of [{width:1366,height:768},{width:390,height:844}]) {
      const page = await browser.newPage({viewport,reducedMotion:'reduce'});
      const errors = [];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(process.env.GAME_URL || 'http://127.0.0.1:8877/?fast=1');
      const result = await page.evaluate(async () => {
        function seed() {
          s=freshState(); s.name='Andrew'; s.ringName='Bushido'; s.babyfaceNamed=true;
          buildTimeline(); showScreen('play');
        }
        const defs=[
          ['club win',false,true,0,'bcw','result-win','club'],
          ['hall loss',false,false,0,'pcyc','result-loss','hall'],
          ['injured hall loss',false,false,5,'pcyc','result-hurt','hall'],
          ['training win',true,true,0,null,'training-win','training'],
          ['training loss',true,false,0,null,'training-loss','training']
        ];
        const assets = new Set();
        function fit(el) {
          const [x,y,width,height]=['x','y','width','height'].map(k=>Number(el.getAttribute(k)));
          const r={x,y,width,height}, v=$('boutArt').viewBox.baseVal;
          return r.width>0 && r.height>0 && r.x>=v.x && r.x+r.width<=v.x+v.width && r.y>=v.y && r.y+r.height<=v.y+v.height;
        }
        for (const [label,drill,won,wear,venue,pose,ref] of defs) {
          seed();
          const it=makeBout({opp:drill?'Training Partner':'The Veteran',caller:'veteran',finish:won?'win':'loss',drill,venue,
            ctx:{loc:'Match',place:'Before the bell',bg:drill?'trainingYard':'show'}});
          it.b.wear=wear; if (wear) it.b.impactSite='back';
          Object.assign(it.b,{phase:3,last:{motion:won?'pin-win':'pin-loss',move:'booked',text:'The bell goes.',heatBefore:1,trustBefore:2,
            result:{won,rep:0}}});
          s.q=[it]; s.qi=0;show();
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          const art=$('boutArt');
          if (art.dataset.resultPose!==pose||art.dataset.refArt!==ref) throw Error(label+' mapped incorrectly');
          if (!fit($('boutResultArt'))||!fit($('boutRefArt'))) throw Error(label+' clips');
          for (const id of ['boutResultArt','boutRefArt']) assets.add($(id).getAttribute('href'));
          it.b.last.result.method='countout'; renderBout(it);
          if (art.dataset.resultPose) throw Error('Played a pin pose on a count-out');
          delete it.b.last.result.method;
          it.b.last.result.draw=true; renderBout(it);
          if (art.dataset.resultPose) throw Error('Celebrated a draw');
          it.b.mask=true; it.b.last.result.draw=false; renderBout(it);
          if (drill ? !!art.dataset.resultPose : !art.dataset.resultPose?.startsWith('merc-')) throw Error('Wrong gear under the hood');
        }
        function find(loc,key) {
          s.scene=story.findIndex(sc=>sc.loc===loc);
          s.step=story[s.scene].steps.findIndex(st=>st.ctx?.bg===key || st.label===key);
          if(s.step<0) throw Error(key);
          s.stageSeen=story[s.scene].stage;
        }
        function panel(key) {
          const fig=$('momentPanel');
          if (fig.hidden || document.body.dataset.scene!==key || !fig.firstElementChild.alt) throw Error(key+' did not display.');
          assets.add(fig.firstElementChild.getAttribute('src'));
        }
        seed(); find('The Plan','curtainNerves');show();panel('curtainNerves');
        s.step++;show();
        if (!$('momentPanel').hidden) throw Error('Pre-match panel leaked into ring');
        seed(); find('The Kitchen','redgumCanteen');show();panel('redgumCanteen');
        seed(); find('Front of the Poster','How do you take the poster spot?');show();
        if (!$('momentPanel').hidden) throw Error('Front page before press choice');
        const press=story[s.scene].steps[s.step]; choose(press,press.options[0]);
        const paper=s.q.findIndex(beat=>beat.ctx?.bg==='redgumFrontPage');
        if (paper<0) throw Error('Press choice did not queue headline');
        s.qi=paper;show();panel('redgumFrontPage');
        seed();
        const redgum=makeBout({opp:'Rocco Steel',caller:'bully',finish:'loss',venue:'bcw',ctx:{loc:'Redgum',bg:'show'}});
        const loss={won:false,rep:0};
        if(finishBout(redgum,loss).some(beat=>beat.ctx?.bg==='redgumHighFives')) throw Error('High fives without headband payoff');
        redgum.b.headbands=true;
        s.q=finishBout(redgum,loss);s.qi=s.q.findIndex(beat=>beat.ctx?.bg==='redgumHighFives');
        if(s.qi<1 || s.q[0].ctx.bg!=='backstage') throw Error('Missing ringside payoff or wrong recap');
        show();panel('redgumHighFives');
        await Promise.all([...assets].map(async src => {
          const image=new Image();image.src=src;await image.decode();
          if (!image.naturalWidth) throw Error('Artwork failed to load');
          if (location.protocol==='file:' && !src.startsWith('data:image/webp;')) throw Error('Offline art failed');
        }));
        return assets.size;
      });
      assert.equal(result,12);
      assert.deepEqual(errors,[]);
      console.log(viewport.width+'x'+viewport.height+': 12 illustrations loaded on intended beats; wrong attire and context cases rejected.');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
