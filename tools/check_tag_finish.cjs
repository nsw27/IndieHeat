const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try {
    for(const [width,height] of [[360,640],[390,844],[1024,576],[720,540],[1366,768]]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      page.setDefaultTimeout(7000);
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
      const seed=(legal,wind,partner,sync,lane,win=true,circuit=false)=>page.evaluate(cfg=>{
        s=freshState();s.name='Logan';s.babyfaceNamed=true;if(cfg.circuit)s.circuit={};
        s.scene=story.findIndex(sc=>sc.loc==='The Locals');s.stageSeen=story[s.scene].stage;
        const ctx={loc:'The Locals',place:'Ternhaven',bg:'show'};
        const it=makeBout({opp:'Visiting Tag Team',caller:'veteran',finish:cfg.win?'win':'loss',venue:'widebay',ctx});
        startTag(it.b,cfg.sync);Object.assign(it.b,{phase:3,heat:4,wind:cfg.wind});
        Object.assign(it.b.tag,{legal:cfg.legal,wind:cfg.partner,lane:cfg.lane});
        s.q=[it];s.qi=0;buildTimeline();show();
      },{legal,wind,partner,sync,lane,win,circuit});
      const select= n=>page.getByRole('button',{name:n});
      const snapshot=()=>page.evaluate(()=>{
        const b=s.q[s.qi].b;
        return {phase:b.phase,heat:b.heat,legal:b.tag.legal,sync:b.tag.sync,result:b.last?.result,hold:b.last?.holdPhase,wear:b.wear};
      });
      await seed('johnny',5,1,2,true);
      assert.match(await page.locator('#matchPrompt').textContent(),/Robby’s legal but running on empty/);
      await select(/Tag the fresh wrestler/).click();
      const tag=await snapshot();
      assert.match(await page.locator('#bushidoStance').getAttribute('href'),/bushido|stance/i);
      assert.equal(await page.locator('#boutBushido').evaluate(el=>getComputedStyle(el).display!=='none'),true,
        'the legal player is shown after the tag');
      assert.deepEqual(tag,{phase:3,heat:3,legal:'you',sync:2,result:null,hold:true,wear:0});
      await page.reload();await select('Continue').click();
      assert.deepEqual(await snapshot(),tag);
      await select('Back to the finish').click();
      assert.equal(await select(/Tag the fresh wrestler/).count(),0);
      await select(/Work the booked finish/).click();
      assert.equal((await snapshot()).result.won,true);
      await seed('you',4,3,0,false,false);
      assert.equal(await select(/Call for a simple cover/).count(),0);
      await select(/call the finish again/).click();
      const reset=await snapshot();
      assert.deepEqual(reset,{phase:3,heat:3,legal:'you',sync:1,result:null,hold:true,wear:0});
      await page.reload();await select('Continue').click();
      assert.deepEqual(await snapshot(),reset);
      await select('Back to the finish').click();await select(/Work the booked finish/).click();
      assert.deepEqual((await snapshot()).result,{won:false,rep:3,changedFinish:false,fumbled:false});
      await seed('johnny',5,1,2,false);
      assert.equal(await select(/Tag the fresh wrestler/).count(),0);
      await select(/Call for a simple cover/).click();
      assert.equal((await snapshot()).result.won,true);
      assert.equal((await snapshot()).result.rep,1);
      assert.equal((await snapshot()).wear,0);
      await seed('you',1,1,0,false);
      assert.equal(await select(/Call for a simple cover|Tag the fresh wrestler|call the finish again/).count(),0);
      await select(/Work the booked finish/).click();
      assert.equal((await snapshot()).result.fumbled,true);
      await seed('johnny',5,1,2,true,true,true);
      assert.equal(await select(/Call for a simple cover|Tag the fresh wrestler|call the finish again/).count(),0);
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': visible tag, reset, simple cover, failed unsafe finish, restore, and Circuit guards passed.');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
