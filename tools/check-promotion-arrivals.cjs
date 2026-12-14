const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {pathToFileURL} = require('node:url');
const {resolve} = require('node:path');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1920,1080],[1366,768],[1024,576],[360,640]]) {
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[]; p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const enter=async (venue,step=0)=>{
    await p.evaluate(({venue,step})=>{
      s=freshState();
      const scene=story.findIndex(x=>x.intro?.includes(venue));
      Object.assign(s,{name:'Andrew',scene,step,stageSeen:story[scene].stage});
      showScreen('play');buildTimeline();updateBars();show();finishTyping();
    },{venue,step});
    await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
   };
   await enter('awf');
   const mark=p.locator('#locLogo');
   assert.match(await p.locator('#promotionName').textContent(),/^WAL$/);
   assert.equal(await p.locator('#choices .prompt-label').textContent(),'Sunday introduction · $50');
   assert.match(await p.locator('#portSvg img').getAttribute('src'),/bushido\/casual\//);
   const right=await p.locator('#portSvgR img').evaluate(async el=>{
     await el.decode(); const img=el.getBoundingClientRect(), card=el.closest('.portrait-card').getBoundingClientRect();
     return [img.bottom-card.bottom,card.height,card.width];
   });
   if(width>=1024) assert.ok(right[0]>8 && right[1]/right[2]<1.36,'Trainer art must fill the card without a visible source edge: '+right);
   assert.ok(await p.locator('#choices .choice-btn').evaluate(el=>{
     const r=el.getBoundingClientRect(); const q=el.closest('#choices').getBoundingClientRect();
     return r.bottom<=Math.min(q.bottom+1,innerHeight);
   }),'Fee button below the fold at '+width);
   assert.ok((await mark.boundingBox()).width>50);
   if(process.env.SHOTS && width===1366) await p.screenshot({path:'/tmp/ih-wal-arrival.png'});
   await p.getByRole('button',{name:'About WAL',exact:true}).click();
   assert.match(await p.locator('#promotionsBody').innerText(),/Crimson Star/);
   await p.locator('#notebookClose').click();
   for(const [venue,name] of [['pcyc','Kestrel Youth Hall'],['bcw','Redgum Circuit Wrestling'],['av','Framehouse Wrestling'],['widebay','Coastal League Wrestling']]) {
    await enter(venue);
    assert.ok(await p.locator('#promotionIntro').isVisible(),venue);
    assert.equal(await p.locator('#promotionName').textContent(),name);
    await mark.evaluate(img=>img.decode());
   }
   await enter('pcyc',2);
   assert.ok(!(await p.locator('#promotionIntro').isVisible()),'No stale introduction on the way home');
   assert.ok(!(await mark.isVisible()),'No stale crest on the way home');
   for(const [loc,place,bg,path] of [
    ['The Car Park','Wattleford · Saturday night','street','wattleford-car-park'],
    ['Outside the chemist','A Thursday · On the way home','street','chemist-strip'],
    ['The local paper','Lunch break · Before the show','lunchStreet','lunch-break-street'],
    ['Kestrel side door','Outside · Before doors','street','kestrel-side-door'],
    ['Pack-Down','Car park · 1am','street','hall-loadout']
   ]) {
    const src=await p.evaluate(async ({loc,place,bg})=>{
     s.q=[L('narr','A scene outside.',null,{ctx:{loc,place,bg}})]; s.qi=0; renderQ();finishTyping();
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
     const art=document.querySelector('#bgWrap .bg.on img'); await art.decode();
     return art.getAttribute('src');
    },{loc,place,bg});
    assert.match(src,new RegExp(path+'\\.webp$'));
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': WAL fee and portrait, five marked arrivals, no stale branding, five exterior backdrops passed');
   await p.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
