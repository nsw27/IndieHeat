// Regression for the result actually earned, and the story that follows it.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=process.env.GAME_URL||'http://127.0.0.1:8768/';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  try{
    for(const viewport of [{width:390,height:844},{width:1366,height:768}]){
      const page=await browser.newPage({viewport,reducedMotion:'reduce'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(url);
      const read=async()=>{await page.evaluate(()=>finishTyping()); return page.locator('#dialogue').textContent();};
      const press=async name=>page.getByRole('button',{name}).click();
      async function seed(win){
        await page.evaluate(win=>{
          s=freshState();s.name='Logan West';s.stageSeen=4;
          s.scene=story.findIndex(sc=>sc.stage===4);s.step=0;
          const ctx={loc:'Local rumble',place:'Before the last elimination',bg:'show'};
          const match=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'av',ctx});
          Object.assign(match.b,{phase:3,format:'rumble',trust:3,heat:4});
          s.q=[match];s.qi=0;
          updateBars(null);buildTimeline();show();
        },win);
      }
      for(const win of [false,true]){
        await seed(win);
        await press(win ? /Refuse to go/ : /Take the elimination/);
        const resultText=await read();
        assert.match(resultText,win ? /only|just the two of you/ : /over the top/);
        assert.equal(await page.locator('#pinCount').isVisible(),false);
        assert.match(await page.locator('#boutOutcome').textContent(),win ? /win the rumble/ : /eliminated/);
        await page.reload();await press(/^Continue$/);
        assert.equal(await page.locator('#pinCount').isVisible(),false);
        await read();await press(/Through the curtain/);
        assert.match(await page.locator('#resultHeading').textContent(),win ? /Won the rumble/ : /Eliminated from the rumble/);
        assert.match(await page.locator('#resultSummary .match-card-line').textContent(),win ? /Last wrestler/ : /Over the top/);
        assert.equal(await page.evaluate(()=>s.q.some(it=>it.t==='clip-rematch')),false);
        await read();await press(/^Continue$/);assert.match(await read(),win ? /only one left/ : /still going/);
        assert.doesNotMatch(await read(),/pin|count/i);
      }
      const recap=await page.evaluate(()=>{
        s=freshState();s.name='Logan';s.mercName='Night Shift';
        s.f.ring=8;
        s.mo={ringNight:9}; // Older saves can have an inflated month counter.
        const ctx={loc:'Framehouse',place:'After the second match',bg:'backstage'};
        const b=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'av',w:2,ctx});
        b.b.mask=true;b.b.heat=4;
        const beats=finishBout(b,{won:false,rep:3});
        return [beats[0].txt,s.f.ring];
      });
      assert.match(recap[0],/two matches tonight/);
      assert.match(recap[0],/Night Shift/);
      assert.equal(recap[1],9);

      async function pay(v) {
        await page.evaluate(v=>{
          s=freshState();s.name='Logan';s.scene=story.findIndex(sc=>sc.stage===4);s.stageSeen=4;
          s.owed[v]=25;
          const ctx={loc:'Tonight’s show',place:'After the show',bg:'backstage'};
          s.q=[{t:'pay',v,ctx,won:false}];s.qi=0;show();
        },v);
        return read();
      }
      assert.match(await pay('widebay'),/Tonight’s envelope is separate/);
      assert.equal(await page.getByRole('button',{name:/both envelopes/}).count(),0);
      assert.equal(await page.getByRole('button',{name:/Help with the last gear/}).count(),1);
      assert.match(await pay('av'),/still owing from earlier shows/);
      assert.equal(await page.getByRole('button',{name:/both envelopes/}).count(),1);
      assert.equal(await page.getByRole('button',{name:/leave the old tab alone/}).count(),1);
      const quoted=await page.evaluate(()=>{
        const rng=Math.random;
        try {Math.random=()=>0.5;return promoterPay('av',false,'quiet',{held:true})[0].txt;}
        finally{Math.random=rng;}
      });
      assert.match(quoted,/I did say \$\d+/);
      assert.deepEqual(errors,[]);
      console.log(viewport.width+'×'+viewport.height+': rumble win/elimination, resume, hood totals and promoter pay routes passed.');
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
