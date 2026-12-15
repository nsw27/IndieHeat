const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const url=(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast';
  await p.goto(url);
  await p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,
     scene:story.findIndex(row=>row.stage===5),stageSeen:5,monthN:4,mode:'board',mon:185,sk:9,bod:74,rp:34,ca:14});
   s.f.sheetLesson=true;
   const offers=[
    {id:'first',v:'pcyc',name:'Showground Carnival Cup',carny:'carnival',w:0},
    {id:'second',v:'bcw',name:'Redgum Hall',w:1},
    {id:'third',v:'widebay',name:'Ternhaven weekend card',w:2}];
   s.mo={n:4,wk:0,stage:5,offers,picked:['first'],played:1,cal:[{show:'first'},{},{},{}]};
   buildTimeline();updateBars();show();
  });
  const paint=p.locator('#bgWrap .bg.on[data-scene=home] img');
  const checkArt=async()=>{
   await paint.waitFor({state:'visible'});
   assert.equal(await p.locator('body').getAttribute('data-painted'),'1');
   assert.match(await paint.getAttribute('src'),/home-after-hours\.webp|^data:image\/webp/);
   assert.ok(await paint.evaluate(async img=>{await img.decode();return img.naturalWidth>=1200&&img.naturalWidth/img.naturalHeight>=1.5;}));
   assert.equal(await p.locator('#bgWrap .bg.on[data-scene=home] svg').count(),0);
  };
  await checkArt();
  const picked=()=>p.evaluate(()=>[s.mo.picked.slice(),s.mon,$('boardReserve').textContent]);
  assert.deepEqual((await picked()).slice(0,2),[['first'],185]);
  for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   await p.setViewportSize({width,height});
   await p.evaluate(()=>document.fonts.ready);
   const cta=await p.locator('#lockBtn').boundingBox();
   assert.ok(cta&&cta.y>=0&&cta.y+cta.height<=height+1);
   assert.equal(await p.evaluate(()=>document.scrollingElement.scrollWidth<=innerWidth+1),true);
   if(width===1366){
    const card=await p.locator('#offers .offer').first().evaluate(el=>({
     title:parseFloat(getComputedStyle(el.querySelector('.on')).fontSize),
     buttonTop:el.querySelector('.offer-cta').getBoundingClientRect().top,
     termsBottom:el.querySelector('.st').getBoundingClientRect().bottom
    }));
    assert.ok(card.title>=22 && card.buttonTop>=card.termsBottom,'Large type and a separate action row');
    if(process.env.HOME_ART_SHOT)await p.screenshot({path:process.env.HOME_ART_SHOT});
   }
  }
  await p.locator('#offers [data-id=second]').click();
  assert.deepEqual((await picked()).slice(0,2),[['first','second'],185]);
  await p.evaluate(()=>{
   s.mode='month';s.q=[{t:'gap',w:0,ctx:weekCtx(0,'Your Week','home')}];s.qi=0;show();finishTyping();
  });
  await checkArt();
  assert.equal(await p.locator('#vn').getAttribute('data-desk'),'week');
  await p.evaluate(()=>{
   s.f.matchHighlights='clip';s.q=[{t:'reel-cut',w:0,ctx:weekCtx(0,'Match Reel','home')}];s.qi=0;show();finishTyping();
  });
  await checkArt();
  assert.ok(await p.locator('.reel-game').isVisible());
  assert.deepEqual(errors,[]);
  console.log('Bespoke home background loads on booking, planner and reel editor. Desktop/compact fits and booking controls verified.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
