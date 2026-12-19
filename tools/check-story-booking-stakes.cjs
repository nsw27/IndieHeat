const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const ctx=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const p=await ctx.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.GAME_URL || pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   const card=rx=>p.locator('#choices button').filter({hasText:rx}).first();
   const fixture=({loc,label,flags={},cash=150,bout,body=60})=>p.evaluate(({loc,label,flags,cash,bout,body})=>{
    s=freshState();s.name='Sam';s.ringName='Sam';s.babyfaceNamed=true;s.bod=body;s.mon=cash;
    Object.assign(s.f,flags);
    s.scene=story.findIndex(sc=>sc.loc===loc);
    s.step=story[s.scene].steps.findIndex(st=>label?st.label===label:st.bout===bout);
    if(s.step<0)throw Error('Missing Story fixture');
    s.stageSeen=story[s.scene].stage;buildTimeline();showScreen('play');show();finishTyping();
    if(bout==='drill' || bout==='trainingDebut'){
      const i=s.q?.findIndex(it=>it.t==='bout');
      if(i>=0){s.qi=i;s.q[i].entranced=true;renderQ();finishTyping();}
    }
    const b=s.q?.find(it=>it.t==='bout')?.b;
    return b?{order:boutPhaseOrder(b),phase:b.phase,heat:b.heat,wind:b.wind,trust:b.trust,finish:b.finish,prep:b.rehearsed===true}:null;
   },{loc,label,flags,cash,bout,body});
   await fixture({loc:'The Math',label:'Footage and photos',cash:99});
   assert.match(await card(/clean phone photo/i).innerText(),/same trial/);
   const paid=card(/pay \$100/i);
   assert.ok(await paid.isDisabled());
   assert.match(await paid.innerText(),/need \$100, you have \$99/);
   assert.match(await paid.innerText(),/\+1 Opening Crowd/);
   for(const option of [paid,card(/clean phone photo/i)]) {
    assert.ok(await option.evaluate(e=>{
      const r=e.getBoundingClientRect();
      const copy=e.querySelector('.choice-preview')?.getBoundingClientRect();
      return r.top>=0 && r.bottom<=innerHeight+1 && !!copy && copy.bottom<=r.bottom+1;
    }),'The first booking card and its trade-off fit on screen');
   }
   await fixture({loc:'The Math',label:'Footage and photos',cash:100});
   assert.ok(await paid.isEnabled());
   await fixture({loc:'Pay Week',label:'Balancing it',flags:{paidBookingPhoto:true}});
   assert.match(await card(/give up the kestrel trial/i).innerText(),/give up this date and the flyer’s \+1 Opening Crowd/i);
   await fixture({loc:'The Hall Card',label:'How do you approach the promo?',flags:{missedKestrelShift:true}});
   assert.match(await card(/pay \$58/i).innerText(),/\+1 Starting Trust and a rehearsed reset/);
   assert.match(await card(/help put up the ring/i).innerText(),/1 less Stamina/);
   await fixture({loc:'Practice Matches',label:'After practice',flags:{paidFirstBlock:true,firstPracticeReady:true,calledPracticeReady:true}});
   assert.match(await card(/ask for a debut/i).innerText(),/Named middle-card spot/);
   await fixture({loc:'Practice Matches',label:'After practice',flags:{firstPracticeReady:true,calledPracticeReady:true}});
   assert.match(await card(/ask for a debut/i).innerText(),/Two-minute opener/);
   const trials=async flags=>fixture({loc:'The Plan',bout:'debut',flags:{debutPlan:true,...flags}});
   const base=await trials({phoneBookingPhoto:true});
   assert.equal(base.finish,'loss');assert.equal(base.heat,0);
   const print=await trials({paidBookingPhoto:true});
   assert.equal(print.heat,1);assert.equal(print.finish,base.finish);
   const standby=await trials({missedKestrelShift:true,paidBookingPhoto:true,kestrelMakeupCrew:true});
   assert.equal(standby.heat,0);assert.equal(standby.wind,base.wind-1);
   const coached=await trials({missedKestrelShift:true,paidBookingPhoto:true,kestrelMakeupPractice:true});
   assert.equal(coached.trust,base.trust+1);assert.equal(coached.prep,true);assert.equal(coached.heat,0);
   assert.equal(coached.finish,base.finish);
   await trials({});
   assert.match(await p.locator('#briefRequest').textContent(),/4\+ Crowd, 2\+ Trust, keep Gabe’s pin/);
   const trialResult=await p.evaluate(()=>{
     const make=()=>{
       const ctx={loc:'Kestrel Youth Hall',place:'At the bell',bg:'kestrelHall'};
       const it=makeBout({opp:'Gabe Ward',caller:'veteran',finish:'loss',venue:'pcyc',ctx});
       Object.assign(it.b,{hallAudition:true,phase:3,position:'centre',heat:4,trust:2,wind:4});
       return it;
     };
     const evaluate=(heat,trust,broken)=>{
       s=freshState();s.name='Sam';s.ringName='Bushido';s.babyfaceNamed=true;s.bod=80;s.mon=100;
       s.scene=story.findIndex(sc=>sc.loc==='The Plan');
       const it=make();
       Object.assign(it.b,{heat,trust});
       const result={won:broken,rep:2,...(broken?{changedFinish:true}:{})};
       it.b.last={move:'safe-singles',motion:'pin-loss',text:'The fall.',result};
       const recap=finishBout(it,result)[0];
       const pending=s.bookingReplies.pcyc||null;
       const footage=s.f.hallMatchOnTape;
       openMonth();
       const offer=s.mo.offers.find(o=>o.reply==='kestrel-trial-return');
       if(!offer)return {pending,footage,recap:recap.txt,brief:recap.matchCard.careerReceipt.brief.kept};
       s.mo.picked=[offer.id];s.mo.cal[offer.w].show=offer.id;
       const call=genShow(offer.w).find(i=>i.t==='call');
       const board=JSON.parse(JSON.stringify(s));
       return {pending,footage,recap:recap.txt,brief:recap.matchCard.careerReceipt.brief.kept,
         offer:offer.name,opponent:call?.bout.opp,fare:call?.fare,
         pay:showPay('pcyc',{approach:'quiet',reply:call?.bout.reply}),
         persisted:validBookingReply('pcyc',board.mo.offers.find(o=>o.id===offer.id).reply)&&validBout(JSON.parse(JSON.stringify(call.bout)),s),
         repeats:genOffers(3).offers.some(o=>o.reply==='kestrel-trial-return')};
     };
     return {earned:evaluate(4,2,false),quiet:evaluate(3,2,false),cold:evaluate(6,1,false),broken:evaluate(6,4,true)};
   });
   assert.equal(trialResult.earned.pending,'kestrel-trial-return');
   assert.equal(trialResult.earned.opponent,'Damian');
   assert.match(trialResult.earned.offer,/Return date/);
   assert.equal(trialResult.earned.brief,true);
   assert.ok(trialResult.earned.fare>0);
   assert.deepEqual(trialResult.earned.pay,{cash:0,promised:0});
   assert.equal(trialResult.earned.persisted,true);
   assert.equal(trialResult.earned.repeats,false);
   for(const [key,note] of [['quiet','Crowd below 4'],['cold','Trust below 2'],['broken','booked finish not kept']]){
     assert.equal(trialResult[key].pending,null);
     assert.equal(trialResult[key].brief,false);
     assert.equal(trialResult[key].footage,true);
     assert.match(trialResult[key].recap,new RegExp(note,'i'));
   }
   const noPurses=await p.evaluate(()=>{
     s=freshState();s.name='Sam';s.ringName='Bushido';s.babyfaceNamed=true;s.bod=75;s.mon=100;
     s.scene=story.findIndex(sc=>sc.loc==='Art & Comic Expo');
     const early=Object.keys(SHOW_CARDS).map(v=>{
       const reply=v==='pcyc'?'kestrel-trial-return':v==='widebay'?'raise-rematch':undefined;
       const terms={held:true,early:true,approach:'public',reply};
       const pay=showPay(v,terms);
       const note=offerPayNote(v,true,reply);
       const receipt=promoterPay(v,false,'quiet',terms).find(it=>it.paySlip);
       return {pay,note,received:receipt.e?.mon||0,eligible:receipt.firstPayEligible,owed:receipt.debt||null};
     });
     const party={t:'pay',carny:'party',partyId:'balloons',v:'pcyc',
       ctx:{loc:CARNY.party.name,place:'By the driveway · Pack-down',bg:'partyLawn'}};
     s.q=[party];s.qi=0;
     renderQ();finishTyping();
     const scene=$('dialogue').textContent;
     $('choices').querySelector('[data-party-choice=rest]').click();
     const openingParty={scene,cash:s.mon,firstPay:!!s.f.paidInRing};
     s.scene=story.findIndex(sc=>sc.stage===4);
     const later={party:partyPurse(),return:showPay('widebay',{early:true,approach:'quiet'})};
     s.circuit={};
     const circuit={party:partyPurse(),return:showPay('widebay',{early:true,approach:'quiet'})};
     return {early,openingParty,later,circuit};
   });
   for(const booking of noPurses.early){
     assert.deepEqual(booking.pay,{cash:0,promised:0});
     assert.equal(booking.note,'Unpaid booking');
     assert.equal(booking.received,0);
     assert.equal(booking.owed,null);
     assert.equal(booking.eligible,false);
   }
   assert.match(noPurses.openingParty.scene,/unpaid booking/);
   assert.equal(noPurses.openingParty.cash,100);
   assert.equal(noPurses.openingParty.firstPay,false);
   for(const modes of [noPurses.later,noPurses.circuit]){
     assert.equal(modes.party,20);
     assert.deepEqual(modes.return,{cash:50,promised:50});
   }
   const gate=await p.evaluate(()=>[walPracticeReview({trust:3,wear:1,heat:2,tutorial:true}),walPracticeReview({trust:3,wear:2,heat:2,tutorial:false})]);
   assert.equal(gate[0].ready,true);assert.match(gate[0].text,/Crowd 2\/6 \(2 needed\)/);
   assert.equal(gate[1].ready,false);assert.match(gate[1].text,/Extra Body wear 2 \(1 or less\)/);
   await fixture({loc:'The Bumps',label:'A week in the yard',flags:{yardLesson_opening:true}});
   assert.match(await card(/go to sunday open practice/i).innerText(),/−\$8 Cash.*−2 Body.*\+1 Skill/s);
   const opening=await fixture({loc:'Practice Matches',bout:'tutorial',body:90});
   assert.deepEqual(opening.order,[0,1,3]);assert.equal(opening.wind,6);
   const details=key=>p.evaluate(key=>{
     const box=$('choices'),move=box.querySelector('[data-move="'+key+'"]'),deck=box.querySelector('.match-call-pages');
     if(!move)throw Error('Missing move '+key);
     if(deck)deck.reveal(move);
     return (deck?.detailsFor(move)||move).innerText;
   },key);
   const select=key=>p.evaluate(key=>{
     const box=$('choices'),move=box.querySelector('[data-move="'+key+'"]'),deck=box.querySelector('.match-call-pages');
     if(deck){deck.reveal(move);box.querySelector('.move-slide-confirm').click();}else move.click();
   },key);
   const hype=await details('fire-up-crowd');
   assert.match(hype,/\+2 Crowd/);
   assert.match(hype,/−1 Stamina/);
   assert.equal(await p.locator('#choices [data-move=play]').count(),0);
   await select('fire-up-crowd');
   await p.waitForFunction(()=>s.q[s.qi].b.last?.move==='fire-up-crowd');
   assert.deepEqual(await p.evaluate(()=>[s.q[s.qi].b.heat,s.q[s.qi].b.wind]),[opening.heat+2,5]);
   assert.ok(await p.evaluate(()=>validBout(JSON.parse(JSON.stringify(s.q[s.qi])),s)));
   const called=await fixture({loc:'Practice Matches',bout:'drill'});
   assert.deepEqual(called.order,[1,2,3]);assert.equal(called.phase,1);
   assert.match(await details('sell'),/−1 Body/);
   const debut=await fixture({loc:'Practice Matches',bout:'trainingDebut',flags:{askedForDebut:true}});
   assert.deepEqual(debut.order,[0,1,2,3]);assert.equal(debut.finish,'loss');
   await p.evaluate(()=>{
     const it=s.q[s.qi];it.b.phase=2;it.b.wind=5;it.b.heat=5;it.b.trust=3;it.entranced=true;
     renderQ();finishTyping();
   });
   await select('flash');
   await p.locator('.clap-beat').waitFor();
   assert.match(await p.locator('.clap-beat header').innerText(),/CLOTHESLINE ON THE CLAP/);
   assert.match(await p.locator('#clap-how').innerText(),/throw the clothesline/);
   await p.evaluate(()=>{
     const it=s.q[s.qi];it.b.phase=3;it.b.position='centre';it.b.heat=5;it.b.trust=4;
     renderQ();finishTyping();
   });
   await select('booked');
   const pin=p.locator('#choices .timing-beat[data-tag=pin]');
   await pin.waitFor();
   assert.match(await pin.locator('p').textContent(),/timing changes the crowd, not who wins/i);
   assert.doesNotMatch(await p.locator('#pinComicAside figcaption').textContent(),/kick out/i);
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log(width+'×'+height+': debut standings, price locks, photo, standby and coached route match their visible stakes.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
