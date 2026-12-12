const assert = require('node:assert/strict');
const {chromium} = require('playwright');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try {
    for (const [width,height] of [[360,640],[720,540],[1366,768]]) {
      const page = await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      page.setDefaultTimeout(8000);
      const errors = [];
      page.on('pageerror',err=>errors.push(err.message));
      await page.goto(process.env.GAME_URL||'http://127.0.0.1:8768/');
      const seed = (cash=45) => page.evaluate(cash=>{
        s=freshState(); s.name='Logan West'; s.scene=story.findIndex(sc=>sc.stage===6);
        s.monthN=0; s.mon=cash; s.f.calledTonight=true;
        openMonth();
        const offer=(id,v,w, extra={})=>({id,v,w,name:VENUES[v].name,flav:VENUES[v].flav,...extra});
        s.mo.offers=[offer('hall','awf',0),offer('coast','widebay',0),offer('camera','av',0),
          offer('closer','pcyc',0),offer('other','stranger',1),offer('country','country',2),offer('party','backyard',3,{carny:'party'})];
        s.mo.picked=[]; busy=false; updateBars(null); buildTimeline(); show();
      },cash);
      const card = id => page.locator('.offer[data-id="'+id+'"]');
      const picked = () => page.evaluate(()=>[...s.mo.picked]);
      await seed();
      await card('hall').click();
      await card('other').click();
      assert.deepEqual(await picked(),['hall','other']);
      assert.equal(await page.locator('#boardReserve').textContent(),'$28');
      assert.equal(await page.locator('#boardLeft').textContent(),'$17');
      assert.match(await card('coast').innerText(),/\$80 upfront/i);
      assert.match(await card('coast').innerText(),/\$50 quoted/i);
      assert.match(await card('coast').innerText(),/\$51 short even after replacing/i);
      await card('coast').click();
      assert.deepEqual(await picked(),['hall','other']);
      await page.getByRole('button',{name:/keep the original date/}).click();
      assert.deepEqual(await picked(),['hall','other']);
      assert.ok(await card('coast').isDisabled());
      await card('closer').click();
      assert.deepEqual(await picked(),['other','closer']);
      assert.equal(await page.locator('#boardReserve').textContent(),'$24');
      assert.equal(await page.locator('#boardLeft').textContent(),'$21');
      await card('party').click();
      assert.match(await card('party').innerText(),/\$20 from the party/i);
      assert.equal(await page.locator('#boardReserve').textContent(),'$48');
      assert.equal(await page.locator('#boardLeft').textContent(),'$3 short');
      assert.match(await page.locator('#boardPlanNote').innerText(),/third worked show adds wear/);
      await page.reload();
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      assert.deepEqual(await picked(),['other','closer','party']);
      assert.equal(await page.locator('#boardLeft').textContent(),'$3 short');
      const fits = await page.locator('.booking-plan').evaluate(p=>[...p.querySelectorAll('span,p')].every(e=>e.scrollWidth<=e.clientWidth+1));
      assert.ok(fits,'plan text stays within its cells');
      await seed(9);
      await card('closer').click();
      await card('hall').click();
      assert.deepEqual(await picked(),['closer']);
      await page.getByRole('button',{name:/Crimson Star covers \$12 now.*Repay \$20/}).click();
      assert.deepEqual(await picked(),['hall']);
      assert.equal(await page.evaluate(()=>s.f.loanOwe),20);
      assert.equal(await page.locator('#boardReserve').textContent(),'$0');
      await card('closer').click();
      assert.deepEqual(await picked(),['closer']);
      assert.deepEqual(await page.evaluate(()=>[s.f.loanOwe,s.f.loanFavour,s.mo.offers.find(o=>o.id==='hall').loan]),[undefined,undefined,false]);
      assert.equal(await page.locator('#boardLeft').textContent(),'$1');
      assert.match(await page.locator('#boardMsg').innerText(),/no longer owe it/);
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(width+'×'+height+': card budget, unaffordable swap, advance cancellation and resume passed.');
    }
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
