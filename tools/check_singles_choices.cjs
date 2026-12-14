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
      await page.evaluate(()=>{
        s=freshState();s.name='Logan';s.babyfaceNamed=true;s.mon=300;
        s.scene=story.findIndex(sc=>sc.stage===3);s.stageSeen=3;s.monthN=1;s.mode='month';
        const offer={id:'local',v:'awf',name:'WAL at the hall',w:2};
        s.mo={n:1,stage:3,offers:[offer],picked:['local'],cal:[0,1,2,3].map(w=>({w,gap:null,show:w===2?'local':null})),wk:2,played:0};
        s.q=[{t:'gap',w:2,ctx:weekCtx(2,'Your Week','home')},{t:'show',w:2}];s.qi=0;
        updateBars(null);buildTimeline();show();
      });
      const prepTab=page.getByRole('button',{name:/Requests & prep/});
      if(await prepTab.isVisible()) await prepTab.click();
      await page.locator('[data-k=tape]').click();
      await press(/Watch without the drill/);
      assert.equal(await page.locator('#resultHeading').textContent(),'Two notes for next time');
      assert.deepEqual(await page.evaluate(()=>[s.mon,s.mo.cal[2].gap]),[300,'tape']);
      await page.reload();await press('Continue');
      assert.equal(await page.locator('#resultHeading').textContent(),'Two notes for next time');
      await press('Continue');
      await page.evaluate(()=>finishTyping());
      assert.match(await page.locator('#dialogue').textContent(),/opening on tape/);
      await press('Walk through the match together');
      await press('Continue');
      await press(/Lock up and work the hold/);
      await press('Next exchange');
      const read=page.getByRole('button',{name:/forearm you spotted|get a boot to the rope|catch him turning/i});
      if (!(await read.isVisible())) await press('More calls');
      await read.click();
      const stats=await page.evaluate(()=>{const b=s.q[s.qi].b;return [b.last.move,b.tapeScout,b.trust-b.last.trustBefore]});
      assert.deepEqual(stats.slice(0,2),['read-opening',true]); assert.ok(stats[2]===0||stats[2]===1);
      const variants=await page.evaluate(()=>{
        return ['veteran','bully','showboat'].map(caller=>{
          const b={...startBout({body:60,finish:'win',caller}),sixBeat:true,scouted:true,phase:1,wind:3,trust:1,heat:1};
          const offered=canUseScoutedRead(b);wrestleBeat(b,'read-opening');
          return [offered,b.wind,b.heat,b.trust,b.position||''];
        });
      });
      assert.deepEqual(variants,[[true,3,2,2,'corner'],[true,4,1,2,'ropes'],[true,2,3,2,'']]);
      const layouts=await page.evaluate(()=>{
        const seed={...startBout({body:60,finish:'win',caller:'bully'}),sixBeat:true,scouted:true,phase:1};
        const blocked=['liberty','interruptions','rookie','politics'].map(k=>!!canUseScoutedRead({...seed,[k]:true}));
        const cal=[{gap:'tape'},{gap:'rest',show:'old'},{gap:'light',show:'next'}];
        const worked=matchPrepFor(cal,2).scout, missed=matchPrepFor(cal.map((c,i)=>i===1?{...c,missed:true}:c),2).scout;
        return {blocked,worked:!!worked,missed:!!missed};
      });
      assert.deepEqual(layouts,{blocked:[false,false,false,false],worked:false,missed:true});
      for(const finish of ['win','loss']){
        await page.evaluate(finish=>{
          s=freshState();s.name='Logan';s.scene=story.findIndex(sc=>sc.loc==='The Locals');s.stageSeen=6;
          const it=makeBout({opp:'Rocco Steel',caller:'bully',finish,venue:'bcw',ctx:{loc:'Redgum',bg:'show'}});
          Object.assign(it.b,{phase:3,wind:0,trust:2,position:'centre',heat:2});
          s.q=[it];s.qi=0;buildTimeline();show();
        },finish);
        const simple=page.getByRole('button',{name:/Call a simple cover and keep the booked result/});
        if (!(await simple.isVisible())) await press('More calls');
        await simple.click();
        const resolved=await page.evaluate(()=>{const b=s.q[s.qi].b;return {result:b.last.result,heat:b.heat,wear:b.wear}});
        assert.deepEqual(resolved,{result:{won:finish==='win',rep:1},heat:1,wear:0});
        await page.reload();await press('Continue');
        assert.match(await page.locator('#boutOutcome').textContent(),/Quick finish/);
      }
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': tape study, read variants, incident guards, prep carryover, both singles finishes and save/resume passed.');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
