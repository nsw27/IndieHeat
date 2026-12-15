const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
  for(const [move,recall,cue] of [['reel-take-back','threat','stolen'],['reel-let-go','useful','open']]){
   const data=await p.evaluate(({move,recall})=>{
    s=freshState();
    Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:88,sk:12,rp:52,ca:32,mon:420,monthN:1,stageSeen:4,
      scene:story.findIndex(x=>x.stage===4),mode:'month'});
    s.known.av=true;
    const ctx={loc:'Framehouse',place:'Hall',bg:'show'};
    const opening=makeBout({opp:'Shane Danger',caller:'showboat',finish:'loss',venue:'av',w:0,ctx});
    Object.assign(opening.b,{reelAgenda:true,reelPlan:'trade',phase:2,trust:1,heat:3,wind:5,production:'camera'});
    s.mo={n:1,stage:4,offers:[],picked:[],cal:[{},{},{},{}],played:0,wk:0};
    s.q=[opening];s.qi=0;buildTimeline();updateBars();showScreen('play');
    if(!wrestleBeat(opening.b,move))throw Error('Opening call not playable');
    // Complete the agreed loss rather than awarding memory when the spot is called.
    const before=!!s.shaneReelHistory;
    opening.b.phase=3;opening.b.last=null;
    if(!wrestleBeat(opening.b,'booked')||!opening.b.last.result)throw Error('No finish');
    const recap=finishBout(opening,opening.b.last.result)[0];
    const first={history:{...s.shaneReelHistory},fromRecap:recap.txt,won:opening.b.last.result.won};
    // Stage an ordinary return; an authored reply and a public show aren't overwritten.
    const offer={id:'return',v:'av',w:0,...offerLabel('av')};
    const excluded=[shaneReelReturn(s,{...offer,publicShow:true},false),shaneReelReturn(s,{...offer,reply:'clip-agree'},false)];
    s.mo.offers=[offer];s.mo.picked=[offer.id];s.mo.cal[0].show=offer.id;
    const live=genShow(0).find(i=>i.t==='call');
    if(!live)throw Error('Missing show call');
    const stillPending=!s.shaneReelHistory.resolved;
    s.q=[live];s.qi=0;show();finishTyping();
    const leadin=$('dialogue').textContent;
    const valid=validState(parseSave(localStorage.getItem(SAVE_KEY)).s);
    // Even if prep makes him trust you, his threat response protects his spotlight.
    const b=live.bout.b;
    const finish=b.finish;
    Object.assign(b,{reelPlan:'trade',phase:2,trust:3,heat:3,wind:5});
    const signal=reelComebackRead(b), rescue=canReclaimReelSpot(b);
    const playable=boutOptions(b).map(x=>x[0]);
    b.phase=3;b.last=null;
    if(!wrestleBeat(b,'booked'))throw Error('Booked finish disappeared');
    finishBout(live.bout,b.last.result);
    const used=s.shaneReelHistory.resolved;
    return {before,first,excluded,opp:live.bout.opp,recall:b.reelRecall,valid,leadin,stillPending,signal,rescue,playable,used,finish,
      kept:b.last.result.won===(finish==='win')};
   },{move,recall});
   assert.equal(data.before,false);
   assert.equal(data.first.won,false);
   assert.deepEqual(data.first.history,{v:'av',read:recall});
   assert.match(data.first.fromRecap,recall==='threat'?/take your comeback out of the clip/:/only appear when he needs someone to fall/);
   assert.deepEqual(data.excluded,['','']);
   assert.equal(data.opp,'Shane Danger');
   assert.equal(data.recall,recall);
   assert.equal(data.valid,true);
   assert.match(data.leadin,recall==='threat'?/don’t expect him to give you the cue/:/His favour comes with a shot list/);
   assert.equal(data.signal,cue);
   assert.ok(data.playable.includes(recall==='threat'?'reel-take-back':'trade-his-reel'));
   assert.ok(data.stillPending&&data.used&&data.rescue&&data.kept);
   console.log(recall+': first choice changes the next show, alternative available, booked result and save intact');
  }
  const promoters=await p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Andrew',stageSeen:4,scene:story.findIndex(x=>x.stage===4),monthN:3,
     rp:65,sk:15,ca:45,bod:90,mon:390});
   s.known.av=s.known.bcw=s.known.country=true;
   const list=['bcw','country','av'].map(v=>({v,...offerLabel(v)}));
   const original=chooseEarnedFeature(list).v;
   const perform=(v,changed=false)=>{
    const it=makeBout({opp:'Tex Wilde',caller:'veteran',venue:v,finish:'loss',w:0,ctx:{loc:v,place:'Hall',bg:'show'}});
    Object.assign(it.b,{heat:4,trust:3});return rememberSpotlight(it,{won:false,rep:3,changedFinish:changed});
   };
   const ignored=perform('av',true), redgum=perform('bcw'), afterRedgum=chooseEarnedFeature(list).v;
   const camera=perform('av'), afterCamera=chooseEarnedFeature(list).v;
   const redgumOnly=chooseEarnedFeature(list.slice(0,1));
   s.known.av=s.known.bcw=s.known.country=true;
   const board=genOffers(4).offers;
   return {original,ignored,redgum,afterRedgum,camera,afterCamera,redgumOnly:!!redgumOnly,
     heard:[board.find(o=>o.v==='bcw')?.flav,board.find(o=>o.earnedFeature)?.flav]};
  });
  assert.equal(promoters.original,'bcw');
  assert.equal(promoters.ignored,'');
  assert.match(promoters.redgum,/That’s his time/);
  assert.equal(promoters.afterRedgum,'country');
  assert.match(promoters.camera,/without changing the finish/);
  assert.equal(promoters.afterCamera,'av');
  assert.equal(promoters.redgumOnly,false);
  assert.match(promoters.heard[0],/longer slots go to their regulars/);
  assert.match(promoters.heard[1],/Marlowe saw you hold the room/);
  assert.deepEqual(errors,[]);
  console.log('Redgum protects its own; Framehouse prioritises the work; ordinary dates still available');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
