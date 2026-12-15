const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const gating=await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,mercName:'Merc',stageSeen:4,
      scene:story.findIndex(x=>x.stage===4),mon:175,bod:75,rp:25,sk:4,ca:20,monthN:3,mode:'month'});
    s.mo={n:3,stage:4,offers:[],picked:[],cal:Array.from({length:4},()=>({gap:null,show:null})),wk:0,played:0};
    const early=canShootDroughtClip(0,s,3);
    s.mo.cal[1].show='live';const booked=canShootDroughtClip(0);
    s.mo.cal[1].show=null;
    s.f.mustWork=true;const work=canShootDroughtClip(0);delete s.f.mustWork;
    
    s.q=[{t:'gap',w:0},{t:'gap',w:1}];s.qi=0;
    showScreen('play');buildTimeline();updateBars();show();finishTyping();
    return {early,booked,work,old:validState(s),available:canShootDroughtClip(0)};
   });
   assert.deepEqual(gating,{early:false,booked:false,work:false,old:true,available:true});
   const pick=p.locator('[data-k=drought-clip]');
   if(!await pick.isVisible())await p.getByRole('button',{name:/Requests & Prep/i}).click();
   for(let i=0;i<5&&!await pick.isVisible();i++)await p.getByRole('button',{name:'More actions',exact:true}).click();
   assert.match(await pick.textContent(),/490 video views/);
   await pick.click();
   const film=p.locator('.drought-film'), primary=film.locator('[data-primary=cont]');
   for(const [i,side,src] of [[0,'blue','bushido-open'],[1,'red','merc-sell'],[2,'red','merc-reply'],[3,'blue','bushido-chair']]){
    const still=film.locator('.drought-viewfinder img');
    assert.equal(await still.count(),1);
    await p.waitForFunction(()=>$('choices').querySelector('.drought-viewfinder img')?.naturalWidth>0);
    assert.match(await still.getAttribute('src'),new RegExp(src));
    assert.equal(await film.getAttribute('data-side'),side);
    assert.equal(await p.locator('#pcard').isVisible(),false);
    const bounds=await primary.boundingBox();
    assert.ok(bounds && bounds.y+bounds.height<=height+1,'Cut or post fits without scrolling');
    assert.equal(await p.evaluate(()=>validState(parseSave(localStorage.getItem(SAVE_KEY)).s)),true);
    if(i===1&&width===1024){
     await p.reload();
     await p.evaluate(()=>{s=parseSave(localStorage.getItem(SAVE_KEY)).s;showScreen('play');buildTimeline();updateBars();renderQ();});
     assert.match(await still.getAttribute('src'),/merc-sell/);
    }
    if(process.env.DROUGHT_CAPTURE && width===1366)await p.screenshot({path:process.env.DROUGHT_CAPTURE+i+'.png'});
    if(i===2){await primary.focus();await p.keyboard.press('Enter');}
    else await primary.click();
   }
   const outcome=await p.evaluate(()=>{
    const get=()=>({cash:s.mon,body:s.bod,skill:s.sk,bumps:s.bumpCount,played:s.mo.played,
      views:s.careerNumbers.bestVideo,followers:s.careerNumbers.followers,appeal:s.ca,sent:s.f.droughtClipPosted,
      proof:!!s.f.bookingTape,prepped:!!matchPrepFor(s.mo.cal,0).promo,saved:validState(parseSave(localStorage.getItem(SAVE_KEY)).s)});
    const won=get(); renderQ();
    const again=get(), open=canShootDroughtClip(1);
    return {won,again,open};
   });
   assert.equal(outcome.open,false);
   assert.deepEqual(outcome.won,outcome.again,'reopening the result pays nothing twice');
   assert.deepEqual(outcome.won,{cash:175,body:75,skill:4,bumps:0,played:0,views:490,followers:34,appeal:23,sent:true,proof:false,prepped:false,saved:true});
   assert.match(await p.locator('#dialogue').textContent(),/490 views/);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height,'single actor per frame, controls in view, one saved media reward');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
