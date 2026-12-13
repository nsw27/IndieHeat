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
      const press=n=>page.getByRole('button',{name:n}).click();
      const gap=opts=>page.evaluate(opts=>{
        if(!opts.carry){s=freshState();s.name='Logan';s.babyfaceNamed=true;s.mon=300;s.rp=30;}
        if(opts.circuit)s.circuit={shows:0,venues:[]};
        if(opts.force)s.f.mustWork=true;
        s.scene=story.findIndex(sc=>sc.stage===3);s.stageSeen=3;s.monthN=1;s.mode='month';
        const offer={id:'local',v:'awf',name:'WAL at the hall',w:2};
        s.mo={n:1,stage:3,offers:opts.booking?[offer]:[],picked:opts.booking?['local']:[],
          cal:[0,1,2,3].map(w=>({w,gap:null,show:opts.booking&&w===2?'local':null})),wk:2,played:0};
        s.q=opts.booking&&opts.carry?[{t:'show',w:2}]:[{t:'gap',w:2,ctx:weekCtx(2,'Your Week','home')}];
        s.qi=0;updateBars(null);buildTimeline();show();
      },opts);
      const corner=page.locator('[data-k=corner]');
      for(const branch of ['cue','clap','wait']) {
        await gap({});
        const before=await page.evaluate(()=>[s.mon,s.bod,s.rp,s.ca]);
        const prepTab=page.getByRole('button',{name:/Requests & prep/});
        if(await prepTab.isVisible()) await prepTab.click();
        await corner.click();
        assert.match(await page.locator('#dialogue').textContent(),/tap your knee once/);
        await press('Continue');
        assert.match(await page.locator('#dialogue').textContent(),/All of them/);
        await press('Watch Nate');
        assert.match(await page.locator('#dialogue').textContent(),/still searching the room/);
        await press('Continue');
        await page.reload();await press('Continue');
        await press({cue:/Tap your knee/,clap:/Get the front row/,wait:/next call himself/}[branch]);
        await press('Continue');await press('Continue');
        assert.equal(await page.locator('#resultHeading').textContent(),{cue:'He heard the call',clap:'The front row came with him',wait:'He found the hold himself'}[branch]);
        assert.deepEqual(await page.evaluate(()=>[s.mon,s.bod,s.rp,s.ca]),[before[0],before[1],before[2]+({cue:2,clap:0,wait:1}[branch]),before[3]+(branch==='clap'?2:0)]);
        await gap({carry:true});
        assert.equal(await corner.count(),0);
        await gap({carry:true,booking:true});
        await press('Check the ring and watch the opener'); await page.evaluate(()=>finishTyping());
        const recap=await page.locator('#dialogue').textContent();
        if(branch==='cue')assert.match(recap,/trainer from Nate’s show put in a word/);
        else assert.doesNotMatch(recap,/trainer from Nate’s show/);
      }
      for(const opt of [{booking:true},{circuit:true},{force:true}]){
        await gap(opt);assert.equal(await corner.count(),0);
      }
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': all three corner choices, restore, once-only recommendation, and availability gates passed.');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
