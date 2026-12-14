const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[2560,1080],[1366,768],[1024,576],[390,844],[360,640]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const entry=async(skill=10)=>{
    await p.evaluate(sk=>{
     s=freshState();const scene=story.findIndex(x=>x.stage===4);
     Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene,mon:175,bod:65,sk,mode:'month'});
     s.mo={n:2,wk:0,stage:4,offers:[],picked:[],played:0,cal:[{},{},{},{}]};
     s.q=[{t:'gap',w:0,ctx:weekCtx(0,'Your Week','home')}];s.qi=0;
     showScreen('play');buildTimeline();updateBars();show();finishTyping();
    },skill);
    await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
    const extras=p.getByRole('button',{name:/Requests & prep/i});
    if(!await p.locator('[data-k="tape"]').isVisible() && await extras.isVisible()) await extras.click();
    await p.locator('[data-k="tape"]').click();
    await p.locator('.tape-header').waitFor();
   };
   const grab=()=>p.evaluate(()=>({sk:s.sk,mon:s.mon,bod:s.bod,scout:matchPrepFor(s.mo.cal,0).scout}));
   const ready=()=>p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
   await entry();await ready();
   assert.deepEqual(await grab(),{sk:10,mon:175,bod:65,scout:true});
   assert.equal(await p.evaluate(()=>parseSave(readCareer(SAVE_KEY)).s.q[0].t),'tape-study');
   assert.equal(await p.locator('.tape-film b').count(),3);
   const skip=p.getByRole('button',{name:/Watch without the drill/});
   const inView=async()=>{
   for(const btn of await p.locator('.tape-game button').all()){
    assert.ok(await btn.evaluate(b=>{
      const br=b.getBoundingClientRect(), parent=b.closest('#choices').getBoundingClientRect();
      return br.top>=parent.top-1 && br.bottom<=Math.min(innerHeight,parent.bottom+1);
    }), 'Hidden tape action at '+width+'x'+height);
   }
   };
   await inView();
   const art=await p.locator('.tape-header img').evaluate(async img=>{
    await img.decode();
    const r=img.getBoundingClientRect(), fitted=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight);
    return {w:r.width,h:r.height,fittedHeight:fitted*img.naturalHeight,fit:getComputedStyle(img).objectFit};
   });
   if(width>=1024) assert.ok(art.fit==='contain'&&art.fittedHeight>=175,JSON.stringify(art));
   if(process.env.SHOTS && width===1024)await p.screenshot({path:'/tmp/ih-tape-live.png'});
   await p.locator('.tape-game [data-read="cue"]').focus();
   await p.keyboard.press('Enter');
   const next=p.getByRole('button',{name:'Next clip',exact:true});
   await next.waitFor();
   assert.match(await p.locator('.tape-feedback').textContent(),/Good read/);
   await p.locator('#notebookBtn').click();
   assert.match(await p.locator('#pauseLead').textContent(),/restarts this choice/);
   await p.locator('#notebookClose').click();
   await next.click();
   await inView();
   await p.locator('.tape-game [data-read="cue"]').click();
   await p.getByRole('button',{name:'Finish tape study'}).click();
   assert.deepEqual(await grab(),{sk:13,mon:175,bod:65,scout:true});
   await entry(); await skip.click();
   assert.deepEqual(await grab(),{sk:12,mon:175,bod:65,scout:true});
   await entry();
   await p.locator('.tape-game [data-read="detail"]').first().click();
   assert.match(await p.locator('.tape-feedback').textContent(),/Look again/);
   await next.click();await p.locator('.tape-game [data-read="cue"]').click();
   await p.getByRole('button',{name:'Finish tape study'}).click();
   assert.deepEqual(await grab(),{sk:12,mon:175,bod:65,scout:true});
   await entry(29);await skip.click();assert.equal((await grab()).sk,30);
   await p.locator('#notebookBtn').click();
   assert.match(await p.locator('.stat-record').innerText(),/\+1 Skill → 30/,'Record what was actually earned after the cap');
   await p.locator('#notebookClose').click();
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': tape layout, keyboard, save/pause, clean/skip/miss and Skill cap passed');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
