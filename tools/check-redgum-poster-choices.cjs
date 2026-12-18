const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
  try {
    for (const [width,height] of [[1366,768],[1280,720],[1024,576],[1280,480]]) {
      const context=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
      const page=await context.newPage(),errors=[];
      page.setDefaultTimeout(8000);
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
      const go=(location,label,cash)=>page.evaluate(({location,label,cash})=>{
        s=freshState();s.scene=story.findIndex(sc=>sc.loc===location);
        const sc=story[s.scene];
        Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,mon:cash,bod:71,rp:19,stageSeen:sc.stage,step:sc.steps.findIndex(st=>st.label===label)});
        showScreen('play');buildTimeline();show();finishTyping();
      },{location,label,cash});
      const fit=async locator=>{
        const b=await locator.boundingBox();
        assert.ok(b&&b.x>=0&&b.x+b.width<=width+1&&b.y>=0&&b.y+b.height<=height+1,'Entire control within viewport: '+await locator.textContent());
      };
      for(const cash of [59,60]){
        await go('Front of the Poster','A first shirt run',cash);
        const order=page.getByRole('button',{name:/Put \$60 into a small batch/i});
        assert.equal(await order.isDisabled(),cash===59);
        if(cash===59)assert.match(await order.innerText(),/need \$60.*have \$59/i);
        await fit(order);
        const pass=page.getByRole('button',{name:/Hold off on shirts/i});
        await fit(pass);
        await (cash===60 ? order : pass).click();
        assert.deepEqual(await page.evaluate(()=>[s.mon,Boolean(s.f.merchPrinted)]),cash===60?[0,true]:[59,false]);
      }
      await go('The Kitchen','Kitchen',59);
      await page.getByRole('button',{name:/Work the counter. Don’t make it weird/i}).click();
      assert.match(await page.locator('.canteen-status').innerText(),/\+2 Rep and costs 2 Body.*1 extra Rep untimed.*2 in the timed rush/i);
      for(const card of await page.locator('.canteen-actions button').all())await fit(card);
      assert.equal(await page.locator('.canteen-actions button').count(),2);
      await page.getByRole('button',{name:/work the counter · untimed/i}).click();
      const close=page.getByRole('button',{name:'Close the window'});
      const orders=await page.evaluate(()=>CANTEEN_ORDERS.map(([,food])=>food));
      for(const order of orders){
        assert.equal(await close.isDisabled(),true);
        for(const [food,n] of Object.entries(order)){
          const portion=page.locator('.canteen-game [data-food='+food+']');
          for(let i=0;i<n;i++){
            if(await portion.isDisabled())await page.locator('.canteen-game [data-batch='+food+']').click();
            await portion.click();
          }
        }
        await page.getByRole('button',{name:'Serve order',exact:true}).click();
      }
      assert.equal(await close.isEnabled(),true);
      await close.click();
      const stats=()=>page.evaluate(()=>[s.mon,s.bod,s.rp,!!s.f.canteenShiftDone]);
      assert.deepEqual(await stats(),[59,69,22,true]);
      await page.reload();
      await page.locator('#contBtn').click();
      assert.deepEqual(await stats(),[59,69,22,true],'Reload keeps the result without charging for the shift again');
      assert.deepEqual(errors,[]);
      await context.close();
      console.log(width+'×'+height+': merch prices/eligibility and kitchen stakes, controls and receipt reload match.');
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
