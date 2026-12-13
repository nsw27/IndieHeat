const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[390,844]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(process.env.GAME_URL);
   const read=()=>page.evaluate(()=>[s.bumpCount,s.bumpLoad,s.mon,s.bod,s.rp]);
   await page.evaluate(()=>{
    s=freshState();s.name='Ari';s.ringName='North';s.babyfaceNamed=true;
    s.scene=story.findIndex(sc=>sc.loc==='The Bumps');s.stageSeen=story[s.scene].stage;s.step=story[s.scene].steps.findIndex(st=>st.label==='How hard do you train?');
    s.bumpCount=48;s.bumpLoad=16;buildTimeline();showScreen('play');show();finishTyping();
   });
   const hard=page.getByRole('button',{name:/Take every bump/});
   assert.equal(await hard.locator('[data-impact=cost]').filter({hasText:'+126 Bumps'}).count(),1);
   assert.match(await page.locator('#dialogue').innerText(),/little car crash/);
   await hard.click();
   assert.deepEqual((await read()).slice(0,2),[174,58]);
   assert.match(await page.locator('#dialogue').innerText(),/174 recorded.*less Stamina/s);
   await page.reload();
   await page.locator('#contBtn').click();
   assert.deepEqual((await read()).slice(0,2),[174,58]);
   await page.locator('#notebookBtn').click();
   await page.getByRole('button',{name:'Stats & notebook'}).click();
   assert.match(await page.locator('#notebookBody').innerText(),/Bump count · 174.*recent strain.*one less Stamina/s);
   await page.evaluate(()=>$('careerNotebook').close());
   const fixture=async month=>page.evaluate(month=>{
    const save=structuredClone(s);
    s=freshState();s.name=save.name;s.babyfaceNamed=true;s.scene=story.findIndex(sc=>sc.stage===3);s.stageSeen=3;s.mon=160;s.bod=80;s.mode='month';s.monthN=month;s.f.loanFavour='Help with the ring';
    s.mo={n:month,stage:3,offers:[],picked:[],wk:0,played:0,cal:[0,1,2,3].map(w=>({w,gap:null,show:null}))};
    s.q=[{t:'gap',w:0},{t:'gap',w:1}];s.qi=0;buildTimeline();updateBars(null);show();finishTyping();
   },month);
   for (const [month,seen,count,rep,body] of [[2,true,18,12,79],[3,false,36,10,77]]){
    await fixture(month);
    const training=page.locator('#acts [data-k=gym]');
    assert.match(await training.innerText(),/Train with the promotion.*−\$50 Cash.*Bumps/si);
    await training.click();
    assert.deepEqual(await read(),[count,count/3,110,body,rep]);
    assert.match(await page.locator('#dialogue').innerText(),seen?/not a match offer/:/nobody sees yours/i);
    assert.equal(await page.evaluate(()=>s.q.some(item=>item.t==='bout')),false);
   }
   await fixture(3);
   const matchWind=()=>page.evaluate(()=>makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'av',ctx:{loc:'Framehouse',bg:'show'}}).b.wind);
   const before=await matchWind();
   await page.evaluate(()=>{s.bumpCount=235;s.bumpLoad=42;});
   assert.equal(await matchWind(),before-1);
   await page.locator('#acts [data-k=rest]').click();
   assert.deepEqual((await read()).slice(0,2),[235,20]);
   assert.equal(await matchWind(),before);
   const count=await page.evaluate(()=>{
    const it=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'av',ctx:{loc:'Framehouse',bg:'show'}});
    it.b.phase=3;it.b.trust=3;it.b.position='centre';
    if(!wrestleBeat(it.b,'booked'))throw Error('Expected booked finish');
    const after=finishBout(it,it.b.last.result);
    s.q=after;s.qi=0;show();
    return [it.b.takenBumps,s.bumpCount,after[0].bumps];
   });
   assert.deepEqual(count,[1,236,1]);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': coaching with/without a spotter, earned fall count, replay-once save, short-term recovery and match consequences');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
