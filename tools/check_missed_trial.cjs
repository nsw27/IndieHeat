// Check the Kestrel milestone still happens after losing the original date to work.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=process.env.GAME_URL||'http://127.0.0.1:8768/';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  try {
    for(const [width,height,cash,practice] of [[390,844,100,true],[1366,768,0,false]]){
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(url);
      const read=async()=>{await page.evaluate(()=>finishTyping());return page.locator('#dialogue').textContent();};
      const advance=async()=>{await read(); await page.getByRole('button',{name:'Continue',exact:true}).click();};
      await page.evaluate(cash=>{
        s=freshState();s.name='Logan West';s.mon=cash;s.rp=20;
        s.scene=story.findIndex(sc=>sc.loc==='Pay Week');s.stageSeen=2;s.babyfaceNamed=true;
        s.step=story[s.scene].steps.findIndex(st=>st.label==='Balancing it');
        updateBars(null);buildTimeline();show();
      },cash);
      assert.match(await read(),/overlaps the Kestrel trial/);
      await page.getByRole('button',{name:/Take the extra shifts/}).click();
      assert.match(await read(),/can’t make the trial/);
      await advance();await advance();
      assert.match(await read(),/card goes up without you/);
      const pay=await page.evaluate(()=>s.mon);
      assert.equal(pay,cash+40);
      await advance();
      await page.locator('#chBtn').click();
      assert.match(await read(),/Someone else took the slot/);
      for(let i=0;i<4;i++)await advance();
      assert.match(await read(),/old date is gone/);
      // The cash-free route must stay available even if this week's cash has gone elsewhere.
      if(!practice) { await page.evaluate(()=>{ s.mon=2;updateBars(null);show(); }); await read(); }
      assert.equal(await page.getByText('Earn another look',{exact:true}).count(),1);
      assert.equal(await page.getByRole('button',{name:/Pay \$38 for the tune-up/}).count(),practice ? 1 : 0);
      await page.getByRole('button',{name:practice ? /Pay \$38 for the tune-up/ : /Help put up the ring/}).click();
      assert.match(await read(),practice ? /Crimson watches/ : /reserve calls in sick/);
      await page.reload();await page.getByRole('button',{name:'Continue',exact:true}).click();
      await advance();
      assert.match(await read(),/trial/);
      assert.equal(await page.evaluate(()=>s.mon),practice ? pay - 38 : 2);
      await advance();
      assert.match(await read(),practice ? /later card/ : /ten minutes/);
      for(let i=0;i<4;i++)await advance();
      await read();await page.getByRole('button',{name:/Push for a basic structure/}).click();await advance();
      assert.match(await read(),/Your hands still won’t settle/);
      for (let i=0; i<5 && !await page.evaluate(()=>s.q?.[s.qi]?.t==='bout'); i++) await advance();
      assert.equal(await page.evaluate(()=>s.q?.[s.qi]?.t),'bout','Both make-up routes should reach a real match');
      const b=await page.evaluate(()=>{
        const {b,ctx,opp}=s.q[s.qi];
        return {opp,place:ctx.place,rehearsed:!!b.rehearsed, finish:b.finish, trial:b.hallAudition};
      });
      assert.deepEqual(b,{opp:'Gabe Ward',place:'Kestrel Youth Hall · Make-up trial',rehearsed:practice,finish:'loss',trial:true});
      const filmed=await page.evaluate(()=>{
        const state=s.q[s.qi];
        const result=finishBout(state,{won:false,rep:3});
        return [s.f.hallMatchOnTape,result[0].txt];
      });
      assert.equal(filmed[0],true);assert.match(filmed[1],/missed the first date.*footage now/);
      const normal=await page.evaluate(()=>{
        const st=story.find(x=>x.loc==='The Hall Card').steps.find(x=>x.label==='How do you approach the promo?');
        const f={...s.f};delete s.f.missedKestrelShift;
        const labels=st.options.filter(x=>!x.if||x.if(s)).map(x=>x.t);s.f=f;return labels.length;
      });
      assert.equal(normal,3);

      // The veteran's private pitch actually costs money/fatigue; asking for one cue costs neither.
      await page.evaluate(()=>{
        s=freshState();s.name='Logan West';s.mon=50;
        s.scene=story.findIndex(sc=>sc.loc==='Moving North');
        s.step=story[s.scene].steps.findIndex(x=>x.label==='The last round in the shed');
        s.stageSeen=4;updateBars(null);buildTimeline();show();
      });
      await read();
      await page.getByRole('button',{name:practice ? /Ask for one thing to fix/ : /Pay the veteran/}).click();
      await advance();
      if(practice) await advance();
      assert.match(await read(),practice ? /one cue/ : /not the booking/);
      assert.equal(await page.evaluate(()=>s.mon),practice ? 50 : 15);
      await advance();
      assert.deepEqual(await page.evaluate(()=>{
        const b=s.q[s.qi].b;return {wind:b.wind,trust:b.trust,shed:b.interruptions};
      }),{wind:practice ? 4 : 2,trust:practice ? 3 : 2,shed:'shed'});
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': missed date, saved make-up, match state and footage passed ('+(practice?'practice':'no-cash crew')+').');
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
