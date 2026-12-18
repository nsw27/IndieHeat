const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast';
 try{
  for(const [width,height] of [[1280,480],[1366,768]]){
   const p=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   await p.goto(url);
   const report=await p.evaluate(()=>{
    startCircuitRun('Cal Mercer','','cal','craft');
    const ctx={loc:'Framehouse',place:'Live mic',bg:'show'};
    const earlier=makeBout({opp:'Dazza Blaze',caller:'showboat',w:3,finish:'loss',venue:'av',ctx});
    const expected=circuitMicBeat(s,earlier);
    s.monthN=3;earlier.b.circuitHeadline=3;
    const beat=circuitMicQueue(earlier)[0];
    const started=applyCircuitMicChoice(s,beat,earlier,'respect');
    const midyear=circuitMicSummary(s);
    s.monthN=9;
    s.q=null;s.mode=null;s.mo=null;show();
    return {expected,started,midyear,month:s.monthN,forecast:circuitReturnOpponent(s,bookingOpponentPool(s,s.mo.offers[0].v),'Mister Clean')};
   });
   assert.deepEqual({expected:report.expected,started:report.started,month:report.month,forecast:report.forecast},{expected:'',started:true,month:10,forecast:'Dazza Blaze'});
   assert.match(report.midyear,/Watch for their return from Month 10/);
   await p.reload();
   await p.locator('#circuitBtn').click();
   await p.locator('button:visible:enabled').filter({hasText:/^Resume Circuit$/i}).first().click();
   assert.equal(await p.evaluate(()=>s.circuit.micArc?.opponent),'Dazza Blaze','Pending return survives a saved board reload');
   const offer=p.locator('#offers > .offer');
   const status=offer.locator('.st');
   assert.match(await status.innerText(),/Live mic return: Dazza Blaze/i);
   await offer.click();
   assert.match(await status.innerText(),/On your card.*Dazza Blaze/i);
   const fit=await status.evaluate(e=>{
    const r=e.getBoundingClientRect(),card=e.closest('.offer').getBoundingClientRect(),list=e.closest('.booking-scroll').getBoundingClientRect();
    return r.width>0&&r.height>0&&r.top>=0&&r.bottom<=Math.min(card.bottom,list.bottom,innerHeight)+1;
   });
   assert.equal(fit,true);
   await p.locator('#lockBtn').click();
   assert.equal(await p.evaluate(()=>s.mo.cal.some(c=>c.show==='headline')),true);
   const returned=await p.evaluate(()=>{
    // The late booking is already locked; advance only to its standard
    // on-arrival queue so this check is independent of earlier week choices.
    s.qi=s.q.findIndex(i=>i.t==='show');renderQ();
    const slot=s.q.findIndex(i=>i.t==='call');
    const it=s.q[slot].bout;
    const beat=circuitMicQueue(it)[0];
    const selected=applyCircuitMicChoice(s,beat,it,'rival');
    const persisted=validCircuitMicArc(s.circuit.micArc,s);
    const kept={won:it.b.finish==='win',draw:it.b.finish==='draw'};
    const receipt=circuitMicFallout(s,it,kept);
    return {opponent:it.opp,kind:beat.beat,selected,persisted,returned:s.circuit.micArc.returned,resolved:s.circuit.micArc.resolved,receipt};
   });
   assert.equal(returned.opponent,'Dazza Blaze');
   assert.equal(returned.kind,'return');
   assert.equal(returned.selected,true);
   assert.equal(returned.persisted,true);
   assert.equal(returned.returned,10);
   assert.equal(returned.resolved,'clean');
   assert.match(returned.receipt,/delivered the agreed finish/);
   // Existing completed arcs don't get a new advertised return, but a
   // skipped Month 10 card leaves the last-chance Month 12 offer visible.
   const final=await p.evaluate(()=>{
    s.monthN=11;s.q=null;s.mode=null;s.mo=null;show();
    const complete=document.querySelector('#offers .st').textContent;
    s.circuit.micArc={opponent:'Dazza Blaze',started:3,tone:'respect'};
    updateBoardUI();
    return {complete,pending:document.querySelector('#offers .st').textContent};
   });
   assert.doesNotMatch(final.complete,/Dazza Blaze/);
   assert.match(final.pending,/Last chance: Dazza Blaze/);
   console.log(width+'x'+height+': Month 3 mic sets the opponent; Month 10 offer names the return and delivers its finish; no duplicate advert after completion.');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
