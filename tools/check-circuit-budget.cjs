const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const url=process.env.GAME_URL || pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast';
 try{
  for(const [width,height] of [[1280,480],[1366,768]]){
   const page=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(url);
   const click=rx=>page.locator('button:visible:enabled').filter({hasText:rx}).first().click();
   await click(/the circuit/i);await click(/choose wrestler/i);await click(/^cal mercer$/i);
   await click(/confirm cal mercer/i);await click(/^continue$/i);
   const note=page.locator('#boardPlanNote'),offer=page.locator('#offers .offer');
   const read=()=>page.evaluate(()=>({cash:s.mon,bills:forecastBills(),date:s.mo.offers[0],trip:weekTripCost(s.mo.offers[0]),picked:s.mo.picked.slice()}));
   const start=await read();
   assert.match(await note.innerText(),/No date selected · no trip costs or match pay/);
   assert.match(await note.innerText(),new RegExp('Projected: \\$'+(start.cash-start.bills)+' left'));
   await offer.click();
   const picked=await read();
   assert.equal(picked.cash,start.cash,'Selecting a date does not charge the fare or pay the purse');
   assert.equal(picked.picked.length,1);
   assert.match(await note.innerText(),new RegExp('Trip: \\$'+start.trip+' upfront'));
   assert.match(await note.innerText(),new RegExp('\\$'+start.date.pay+' after you work the card'));
   assert.match(await note.innerText(),new RegExp('Projected: \\$'+(start.cash-start.trip+start.date.pay-start.bills)+' left'));
   assert.match(await offer.locator('.fare').innerText(),/upfront/i);
   await offer.click();
   assert.match(await note.innerText(),/No date selected/);
   // A cash-constrained annual save can still reserve the date, but an
   // eventual envelope can't be used to travel there.
   await page.evaluate(()=>{s.mon=1;s.circuit.arrears=17;updateBoardUI();});
   await offer.click();
   const short=await read();
   assert.equal(short.picked[0],short.date.id);
   assert.match(await note.innerText(),new RegExp('\\$'+(start.trip-1)+' short by the (third|fourth) weekend'));
   assert.match(await note.innerText(),new RegExp('\\$'+start.date.pay+' only after you work the card'));
   assert.match(await note.innerText(),new RegExp('Bills at month-end: \\$'+(start.bills+17)));
   assert.doesNotMatch(await note.innerText(),/Projected:/);
   const fit=await page.locator('#lockBtn').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1;});
   assert.equal(fit,true,'Lock-in remains in view');
   // Opening an annual mic slot at a tested stat cap still tells the
   // player why giving the other wrestler their due matters later.
   await page.evaluate(()=>{
    const ctx={loc:'Framehouse',place:'Near the curtain',bg:'show'};
    const bout=makeBout({opp:'Mister Clean',caller:'veteran',finish:'loss',venue:'av',ctx});
    bout.b.trust=4;bout.b.heat=0;
    const item={t:'circuit-mic',beat:'start',ctx};
    s.q=[item,bout];s.qi=0;renderCircuitMic(item);
   });
   assert.match(await page.locator('[data-circuit-mic-choice=respect]').innerText(),/Trust unchanged.*Build goodwill for the return/is);
   assert.match(await page.locator('[data-circuit-mic-choice=rival]').innerText(),/Start a rivalry for the return/i);
   assert.ok(await page.locator('[data-circuit-mic-choice]').evaluateAll(cards=>cards.length===3 && cards.every(card=>{
    const r=card.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight+1 &&
      card.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
   })),'All three Month 3 mic choices must fit at once');
   const noTitle=await page.evaluate(()=>showCallChoiceRead({bout:{b:{politics:'title',finish:'win'}}},'no-title'));
   assert.match(noTitle,/Keep the original win without the title/);
   assert.deepEqual(errors,[]);
   console.log(width+'x'+height+': declined, selected, and travel-short board preserve cash and distinguish after-show pay from upfront costs.');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
