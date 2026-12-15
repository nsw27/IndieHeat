// The three later backstage arcs: each offer and each follow-up option applies
// what it previews, records the right person, and books the promised rematch.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
  assert.deepEqual(await page.evaluate(()=>{
   const career={name:'Kid Venom',lastSinglesOpponent:'Kid Venom',peers:{'Kid Venom':'bumped'},
     q:[{opp:'Kid Venom'}],clipCards:{tntInter:{opp:'Kid Venom'}},matchReel:{opponent:'Kid Venom'}};
   migrateDamianBilling(career);
   return [career.name,career.lastSinglesOpponent,career.peers.Damian,career.q[0].opp,
     career.clipCards.tntInter.opp,career.matchReel.opponent,opponentArtwork('Damian')];
  }),['Kid Venom','Damian','bumped','Damian','Damian','Damian','assets/wrestlers/mismatched-punk.png']);
  const ride=await page.evaluate(()=>{
   const a=freshState(), b=freshState(), c=freshState();
   const call=()=>({fare:offerFare({v:'country'}),bout:{opp:'Shane Danger',venue:'country',reply:'raise-crew',b:{trust:3,wind:4}}});
   const refused=call(), accepted=call(), burned=call();
   c.peers['Shane Danger']='burned';
   recordCountryRide(a,refused,false);
   recordCountryRide(b,accepted,true,()=>.7);
   recordCountryRide(c,burned,false);
   return {fare:accepted.fare,ride:countryArrivalCosts(accepted),alone:countryArrivalCosts(refused),
     trust:refused.bout.b.trust,burned:burned.bout.b.trust,
     payout:[0,64,65,89,90,99].map(countryFuelPaid),
     note:personConnection('shane',a),finish:refused.bout.b.finish};
  });
  assert.equal(ride.fare,70);
  assert.deepEqual(ride.ride,{money:70,body:3,wind:2});
  assert.deepEqual(ride.alone,{money:70,body:3,wind:1});
  assert.equal(ride.trust,1);assert.equal(ride.burned,0);
  assert.deepEqual(ride.payout,[0,0,10,10,20,20]);
  assert.match(ride.note,/wouldn’t drive him/);
  const cases=[['bcw','cover','Lucky Lachlan'],['country','raise','Shane Danger'],['tntInter','finisher','Damian']];
  for(const [v,arc,who] of cases){
   const live=await page.evaluate(([v,arc,who])=>{
    s=freshState(); Object.assign(s,{name:'Andrew',stageSeen:5,scene:story.findIndex(x=>x.stage===5),monthN:4,mode:'month',mon:350,bod:90});
    const first=backstageArcForShow(s,v,5);
    s.backstage.seen[first]=true;
    const next=backstageArcForShow(s,v,5);
    const ctx={loc:'Hall',place:'The ring',bg:'hall'};
    s.mo={n:4,stage:5,offers:[],picked:[],cal:[{},{},{},{}],wk:0,played:0};
    const bout=makeBout({opp:who,caller:OPP_CALLERS[who],finish:'loss',venue:v,w:0,ctx});
    bout.b.production=SHOW_CARDS[v].production;
    const returned=finishBout(bout,{won:false,rep:1}).find(it=>it.t==='backstage');
    return {first,next,returned:returned?.arc,valid:venueHasArc(v,arc),expired:backstageArcForShow(s,v,8)};
   },[v,arc,who]);
   assert.equal(live.next,arc);assert.equal(live.returned,arc);assert.equal(live.valid,true);assert.equal(live.expired,null);
   const callback=await page.evaluate(arc=>BACKSTAGE_ARCS[arc].callback.options.length,arc);
   for(let i=0;i<callback;i++){
    const start=async (cb)=>page.evaluate(([v,arc,cb])=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:5,mon:200,scene:story.findIndex(x=>x.stage===5),monthN:3});
     showScreen('play');buildTimeline();updateBars();
     s.mode='month';
     s.mo={n:3,wk:1,stage:5,offers:[],picked:[],played:1,cal:[{},{},{},{}]};
     if(cb){
      s.backstage.pending=[{arc,v,due:13}];s.backstage.seen[arc]=true;
      s.q=[{t:'gap',w:1}];
     }else s.q=[{t:'backstage',arc,v,callback:false,w:1,ctx:{loc:'Backstage',place:'After the show',bg:'locker'}}];
     s.qi=0;show();finishTyping();
    },[v,arc,cb]);
    // The offer: commit, so a follow-up is scheduled.
    await start(false);
    const offers=page.locator('#choices .choice-btn');
    assert.ok(await offers.count()>=2);
    await offers.first().click();
    assert.equal(await page.evaluate(arc=>s.backstage.pending.some(d=>d.arc===arc)&&s.backstage.seen[arc],arc),true);
    // The follow-up.
    await start(true);
    const before=await page.evaluate(()=>({mon:s.mon,rp:s.rp,ca:s.ca,ow:s.ow}));
    const option=await page.evaluate(([arc,i])=>BACKSTAGE_ARCS[arc].callback.options[i],[arc,i]);
    assert.ok(option.preview,'Every follow-up option previews its trade');
    await page.locator('#choices .choice-btn').nth(i).click();
    const after=await page.evaluate(()=>({mon:s.mon,rp:s.rp,ca:s.ca,ow:s.ow,peers:s.peers,reply:s.bookingReplies,res:s.q[s.qi]?.t}));
    assert.equal(after.res,'res');
    if(option.peer)assert.equal(after.peers[who],option.peer);
    if(option.reply){
     assert.equal(after.reply[v],option.reply);
     const reply=await page.evaluate(r=>BOOKING_REPLIES[r],option.reply);
     if(reply.opponent)assert.equal(reply.opponent,who);
     const path=await page.evaluate(([v,r])=>{
      s.known[v]=true;s.mode='month';s.monthN++;
      const set=genOffers(5), match=set.offers.find(o=>o.reply===r), notice=set.notices.find(o=>o.reply===r);
      const data=BOOKING_REPLIES[r];
      if(!match) return {notice:!!notice};
      s.mo.offers=set.offers;s.mo.wk=match.w;s.mo.cal[match.w].show=match.id;
      const beats=genShow(match.w);
      const show=beats.find(i=>i.t==='call')?.bout;
      const setup=countryArrivalCosts(beats.find(i=>i.t==='call'));
      if(!show) return {missing:true,match};
      const wrapped=finishBout(show,{won:show.b.finish==='win',rep:1});
      const payout=wrapped.find(i=>i.t==='pay'), skill=wrapped.find(i=>i.kind==='match')?.e.sk;
      const env=promoterPay(v,false,'quiet',payout).find(i=>i.speaker==='Pay');
      return {opp:show.opp,trust:show.b.trust,book:payout?.reply,paid:data.purse?env.e.mon:null, skill, net:data.purse?env.e.mon-offerFare(match):null,
       setup:setup.body, setupWind:setup.wind, board:offerPayNote(v,false,r)};
     },[v,option.reply]);
     if(reply.notice) assert.equal(path.notice,true);
     else {
      assert.equal(path.book,option.reply,JSON.stringify(path));
      assert.equal(path.skill,1,'A completed show earns Skill, including a booked loss');
      if(reply.opponent){assert.equal(path.opp,who);assert.ok(path.trust<=1,JSON.stringify(path));}
      if(reply.purse){assert.equal(path.paid,reply.purse);assert.match(path.board,new RegExp(reply.purse+' guaranteed'));}
      if(option.reply==='raise-crew'){assert.equal(path.net,-20);assert.equal(path.setup,3);assert.equal(path.setupWind,1);}
      if(option.reply==='raise-rematch'){assert.equal(path.net,-40);assert.equal(path.setup,0);}
     }
    }
    assert.ok(await page.evaluate(v=>Object.entries(s.bookingReplies).every(([vv,r])=>validBookingReply(vv,r)),v));
   }
  }
  assert.deepEqual(errors,[]);
  console.log('Three live rivalry triggers, following-week callbacks, next-month dates, reduced rematch Trust and show-day pay passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
