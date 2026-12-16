const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height,canCounter] of [[1366,768,true],[1024,576,false]]) {
   const p=await browser.newPage({viewport:{width,height},reducedMotion:canCounter?'no-preference':'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(15000);
   await p.goto(url);
   const check=await p.evaluate(()=>{
    const regular={format:'feature'}, unknown={rp:36,bod:70,ca:6}, draw={...unknown,ca:60};
    const call=(state,st,v,flags={},n=.63)=>bookedShowPin(state,st,v,{...regular,...flags},()=>n);
    const odds=[0,25,50,75,100].map(ca=>scheduledPinOdds({...unknown,ca},5,'av').draw);
    return [
      call(unknown,5,'av').won,call(draw,5,'av'),call(draw,3,'av').won,call(draw,5,'bcw',{},.01).won,
      call(draw,5,'country',{},.18).won,call(draw,5,'av',{rookie:true},.01).won,
      call(draw,5,'av',{format:'timed'},.01).won,call(unknown,5,'widebay',{carny:'party'},.99).won,
      call(draw,5,'av',{format:'rumble'}).won,
      odds.every((n,i)=>!i||n>=odds[i-1]) && odds[2]>odds[0],odds[4]<1
    ];
   });
   assert.deepEqual(check,[false,{won:true,byDraw:true},false,false,true,false,false,true,false,true,true]);
   const start=async mode=>p.evaluate(({mode,canCounter})=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,stageSeen:5,bod:83,mon:160,ca:62,rp:25,monthN:3});
    s.scene=story.findIndex(sc=>sc.stage===5);s.known.av=true;s.sk=canCounter?10:2;
    const it=makeBout({opp:'Shane Danger',caller:'showboat',finish:'win',venue:'av',w:1,ctx:{loc:'Framehouse',place:'Standard singles',bg:'show'}});
    Object.assign(it.b,{format:'feature',trust:2,wind:4,heat:5,drawBooking:true});
    const applies=bookedWinCanBeStolen(s,it.b,{},1);
    if(!applies || bookedWinCanBeStolen(s,{...it.b,awardCard:'tag',tag:{}},{},1))throw new Error('Wrong exposure for opponent swerve');
    if(mode==='ring'){
      Object.assign(it.b,{phase:3,finishSwerve:true});
      s.q=[it];
    } else {
      it.b.politics='finish';it.b.finish='loss';
      s.mo={cal:[{},{home:true},{},{}],played:0,offers:[]};
      s.q=[{t:'call',bout:it,w:1,fare:0,ctx:it.ctx}];
    }
    s.qi=0;
    showScreen('play');updateBars();buildTimeline();renderQ();finishTyping();
   },{mode,canCounter});

   await start('ring');
   assert.match(await p.locator('#matchPrompt').textContent(),/not losing to you/);
   assert.equal(await p.locator('button[data-move="bushido-360"]').count(),0);
   if(!canCounter)assert.equal(await p.locator('[data-move="swerve-counter"]').getAttribute('aria-disabled'),'true');
   let call=p.locator('[data-move="'+(canCounter?'swerve-counter':'swerve-witness')+'"]');
   await call.scrollIntoViewIfNeeded();
   let bounds=await call.boundingBox();assert.ok(bounds&&bounds.y>=0&&bounds.y+bounds.height<=height+1);
   await call.click();await p.waitForFunction(()=>$('pinCount').dataset.beat==='3');
   await p.waitForFunction(()=>$('choices').querySelector('button')?.disabled===false);
   assert.deepEqual(await p.evaluate(()=>{const b=s.q[s.qi].b;return [b.finish,b.last.result.won,!!b.last.result.opponentChanged,b.wind,b.heat,b.wear,!!parseSave(localStorage.getItem(SAVE_KEY))]}),
    canCounter?['win',true,false,2,6,1,true]:['win',false,true,4,4,0,true]);
   if(!canCounter){
    const recap=await p.evaluate(()=>{let it=s.q[s.qi];const r=finishBout(it,it.b.last.result).find(r=>r.kind==='match');return [r.matchCard.line,r.txt,s.peers[it.opp],!!s.f.finishWarning_av]});
    assert.match(recap[0],/Opponent took the pin/);assert.match(recap[1],/no reset/);assert.equal(recap[2],'reported-pressure');assert.equal(recap[3],false);
   }
   console.log(width+'×'+height+': '+(canCounter?'skilled counter keeps the win':'he steals the win; ref witnessed it and no player warning'));

   await start('backstage');
   assert.match(await p.locator('#dialogue').textContent(),/music has already played twice/);
   assert.match(await p.locator('.running-order').textContent(),/Originally your win/);
   assert.match(await p.locator('.running-order').textContent(),/Your fans got you booked to win/);
   await p.locator('[data-show-approach="do-finish"]').click();await p.evaluate(()=>finishTyping());
   assert.deepEqual(await p.evaluate(()=>{const b=s.q.find(x=>x.t==='bout').b;return [b.finish,b.trust,b.skippedNearFall,boutPhaseOrder(b).includes(4)]}),['loss',3,true,false]);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': stronger bookings with Crowd Appeal; backstage hold-up changes the result and shortens the slot');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
