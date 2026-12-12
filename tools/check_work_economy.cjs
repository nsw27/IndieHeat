// Real UI actions with seeded budget states; does not skip result application.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [mode,viewport] of [['story',{width:1366,height:768}],['circuit',{width:390,height:844}]]){
   const page=await browser.newPage({viewport,reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL);
   await page.evaluate(mode=>{
    s=freshState();s.name='Ari';s.scene=story.findIndex(sc=>sc.stage===3);s.stageSeen=3;s.mon=40;s.bod=60;s.mode='month';s.monthN=2;
    if(mode==='circuit')s.circuit={shows:0,venues:[]};
    s.mo={n:2,stage:3,offers:[],picked:[],wk:0,played:0,cal:[0,1,2,3].map(w=>({w,gap:null,show:null}))};
    s.q=[{t:'gap',w:0},{t:'gap',w:1},{t:'gap',w:2}];s.qi=0;buildTimeline();show();
   },mode);
   const next=async()=>{await page.evaluate(()=>finishTyping());await page.getByRole('button',{name:'Continue',exact:true}).click();};
   const amount=()=>page.evaluate(()=>[s.mon,s.bod,s.q[s.qi].amt]);
   assert.equal(await page.locator('#acts [data-k=work] [data-impact=gain]').innerText(),'+$100 Cash');
   await page.locator('#acts [data-k=work]').click();
   assert.deepEqual(await amount(),[140,59,100]);
   await next();
   assert.equal(await page.locator('#otActs [data-k=stay] [data-impact=gain]').innerText(),'+$50 Cash');
   assert.match(await page.locator('#otActs [data-k=stay]').innerText(),/on top of regular pay/i);
   await page.locator('#otActs [data-k=stay]').click();
   assert.deepEqual(await amount(),[190,57,50]);
   await next();
   assert.deepEqual(await amount(),[290,55,100]);
   assert.equal(await page.locator('#otActs').count(),0,'the booked work week must not chain another overtime offer');
   await page.reload();
   if(mode==='circuit'){
    await page.locator('#circuitBtn').click();
    await page.locator('#resumeCircuit').click();
   } else await page.locator("#contBtn").click();
   assert.deepEqual(await amount(),[290,55,100],'reload did not pay the wage twice');
   await next();
   assert.equal(await page.locator('#acts [data-k=work]').count(),1);
   if(mode==='story') {
    assert.equal(await page.locator('#acts [data-k=gym] [data-impact=cost]').first().innerText(),'−$25 Cash');
    await page.locator('#acts [data-k=gym]').click();
    assert.equal(await page.evaluate(()=>s.mon),265);
   }
   const costs=await page.evaluate(()=>{
    const expo=expoOvertime({...s,mon:0});
    const bills=genMonthEnd()[0];
    return {expo,bills:bills.e.mon,text:bills.txt};
   });
   assert.deepEqual(costs.expo,{shifts:1,earned:50,body:3});
   const bills=mode==='story'?120:80;
   assert.equal(costs.bills,-bills);
   assert.ok(costs.text.includes('$'+bills+' this month'));
   assert.deepEqual(errors,[]);
   console.log(mode+': $100 base, $50 extra, no repeat credit on reload; separate bills and Expo costs.');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
