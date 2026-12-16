const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height,walk] of [[1366,768,true],[1024,576,false],[390,844,true]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(6000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   await p.evaluate(walk=>{
    s=freshState();
    Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,mon:125,rp:35,ow:10});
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
    assert.match(await words(),/We’ve got four minutes.*Your hand goes up/);
    const noClearance=await p.evaluate(()=>johnnyLaunchAftermath({...s,f:{...s.f,ringMedicalSite:'head'}}).some(x=>x.t==='bout'));
    assert.equal(noClearance,false);
    await next();
    const queued=await p.evaluate(()=>{
     const it=s.q[s.qi], stored=parseSave(localStorage.getItem(SAVE_KEY))?.s;
     return {opp:it.opp,finish:it.b.finish,venue:it.venue,phases:boutPhaseOrder(it.b),
      tag:!!it.b.tag,saved:stored?.q[stored.qi].b.storySpot};
    });
    assert.deepEqual(queued,{opp:'Lucky Lachlan',finish:'win',venue:'johnny',phases:[0,1,3],tag:false,saved:'daybreakDebut'});
    const pick=async key=>{
     await p.locator('button[data-move="'+key+'"]').click();
     await p.evaluate(()=>finishTyping());
    };
    await pick('lock');
    await next(/^Next exchange/);
    await pick('turn-centre');
    await next(/^Next exchange/);
    await pick('safe-singles');
    assert.deepEqual(await p.evaluate(()=>({won:s.q[s.qi].b.last.result.won,title:s.f.careerBeltWon===true})),{won:true,title:false});
    await next(/^Through the curtain/);
    assert.equal(await p.evaluate(()=>s.q.slice(s.qi).some(x=>x.t==='pay')),false);
    await next();
    assert.match(await words(),/out of habit/);
   }
   await next();
   assert.match(await words(),/I’d already taken the night off/);
   await next();
   await next();
   assert.match(await words(),walk?/looking for your name/:/next date the win was supposed to lead to/);
   assert.equal(await p.evaluate(()=>s.mon),125,'Daybreak does not pay either branch');
   await next();
   assert.equal(await p.evaluate(()=>story[s.scene].steps[s.step].label),'After Robby');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': '+(walk?'walk away':'work unpaid')+', poster and broken promise, consequences and aftermath');
   await p.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
