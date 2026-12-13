const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try {
    for(const [width,height,motion] of [[360,640,'reduce'],[1366,768,'no-preference']]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:motion});
      page.setDefaultTimeout(8000);
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(process.env.GAME_URL||'http://127.0.0.1:8768/');
      await page.evaluate(()=>{
        s=freshState();s.name='Logan';s.babyfaceNamed=true;
        s.scene=story.findIndex(sc=>sc.loc==='The Kitchen');s.stageSeen=4;
        s.step=0;buildTimeline();show();
      });
      assert.equal(await page.locator('#chapter').evaluate(el=>el.classList.contains('active')),true);
      const chapter=await page.locator('#chTitle').textContent();
      await page.reload();
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      assert.equal(await page.locator('#chapter').evaluate(el=>el.classList.contains('active')),true);
      assert.equal(await page.locator('#chTitle').textContent(),chapter);
      await page.getByRole('button',{name:'Begin Chapter'}).click();
      const current=()=>page.evaluate(()=>({step:s.step,typing,chapter:s.chapterPending,body:s.bod}));
      assert.equal((await current()).typing,motion!=='reduce');
      await page.locator('#dialogue').click();
      const revealed=await current();
      assert.deepEqual(revealed,{step:0,typing:false,chapter:undefined,body:75});
      assert.match(await page.locator('#dialogue').textContent(),/kitchen tonight/);
      await page.locator('#dialogue').click({clickCount:2});
      assert.equal((await current()).step,0);
      await page.evaluate(()=>document.activeElement.blur());
      await page.keyboard.press('Enter');
      assert.equal((await current()).step,1);
      await page.evaluate(()=>document.activeElement.blur());
      if(motion==='no-preference'){
        await page.keyboard.press('Enter');
        assert.equal((await current()).step,1);
        assert.equal((await current()).typing,false);
      }
      await page.locator('#choices').getByRole('button',{name:'Continue',exact:true}).click();
      assert.equal((await current()).step,2);
      await page.reload();await page.getByRole('button',{name:'Continue',exact:true}).click();
      assert.equal((await current()).step,2);
      assert.equal((await current()).chapter,undefined);
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': chapter bookmark, manual reveal vs advance, motion setting and exact resume passed.');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
