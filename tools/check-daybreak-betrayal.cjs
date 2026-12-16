const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height,route] of [[1366,768,'walk'],[1366,768,'outwork'],[1024,576,'stiff'],[390,844,'walk']]){
   const walk=route==='walk';
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(6000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   await p.evaluate(walk=>{
    s=freshState();
    Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,mon:125,rp:35,ow:10,sk:20});
    s.f.walked=walk;
    s.f.charityCalled=!walk;
    s.f.charitySalvaged=walk;
    s.scene=story.findIndex(sc=>sc.loc==='The Line');
    s.step=story[s.scene].steps.findIndex(st=>st.sceneBeat==='daybreakPoster');
    s.stageSeen=story[s.scene].stage;
    showScreen('play');updateBars();buildTimeline();show();finishTyping();
   },walk);
   const words=()=>p.locator('#dialogue').textContent();
   const panel=p.locator('#momentPanel');
   const moment=async name=>{
    assert.equal(await panel.isVisible(),true,'Missing illustration: '+name);
    const art=panel.locator('img');
    await art.evaluate(img=>img.decode());
    assert.match(await art.getAttribute('src'),new RegExp('/'+name+'\\.webp$'));
    const fit=await panel.boundingBox();
    assert.ok(fit && fit.height>80 && fit.y>=0 && fit.y+fit.height<=height+1,'Clipped illustration: '+name);
   };
   const next=async(name='Continue')=>{
    const btn=p.getByRole('button',{name,exact:typeof name==='string'});
    const box=await btn.boundingBox();
    assert.ok(box && box.y>=0 && box.y+box.height<=height+1,'Clipped '+name);
    await btn.click();await p.evaluate(()=>finishTyping());
   };
   const lead=await p.evaluate(()=>{
    const state={...s,tagTeam:{...s.tagTeam,active:true},f:{...s.f,johnnyTurn:true}};
    return {lead:johnnyLaunch(state).map(x=>x.txt),active:state.tagTeam.active};
   });
   assert.equal(lead.active,false);
   assert.match(lead.lead[0],/tag team ended the night Robby turned on you.*singles bookings alongside the tags/s);
   assert.match(lead.lead.at(-1),/singles matches.*shot at our belt.*no Leroy/is);
   assert.match(await words(),/Leroy’s name.*Robby hasn’t sent you/s);
   await next('Hear Robby out');
   assert.match(await words(),/The hall’s in my name/);
   await next();
   assert.match(await words(),walk?/Marlowe’s shows.*charity card through the doors/s:/Marlowe’s shows.*lost the charity card/s);
   await next();
   assert.match(await words(),/I knew what you were going to say/);
   await next();
   assert.match(await words(),/one of the blokes I booked/);
   await next();
   const walkCard=p.getByRole('button',{name:/^Take your name off/}), workCard=p.getByRole('button',{name:/^Work the debut/});
   assert.match(await workCard.textContent(),/No pay/);
   assert.match(await words(),/singles booking is still against one of the visitors/);
   assert.doesNotMatch(await words(),/against Leroy/, 'Leroy’s match must not be spoiled before the decision');
   assert.match(await walkCard.textContent(),/Give up the Daybreak date/);
   const option=walk?walkCard:workCard;
   const box=await option.boundingBox();
   assert.ok(box && box.y+box.height<=height+1,'Choice must fit');
   await option.click();await p.evaluate(()=>finishTyping());
   assert.match(await words(),walk?/not on it if he is/:/I’ll do the singles/);
   if(walk)assert.match(await words(),/I thought it mattered to you/);
   for(let n=0;n<(walk?4:5);n++){
    await next();
    if(!walk && n===2)assert.match(await words(),/I wanted to be out there with Robby/);
   }
   const choice=await p.evaluate(()=>({rp:s.rp,ow:s.ow,mon:s.mon,lineHeld:!!s.f.lineHeld,didshow:!!s.f.didshow}));
   assert.deepEqual(choice,{rp:walk?38:31,ow:walk?20:10,mon:125,lineHeld:walk,didshow:!walk});
   await next();
   if(walk){
    assert.match(await words(),/in the old tag chat/);
    assert.equal(await p.evaluate(()=>s.q.some(x=>x.t==='bout')),false,'Walking must not trigger a match');
   }else{
    assert.match(await words(),/One of the visitors has gone home/);
    assert.doesNotMatch(await words(),/Leroy/);
    await next();
    assert.match(await words(),/Tex, can you talk to the ref/);
    assert.doesNotMatch(await words(),/Leroy/);
    assert.equal(await panel.isVisible(),false,'Keep the replacement art hidden until Tex names Leroy');
    await next();
    assert.match(await words(),/The only bloke ready.*is Leroy/);
    assert.equal(await p.locator('#rname').textContent(),'Tex Wilde');
    await moment('daybreak-replacement');
    await next();
    assert.match(await words(),/Please.*go easy on him/s);
    await next();
    assert.match(await words(),/After tonight, don’t put my name on anything/);
    await next();
    assert.match(await words(),/what you can do without him/);
    await next();
    await p.locator('.mic-atlas img').last().evaluate(img=>img.decode());
    assert.match(await p.locator('.mic-atlas img').last().getAttribute('src'),/promo-battle\/leroy\.webp/);
    assert.equal(await p.evaluate(()=>parseSave(localStorage.getItem(SAVE_KEY))?.s.q[s.qi].key),'leroy');
    await next('Step through the ropes');
    const micReplies=route==='stiff'?['work','fans','work']:['snap','fans','snap'];
    for(const [n,reply] of micReplies.entries()){
     const answer=p.locator('button[data-entrance-answer="'+reply+'"]');
     const box=await answer.boundingBox();
     assert.ok(box && box.y>=0 && box.y+box.height<=height+1,'Clipped promo answer '+n);
     await answer.click();
     assert.match(await p.locator('.mic-crowd').textContent(),/HA! HA!/);
     assert.equal(await p.locator('.mic-portrait[data-side="rival"]').getAttribute('data-expression'),'angry');
     assert.equal(await p.evaluate(()=>parseSave(localStorage.getItem(SAVE_KEY))?.s.q[s.qi].step),2);
     if (process.env.DAYBREAK_CAPTURE && n===2) await p.screenshot({path:process.env.DAYBREAK_CAPTURE+'/'+route+'-mic.png'});
     await next(n===2?'Ring the bell':'Hear his reply');
    }
    assert.ok(await p.evaluate(()=>s.q[s.qi].b.heat>=4),'The laughs carry into opening Crowd');
    assert.equal(await p.evaluate(()=>s.f.liveMic_leroy),true);
    const noClearance=await p.evaluate(()=>johnnyLaunchAftermath({...s,f:{...s.f,ringMedicalSite:'head'}}).some(x=>x.t==='bout'));
    assert.equal(noClearance,false);
    const queued=await p.evaluate(()=>{
     const it=s.q[s.qi], stored=parseSave(localStorage.getItem(SAVE_KEY))?.s;
     return {opp:it.opp,finish:it.b.finish,venue:it.venue,phases:boutPhaseOrder(it.b),
      tag:!!it.b.tag,saved:stored?.q[stored.qi].b.storySpot};
    });
    assert.deepEqual(queued,{opp:'Leroy',finish:'win',venue:'johnny',phases:[0,1,2,3],tag:false,saved:'daybreakLeroy'});
    const pick=async key=>{
     const btn=p.locator('button[data-move="'+key+'"]');
     const box=await btn.boundingBox();
     assert.ok(box && box.y>=0 && box.y+box.height<=height+1,'Clipped '+key);
     await btn.click();
     await p.evaluate(()=>finishTyping());
    };
    const oldSave=await p.evaluate(()=>{
     const old=JSON.parse(localStorage.getItem(SAVE_KEY)), it=old.s.q[old.s.qi];
     it.opp='Lucky Lachlan';it.b.storySpot='daybreakDebut';it.b.caller='showboat';delete it.b.liveMicAnswer;
     return parseSave(JSON.stringify(old))?.s.q[old.s.qi].opp;
    });
    assert.equal(oldSave,'Lucky Lachlan','In-progress Lucky match saves still load');
    const pose=async type=>{
     await p.waitForFunction(type=>document.querySelector('#oppGlow')?.getAttribute('href')?.includes('ring-'+type+'.webp'),type);
     assert.equal(await p.locator('#oppGlow').getAttribute('data-full-figure'),'true');
     assert.equal(await p.locator('#oppGlow').evaluate(el=>getComputedStyle(el).visibility),'visible');
     if(process.env.DAYBREAK_CAPTURE)await p.screenshot({path:process.env.DAYBREAK_CAPTURE+'/'+route+'-'+type+'.png'});
    };
    await pose('ready');
    await pick('daybreak-pace');
    await next(/^Next exchange/);
    if(route==='outwork')await p.waitForFunction(()=>ringDownEntry?.key==='leroy' && ringDownEntry.aspect>0);
    await pick(route==='stiff'?'daybreak-reset':'daybreak-bait');
    if(route==='outwork'){
     assert.equal(await p.evaluate(()=>s.q[s.qi].b.last.motion),'slam');
     assert.match(await p.locator('#opponentDownArt').getAttribute('href'),/downed\/leroy\.webp/);
     if(process.env.DAYBREAK_CAPTURE) await p.screenshot({path:process.env.DAYBREAK_CAPTURE+'/'+route+'-down.png'});
    }
    await next(/^Next exchange/);
    assert.match(await words(),/rolled you into a cover near the ropes/);
    const turning=await p.evaluate(()=>({phase:s.q[s.qi].b.phase, saved:parseSave(localStorage.getItem(SAVE_KEY))?.s.q[s.qi].b.phase}));
    assert.deepEqual(turning,{phase:2,saved:2},'The setback round must survive a save');
    await pick(route==='stiff'?'daybreak-rope':'daybreak-kickout');
    assert.match(await words(),route==='stiff'?/waves off the count/:/second slap lands/);
    assert.equal(await p.evaluate(()=>s.q[s.qi].b.last.result),null);
    await next(/^Next exchange/);
    await pose('plead');
    assert.match(await p.locator('[data-move="daybreak-stiff"]').textContent(),/Body/);
    assert.match(await p.locator('[data-move="daybreak-outwork"]').textContent(),/18\+ Skill/);
    const pre=await p.evaluate(()=>{const b=s.q[s.qi].b;return {wear:b.wear,heat:b.heat,trust:b.trust};});
    await pick('daybreak-'+route);
    const end=await p.evaluate(()=>{
     const b=s.q[s.qi].b;return {won:b.last.result.won,title:s.f.careerBeltWon===true,
      rep:b.last.result.rep,wear:b.wear,heat:b.heat,trust:b.trust,text:b.last.text};
    });
    assert.equal(end.won,true);
    assert.equal(end.title,false);
    assert.equal(end.rep,route==='stiff'?0:3);
    assert.equal(end.wear-pre.wear,route==='stiff'?2:0);
    assert.equal(end.trust-pre.trust,route==='stiff'?-2:0);
    assert.match(end.text,route==='stiff'?/see he’s hurt/:/whole chain/);
    await pose(route==='stiff'?'welts':'recover');
    await next(/^Through the curtain/);
    if(await p.locator("#careerNotebook[open]").count()){
     await p.keyboard.press("Escape");
     assert.equal(await p.locator("#careerNotebook[open]").count(),0);
    }
    assert.equal(await p.evaluate(()=>s.q.slice(s.qi).some(x=>x.t==='pay')),false);
    await next();
    assert.match(await words(),route==='stiff'?/not doing another one/:/Tell them I let you have it/);
    const reaction=p.locator('#portSvgR img');
    await reaction.evaluate(img=>img.decode());
    assert.equal((await reaction.getAttribute('src')).includes('daybreak-welts-close.webp'),route==='stiff','Only the stiff finish shows a marked up Leroy backstage');
    if(process.env.DAYBREAK_CAPTURE && route==='stiff')await p.screenshot({path:process.env.DAYBREAK_CAPTURE+'/stiff-welts-close.png'});
    await next();await next();
    assert.match(await words(),/curtain on his side out of habit/);
   }
   await next();
   assert.match(await words(),/needed Robby to pick a side/);
   await next();
   assert.match(await words(),/together on another poster.*His name’s still on the hire sheet/s);
   await next();
   assert.match(await words(),walk?/doesn’t mean you should’ve stayed/:/the title shot Robby promised isn’t coming/);
   await next();
   assert.match(await words(),/paid for the next two Saturdays/);
   await moment('daybreak-last-call');
   await next();
   assert.match(await words(),/I’m not filling another card for you/);
   await next();
   assert.match(await words(),/I never even paid you back/);
   await next();
   assert.match(await words(),/I didn’t think I could lose you.*I put him on anyway/s);
   await next();
   assert.match(await words(),/I miss my mate too.*You decided I was the one you could afford to lose.*I’m not coming back/s);
   await next();
   assert.match(await words(),/I’ve got a few people to ring/);
   await next();
   assert.match(await words(),/leave the group chat.*keep the old tag photo/s);
   await moment('daybreak-tag-memory');
   assert.equal(await p.evaluate(()=>s.mon),125,'Daybreak does not pay either branch');
   await next();
   assert.equal(await p.evaluate(()=>story[s.scene].steps[s.step].label),'After Robby');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': '+route+', poster and broken promise, consequences and aftermath');
   await p.close();
  }
  const live=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'no-preference'});
  const liveErrors=[];live.on('pageerror',e=>liveErrors.push(e.message));
  await live.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href);
  await live.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true});
    s.f.didshow=true;s.scene=story.findIndex(sc=>sc.loc==='The Line');s.stageSeen=story[s.scene].stage;
    const it=johnnyLaunchAftermath(s).find(row=>row.t==='bout');s.q=[it];s.qi=0;
    showScreen('play');updateBars();buildTimeline();renderQ();finishTyping();
  });
  await live.waitForFunction(()=>leroyAirborne()?.aspect && ringDownEntry?.aspect && $('oppGlow').dataset.ready==='true');
  await live.locator('[data-move="daybreak-pace"]').click();
  await live.getByRole('button',{name:/Next exchange/}).click();
  await live.locator('[data-move="daybreak-bait"]').click();
  await live.waitForFunction(()=>$('slamOpponentTrail').getAttribute('href')?.includes('ring-airborne.webp'));
  await live.waitForFunction(()=>$('boutArt').dataset.opponentDownKey==='leroy' && $('boutArt').dataset.downLanding==='slam');
  await live.getByRole('button',{name:/Next exchange/}).click();
  await live.locator('[data-move="daybreak-kickout"]').click();
  await live.waitForFunction(()=>$('pinCount').dataset.beat==='2' && $('boutArt').dataset.coverScene==='near');
  await live.getByRole('button',{name:/Next exchange/}).click();
  await live.locator('[data-move="daybreak-outwork"]').click();
  await live.waitForFunction(()=>$('boutArt').dataset.coverScene==='finish' && $('boutArt').dataset.opponentDownKey==='leroy');
  await live.waitForFunction(()=>$('oppGlow').getAttribute('href')?.includes('ring-recover.webp') && !$('boutArt').dataset.opponentDown && getComputedStyle($('oppGlow')).visibility==='visible');
  assert.deepEqual(liveErrors,[]);
  await live.close();
  console.log('Real-time slam flight, canvas bounce, opponent-specific pin and recovery');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
