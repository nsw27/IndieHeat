const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast';
const timed={kind:'nearfall',quality:'hit'};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try {
  for(const [mode,width,height] of [['story',1366,768],['circuit',1280,480]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(9000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url);
   const r=await p.evaluate(({mode,timed})=>{
    if(mode==='circuit')startCircuitRun('Andrew','Test Wrestler','original');
    else {s=freshState();Object.assign(s,{name:'Test',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(sc=>sc.stage===4),step:0});}
    if(mode==='circuit')s.mode='month';else {s.mode=null;s.mo=null;}
    showScreen('play');buildTimeline();
    const f=window.replyFixture=(kind='power',patch={})=>{
     const [opp,key]=({power:['Cal Mercer','cal'],technical:['Tex Wilde','tex'],ropes:['Shane Danger','shane'],show:['Lucky Lachlan','lucky']})[kind];
     const it=makeBout({opp,caller:'veteran',venue:'bcw',finish:patch.finish||'win',ctx:{loc:'Match night',place:'In the ring',bg:'hall'}});
     Object.assign(it.b,{phase:4,heat:3,wind:5,trust:3,sixBeat:true,format:'feature',ring:'standard',position:'centre',production:'local',
      kickoutOpponent:key,careerAccess:{condition:82,body:true,crowd:true,rep:true,restricted:false},...patch});
     it.entranced=true;
     return it;
    };
    function calls(b){return boutOptions(b).map(row=>row[0]);}
    function goNext(b){b.phase=b.last.holdPhase?b.phase:nextBoutPhase(b);b.last=null;}
    const rows={};
    for(const kind of ['power','technical','show','ropes']){
     const it=f(kind);
     const b=it.b;
     const read=matchChoiceReadout(b,'take-two',[timed]);
     if(!wrestleBeat(b,'take-two',{random:()=>.99,delivery:timed}))throw Error('Missing near fall');
     const after=[b.kickoutReply,b.position,validBout(it,s)];
     goNext(b);
     const menu=calls(b), variants={};
     for(const key of menu.filter(k=>k.startsWith('reply-'))){
      const copy=JSON.parse(JSON.stringify(it));
      const c=copy.b, wind=c.wind, heat=c.heat, trust=c.trust;
      const read=matchChoiceReadout(c,key);
      if(!wrestleBeat(c,key))throw Error('Unavailable reply '+key);
      const changes={Stamina:c.wind-wind,Crowd:c.heat-heat,Trust:c.trust-trust};
      for(const [name,delta] of Object.entries(changes)){
       const shown=read.impacts.find(i=>i.name===name)?.value||0;
       if(shown!==delta)throw Error(key+' shows '+name+' '+shown+' but gives '+delta);
      }
      const loop=validBout(copy,s);
      const sprite=matchMoveBeat(c.last,c);
      goNext(c);
      variants[key]={changes,loop,sprite,centre:c.position==='centre',noRepeat:!calls(c).some(k=>k.startsWith('reply-')),phase:c.phase,booked:c.finish};
     }
     const skip=JSON.parse(JSON.stringify(b));
     if(!wrestleBeat(skip,'safe-singles'))throw Error('No immediate safe finish');
     rows[kind]={after,menu,variants,skip:skip.last.result.won,read:read.next};
    }
    const curfew=f('ropes',{production:'curfew'}).b;
    wrestleBeat(curfew,'take-two',{delivery:timed});goNext(curfew);
    const empty=f('ropes',{phase:3,wind:0,position:'ropes',kickoutReply:'ropes'}).b;
    const byGround=f('power',{phase:2,groundDropEnabled:true,groundDrop:'open',finish:'loss'}).b;
    const groundForecast=matchChoiceReadout(byGround,'ground-press-cover').next;
    wrestleBeat(byGround,'ground-press-cover');goNext(byGround);
    const cardFixture=f('ropes',{heat:5});
    s.q=[cardFixture];s.qi=0;busy=false;renderQ();finishTyping();
    function cardText(key){
     const root=$('choices'),card=root.querySelector('[data-move="'+key+'"]'),deck=root.querySelector('.match-call-pages');
     return (deck?.detailsFor(card)||card)?.textContent||'';
    }
    const crowdOffer=cardText('take-two');
    const tiredFixture=f('ropes',{heat:6,trust:0,wind:0});
    s.q=[tiredFixture];s.qi=0;busy=false;renderQ();finishTyping();
    const tiredOffers=['go-home','nearfall-show'].map(cardText);
    // Match fixture is saved on the near-fall receipt itself, not just after advancing it.
    const it=f('ropes',{finish:'loss'});
    if(!wrestleBeat(it.b,'take-two',{random:()=>.99,delivery:timed}))throw Error('Cannot seed near fall');
    s.q=[it];s.qi=0;busy=false;if(!save())throw Error('Could not save');
    try{parseSave(readCareer(saveKey()));}catch(e){throw Error(mode+' could not parse test save: '+e.message);}renderQ();finishTyping();
    return {rows,crowdOffer,tiredOffers,curfew:calls(curfew),empty:calls(empty),ground:[byGround.phase,byGround.kickoutReply,byGround.finish,groundForecast]};
   },{mode,timed});
   for(const [kind,row] of Object.entries(r.rows)){
    assert.deepEqual(row.after,[kind,kind==='ropes'?'ropes':'centre',true]);
    assert.equal(row.read,'reply-'+kind);
    assert.equal(Object.keys(row.variants).length,2);
    assert.equal(row.skip,true);
    for(const move of Object.values(row.variants)){
     assert.equal(move.loop,true);assert.equal(move.phase,3);
     assert.ok(move.centre&&move.noRepeat&&move.booked==='win');
    }
   }
   assert.match(r.crowdOffer,/On-beat count: \+1 Crowd Appeal/);
   assert.match(r.tiredOffers[0],/Wrist hold|wrist hold/);
   assert.match(r.tiredOffers[1],/Keep the crowd loud/);
   assert.ok(!r.curfew.some(k=>k.startsWith('reply-')));
   assert.ok(r.empty.includes('reply-rope-circle')&&!r.empty.includes('reply-rope-drag'));
   assert.deepEqual(r.ground,[3,'power','loss','reply-power']);
   await p.reload();
   if(mode==='circuit'){await p.locator('#circuitBtn').click();await p.locator('#resumeCircuit').click();}
   else await p.locator('#contBtn').click();
   await p.waitForFunction(()=>s.q?.[s.qi]?.b?.last?.move==='take-two');
   await p.locator('#choices [data-primary=cont]').click();
   await p.waitForFunction(()=>s.q?.[s.qi]?.b?.phase===3);
   assert.match(await p.locator('#matchPrompt').textContent(),/bottom rope after two/);
   const selected=await p.evaluate(()=>{
    const root=$('choices'),deck=root.querySelector('.match-call-pages'),move=root.querySelector('[data-move=reply-rope-drag]');
    const view=deck?.detailsFor(move)||move;
    const name=view.querySelector('.match-call-full-name')?.textContent;
    if(deck){deck.reveal(move);root.querySelector('.move-slide-confirm').click();}else move.click();
    return name;
   });
   assert.match(selected,/Arm drag.*ropes/);
   await p.waitForFunction(()=>s.q?.[s.qi]?.b?.last?.move==='reply-rope-drag');
   assert.deepEqual(await p.evaluate(()=>{const b=s.q[s.qi].b;return [b.position,b.finish,b.last.holdPhase,b.kickoutReply??null];}),['centre','loss',true,null]);
   await p.locator('#choices [data-primary=cont]').click();
   assert.equal(await p.locator('#choices button[data-move^=reply-]').count(),0);
   assert.ok(await p.locator('#choices button[data-move=safe-singles]').count());
   assert.deepEqual(errors,[]);
   console.log(mode+' '+width+'x'+height+': four distinct kick-outs, clean forecasts, saved replay, wrestling follow-up and intact booked finish');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
