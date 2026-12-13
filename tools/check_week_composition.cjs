const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
try {
 for(const [width,height] of [[2048,1137],[1920,1080],[1366,768],[1024,576],[720,540],[844,390],[390,844],[360,640]]){
  const page=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(process.env.GAME_URL);
  for(const state of ['reported','busy','healthy','broke']){
   const v=await page.evaluate(async state=>{
    s=freshState();s.name='Andrew';s.ringName='Bushido';s.scene=story.findIndex(sc=>sc.stage===(state==='busy'?4:3));s.stageSeen=story[s.scene].stage;s.mon=state==='broke'?3:78;s.bod=state==='healthy'?78:20;s.rp=48;s.ca=12;s.mode='month';s.monthN=2;
    const w=state==='busy'?2:3;
    const offers=state==='busy'?[{id:'wal',v:'awf',name:'WAL at the hall',w}]:[];
    s.mo={n:2,stage:s.stageSeen,offers,picked:offers.map(o=>o.id),wk:w,played:0,cal:[0,1,2,3].map(i=>({w:i,gap:null,show:i===w?offers[0]?.id||null:null}))};
    if(state!=='broke')s.f.loanOwe=20;
    if(state==='busy'){s.f.comebackLesson='note';s.f.loanFavour='Bring the ring boards';s.owed.awf=20;}
    s.q=[{t:'gap',w}];s.qi=0;busy=false;buildTimeline();updateBars(null);show();finishTyping();
    await document.fonts.ready; await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const m=$('vn').querySelector('.main'),box=$('choices'),rect=box.getBoundingClientRect();
    const buttons=[...$('acts').querySelectorAll('button')].map(x=>({key:x.dataset.k,disabled:x.disabled,visible:getComputedStyle(x).display!=='none',hits:x.querySelector('.choice-impacts')?.textContent,bottom:x.getBoundingClientRect().bottom}));
    return {buttons,box:{s:box.scrollHeight,h:box.clientHeight,bottom:rect.bottom},main:{s:m.scrollHeight,h:m.clientHeight},scroll:document.scrollingElement.scrollHeight>innerHeight+1};
   },state);
   assert.ok(!v.scroll,JSON.stringify(v));
   assert.ok(v.buttons.every(x=>x.hits),JSON.stringify(v));
   if(width>=1024) {
    assert.ok(v.box.s<=v.box.h+2,JSON.stringify({width,height,state,...v}));
    assert.ok(v.buttons.filter(x=>x.visible).every(x=>x.bottom<=height && x.bottom<=v.box.bottom+1),JSON.stringify(v));
   }else{
    const last=page.locator('#acts button:visible').last();
    await last.scrollIntoViewIfNeeded();
    const p=await last.boundingBox();assert.ok(p.y>=0 && p.y+p.height<=height+1,JSON.stringify({width,height,state,p,v}));
   }
   if(await page.locator('.week-choice-tabs').isVisible()){
    await page.getByRole('button',{name:/Requests & prep/}).click();
    assert.equal(await page.locator('#acts button:visible:not([data-week-extra])').count(),0);
    const last=page.locator('#acts button:visible').last(); await last.scrollIntoViewIfNeeded();
    const r=await last.boundingBox(); assert.ok(r.y>=0 && r.y+r.height<=height+1,JSON.stringify({width,height,state,r,mode:'requests'}));
    await page.getByRole('button',{name:'Routine',exact:true}).click();
   }
   const byKey=k=>v.buttons.find(x=>x.key===k);
   assert.equal(!!byKey('weights'),state==='healthy');
   assert.equal(!!byKey('mobility'),state!=='healthy');
   assert.equal(!!byKey('gym'),state==='healthy');
   assert.match(byKey('rest').hits,/Body|Starting Stamina/);
   assert.match(byKey('light').hits,/ring timing|Starting Trust/);
   if(state==='reported') await page.screenshot({path:'/tmp/ih-week-'+width+'.png'});
  }
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height+': reported, extra-busy, healthy and broke week checked.');
  await page.close();
 }
} finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
