const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  page.setDefaultTimeout(8000);
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
  const baseline=await page.evaluate(()=>{
   s=freshState();
   s.scene=story.findIndex(sc=>sc.stage===6);
   s.stageSeen=6;s.name='Andrew';s.monthN=5;s.rp=65;s.ca=40;
   s.known={bcw:true,av:true};s.f.hallMatchOnTape=true;
   // Repeated rolls do not grant a first contact, even at high Rep.
   const slips=Array.from({length:20},()=>genOffers(6).offers.map(o=>o.v)).flat();
   const noWork=nextOutreachLead({...s,f:{}},6);
   return {slips,noWork};
  });
  assert.equal(baseline.noWork,null);
  assert.ok(baseline.slips.includes('bcw'));
  assert.ok(!baseline.slips.some(v=>['backyard','stranger','widebay'].includes(v)));
  const prepare=()=>page.evaluate(()=>{
   s.mode='month';s.res=null;
   s.mo={n:s.monthN,stage:6,offers:[],picked:[],played:0,cal:[{},{},{},{}],wk:0};
   s.q=[{t:'gap',w:0,ctx:weekCtx(0,'Your Week','home')}];s.qi=0;
   showScreen('play');buildTimeline();updateBars();show();finishTyping();
  });
  await prepare();
  const select=async name=>{
   const btn=page.getByRole('button',{name:new RegExp(name)});
   if(!(await btn.isVisible())) await page.getByRole('button',{name:/Requests & prep/}).click();
   await btn.click();
   await page.getByText('You made the ask',{exact:true}).waitFor();
  };
  await select('Follow up with the fundraiser crew');
  const saved=await page.evaluate(()=>{
   const copy=parseSave(readCareer(SAVE_KEY))?.s;
   return [copy?.f.outreach_backyard,copy?.mo.cal[0].gap,copy?.known.backyard,copy?.mo.offers.length];
  });
  assert.deepEqual(saved,['sent','outreach',undefined,0]);
  const reveal=()=>page.evaluate(()=>{
   s.q=null;s.res=null;openMonth();show();
   return {offer:s.mo.offers.find(o=>o.outreach),other:s.mo.offers.some(o=>o.v==='stranger')};
  });
  let {offer,other}=await reveal();
  assert.equal(offer.v,'backyard');
  assert.match(offer.flav,/you asked vouched/);
  assert.equal(other,false);
  assert.match(await page.locator('.offer').filter({hasText:'A backyard fundraiser'}).innerText(),/Your referral landed/);
  await prepare();
  await select('Pitch a new booker');
  assert.equal(await page.evaluate(()=>parseSave(readCareer(SAVE_KEY))?.s.f.outreach_stranger),'sent');
  ({offer}=await reveal());
  assert.equal(offer.v,'stranger');
  assert.match(offer.flav,/watched the footage you sent/);
  const otherModes=await page.evaluate(()=>{
   s.known={widebay:true};s.monthN=9;
   delete s.f.lastNoveltyMonth;delete s.f.lastPartyMonth;
   const before=genOffers(6).offers.find(o=>o.v==='widebay')?.carny ?? null;
   recordStoryVenue('widebay','Lost the match');
   delete s.f.lastNoveltyMonth;delete s.f.lastPartyMonth;
   const after=genOffers(6).offers.find(o=>o.v==='widebay')?.carny ?? null;
   s.circuit={shows:0,venues:[]};s.known={};
   const circuit=genOffers(6).offers.map(o=>o.v);
   return {before,after,circuit,lead:nextOutreachLead(s,6)};
  });
  assert.equal(otherModes.before,null);
  assert.equal(otherModes.after,'party');
  assert.ok(otherModes.circuit.includes('backyard')&&otherModes.circuit.includes('stranger'));
  assert.equal(otherModes.lead,null);
  assert.deepEqual(errors,[]);
  console.log('No random first contacts in Story; both weeknight pitches survive saves and earn first dates; birthday follows coast work; Circuit still independent.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1});
