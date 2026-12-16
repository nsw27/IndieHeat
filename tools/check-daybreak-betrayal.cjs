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
   assert.match(await workCard.textContent(),/unpaid/);
   assert.match(await walkCard.textContent(),/Give up the Daybreak date/);
   const option=walk?walkCard:workCard;
   const box=await option.boundingBox();
   assert.ok(box && box.y+box.height<=height+1,'Choice must fit');
   await option.click();await p.evaluate(()=>finishTyping());
   assert.match(await words(),walk?/not on it if he is/:/I’ll do the singles/);
   for(let n=0;n<(walk?4:5);n++)await next();
   const choice=await p.evaluate(()=>({rp:s.rp,ow:s.ow,mon:s.mon,lineHeld:!!s.f.lineHeld,didshow:!!s.f.didshow}));
   assert.deepEqual(choice,{rp:walk?38:31,ow:walk?20:10,mon:125,lineHeld:walk,didshow:!walk});
   await next();
   if(walk){
    assert.match(await words(),/in the old tag chat/);
    assert.equal(await p.evaluate(()=>s.q.some(x=>x.t==='bout')),false,'Walking must not trigger a match');
   }else{
    assert.match(await words(),/Leroy can do the singles.*your hand going up/s);
    await next();
    assert.match(await words(),/what you can do without him/);
    const noClearance=await p.evaluate(()=>johnnyLaunchAftermath({...s,f:{...s.f,ringMedicalSite:'head'}}).some(x=>x.t==='bout'));
    assert.equal(noClearance,false);
    await next();
    const queued=await p.evaluate(()=>{
     const it=s.q[s.qi], stored=parseSave(localStorage.getItem(SAVE_KEY))?.s;
     return {opp:it.opp,finish:it.b.finish,venue:it.venue,phases:boutPhaseOrder(it.b),
      tag:!!it.b.tag,saved:stored?.q[stored.qi].b.storySpot};
    });
    assert.deepEqual(queued,{opp:'Leroy',finish:'win',venue:'johnny',phases:[0,1,3],tag:false,saved:'daybreakLeroy'});
    const pick=async key=>{
     const btn=p.locator('button[data-move="'+key+'"]');
     const box=await btn.boundingBox();
     assert.ok(box && box.y>=0 && box.y+box.height<=height+1,'Clipped '+key);
     await btn.click();
     await p.evaluate(()=>finishTyping());
    };
    const oldSave=await p.evaluate(()=>{
     const old=JSON.parse(localStorage.getItem(SAVE_KEY)), it=old.s.q[old.s.qi];
     it.opp='Lucky Lachlan';it.b.storySpot='daybreakDebut';it.b.caller='showboat';
     return parseSave(JSON.stringify(old))?.s.q[old.s.qi].opp;
    });
    assert.equal(oldSave,'Lucky Lachlan','In-progress Lucky match saves still load');
    await p.waitForFunction(()=>document.querySelector('#oppGlow')?.dataset.ready==='true',null,{timeout:6000});
    await pick('daybreak-pace');
    await next(/^Next exchange/);
    await pick(route==='stiff'?'daybreak-reset':'daybreak-bait');
    await next(/^Next exchange/);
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
    await next(/^Through the curtain/);
    if(await p.locator("#careerNotebook[open]").count()){
     await p.keyboard.press("Escape");
     assert.equal(await p.locator("#careerNotebook[open]").count(),0);
    }
    assert.equal(await p.evaluate(()=>s.q.slice(s.qi).some(x=>x.t==='pay')),false);
    await next();
    assert.match(await words(),route==='stiff'?/not doing another one/:/Tell them I let you have it/);
    await next();await next();
    assert.match(await words(),/curtain on his side out of habit/);
   }
   await next();
   assert.match(await words(),/needed Robby to pick a side/);
   await next();
   assert.match(await words(),/together on another poster.*Not one offers/s);
   await next();
   assert.match(await words(),walk?/looking for your name/:/next date never comes/);
   await next();await next();await next();
   assert.match(await words(),/leave the group chat/);
   assert.equal(await p.evaluate(()=>s.mon),125,'Daybreak does not pay either branch');
   await next();
   assert.equal(await p.evaluate(()=>story[s.scene].steps[s.step].label),'After Robby');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': '+route+', poster and broken promise, consequences and aftermath');
   await p.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
