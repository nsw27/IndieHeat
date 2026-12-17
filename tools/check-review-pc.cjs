/* Visible-control smoke test. Works with source or with the actual offline bundle. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const base=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
const append=(url,p)=>url+(url.includes('?')?'&':'?')+p;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 for(const viewport of [{width:1366,height:768},{width:1024,height:576}]){
  const p=await browser.newPage({viewport,reducedMotion:'reduce'});p.setDefaultTimeout(6500);
  const errors=[],network=[];p.on('pageerror',err=>errors.push(err.message));p.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url())});
  if(base.startsWith('file:'))await p.context().setOffline(true);
  await p.goto(append(base,'fast=1'));
  if(base.startsWith('file:')) {
   const localAssets=await p.evaluate(async()=>{
    const image=new Image();
    image.src=artworkURL('assets/action-poses/bushido-chop.webp');
    await image.decode();
    return image.naturalWidth>0;
   });
   assert.equal(localAssets,true);
  }
  const inside=async(sel)=>{
   const locator=p.locator(sel);
   const box=await locator.boundingBox();assert.ok(box&&box.x>=-1&&box.y>=-1&&box.x+box.width<=viewport.width+1&&box.y+box.height<=viewport.height+1,sel+' clipped: '+JSON.stringify(box));
  };
  await inside('#startBtn');
  await p.locator('#startBtn').click();
  await p.locator('#nameIn').fill('Indie Tester');
  await inside('#beginBtn');await p.locator('#beginBtn').click();
  await inside('#chBtn');await p.locator('#chBtn').click();
  assert.ok(await p.locator('#play').evaluate(e=>e.classList.contains('active')));
  await p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Indie Tester',ringName:'Bushido',babyfaceNamed:true,bod:62,sk:5,rp:35,ca:12});
   buildTimeline();updateBars();
   const it=makeBout({opp:'Gabe Ward',caller:'veteran',finish:'loss',venue:'pcyc',ctx:{loc:'Kestrel Youth Hall',place:'The first booking',bg:'show'}});
   Object.assign(it.b,{hallAudition:true});
   s.q=[it];s.qi=0;showScreen('play');show();
  });
  await inside('#ringFrame');
  if(await p.locator('#choices .move-slide-confirm').count()){
   await inside('#choices .move-slide-confirm');await inside('#choices .move-slide-next');
  }
  await p.evaluate(()=>{
   const it=makeBout({opp:'The Other Team',caller:'veteran',finish:'loss',venue:'av',ctx:{loc:'Kestrel Youth Hall',place:'Tag match',bg:'show'}});
   const b=it.b;Object.assign(b,{phase:2,wind:4,heat:2,trust:3,sixBeat:true});
   startTag(b,3,'signal');b.tag.legal='johnny';
   if(!wrestleBeat(b,'pair-hot',{delivery:{kind:'hot-tag',route:'direct'}}))throw Error('Hot tag fixture failed');
   b.last=null;s.q=[it];s.qi=0;show();
  });
  let screen=p.locator('button[data-move=pair-hot-screen]');
  const cycle=p.locator('#choices .move-slide-next');
  if(await cycle.count()){
   const panel=await screen.evaluate(el=>document.querySelector('.match-call-pages').detailsFor(el)?.id);
   assert.ok(panel);
   assert.match(await p.locator('#'+panel).textContent(),/Robby/i);
   const confirm=p.locator('#choices .move-slide-confirm');
   for(let i=0;i<6&&await confirm.getAttribute('aria-describedby')!==panel;i++)await cycle.click();
   assert.equal(await confirm.getAttribute('aria-describedby'),panel);
   await inside('#choices .move-slide-confirm');await confirm.click();
  }else {assert.match(await screen.textContent(),/Robby/i);await screen.click();}
  assert.equal(await p.evaluate(()=>s.q[s.qi].b.last.move),'pair-hot-screen');
  assert.equal(await p.evaluate(()=>s.q[s.qi].b.tag.legal),'you');
  assert.equal(await p.evaluate(()=>s.q[s.qi].b.finish),'loss');
  await p.evaluate(()=>{
   showScreen('play');window.reviewPin=null;
   runTimingBeat($('choices'),'Pin in gold',(hit,quality)=>window.reviewPin={hit,quality},{tag:'pin',speed:4});
  });
  await inside('.timing-hit');
  let box=await p.locator('.timing-hit').boundingBox();
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();
  assert.equal(await p.locator('.timing-beat').getAttribute('data-ready'),'true');
  await p.mouse.up();assert.equal(await p.locator('.timing-beat').getAttribute('data-quality'),null);
  await p.locator('.timing-marker').evaluate(node=>{node.style.animation='none';node.style.left='calc(50% - 4px)';});
  await p.waitForSelector('.timing-beat[data-hit-window]');await p.mouse.down();
  assert.match(await p.locator('.timing-beat').getAttribute('data-quality'),/hit|perfect/);
  await p.waitForFunction(()=>window.reviewPin?.hit);await p.mouse.up();
  await p.evaluate(()=>{
   openKayfabe();kayfabeRun=newKayfabe('leroy',1);kayfabeRun.round=11;kayfabeRun.wonQualifier=true;
   kayfabeRun.results=Array.from({length:11},()=>({opponent:'cal',won:true,belt:false,method:'pin'}));
   kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
   Object.assign(kayfabeRun,{other:0,momentum:3,position:'centre',nearFall:true});
   renderKayfabe();
  });
  await inside('#ktvControls .ktv-call:first-child');
  await p.getByRole('button',{name:/Go for the pin/}).click();
  assert.match(await p.locator('#ktvContent').innerText(),/No contest.*champion keeps the belt/s);
  assert.equal(await p.evaluate(()=>kayfabeRun.champion),'merc');
  assert.equal(await p.evaluate(()=>kayfabeRun.results.at(-1).method),'sacrifice');
  await p.reload();await p.locator('#kayfabeBtn').click();await p.getByRole('button',{name:'View season sign-off'}).click();
  assert.match(await p.locator('#ktvContent h2').textContent(),/sacrifice/i);
  await inside('#kayfabe .ktv-footer > button');
  await p.evaluate(()=>{
   showScreen('play');s=freshState();
   Object.assign(s,{name:'Indie Tester',ringName:'Bushido',babyfaceNamed:true,stageSeen:6,monthN:4,mode:'month',
     circuit:{season:12,seed:931,shows:3,venues:['av','awf','bcw'],arrears:0,wrestler:'bushido',path:'craft',marks:[],worked:[]},
     mo:{n:4,wk:2,stage:3,offers:[],picked:[],cal:[{},{},{},{}],played:0}});
   const b=makeBout({opp:'Shane Danger',caller:'showboat',finish:'loss',venue:'av',w:2,
     ctx:{loc:'Framehouse',place:'At the curtain',bg:'show'}});
   Object.assign(b.b,{circuitHeadline:4,heat:2,trust:2});
   s.q=[...circuitMicQueue(b),b];s.qi=0;buildTimeline();updateBars();show();
  });
  await inside('[data-circuit-mic-choice=rival]');
  await p.locator('[data-circuit-mic-choice=rival]').click();
  assert.equal(await p.evaluate(()=>s.circuit.micArc.tone),'rival');
  assert.equal(await p.evaluate(()=>s.q[s.qi+1].b.finish),'loss');
  assert.equal(await p.evaluate(()=>s.q[s.qi+1].b.heat),4);
  assert.deepEqual(errors,[]);
  if(base.startsWith('file:')) assert.deepEqual(network,[]);
  console.log(viewport.width+'×'+viewport.height+': Story start, first-booking layout, incoming tag, pointer-down pin, Leroy title cutoff/reload and the Circuit live mic');
  await p.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
