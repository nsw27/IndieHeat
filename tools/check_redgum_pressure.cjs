const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try {
    for(const [width,height] of [[360,640],[1366,768]]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      page.setDefaultTimeout(8000);
      const errors=[]; page.on('pageerror',e=>errors.push(e.message));
      await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
      const offer= name=>page.getByRole('button',{name}).click();
      for(const tell of [true,false]) {
        await page.evaluate(()=>{
          s=freshState(); s.name='Logan West'; s.mon=200; s.stageSeen=5;
          Object.assign(s.f,{photoSinglet:true,merchPrinted:true,fanHeadbands:true});
          s.scene=story.findIndex(sc=>sc.loc==='The Kitchen'); s.step=story[s.scene].steps.findIndex(st=>st.bout==='redgumFans');
          show();
        });
        assert.equal(await page.evaluate(()=>s.mon),230);
        await offer('Continue');
        assert.match(await page.locator('#dialogue').textContent(),/skipping meals/);
        await offer('Continue');
        assert.match(await page.locator('#dialogue').textContent(),/next month’s sheet/);
        await offer('Continue'); assert.match(await page.locator('#dialogue').textContent(),/crowd to hush/);
        await offer('Continue'); await offer('Continue'); await offer('Find someone before the bell');
        await page.reload(); await offer('Continue');
        await offer(tell?/Tell Tara/:/Say you only need a minute/);
        await offer('Continue'); await offer('Continue');
        assert.equal(await page.locator('#resultHeading').textContent(),'You don’t go through the curtain');
        const actual=await page.evaluate(()=>({
          body:s.bod,money:s.mon,appeal:s.ca,queuedBout:s.q.some(x=>x.t==='bout'),choice:s.f.redgumBellChoice,
          stepMatches:s.step===story[s.scene].steps.length
        }));
        assert.deepEqual(actual,{body:tell?75:73,money:230,appeal:2,queuedBout:false,choice:tell?'tell':'stall',stepMatches:true});
        await offer('Continue');
        assert.match(await page.locator('#dialogue').textContent(),/show you the knot/);
      }
      const callback = await page.evaluate(()=>{
        s=freshState(); s.name='Logan West'; s.f.redgumBellChoice='tell'; s.f.redgumBellPressure=true;
        s.scene=story.findIndex(sc=>sc.stage===5);
        openMonth();
        s.mo.offers=[{id:'redgum',w:0,v:'bcw',name:'Redgum later night'}]; s.mo.cal[0].show='redgum';
        const first=genShow(0), second=genShow(0);
        return {first:first.some(x=>x.txt?.includes('I can’t move them')), second:second.some(x=>x.txt?.includes('I can’t move them')),
          diff:first.at(-1).bout.b.trust-second.at(-1).bout.b.trust};
      });
      assert.deepEqual(callback,{first:true,second:false,diff:1});
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(width+'×'+height+': Redgum pressure, both choices, merch and long-term booking callback passed.');
    }
  } finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
