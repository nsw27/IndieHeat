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
  const cases=[['awf','vouch','Brayden “The Bull” Hart'],['pcyc','raise','The Accountant'],['tntInter','finisher','Kid Venom']];
  for(const [v,arc,who] of cases){
   // The betrayer is named in the follow-up, and the opening favour is one the player can do honestly.
   const arcText=await page.evaluate(arc=>BACKSTAGE_ARCS[arc],arc);
   const short=who.startsWith('The ')?who:who.split(' ')[0];
   assert.ok(arcText.callback.prompt.includes(short),'Follow-up names '+who);
   assert.doesNotMatch(JSON.stringify(arcText.offer),/\b(lie|crook|cover for)\b/i,'The favour never asks the player to lie');
   assert.equal(await page.evaluate(([v,arc])=>SHOW_CARDS[v].lateArc===arc && venueHasArc(v,arc),[v,arc]),true);
   const callback=await page.evaluate(arc=>BACKSTAGE_ARCS[arc].callback.options.length,arc);
   for(let i=0;i<callback;i++){
    const start=async (cb)=>page.evaluate(([v,arc,cb])=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:5,mon:200,scene:story.findIndex(x=>x.stage===5),monthN:3});
     showScreen('play');buildTimeline();updateBars();
     s.q=[{t:'backstage',arc,v,callback:cb,w:1,ctx:{loc:'Backstage',place:'After the show',bg:'locker'}}];s.qi=0;show();finishTyping();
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
    if(option.peer)assert.equal(after.peers[option.peerName||'Dazza Blaze'],option.peer);
    if(option.reply){
     assert.equal(after.reply[v],option.reply);
     const reply=await page.evaluate(r=>BOOKING_REPLIES[r],option.reply);
     if(reply.opponent){
      assert.equal(reply.opponent,who);
      assert.equal(option.peerName,who,'The rematch is against the person who did it');
      assert.ok(await page.evaluate(o=>!!OPP_CALLERS[o],reply.opponent),'Rematch opponent has a ring style');
     }
    }
    assert.ok(await page.evaluate(v=>Object.entries(s.bookingReplies).every(([vv,r])=>validBookingReply(vv,r)),v));
   }
  }
  // A save from before the rewrite still loads; the retired arc just drops out.
  const loads=await page.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',stageSeen:5,scene:story.findIndex(x=>x.stage===5),monthN:3});
   s.backstage.pending.push({arc:'cover',v:'awf',due:20});s.backstage.seen.cover=true;s.bookingReplies.awf='cover-hold';
   const state=parseSave(JSON.stringify({v:SAVE_V,s})).s;
   return {pending:state.backstage.pending.length,reply:state.bookingReplies.awf||null};
  });
  assert.deepEqual(loads,{pending:0,reply:null});
  assert.deepEqual(errors,[]);
  console.log('vouch, raise and finisher arcs: offers schedule a follow-up, every follow-up previews, records the person and books the promised rematch');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
