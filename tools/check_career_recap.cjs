const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try {
    for(const [width,height] of [[360,640],[720,540],[1366,768]]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      page.setDefaultTimeout(7500);
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
      const press=name=>page.getByRole('button',{name,exact:true}).click();
      assert.equal(await page.locator('#savedRecapBtn').isVisible(),false);
      await page.evaluate(()=>{
        s=freshState();s.name='Logan';s.babyfaceNamed=true;s.ringName='Kid Breakwater';
        s.scene=story.findIndex(sc=>sc.loc==='The Kitchen');s.stageSeen=5;s.step=0;
        Object.assign(s.f,{paidFirstBlock:true,phoneBookingPhoto:true,missedKestrelShift:true,hallMatchOnTape:true,paidInRing:true,
          redgumPressPitch:true,redgumPosterReply:'chef',redgumPosterReplySeen:true});
        s.log=[{stage:5,loc:'Your wrestling page',t:'Put a chef’s hat on the poster and apologise'}];
        s.mo={n:1,stage:5,offers:[{id:'redgum',v:'bcw',w:2,name:'Redgum Saturday'}],picked:['redgum'],
          cal:[{gap:'rest'},{gap:null},{gap:null,show:'redgum'},{gap:null}],wk:1,played:0};
        s.mon=1;s.monthN=1;s.mode='month';s.q=[{t:'gap',w:1,ctx:weekCtx(1,'Your Week','home')}];s.qi=0;
        buildTimeline();updateBars(null);show();
      });
      await page.locator('#notebookBtn').click();
      const recap=page.locator('#recapBody');
      assert.ok(await recap.isVisible());
      assert.match(await recap.innerText(),/Right now · Next booking: Redgum Saturday/);
      assert.match(await recap.innerText(),/short for travel/);
      assert.match(await recap.innerText(),/chef-hat edit/);
      assert.doesNotMatch(await recap.innerText(),/Robby.*turned|Mack Malloy/);
      await page.getByText('Earlier turning points',{exact:true}).click();
      assert.match(await recap.innerText(),/Kid Breakwater/);
      await press('Stats & notebook');
      assert.ok(await page.locator('#notebookBody').isVisible());
      assert.equal(await recap.isVisible(),false);
      await press('Career recap');
      assert.ok(await recap.isVisible());
      assert.ok(await recap.evaluate(x=>x.scrollWidth<=x.clientWidth+1));
      await press('Main menu');
      await page.reload();
      const pass=async()=>page.evaluate(()=>localStorage.getItem(SAVE_KEY));
      const raw=await pass();
      await press('Career recap');
      assert.match(await recap.innerText(),/Next booking: Redgum Saturday/);
      assert.ok(!(await page.locator('#pauseTools').isVisible()));
      assert.equal(await pass(),raw);
      await press('Close recap');
      assert.equal(await pass(),raw);
      await press('Continue');
      assert.equal(await page.evaluate(()=>s.q[s.qi].w),1);
      await page.evaluate(()=>{
        s=freshState();s.name='New Kid';s.scene=0;s.step=0;s.stageSeen=-1;buildTimeline();show();
      });
      await page.keyboard.press('Escape');
      assert.match(await recap.innerText(),/Right now · The Flier/);
      assert.match(await recap.innerText(),/just getting started/);
      assert.doesNotMatch(await recap.innerText(),/Redgum|Robby/);
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': title recap, pause tabs, selected booking, milestones, no spoilers and read-only save passed.');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
