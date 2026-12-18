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
      for (const [cash,buy,remaining] of [[142,true,72],[30,true,0],[19,false,0]]) {
        await page.evaluate(cash=>{
          s=freshState();
          s.scene=story.findIndex(row=>row.loc==='The Kick');
          const sc=story[s.scene];
          Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,mon:cash,stageSeen:sc.stage,step:sc.steps.findIndex(row=>row.label==='Unsafe')});
          showScreen('play');buildTimeline();show();finishTyping();
        },cash);
        assert.match(await page.locator('#dialogue').innerText(),/\$50 in expenses.*before you see any pay/i);
        const cards=page.locator('#choices button.choice-btn');
        const purchase=cards.filter({hasText:/buy the original footage/i});
        assert.equal(await purchase.isDisabled(),!buy);
        assert.equal(await cards.count(),3);
        if (buy) assert.match(await purchase.innerText(),new RegExp('\\$'+remaining+' left before any show pay'));
        else assert.match(await purchase.innerText(),/need \$20.*have \$19/i);
        for (const card of await cards.all()) {
          const bounds=await card.boundingBox();
          assert.ok(bounds&&bounds.y>=0&&bounds.y+bounds.height<=height+1,'Response card fits without scrolling');
        }
        await (buy ? purchase : cards.filter({hasText:/stay quiet/i})).click();
        let seenFootage=false;
        for(let i=0;i<7;i++){
          const display=await page.evaluate(()=>({head:s.q?.[s.qi]?.head||s.res?.head||'',text:$('dialogue').textContent}));
          if (/referee counting three.*doesn’t show what happened backstage/is.test(display.text)) seenFootage=true;
          if (display.head==='What the night cost') break;
          await page.locator('#choices button:visible:enabled').filter({hasText:/^continue$/i}).first().click();
          await page.evaluate(()=>finishTyping());
        }
        if (buy) assert.equal(seenFootage,true,'Footage describes the normal ending, not a stopped match');
        const receipt=await page.evaluate(()=>({balance:s.mon,head:s.q?.[s.qi]?.head,cost:s.q?.[s.qi]?.real?.mon,text:$('dialogue').textContent,bought:Boolean(s.f.avtape)}));
        assert.equal(receipt.head,'What the night cost');
        assert.equal(receipt.balance,remaining);
        assert.equal(receipt.cost,-Math.min(50,cash-(buy?20:0)));
        assert.equal(receipt.bought,buy);
        assert.match(receipt.text,/came to \$50/i);
        if (remaining===0) assert.match(receipt.text,/only have \$\d+ left/i);
        await page.reload();
        await page.locator('#contBtn').click();
        assert.equal(await page.evaluate(()=>s.mon),remaining,'Reload does not charge the bill twice');
      }
      assert.deepEqual(errors,[]);
      await context.close();
      console.log(width+'×'+height+': The Kick cards fit; full and low-cash receipt/reload match the preview.');
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
