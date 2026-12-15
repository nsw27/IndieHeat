// Month in numbers: the month-end card adds up what the month's results
// actually did to the wallet and body, and says what's sore and what it blocks.
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[390,844]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const start=await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',bod:70,mon:300,monthN:4,
      stageSeen:5,scene:story.findIndex(x=>x.stage===5),mode:'month',injuries:{back:6,knee:2}});
    s.mo={n:4,wk:3,stage:5,offers:[],picked:[],played:1,cal:[{gap:'work'},{},{},{}]};
    const ctx={loc:'Your Week',place:'Week',bg:'home'};
    s.q=[R({kind:'wage',speaker:'Day Job',head:'What the week paid',txt:'Paid.',amt:100,e:{mon:100},ctx}),
     R({kind:'env',speaker:'Pay',head:'An envelope',txt:'Envelope.',e:{mon:60,bod:-6,rp:2,sk:1},ctx}),
     R({kind:'physio',speaker:'Physio',head:'Physio',txt:'Treated.',e:{mon:-40},ctx}),
     {t:'monthEnd'}];
    s.qi=0;const mon=s.mon;show();
    return {mon};
   });
   for(let n=0;n<3;n++){
    await p.evaluate(()=>{finishTyping();nextQ();});
   }
   await p.evaluate(()=>finishTyping());
   const card=p.locator('.month-ledger');
   await card.waitFor();
   const text=await card.innerText();
   const state=await p.evaluate(()=>({mon:s.mon,tally:s.mo.tally,bills:monthlyBills(),head:s.q[s.qi].head}));
   assert.equal(state.head,'The bills');
   assert.match(text,/Month four in numbers/i);
   assert.match(text,/Day job[\s\S]*\+\$100/);
   assert.match(text,/Wrestling pay[\s\S]*\+\$60/);
   assert.match(text,/Training and treatment[\s\S]*−\$40/);
   assert.match(text,/Bills and old balances/);
   const net=state.mon-start.mon;
   assert.match(text,new RegExp((net>=0?'\\+\\$':'−\\$')+Math.abs(net)),'Net matches the wallet change');
   assert.match(text,/Body −6/);assert.match(text,/Rep \+2/);
   assert.match(text,/Skill \+1/);
   assert.match(text,/Back 6\/12 · injury/);assert.match(text,/Knee 2\/12/);
   assert.match(text,/No lifts/);assert.match(text,/rest week settles 2/i);
   assert.match(text,new RegExp('Next month’s bills: \\$'+state.bills));
   if(width===1366) await p.screenshot({path:'/tmp/ledger-1366.png'});
   else await p.screenshot({path:'/tmp/ledger-390.png',fullPage:true});
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
   assert.equal(overflow,false);
   // Re-rendering shows the same card without counting the bills twice.
   const again=await p.evaluate(()=>{show();finishTyping();return s.mo?.tally?.out?.bills;});
   await card.waitFor();
   assert.equal(again,state.tally.out.bills);
   assert.deepEqual(errors,[]);
   await p.close();
  }
  console.log('month ledger ok');
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1);});
