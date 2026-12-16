const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const game=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(10000);
   await p.goto(game+'?fast');
   const words=()=>p.locator('#dialogue').textContent();
   const button=name=>p.getByRole('button',{name,exact:typeof name==='string'});
   const click=async(name='Continue')=>{
    const el=button(name);await el.scrollIntoViewIfNeeded();
    const r=await el.boundingBox();assert.ok(r&&r.y>=0&&r.y+r.height<=height+1);
    await el.click();await p.evaluate(()=>finishTyping());
   };
   const seed=(scene,step,mon=150)=>p.evaluate(({scene,step,mon})=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,mon,monthN:4});
    s.scene=story.findIndex(sc=>sc.loc===scene);
    s.step=step?story[s.scene].steps.findIndex(st=>st.label===step):story[s.scene].steps.findIndex(st=>st.beats===redgumBackRoom);
    s.stageSeen=story[s.scene].stage;
    showScreen('play');updateBars();buildTimeline();show();finishTyping();
   },{scene,step,mon});
   await seed('The Kitchen');
   await p.locator('#momentPanel img').evaluate(i=>i.decode());
   assert.match(await words(),/Families recognise him/);await click();await click();
   assert.match(await words(),/wasn’t interested.*not on at all/s);
   await click();assert.match(await words(),/stay on her good side/);await click();
   await click(/^Ask for booking decisions/);
   await click();await click();await click();
   assert.match(await words(),/owners take you off/);
   await p.reload();await p.locator('#contBtn').click();await p.evaluate(()=>finishTyping());
   assert.deepEqual(await p.evaluate(()=>{
    s.monthN=5;const held=genOffers(5);
    s.monthN=6;
    return [s.f.redgumRetaliationMonth,held.notices.some(n=>n.redgumRetaliation&&n.v==='bcw'),held.offers.some(o=>o.v==='bcw'),bookerHold('bcw'),!!s.peers['Cal Mercer']];
   }),[5,true,false,false,false]);

   await seed('The Kitchen','Who gets a date?');
   await click(/^Back Cal privately/);
   assert.match(await words(),/Cal keeps the screenshots/);
   assert.deepEqual(await p.evaluate(()=>[s.peers['Cal Mercer'],bookerHold('bcw'),s.f.redgumCalPrivate]),['trusted',false,true]);
   await seed('The Kitchen','Who gets a date?');
   await click(/^Keep your head down/);
   assert.match(await words(),/Nobody asks Cal/);
   assert.equal(await p.evaluate(()=>s.rel.bcw),1);

   await seed('The Kick','Unsafe',19);
   assert.equal(await button(/^Ask Marlowe for the footage/).count(),0);
   await seed('The Kick','Unsafe',20);
   await click(/^Ask Marlowe for the footage/);
   assert.match(await words(),/Twenty for the file/);
   await click();await click();
   assert.match(await words(),/Marlowe keeps the master/);
   assert.equal(await p.evaluate(()=>s.mon),0);

   const echoes=await p.evaluate(()=>{
    const state=freshState(), flagged={...state,f:{countryRingFlagged:true}},
     hurt={...state,f:{countryRingWorkedHurt:true}}, worked={...state,f:{countryRingWorkedAround:true}};
    return [countryRingReturn(flagged)[0].txt,countryRingReturn(hurt)[0].txt,countryRingReturn(worked)[0].txt,
      warPackDownNews({...state,f:{coastPitchPrivate:true,builtLocals:true}}).map(l=>l.txt).join(' '),
      warDoorMemory({...state,f:{redgumPosterReply:'chef'}})];
   });
   assert.match(echoes[0],/new boards/);
   assert.match(echoes[1],/after you called about the scan/);
   assert.match(echoes[2],/No point spending money/);
   assert.match(echoes[3],/got the singles belt at last.*Kip and I went down/s);
   assert.match(echoes[4],/old chef-hat poster/);

   const pat=await p.evaluate(()=>{
    s=freshState();s.scene=story.findIndex(sc=>sc.loc==='The Plan');
    const it=makeBout({opp:'Gabe Ward',caller:'veteran',finish:'loss',venue:'pcyc',ctx:{loc:'Kestrel',bg:'kestrelHall'}});
    Object.assign(it.b,{hallAudition:true,heat:5,trust:3});
    const q=finishBout(it,{won:false,rep:3});
    return [s.f.patSawTheWork,s.rel.pcyc,q.some(l=>l.nm==='Pat · Kestrel booker'&&l.txt.includes('kid in the front row')),q.some(l=>l.t==='pay')];
   });
   assert.deepEqual(pat,[true,1,true,true]);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': Redgum choices, art and save; held date expires; footage price; promoter and fan callbacks');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
