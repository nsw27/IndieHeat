// Serve the source locally and use Playwright to check authored Story routes.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=process.env.GAME_URL||'http://127.0.0.1:8768/';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  try{
    for(const viewport of [{width:360,height:640},{width:1366,height:768}]){
      const page=await browser.newPage({viewport,reducedMotion:'reduce'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(url);
      async function seed(loc, key, flags={}){
        await page.evaluate(({loc,key,flags})=>{
          s=freshState();s.name='Logan West';s.babyfaceNamed=true;s.mon=300;s.rp=60;s.ow=18;
          Object.assign(s.f,flags);
          s.scene=story.findIndex(sc=>sc.loc===loc);
          s.step=typeof key==='number' ? key : story[s.scene].steps.findIndex(st=>st.bout===key || st.label===key || key==='redgumHeadbands' && st.ctx?.bg===key);
          if(s.scene<0 || s.step<0)throw Error(loc+' '+key);
          s.stageSeen=story[s.scene].stage;
          updateBars(null);buildTimeline();show();
        },{loc,key,flags});
      }
      async function read(){await page.evaluate(()=>finishTyping());return page.locator('#dialogue').textContent();}
      // An authored context lookup across the complete script, both route extremes and specific divergences.
      const coverage=await page.evaluate(()=>{
        const variants=[{}, {paidFullCourse:true,trainingSix:true,earlyDebut:true,supa:true,expoHeldCrowd:true,paidBookingPhoto:true,
          trainedWithCobra:true,quietwin:true,merchPrinted:true,fanHeadbands:true,johnnyTurn:true,madeDrop:true,heldBelt:true,backedShane:true,
          fuelPromised:true,charitySalvaged:true,hostBacked:true,tnt:true,promoteNext:true},
        {trainingWork:true,lateToBlock:true,paidFirstBlock:true,lateSecondBlock:true,pushed:true,skippedCobra:true,redgumKeptQuiet:true,
          passedAsh:true,leftDrop:true,localWarning:true,walked:true,lineHeld:true,charityCalled:true,limitedDates:true},
        {plannedAtHome:true,openPractice:true,redgumAgreedPlan:true,photoSinglet:true,fuelUpFront:true,charityLeverage:true,didshow:true}];
        const kind=x=> x==null || typeof x==='string';
        const steps=story.reduce((n,sc)=>n+sc.steps.length,0);
        const locs=[];
        const frame={...s};
        for(const f of variants) {
          s={...frame, f, mon:300,rp:60,ow:18, injures:{}};
          for(const [idx,sc] of story.entries()){
            s.scene=idx;
            for(const st of sc.steps){
              if(st.if && !st.if(s))continue;
              const ctx=(typeof st.ctx==='function'?st.ctx(s):st.ctx)||sc;
              if(!SCENES[ctx.bg]&&!MOMENTS[ctx.bg]&&!PAINTED[ctx.bg]) throw Error('Unknown scene '+ctx.bg+' / '+sc.loc);
              if(st.who!=='narr' && !CAST[st.who])throw Error('Unknown speaker '+st.who+' / '+sc.loc);
              if(!kind(typeof st.txt==='function'?st.txt(s):st.txt) || !kind(typeof st.prompt==='function'?st.prompt(s):st.prompt))throw Error(sc.loc);
              for(const o of st.options||[]) {
                if(o.if && !o.if(s))continue;
                if(!kind(typeof o.res==='function'?o.res(s):o.res))throw Error(o.t);
              }
            }
            if(!locs.includes(sc.stage))locs.push(sc.stage);
          }
        }
        s=frame;
        return {steps,scenes:story.length,chapters:locs.length};
      });
      assert.equal(coverage.chapters,8);
      assert.ok(coverage.steps>200);
      for(const key of ['tutorial','drill','resetDrill']){
        await seed('Practice Matches',key,{extraPractice:true});
        assert.match(await page.locator('#crowdChant').textContent(),/Crimson Star and the trainees/);
        assert.equal(await page.locator('#boutArt').getAttribute('data-house'),'yard');
        const phases=await page.evaluate(()=>{
          const b=s.q[s.qi].b;
          return [0,1,2,3].map(phase=>boutCue({...b,phase}));
        });
        assert.ok(phases.every(x=>!/roller door|front row/.test(x)), key);
        assert.match(phases[3],/Crimson Star watches/);
      }
      await seed('Moving North','shedPractice',{shedTookBreak:true});
      assert.equal(await page.locator('#boutArt').getAttribute('data-house'),'shed');
      assert.match(await page.locator('#crowdChant').textContent(),/Redgum trainees/);
      assert.match(await page.evaluate(()=>boutCue({...s.q[s.qi].b,phase:3})),/dog.*roller door/);
      assert.ok(!(await page.locator('#crowdChant').textContent()).includes('Crimson'));

      await seed('The Hall Card','How do you approach the promo?');
      await read();
      assert.equal(await page.locator('#loc').textContent(),'Home');
      await page.getByRole('button',{name:/Name the day/}).click();
      const recordedOutcome=await read();
      assert.ok(recordedOutcome.trim());
      await page.reload();
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      assert.equal(await read(),recordedOutcome,'Resume should preserve the result the player saw.');
      assert.equal(await page.locator('#loc').textContent(),'Home');

      for(const kestrelMakeupCrew of [false,true]){
        await seed('After the Debut',0,{kestrelMakeupCrew});
        const intro=await read();
        assert.match(intro,kestrelMakeupCrew?/last-minute spot/:/came with a friend/);
        await seed('After the Debut',2,{kestrelMakeupCrew});
        const family=await read();
        assert.match(family,/grandfather.*hated/);
        assert.doesNotMatch(family,/your (mum|mom|dad|mother|father|parents)\b/i);
      }

      await seed('Debut at Redgum',3);
      assert.match(await read(),/I did open sessions/);
      await seed('Debut at Redgum',3,{paidFullCourse:true});
      assert.match(await read(),/I paid for the training/);
      await seed('The Kitchen',5);
      assert.match(await read(),/no match envelope/);
      assert.equal(await page.evaluate(()=>s.q),null);
      await seed('The Kitchen','redgumHeadbands',{fanHeadbands:true});
      assert.match(await read(),/fill a short slot/);
      await seed('The Kitchen','redgumFans',{merchPrinted:true});
      assert.ok(await page.locator('.merch-game').isVisible());
      assert.equal(await page.evaluate(()=>s.q[s.qi+1].b.storySpot),'merch');

      await seed('The Split','Loyalty',{leftDrop:true});
      assert.match(await read(),/Connor still wants a shot/);
      await page.getByRole('button',{name:'Walk with Robby.'}).click();
      assert.match(await read(),/waiting for a title shot/);
      await seed('The Split','Loyalty',{madeDrop:true});
      assert.match(await read(),/already chosen the belt/);
      await page.getByRole('button',{name:'Walk with Robby.'}).click();
      assert.match(await read(),/He keeps the belt/);

      const callbacks=await page.evaluate(()=>{
        const state=freshState();
        return {
          unbeaten:johnnyLaunch(state)[0].txt,
          singles:johnnyLaunch({...state,f:{johnnyTurn:true}})[0].txt,
          commercial:cardNightResult({...state,f:{charitySalvaged:true}},false),
          cancelledCharity:cardNightResult({...state,f:{charityCalled:true}},false),
          postCosts:genPost({venue:'av',win:false,opp:'Redgum Regular',quiet:true},story.find(x=>x.loc==='Marlowe’s Show'))[0].txt
        };
      });
      assert.doesNotMatch(callbacks.unbeaten,/singles/);
      assert.match(callbacks.singles,/singles/);
      assert.match(callbacks.commercial,/hire bill/);
      assert.match(callbacks.cancelledCharity,/hire bill/);
      assert.doesNotMatch(callbacks.cancelledCharity,/cause gets its cheque/);
      assert.match(callbacks.postCosts,/came to fifty before/);
      assert.deepEqual(errors,[]);
      console.log(viewport.width+'×'+viewport.height+': '+coverage.chapters+' chapters, '+coverage.scenes+' scenes, '+coverage.steps+' authored steps checked; yard, shed, promo resume, Redgum, title and charity routes passed.');
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
