const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try {
    for(const [width,height] of [[360,640],[390,844],[1024,576],[1366,768]]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      page.setDefaultTimeout(7500);
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
      const press=n=>page.getByRole('button',{name:n,exact:true}).click();
      const dialogue=()=>page.locator('#dialogue').textContent();
      const seed=()=>page.evaluate(()=>{
        s=freshState();s.name='Logan';s.babyfaceNamed=true;s.mon=220;s.rp=32;s.monthN=12;
        s.scene=story.findIndex(sc=>sc.loc==='The Kitchen');s.stageSeen=5;s.known.bcw=true;
        s.mode='month';s.mo={n:12,stage:5,offers:[{id:'local',v:'bcw',name:'Redgum',w:0}],picked:['local'],
          cal:[0,1,2,3].map(w=>({w,gap:null,show:w===0?'local':null})),wk:0,played:0};
        const random=Math.random;let queued;
        try {Math.random=()=>0;queued=genShow(0);} finally {Math.random=random;}
        const call=queued.find(x=>x.t==='call');
        if(!call?.bout.b.reelAgenda)throw Error('Eligible showboat booking did not get an agenda');
        s.q=[call];s.qi=0;buildTimeline();updateBars(null);show();
      });
      for(const branch of ['all','trade','no','shortchange','reclaim','cede']){
        await seed();
        assert.match(await dialogue(),/Tonight he’s got someone filming/);
        await press(branch==='all'||branch==='shortchange'?'Give him the full run he wants':
          branch==='no'?'Stick to the match you were booked for':'Give him one move in exchange for your comeback');
        assert.match(await dialogue(),branch==='all'||branch==='shortchange'?/clip will be about him/:branch==='no'?/less inclined to help/:/He agrees, but/);
        await press('Continue');
        if(['trade','reclaim','cede'].includes(branch)) {
          assert.match(await page.locator('#prepStatus').textContent(),/Your comeback follows his camera shot/);
          assert.equal(await page.locator('#ringCue[data-plan-cue]').count(),0,'Never reveal his decision before the cue');
          assert.equal(await page.locator('#spotCamera').isVisible(),false);
        }
        await page.evaluate(branch=>{
          const b=s.q[s.qi].b;b.phase=2;b.wind=4;b.heat=2;b.position='centre';
          if(branch==='reclaim'){b.trust=1;b.heat=3;}
          if(branch==='cede'){b.trust=0;b.wind=0;b.heat=1;}
          show();
        },branch);
        const before=await page.evaluate(()=>{const b=s.q[s.qi].b;return [b.wind,b.trust,b.wear]});
        const clickMove=async key=>{
          const el=page.locator('button[data-move="'+key+'"]');
          if(!await el.isVisible()) await page.keyboard.press(await el.getAttribute('aria-keyshortcuts'));
          await el.click();
        };
        if(branch==='all')await clickMove('feed-his-reel');
        else if(branch==='trade'){
          await page.getByText('He gave you the cue. The comeback is yours.',{exact:true}).waitFor();
          assert.equal(await page.locator('#ringCue[data-plan-cue="open"]').textContent(),'YOUR CUE');
          assert.match(await page.locator('#matchJob').textContent(),/His cue: “Yours.”/);
          assert.equal(await page.locator('#spotCamera').getAttribute('data-target'),'opponent');
          await clickMove('trade-his-reel');
        } else if(['reclaim','cede'].includes(branch)){
          await page.getByText('He keeps posing. That was meant to be your cue.',{exact:true}).waitFor();
          assert.equal(await page.locator('#ringCue[data-plan-cue="stolen"]').textContent(),'HE KEEPS THE CAMERA');
          if(branch==='cede')assert.match(await page.locator('#matchJob').textContent(),/Crowd 1\/3 · Stamina 0\/3/);
          const reclaim=page.locator('button[data-move="reel-take-back"]');
          assert.equal(await reclaim.count(),1);
          assert.equal(await reclaim.getAttribute('aria-disabled'),branch==='cede'?'true':null);
          if(branch==='cede'){
            await reclaim.evaluate(button=>button.click());
            assert.match(await page.locator('#matchJob .lock-next-step').textContent(),/agreed finish/);
            assert.equal(await page.evaluate(()=>s.q[s.qi].b.last),null,'Locked call must not advance');
          }
          assert.match(await page.locator('#spotCamera').textContent(),/STILL ON HIM/);
          const impacts=await page.locator('button[data-move="'+(branch==='reclaim'?'reel-take-back':'reel-let-go')+'"]').innerText();
          assert.match(impacts,branch==='reclaim'?/−2 Stamina/:/\+1 Stamina/);
          await clickMove(branch==='reclaim'?'reel-take-back':'reel-let-go');
        }
        else if(branch==='shortchange'){
          await clickMove('flash');
          await press('Continue without timing');
        }
        else {
          assert.equal(await page.getByRole('button',{name:/run of moves|comeback you agreed/}).count(),0);
          continue;
        }
        assert.equal(await page.locator('#ringCue[data-plan-cue]').count(),0,'Cue ends when the exchange is resolved');
        const b=await page.evaluate(()=>s.q[s.qi].b);
        assert.equal(b.finish,'loss');
        if(branch==='shortchange'){assert.equal(b.reelShortchanged,true);assert.match(await dialogue(),/move you promised/);continue;}
        assert.equal(b.wind,before[0]+(branch==='cede'?1:branch==='reclaim'||branch==='all'?-2:-1));
        assert.equal(b.wear,before[2]+Number(branch==='all'));
        assert.equal(b.reelOutcome,branch==='reclaim'?'reclaimed':branch==='cede'?'ceded':undefined);
        const camera=page.locator('#spotCamera');
        if(branch==='all')assert.equal(await camera.isVisible(),false);
        else {
          assert.match(await camera.textContent(),({trade:/YOUR COMEBACK/,reclaim:/FAN CAM/,cede:/HIS CLIP/})[branch]);
          assert.equal(await camera.getAttribute('data-target'),branch==='cede'?'opponent':'player');
          const fits=await camera.evaluate(el=>{
            const r=el.getBoundingClientRect(), c=el.parentElement.getBoundingClientRect();
            return r.width>0 && r.height>0 && r.left>=c.left && r.right<=c.right && r.top>=c.top && r.bottom<=c.bottom;
          });
          assert.ok(fits,'Viewfinder must fit inside the ring');
        }
        await page.reload();await press('Continue');
        assert.equal(await page.evaluate(()=>s.q[s.qi].b.reelOutcome),b.reelOutcome);
        assert.equal(await page.evaluate(()=>s.q[s.qi].b.reelDelivered),branch==='all'?'all':'trade');
        await press('Next exchange');
        assert.equal(await camera.isVisible(),false,'The viewfinder clears before the next exchange');
        if(await page.evaluate(()=>s.q[s.qi].b.phase)===4){
          const advance=page.locator('button[data-move="take-two"],button[data-move="give-two"]').first();
          if(!await advance.isVisible())await page.keyboard.press(await advance.getAttribute('aria-keyshortcuts'));
          await advance.click();
          await press('Continue without timing');
          await press('Next exchange');
        }
        await clickMove('booked');
        const skip=page.getByRole('button',{name:'Continue without timing',exact:true});
        if(await skip.isVisible())await skip.click();
        const pin=page.locator('.timing-beat[data-tag=pin]');
        if(await pin.isVisible()){
          await pin.getByRole('button',{name:'Start the count',exact:true}).click();
          await pin.locator('.timing-marker').evaluate(marker=>{
            const a=marker.getAnimations()[0];a.pause();a.currentTime=a.effect.getTiming().duration/4;
          });
          await pin.getByRole('button',{name:'PIN NOW',exact:true}).click();
        }
        await page.waitForFunction(()=>s.q[s.qi].b.last?.result);
        assert.equal(await page.evaluate(()=>s.q[s.qi].b.last.result.changedFinish===true || s.q[s.qi].b.last.result.fumbled===true),false);
        await press('Through the curtain');
        assert.match(await dialogue(),({all:/less of that reaction carries over/,trade:/room saw both of you/,reclaim:/A fan on the other side caught your comeback/,cede:/Your part of the agreement never makes it into the video/})[branch]);
      }
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': all three agendas, broken promise, effort/credit trade-off, finish and resume passed.');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
