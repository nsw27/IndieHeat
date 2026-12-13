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
      const dialogue=()=>page.locator('#dialogue').textContent();
      const seed=(beat,flags={},carry=false)=>page.evaluate(({beat,flags,carry})=>{
        if(!carry){s=freshState();s.name='Logan';s.mon=300;s.babyfaceNamed=true;}
        Object.assign(s.f,flags);
        s.scene=story.findIndex(sc=>sc.steps.some(st=>st.favourBeat===beat));s.stageSeen=story[s.scene].stage;
        s.step=story[s.scene].steps.findIndex(st=>st.favourBeat===beat);s.q=null;s.qi=0;s.qctx=null;buildTimeline();show();
      },{beat,flags,carry});
      for(const take of [true,false]){
        await seed('tape');assert.match(await dialogue(),/spare roll/);
        await press('Continue');await page.reload();await press('Continue');
        await press(take?/Take the tape/:/buy your own/);await press('Continue');
        assert.match(await dialogue(),/Riley keeps asking/);
        await seed('collect',{},true);
        if(take){
          assert.match(await dialogue(),/above those trainees/);
          await press('Continue');await press(/tape didn’t buy him/);
          assert.match(await dialogue(),/hard work/);await press('Continue');
        }
        assert.match(await dialogue(),/Kip Rainer and Mara Holt/);
        assert.equal(await page.evaluate(()=>s.f.favour_collect),take?'no':undefined);
      }
      for(const guarantee of [true,false]){
        await seed('share',{showPath:true,promoteNext:true,backedShane:true,fuelPromised:true,builtLocals:true});
        const initial=await page.evaluate(()=>{const p=ownCardPlan(s);return [p.smallCost,p.fullCost,p.confirmed]});
        assert.match(await dialogue(),/add twenty to my pay/);
        await press('Continue');await press(guarantee?/put the extra \$20/:/Don’t buy the share/);
        assert.match(await dialogue(),guarantee?/extra twenty comes out/:/petrol transfer/);
        await page.reload();await press('Continue');
        const updated=await page.evaluate(()=>{const p=ownCardPlan(s);return [p.smallCost,p.fullCost,p.confirmed,s.mon]});
        assert.deepEqual(updated,[initial[0]+20*Number(guarantee),initial[1]+20*Number(guarantee),
          guarantee?[...initial[2],'Shane Danger']:initial[2],300]);
        await press('Continue');
        assert.match(await dialogue(),/quote for the hall/);
      }
      await seed('share',{showPath:true,promoteNext:true,backedShane:true});
      assert.match(await dialogue(),/quote for the hall/);
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': late tape debt, clean refusal, conditional flyer, budget and resume passed.');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
