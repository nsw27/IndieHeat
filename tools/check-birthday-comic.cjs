const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height,reducedMotion] of [[1366,768,'no-preference'],[1024,576,'no-preference'],[390,844,'reduce']]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion});
   page.setDefaultTimeout(6500);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(url);
   const seed=(heat,phase=0)=>page.evaluate(({heat,phase})=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,mon:300,bod:86,
      monthN:2,stageSeen:3,scene:story.findIndex(sc=>sc.stage===3)});
    const offer={id:'party',v:'pcyc',name:CARNY.party.name,carny:'party',w:0};
    s.mo={n:2,wk:0,offers:[offer],picked:[offer.id],cal:[{show:offer.id},{},{},{}],played:0};
    const it=genShow(0).find(row=>row.t==='call').bout;
    Object.assign(it.b,{phase,heat,wind:5,trust:3,position:'centre'});
    s.q=[it];s.qi=0;buildTimeline();updateBars();showScreen('play');show();finishTyping();
   },{heat,phase});
   const ring=page.locator('#ringFrame'), panel=page.locator('#exchangePanel'), insert=page.locator('#crowdInsert');
   const cleanCover=page.locator('#choices button[data-move=technical-cover]');
   const findMove=key=>page.locator('#choices button[data-move='+key+']');
   const seeButton=async selector=>{
    const b=await page.locator(selector).locator('visible=true').first().boundingBox();
    assert.ok(b&&b.x>=0&&b.y>=0&&b.y+b.height<=height+1,'progression stays within the viewport: '+selector+' '+JSON.stringify(b));
   };
   const snap=async tag=>{
    if(process.env.SHOTS && width>=1024){await page.waitForTimeout(tag==='finish'?350:520);await page.screenshot({path:process.env.SHOTS+'/'+width+'-'+tag+'.png'});}
   };
   const pinned=()=>page.locator('#choices [data-primary=cont]').filter({hasText:'Step down to the lawn'});

   await seed(1);
   assert.equal(await ring.getAttribute('data-party-comic'),'opening');
   assert.equal(await page.locator('#boutArt').getAttribute('data-shot'),'wide');
   assert.equal(await panel.isVisible(),false);
   await snap('opening');
   await findMove('party-chop').click();
   assert.equal(await page.evaluate(()=>s.q[s.qi].b.heat),4);
   const turn=width>=980?panel:insert;
   await turn.waitFor({state:'visible'});
   assert.ok((await turn.boundingBox()).height>=64,'crowd is a real panel, not a cropped strip');
   await turn.locator('img').evaluate(i=>i.decode());
   assert.match(await turn.locator('img').getAttribute('src'),/crowd-inserts\/birthday\.webp$/);
   assert.match(await turn.innerText(),/Come on!/i);
   assert.equal(await (width>=980?insert:panel).isVisible(),false);
   await seeButton('#choices [data-primary=cont]');
   await snap('turn');
   await page.locator('#choices [data-primary=cont]').click();
   assert.equal(await turn.isVisible(),false,'crowd shot doesn’t linger into the next call');
   await findMove('party-chant').click();
   assert.notEqual(await panel.getAttribute('data-reaction'),'birthday-turn','an already hot crowd does not repeat the turning panel');

   // Real count after the grounded cover. Keep the ring and booked result.
   await seed(5,3);
   await page.evaluate(()=>{
    window.partyCounts=[];
    const el=$('pinCount');
    new MutationObserver(()=>{if(el.dataset.beat)partyCounts.push(el.dataset.beat);})
     .observe(el,{attributes:true,attributeFilter:['data-beat']});
   });
   await cleanCover.click();
   assert.equal(await pinned().isDisabled(),true);
   assert.equal(await page.locator('.finish-stamp[data-party-splash]').isVisible(),false);
   await page.waitForFunction(()=>!document.querySelector('#choices button[data-primary=cont]')?.disabled);
   assert.deepEqual([...new Set(await page.evaluate(()=>partyCounts))],['1','2','3']);
   assert.equal(await panel.isVisible(),false);
   assert.equal(await ring.getAttribute('data-party-comic'),'splash');
   if(width>=980) assert.ok((await ring.boundingBox()).width>.92*(await page.locator('#vn .main').boundingBox()).width,'finish gets the whole comic row');
   assert.match(await page.locator('#boutOutcome').innerText(),/Three count.*lawn.*on its feet/i);
   assert.equal(await page.locator('.finish-stamp[data-party-splash]').isVisible(),reducedMotion!=='reduce');
   await seeButton('#choices [data-primary=cont]');
   await snap('finish');
   await pinned().click();
   await page.evaluate(()=>finishTyping());
   assert.equal(await page.locator('.finish-stamp[data-party-splash]').isVisible(),false);
   assert.match(await page.locator('#dialogue').textContent(),/tunnel of high fives/);

   // Neither staying below the crowd threshold nor a medical stop gets
   // the full lawn reaction. A quieter booked pin is still a win.
   await seed(1);
   await findMove('party-high-five').click();
   assert.notEqual(await panel.getAttribute('data-reaction'),'birthday-turn');
   assert.equal(await insert.isVisible(),false);
   await seed(1,3);
   await cleanCover.click();
   await page.waitForFunction(()=>!document.querySelector('#choices button[data-primary=cont]')?.disabled);
   assert.equal(await ring.getAttribute('data-party-comic'),'quiet-pin');
   assert.equal(await page.locator('.finish-stamp[data-party-splash]').isVisible(),false);
   assert.match(await page.locator('#boutOutcome').innerText(),/You win by pinfall/i);
   assert.equal(await page.evaluate(()=>{
    const {b}=s.q[s.qi]; return birthdayCleanPin(b,{won:false,method:'medical'},'medical');
   }),false);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'×'+height+': wide opening, earned crowd panel, counted finish, and quiet win passed');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
