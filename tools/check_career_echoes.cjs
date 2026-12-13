const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try {
    for(const viewport of [{width:360,height:640},{width:1366,height:768}]){
      const page=await browser.newPage({viewport,reducedMotion:'reduce'});
      page.setDefaultTimeout(7000);
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
      const next=()=>page.getByRole('button',{name:'Continue',exact:true}).click();
      const dialogue=()=>page.locator('#dialogue').textContent();
      const seed=(loc,key,flags)=>page.evaluate(({loc,key,flags})=>{
        s=freshState();s.name='Logan';Object.assign(s.f,flags);
        s.scene=story.findIndex(sc=>sc.loc===loc);
        const sc=story[s.scene];s.stageSeen=sc.stage;s.step=sc.steps.findIndex(st=>st.careerEcho===key);
        show();
      },{loc,key,flags});
      for(const worked of [true,false]){
        await seed('Ternhaven','entrance',{[worked?'workedAsh':'passedAsh']:true});
        assert.match(await dialogue(),/Neither of you says twelve minutes/);
        await next();
        assert.match(await dialogue(),worked?/you’re allowed to stop it/:/Give us ten seconds/);
        await next();await next();
        assert.match(await dialogue(),/Coastal League Wrestling/);
      }
      for(const flags of [{fanHeadbands:true,redgumPosterReply:'chef'},{redgumPressPitch:true,redgumPosterReply:'plain'},{}]){
        await seed('Pack-Down','ownDoors',{showPath:true,...flags});
        assert.match(await dialogue(),/running order instead/);
        await page.reload();await next();
        assert.match(await dialogue(),/running order instead/);
        await next();
        assert.match(await dialogue(),flags.fanHeadbands?/headband over a beanie/:flags.redgumPressPitch?/bloke from the Redgum kitchen/:/first bloke to buy a ticket/);
        await next();
        if(flags.redgumPosterReply==='chef')assert.match(await dialogue(),/old chef poster/);
        await next();
        assert.match(await dialogue(),/pay them while the trailer/);
        assert.deepEqual(await page.evaluate(()=>[s.mon,s.ca,s.rp]),[220,0,10]);
      }
      await seed('Pack-Down','ownDoors',{showPath:true,cancelledShow:true,redgumPressPitch:true});
      assert.match(await dialogue(),/last flier down/);
      await seed('One More Saturday','localDoors',{showPath:false,steppedAway:true,redgumPressPitch:true,redgumPosterReply:'chef'});
      assert.match(await dialogue(),/drawn a chef’s hat/);
      await next();await next();
      assert.match(await dialogue(),/light pole outside the chemist/);
      assert.deepEqual(errors,[]);
      console.log(viewport.width+'×'+viewport.height+': both soundchecks, run-or-cancel doors check, three fan variants and closing callback passed.');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
