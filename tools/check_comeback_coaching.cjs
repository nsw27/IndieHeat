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
      const seed=(kind)=>page.evaluate(kind=>{
        if(kind==='match'){
          s=freshState();s.name='Logan';s.babyfaceNamed=true;s.mon=300;
          s.scene=story.findIndex(sc=>sc.loc==='The Kitchen');s.stageSeen=5;
          const it=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'bcw',ctx:{loc:'Redgum',bg:'show'}});
          Object.assign(it.b,{phase:2,heat:0,wind:6,trust:3});s.q=[it];s.qi=0;
        }else{
          const offer={id:'redgum',v:'bcw',name:'Redgum at the shed',w:2};
          s.monthN=1;s.mode='month';s.known.bcw=true;
          s.mo={n:1,stage:5,offers:[offer],picked:['redgum'],cal:[0,1,2,3].map((w)=>({w,gap:null,show:w===2?'redgum':null})),wk:2,played:0};
          s.q=kind==='gap'?[{t:'gap',w:2,ctx:weekCtx(2,'Your Week','home')}]:[{t:'show',w:2}];s.qi=0;
        }
        buildTimeline();updateBars(null);show();
      },kind);
      await seed('match');await press(/quick escape|quick comeback/);await press('Next exchange');await press(/Work the agreed pin/);await press('Through the curtain');
      await press('Continue');assert.match(await dialogue(),/got up before they wanted you up/);
      await press('Continue');assert.match(await dialogue(),/wait for the second row/);
      for(const key of ['grind','leave','cue']){
        await seed('gap');
        const money=await page.evaluate(()=>s.mon);
        const body=await page.evaluate(()=>s.bod);
        const prepTab=page.getByRole('button',{name:/Requests & prep/});
        if(await prepTab.isVisible()) await prepTab.click();
        await page.locator('[data-k=comeback]').click();assert.match(await dialogue(),/no explanation/);
        await press('Continue');await page.reload();await press('Continue');
        await press(key==='grind'?/grind out/:key==='leave'?/Sit the rest out/:/Find a partner/);
        if(key==='cue'){assert.match(await dialogue(),/without a single fall/);await press('Continue');}
        const actual=await page.evaluate(()=>[s.mon,s.bod,s.f.comebackLesson,matchPrepFor(s.mo.cal,2).drilled]);
        assert.deepEqual(actual,[money-10,body-(key==='grind'?3:0),key==='cue'?'trained':'note',false]);
      }
      const branches=await page.evaluate(()=>{
        const ctx={loc:'Redgum',bg:'show'};
        const b=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'bcw',ctx}).b;
        Object.assign(b,{phase:2,heat:2,wind:3,trust:1,comebackRehearsed:true});
        return {quiet:boutOptions({...b,heat:1}).some(x=>x[0]==='rehearsed-comeback'),
          tag:boutOptions({...b,tag:{legal:'you',wind:3,sync:2,lane:false}}).some(x=>x[0]==='rehearsed-comeback'),
          ready:boutOptions(b).some(x=>x[0]==='rehearsed-comeback')};
      });
      assert.deepEqual(branches,{quiet:false,tag:false,ready:true});
      await page.evaluate(()=>{
        const ctx={loc:'Redgum',bg:'show'},it=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'bcw',ctx});
        const call={t:'call',bout:it,ctx,w:2,fare:12};s.q=[call];s.qi=0;
        takeShowCall(call,'talk');
      });
      assert.match(await dialogue(),/working on the timing/);
      await press('Continue');
      await page.evaluate(()=>{
        const b=s.q[s.qi].b;Object.assign(b,{phase:2,heat:2,wind:3,trust:1});
        show();
      });
      await press(/Use the cue you rehearsed/);
      assert.deepEqual(await page.evaluate(()=>[s.f.comebackLesson,s.q[s.qi].b.wind,s.q[s.qi].b.heat]),['used',2,5]);
      await page.reload();await press('Continue');
      assert.equal(await page.evaluate(()=>s.f.comebackLesson),'used');
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': match debrief, all three training responses, one-time cue and save/resume passed.');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
