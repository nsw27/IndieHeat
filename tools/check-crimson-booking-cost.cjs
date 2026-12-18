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
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
      for (const [cash,accept] of [[30,true],[42,false],[0,false]]) {
        await page.evaluate(cash=>{
          s=freshState();
          s.scene=story.findIndex(row=>row.loc==='Crimson Star’s Big Swing');
          const sc=story[s.scene];
          Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,mon:cash,rp:10,ow:0,stageSeen:sc.stage,step:sc.steps.findIndex(row=>row.label==='Crimson Star’s show')});
          showScreen('play');buildTimeline();show();finishTyping();
        },cash);
        const option=page.locator('#choices button.choice-btn').filter({hasText:/take the booking/i});
        assert.match(await page.locator('#dialogue').innerText(),/trip costs \$30.*no envelope/i);
        assert.equal(await option.isDisabled(),cash<30);
        if (cash===0) assert.match(await option.innerText(),/need \$30.*have \$0/i);
        for (const card of await page.locator('#choices button.choice-btn').all()) {
          const b=await card.boundingBox();
          assert.ok(b&&b.y>=0&&b.y+b.height<=height+1,'Booking choice fully in view');
        }
        await (accept ? option : page.locator('#choices button.choice-btn').filter({hasText:/sit this one out/i})).click();
        const expected=[cash-(accept?30:0),10-(accept?2:0),accept?3:0,accept];
        const result=()=>page.evaluate(()=>[s.mon,s.rp,s.ow,Boolean(s.f.tnt)]);
        assert.deepEqual(await result(),expected);
        if(cash===0) assert.match(await page.evaluate(()=>s.res.txt),/can’t cover the trip/i);
        if(cash===42) assert.match(await page.evaluate(()=>s.res.txt),/tell yourself it’s business/i);
        await page.reload();
        await page.locator('#contBtn').click();
        assert.deepEqual(await result(),expected,'Continue does not apply the choice again');
      }
      for (const [cash,expected] of [[0,/nothing left in the wrestling fund/i],[19,/last \$19/i],[50,/comes out of your wrestling money/i]]) {
        const receipt=await page.evaluate(cash=>{
          s=freshState();s.mon=cash;
          const it=framehouseExpenses({loc:'Framehouse',bg:'road'});
          return {text:it.txt,charge:it.e.mon,balance:applyEffects(it.e).real.mon};
        },cash);
        assert.match(receipt.text,expected);
        assert.equal(receipt.charge,-cash);
        assert.equal(receipt.balance,0-cash);
      }
      assert.deepEqual(errors,[]);
      await context.close();
      console.log(width+'×'+height+': Crimson’s cards fit and their costs, choice flags and reload agree; Framehouse receipt respects actual cash.');
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
