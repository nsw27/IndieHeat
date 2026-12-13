const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const game = process.env.GAME_URL;
(async () => {
 const browser = await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for (const [width,height] of [[1366,768],[360,640]]) {
   const p = await browser.newPage({viewport:{width,height}});
   const errs=[];p.on('pageerror',e=>errs.push(e.message));
   await p.goto(game);
   const click = sel => p.locator(sel).click();
   await click('#startBtn');await p.locator('#nameIn').fill('Alex');await click('#beginBtn');await click('#chBtn');
   assert.match(await p.locator('#sheetLessonCopy').textContent(), /Continue/);
   assert.equal(await p.locator('#choices [data-guide-next]').count(),1);
   await click('#sheetLessonOk');
   for(let i=0;i<18&&!await p.locator('#choices .choice-btn').count();i++) await click('#choices [data-primary=cont]');
   assert.equal(await p.locator('#choices .choice-btn').count(),3);
   assert.ok(await p.locator('#row-rp[data-coach-focus]').isVisible());
   assert.ok(await p.locator('#sheetLesson[data-rep-lesson]').isVisible());
   assert.match(await p.locator('#sheetLessonCopy').textContent(),/how much wrestlers and the people who book shows trust you/);
   const first=p.locator('#choices .choice-btn').first();
   await first.hover();
   const palette=await first.evaluate(el=>[getComputedStyle(el).color,getComputedStyle(el).backgroundImage,
   getComputedStyle(el.querySelector('[data-impact]')).color]);
   assert.deepEqual(palette,['rgb(40, 22, 13)','none','rgb(161, 255, 192)']);
   await first.click();
   assert.equal(await p.evaluate(()=>s.f.calledTonight),true,'First click must actually choose');
   assert.ok(!await p.locator('#sheetLesson[data-rep-lesson]').count());
   await p.clock.install();
   for(let j=0;j<20 && !await p.getByRole('button',{name:/Pay \$50 and take a seat/}).count();j++){
    if(await p.locator('#chapter.active').count()) await click('#chBtn');
    else { await p.evaluate(()=>finishTyping()); await click('#choices [data-primary=cont]'); }
   }
   const pay=p.getByRole('button',{name:'Pay $50 and take a seat'});
   assert.ok(await pay.isVisible());
   const getWallet=()=>p.evaluate(()=>s.mon);
   const opening=await getWallet();
   assert.ok(await p.evaluate(()=>parseSave(readCareer(SAVE_KEY)).s.q.some(it=>it.t==='tnt-intro')));
   await pay.click();
   assert.equal(await getWallet(),opening-50);
   assert.ok(await p.evaluate(()=>parseSave(readCareer(SAVE_KEY)).s.f.paidTntIntro));
   await p.reload();await click('#contBtn');assert.equal(await getWallet(),opening-50);
   await click('#choices [data-primary=cont]');
   assert.equal(await getWallet(),opening-50);
   assert.equal(await p.evaluate(()=>story[s.scene].loc),'WAL');
   assert.deepEqual(errs,[]);
   await p.close();
  }
  const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  await p.goto(game);
  await p.evaluate(()=>{s=freshState();s.name='Alex';s.scene=story.findIndex(sc=>sc.steps[0]?.paidIntro);s.stageSeen=1;s.mon=12;buildTimeline();show();});
  assert.ok(await p.getByRole('button',{name:/Work an extra Saturday/}).isVisible());
  await p.getByRole('button',{name:/Work an extra Saturday/}).click();
  assert.equal(await p.evaluate(()=>s.mon),62);
  await p.locator('#choices [data-primary=cont]').click();
  await p.getByRole('button',{name:'Pay $50 and take a seat'}).click();
  assert.equal(await p.evaluate(()=>s.mon),12);
  await p.evaluate(()=>{s=freshState();s.name='Alex';s.scene=story.findIndex(sc=>sc.steps[0]?.paidIntro);s.step=1;s.stageSeen=1;buildTimeline();show();});
  assert.equal(await p.evaluate(()=>s.q),null,'Old save after the gate must not be charged');
  assert.equal(await p.evaluate(()=>s.mon),220);
  async function highlighted(el){
   await el.hover();
   await el.page().evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const contrast=await el.evaluate(node=>{
    const luminance=rgb=>rgb.match(/[\d.]+/g).slice(0,3).map(Number)
      .map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
      .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
    const css=getComputedStyle(node), bg=luminance(css.backgroundColor);
    const texts=[node,...node.querySelectorAll('.on,.week-action-detail,.bout-action-copy,.choice-preview')];
    return {html:node.outerHTML.slice(0,600),match:node.matches("#choices .act:hover"),styles:texts.map(t=>[t.className,getComputedStyle(t).color]),image:css.backgroundImage,ratios:texts.map(t=>{const ink=luminance(getComputedStyle(t).color);return (Math.max(ink,bg)+.05)/(Math.min(ink,bg)+.05);})};
   });
   assert.equal(contrast.image,'none');
   assert.ok(contrast.ratios.every(n=>n>=4.5),JSON.stringify(contrast));
  }
  await p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Alex',scene:story.findIndex(sc=>sc.stage===3),stageSeen:3,monthN:2,mode:'month'});
   s.mo={n:2,wk:0,stage:3,offers:[],picked:[],played:0,cal:[{},{},{},{}]};
   s.q=[{t:'gap',w:0,ctx:{loc:'Your Week',place:'First week',bg:'home'}}];
   buildTimeline();show();
  });
  await highlighted(p.locator('#acts button[data-k=work]'));
  await p.evaluate(()=>{
   s.q=null;s.qi=0;openMonth();
   s.mo.offers=[{id:'hall',v:'awf',w:0,name:VENUES.awf.name}];
   s.mo.picked=[];show();
  });
  await highlighted(p.locator('button.offer').first());
  await p.evaluate(()=>{
   s.mode=null;s.mo=null;
   s.q=[makeBout({opp:'WAL Regular',caller:'veteran',finish:'loss',venue:'awf',ctx:{loc:'WAL',place:'Training',bg:'trainingYard'},drill:true,tutorial:true})];s.qi=0;show();
  });
  assert.ok(await p.locator('#practiceCoach[data-coach-focus]').isVisible());
  await highlighted(p.locator('#choices button.choice-btn').first());
  console.log('Opening flow at 1366x768 and 360x640; choice contrast; fee, reload, short cash and legacy save passed.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
