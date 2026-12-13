const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  const p=await browser.newPage({viewport:{width:360,height:640}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(process.env.GAME_URL);
  const data=await p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',scene:story.findIndex(sc=>sc.stage===6),stageSeen:6,monthN:6});
   const it=makeBout({opp:'WAL Regular',caller:'veteran',finish:'loss',venue:'awf',ctx:{loc:'Hall',place:'In the ring',bg:'hall'}});
   const b=it.b;
   const shadow=structuredClone(b);
   const move=boutOptions(shadow)[0][0];
   wrestleBeat(shadow,move,{random:()=>.9});
   const update=shadow.heat>shadow.last.heatBefore;
   const ok=shadow.streak===(update?1:0) && shadow.bestStreak===shadow.streak && !b.streak;
   const previousRating=matchStars({heat:4,trust:4},{});
   const newRating=matchStars({heat:4,trust:4,bestStreak:4},{});
   Object.assign(b,{streak:3,bestStreak:3,echoMove:'missed-slam'});
   s.q=[it];s.qi=0;
   buildTimeline();updateBars();show();
   drawCrowdStreak(b,{result:null},true);
   return {ok,actualBonus:newRating-previousRating,call:lastCallEcho(b),saved:parseSave(readCareer(SAVE_KEY)).s.q[0].b.streak};
  });
  assert.deepEqual(data,{ok:true,actualBonus:.5,call:'You couldn’t get him over. ',saved:3});
  assert.ok(await p.locator('#crowdStreak').isVisible());
  assert.equal(await p.locator('.streak-banner').count(),1);
  await p.evaluate(()=>finishStamp({won:false,fumbled:true},'pin','Finish broke down'));
  assert.equal(await p.locator('.streak-banner').count(),0);
  assert.equal(await p.locator('.finish-stamp b').textContent(),'BELL!');
  await p.evaluate(()=>showBoutLayout(false));
  assert.equal(await p.locator('.finish-stamp').count(),0);
  assert.ok(!await p.locator('#crowdStreak').isVisible());
  const variant=await p.evaluate(()=>{
   const v=PARTY_VARIANTS.find(x=>x.id==='dog');
   const ctx={loc:CARNY.party.name,place:'Front lawn',bg:'partyLawn'};
   const it=makeBout({opp:'Lucky Lachlan',caller:'veteran',finish:'win',venue:'widebay',ctx,w:0});
   Object.assign(it.b,{carny:'party',partyId:v.id,format:'sprint'});
   s.mo={n:6,wk:0,stage:6,offers:[],picked:[],played:0,cal:[{},{},{},{}]};
   s.mode='month';s.q=finishBout(it,{won:true,draw:false,rep:3});s.qi=0;show();finishTyping();
   const recap=$('dialogue').textContent;
   s.qi++;show();finishTyping();
   return {recap,pay:$('dialogue').textContent};
  });
  assert.match(variant.recap,/dog barks/i);
  assert.match(variant.pay,/sausage rolls/i);
  assert.match(variant.pay,/\$20/);
  assert.deepEqual(errors,[]);
  console.log('Crowd streak resolver, save, rating, finish stamp cleanup, and party variant recap/pay passed.');
 } finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
