const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height,live] of [[1366,768,true],[1024,576,false]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(9000);
   await p.goto(url+(live?'':'?fast'));
   await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,bod:75,mon:110});
    s.scene=story.findIndex(sc=>sc.loc==='The Kick');
    s.step=story[s.scene].steps.findIndex(st=>st.bout==='kickIncident');
    showScreen('play');updateBars();buildTimeline();show();finishTyping();
   });
   const words=()=>p.locator('#dialogue').textContent();
   const click=async(name='Continue')=>{
    const el=typeof name==='string'&&name.startsWith('[')?p.locator(name):
      p.getByRole('button',{name,exact:typeof name==='string'});
    await el.scrollIntoViewIfNeeded();
    const b=await el.boundingBox();assert.ok(b&&b.y>=0&&b.y+b.height<=height+1);
    await el.click();await p.evaluate(()=>finishTyping());
   };
   assert.deepEqual(await p.evaluate(()=>[s.q[s.qi].opp,s.q[s.qi].b.finish,validBout(s.q[s.qi])]),['The Big Guy','win',true]);
   await click(live?'[data-move="kick-play-rail"]':'[data-move="kick-settle"]');
   await click(/^Next exchange/);
   await click(live?'[data-move="kick-sell-turn"]':'[data-move="kick-keep-cue"]');
   await click(/^Next exchange/);
   assert.equal(await p.locator('[data-move]').count(),1);
   await click('[data-move="kick-booked-pin"]');
   if(live)await p.waitForFunction(()=>$('pinCount').dataset.beat==='3');
   await p.waitForFunction(()=>$('choices').querySelector('button')?.disabled===false);
   assert.deepEqual(await p.evaluate(()=>{
    const it=s.q[s.qi];return [it.b.last.result.won,it.b.last.result.method,validBout(it),!!s.f.ringMedicalSite,$('medicalX').hidden]
   }),[true,undefined,true,false,true]);
   await click('Through the curtain');
   assert.match(await words(),/referee raises your hand/);
   await click();
   assert.match(await words(),/We on next/);
   await click();
   assert.match(await words(),/paying you twice/);
   await p.reload();await p.locator('#contBtn').click();await p.evaluate(()=>finishTyping());
   assert.match(await words(),/paying you twice/);
   await click();assert.match(await words(),/No, seriously.*on next/);
   await click();assert.match(await words(),/punchline.*calls an ambulance/s);
   await p.locator('#momentPanel img').evaluate(im=>im.decode());
   await click();assert.match(await words(),/leaves with the ambulance crew/);
   await p.locator('#momentPanel img').evaluate(im=>im.decode());
   await click();assert.match(await words(),/later it was a concussion/);
   assert.equal(await p.evaluate(()=>s.inbox.some(m=>m.id==='framehouse-kick-rumour')),true);
   await click();await click();
   assert.match(await words(),/rumour is moving faster than the truth/);
   await click(/^Ask Marlowe for the footage/);
   assert.match(await words(),/Twenty for the file/);
   assert.deepEqual(await p.evaluate(()=>[s.venueHistory.av.count,s.venueHistory.av.last,!!s.f.ringMedicalSite]),[1,'Won the match',false]);
   assert.deepEqual(errors,[]);
   await p.close();
   console.log(width+'×'+height+': booked pin, concern only backstage, ambulance, rumours and save/reload');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
