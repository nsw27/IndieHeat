const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 for(const [width,height] of [[1366,768],[1280,480]]){
  const p=await b.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(8500);
  await p.addInitScript(()=>{Math.random=()=>.94;});
  await p.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
  await p.evaluate(()=>{
   window.shedFixture=(route='closed')=>{
    if($('careerNotebook').open)$('careerNotebook').close();
    s=freshState();
    Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(sc=>sc.stage===4),stageSeen:4,monthN:2,mon:300,bod:85,rp:22,sk:5,mode:'month'});
    s.known.bcw=true;s.f.mercBurn=2;if(route==='trained')s.f.shedAskedForCue=true;
    s.mo={offers:[{id:'shed',v:'bcw',w:0,name:'A Redgum show in the shed',vague:false,flav:''}],cal:[{show:'shed'},{},{},{}],picked:['shed'],played:0};
    s.q=[{t:'show',w:0}];s.qi=0;busy=false;showScreen('play');buildTimeline();show();finishTyping();
   };
   window.shedMoves=()=>[...$('choices').querySelectorAll('button[data-move]:not([data-locked])')].map(b=>b.dataset.move);
  });
  async function choose(key) {
   const deck=p.locator('#choices .match-call-pages');
   if(await deck.count()){
    await p.evaluate(key=>$('choices').querySelector('.match-call-pages').reveal($('choices').querySelector('button[data-move='+key+']')),key);
    await p.locator('#choices .move-slide-confirm').click();
   }else await p.locator('#choices button[data-move='+key+']').click();
  }
  const adv=()=>p.locator('#choices button[data-primary=cont]').click();
  const state=()=>p.evaluate(()=>{const t=s.q[s.qi],b=t.b;return {mon:s.mon,played:s.mo.played,phase:b?.phase,type:t.t,finish:b?.finish,prep:b?.redgumPrep,heat:b?.heat,wear:b?.wear,move:b?.last?.move,spot:b?.redgumSpot,itin:s.q.slice(s.qi).map(q=>q.t),flag:s.f.shedPilot,valid:validState(s)};});
  for(const [prep,response,payoff,opening='lock'] of [['wrist','shed-sell','shed-arm-drag'],['rail','shed-sell','shed-rally'],['wrist','shed-break','shed-reset'],['rail','shed-intercept','shed-steal-back'],['wrist','shed-go-home',null],['rail','shed-cut-deal','shed-deal-counter','rush'],['wrist','shed-cut-deal','shed-deal-counter']]){
   await p.evaluate(trained=>shedFixture(trained?'trained':'closed'),response==='shed-cut-deal');
   await p.locator('[data-shed-prep='+prep+']').waitFor();
   const fare=await p.evaluate(()=>s.q[s.qi].fare);
   for(const card of await p.locator('[data-shed-prep]').all()){
    const r=await card.boundingBox();assert.ok(r&&r.y>=0&&r.y+r.height<=height+1,JSON.stringify(r));
   }
   await p.locator('[data-shed-prep='+prep+']').click();
   const start=await state();
   assert.deepEqual([start.type,start.mon,start.played,start.phase,start.prep,start.valid],['bout',300-fare,1,0,prep,true]);
   await choose(opening);await adv();
   if(response==='shed-cut-deal')assert.equal(await p.evaluate(()=>s.q[s.qi].b.redgumResetTraining),true);
   const beforeResponse=await state();
   await choose(response);
   if(response==='shed-cut-deal')assert.equal((await state()).wear,beforeResponse.wear);
   await adv();
   if(payoff){
    assert.equal((await state()).phase,2);
    const moves=await p.evaluate(()=>shedMoves());
    assert.ok(moves.includes(payoff),JSON.stringify(moves));
    assert.equal(moves.includes(prep==='wrist'?'shed-rally':'shed-arm-drag'),false);
    if(response==='shed-break')assert.equal(moves.includes('shed-arm-drag'),false);
    if(response==='shed-intercept')assert.equal(moves.includes('shed-rally'),false);
    await choose(payoff);
    assert.equal((await state()).spot,response==='shed-break'?undefined:true);
    await adv();
   }
   assert.equal((await state()).phase,3);
   await choose('safe-singles');
   const finalHeat=(await state()).heat;
   const promised=await p.evaluate(()=>s.q[s.qi].b.last.result.won);
   assert.equal(promised,start.finish==='win');await adv();
   const out=await state(), earned=response!=='shed-break'&&response!=='shed-go-home'&&finalHeat>=4;
   if(response==='shed-cut-deal' && opening==='rush')assert.ok(earned);
   if(response==='shed-cut-deal' && opening==='lock'){
     assert.equal(earned,false);
     assert.match(await p.evaluate(()=>s.q[s.qi].txt),/No paid return from this match: Crowd/);
   }
   assert.deepEqual([out.type,out.flag,out.valid],['res',earned?'return':'done',true]);
   assert.deepEqual(out.itin,['res','pay']);
   if(response==='shed-intercept')assert.equal(await p.evaluate(()=>s.peers[s.lastSinglesOpponent]),'overruled');
   await p.evaluate(()=>{
    s.monthN++;
    const board=genOffers(4),o=board.offers.find(x=>x.shedReturn);
    s.mode='board';s.q=null;s.qi=0;
    s.mo={n:s.monthN,offers:board.offers,notices:board.notices,picked:[],cal:[{},{},{},{}],played:0};renderBoard();
   });
   if(!earned){
    assert.equal(await p.getByRole('button',{name:/Paid return/}).count(),0);
   }else{
    const offer=p.locator('#offers .offer').filter({hasText:'Paid return'});
    await offer.waitFor();
    assert.match(await offer.innerText(),/\$50/);
    if(prep==='rail')continue; // verify return terms for each route, play the follow-up once per size
    await offer.click();
    await p.locator('#lockBtn').click();
    await p.evaluate(()=>{
     const w=s.mo.offers.find(x=>x.shedReturn).w;
     s.qi=s.q.findIndex(q=>q.t==='show'&&q.w===w);busy=false;show();finishTyping();
    });
    await p.waitForSelector('[data-show-approach=talk]');
    const prevOpp=await p.evaluate(()=>s.lastSinglesOpponent);
    assert.notEqual(await p.evaluate(()=>s.q[s.qi].bout.opp),prevOpp);
    await p.locator('[data-show-approach=talk]').click();
    if((await state()).type!=='bout')await adv();
    for(let i=0;i<8;i++){
     const st=await state();if(st.type!=='bout')break;
     const candidates=await p.evaluate(()=>shedMoves());
     const key=st.phase===3?'safe-singles':candidates.find(k=>['lock','sell','turn-centre','give-hope','steady-comeback','cut-rest','reach-hope','play','flash','tell-ref','cut-sell','shorten-spot','concede-cut','hope-reach','body-rebound'].includes(k));
     assert.ok(key,JSON.stringify(candidates));await choose(key);await adv();
    }
    await adv();
    assert.equal(await p.evaluate(()=>s.q[s.qi].kind),'redgum-purse');
    assert.equal(await p.evaluate(()=>s.q[s.qi].real.mon),50);
    assert.equal(await p.evaluate(()=>s.f.paidInRing),true);
   }
  }
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height+': both prep routes, safe fallback, booked pin, visible next-board offer and actual $50 payout.');
  await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
