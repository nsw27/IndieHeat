const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try {
    for(const [width,height] of [[360,640],[1366,768]]) {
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
      for(const branch of ['all','trade','no','shortchange']){
        await seed();
        assert.match(await dialogue(),/Tonight he’s got someone filming/);
        await press(branch==='all'||branch==='shortchange'?'Give him the full run he wants':
          branch==='trade'?'Give him one move in exchange for your comeback':'Stick to the match you were booked for');
        assert.match(await dialogue(),branch==='all'||branch==='shortchange'?/clip will be about him/:branch==='trade'?/gives you one comeback/:/less inclined to help/);
        await press('Continue');
        await page.evaluate(()=>{
          const b=s.q[s.qi].b;b.phase=2;b.wind=4;b.heat=2;show();
        });
        const before=await page.evaluate(()=>{const b=s.q[s.qi].b;return [b.wind,b.trust,b.wear]});
        if(branch==='all')await press('Give him the run of moves he asked for');
        else if(branch==='trade')await press('Give him the one move, then take your opening');
        else if(branch==='shortchange')await press('Get up and work a quick comeback');
        else {
          assert.equal(await page.getByRole('button',{name:/run of moves|take your opening/}).count(),0);
          continue;
        }
        const b=await page.evaluate(()=>s.q[s.qi].b);
        assert.equal(b.finish,'loss');
        if(branch==='shortchange'){assert.equal(b.reelShortchanged,true);assert.match(await dialogue(),/move you promised/);continue;}
        assert.equal(b.wind,before[0]-(branch==='all'?2:1));
        assert.equal(b.wear,before[2]+Number(branch==='all'));
        await page.reload();await press('Continue');
        assert.equal(await page.evaluate(()=>s.q[s.qi].b.reelDelivered),branch);
        await press('Next exchange');await press('Work the agreed pin sequence');await press('Through the curtain');
        assert.match(await dialogue(),branch==='all'?/less of that reaction carries over/:/room saw both of you/);
      }
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': all three agendas, broken promise, effort/credit trade-off, finish and resume passed.');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
