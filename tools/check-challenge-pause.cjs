const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[390,844]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const setup=()=>p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',bod:82,mon:250,monthN:4,
      stageSeen:5,scene:story.findIndex(x=>x.stage===5),mode:'month'});
    s.mo={n:4,wk:0,stage:5,offers:[],picked:[],played:0,cal:[{},{},{},{}]};
   });
   const pause=()=>p.locator('#notebookBtn').click();
   const resume=()=>p.locator('#notebookClose').click();
   await setup();
   await p.evaluate(()=>{
    const it=makeBout({opp:'WAL Regular',caller:'veteran',finish:'loss',venue:'awf',
      ctx:{loc:'Hall',place:'Ring',bg:'hall'},w:0});
    Object.assign(it.b,{phase:2,heat:3,wind:4,trust:3,position:'centre',format:'feature'});
    s.q=[it];s.qi=0;show();finishTyping();
    runComebackClap($('choices'),quality=>{window.__clap=quality;},{gap:170});
   });
   await p.evaluate(()=>new Promise(resolve=>{
    const row=document.querySelector('.clap-row');
    const observer=new MutationObserver(()=>{
      if (!row.querySelector('i.on')) return;
      observer.disconnect();$('notebookBtn').click();resolve();
    });
    observer.observe(row,{subtree:true,attributes:true});
    document.querySelector('.clap-go').click();
   }));
   const count=await p.locator('.clap-row i.on').count();
   assert.ok(count>0&&count<4);
   await p.waitForTimeout(1450);
   assert.equal(await p.locator('.clap-row i.on').count(),count);
   assert.equal(await p.evaluate(()=>window.__clap),undefined);
   await p.evaluate(()=>new Promise(resolve=>{
    const wrap=document.querySelector('.clap-beat');
    const observer=new MutationObserver(()=>{
      if (!wrap.classList.contains('go-now')) return;
      observer.disconnect();wrap.querySelector('.clap-go').click();resolve();
    });
    observer.observe(wrap,{attributes:true});
    $('notebookClose').click();
   }));
   await p.waitForFunction(()=>['perfect','hit'].includes(window.__clap));
   // Moving marker freezes, and a queued result does not settle during pause.
   await p.evaluate(()=>runTimingBeat($('choices'),'Test',hit=>{window.__timing=hit;}));
   await p.getByRole('button',{name:'Start timing',exact:true}).click();
   await pause();
   const marker=p.locator('.timing-marker');
   assert.equal(await marker.evaluate(e=>getComputedStyle(e).animationPlayState),'paused');
   const left=await marker.evaluate(e=>e.getBoundingClientRect().left);
   await p.waitForTimeout(250);
   assert.equal(await marker.evaluate(e=>e.getBoundingClientRect().left),left);
   await resume();
   await p.evaluate(()=>{
     document.querySelector('.untimed-choice').click();openNotebook();
   });
   await p.waitForTimeout(250);
   assert.equal(await p.evaluate(()=>window.__timing),undefined);
   await resume();
   await p.waitForFunction(()=>window.__timing===null);
   // The rope crawl keeps both the taps and the time left.
   await p.evaluate(()=>runRopeBreak($('choices'),hit=>{window.__rope=hit;},{taps:3,time:900}));
   await p.getByRole('button',{name:/Reach/}).click();
   await pause();
   const bar=p.locator('.rope-clock b');
   const progress=await bar.evaluate(e=>e.style.width);
   const ropeRead=await p.locator('.rope-clock span').textContent();
   await p.waitForTimeout(1050);
   assert.equal(await bar.evaluate(e=>e.style.width),progress);
   assert.equal(await p.locator('.rope-clock span').textContent(),ropeRead);
   assert.equal(await p.evaluate(()=>window.__rope),undefined);
   await resume();
   await p.evaluate(()=>{const reach=document.querySelector('.rope-go');reach.click();reach.click();});
   await p.waitForFunction(()=>window.__rope===true);
   // Leaving mid-promo keeps the ordinary saved choice but awards no score.
   await setup();
   const original=await p.evaluate(()=>{
     s.mo.cal[0].gap='promo';s.q=genGap('promo',0);s.qi=0;show();finishTyping();
     return {ca:s.ca,log:s.log.length};
   });
   await p.getByRole('button',{name:/Keep it to one line/}).click();
   await p.getByRole('button',{name:'“Saturday. Be there.”'}).click();
   await p.evaluate(()=>{document.querySelector('.untimed-choice').click();openNotebook();});
   assert.match(await p.locator('#pauseLead').textContent(),/restarts this choice/);
   const beforeClock=await p.locator('.promo-vf-live em').textContent();
   await p.waitForTimeout(1150);
   assert.equal(await p.locator('.promo-vf-live em').textContent(),beforeClock);
   await p.locator('#returnToTitle').click();
   await p.locator('#contBtn').click();
   await p.getByRole('button',{name:/Keep it to one line/}).waitFor();
   assert.deepEqual(await p.evaluate(()=>({ca:s.ca,log:s.log.length})),original);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': clap, marker, rope, pause-to-menu and promo resume passed');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
