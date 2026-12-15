const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[390,844]]) {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   page.setDefaultTimeout(6500);const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
   const art=async(selector,file)=>page.waitForFunction(({selector,file})=>[...document.querySelectorAll(selector)]
     .some(x=>x.src.endsWith('/'+file)&&x.complete&&x.naturalWidth>0),{selector,file});
   const work=()=>page.evaluate(()=>{
    s=freshState();s.name='Andrew';s.f.sheetLesson=true;
    s.scene=story.findIndex(sc=>sc.stage===3);s.stageSeen=3;buildTimeline();
    const office=R({kind:'wage',speaker:'Day Job',head:'Pay day',txt:'You sent the quote.',amt:100,e:{mon:100},ctx:{loc:'Day Job',bg:'dayJob'}});
    s.q=[office];s.qi=0;show();
   });
   await work();await art('#bgWrap .bg.on img','day-job-office.webp');
   assert.equal(await page.locator('#sceneView img').count(),0);
   assert.equal(await page.locator('#momentPanel').isVisible(),false);
   for(const [bg,file] of [['trainingYard','crimson-yard.webp'],['walHall','wal-community-hall.webp']]){
    await page.evaluate(bg=>{s.q=[L('narr','The ring’s set up.','n',{ctx:{loc:'WAL',bg}})];s.qi=0;show();},bg);
    await art('#bgWrap .bg.on img',file);await art('#sceneView img',file);
   }
   await page.evaluate(()=>{
    s.q=null;s.scene=story.findIndex(sc=>sc.loc==='Moving North');const sc=story[s.scene];
    s.stageSeen=sc.stage;s.step=sc.steps.findIndex(st=>st.ctx?.bg==='redgumExterior');show();
   });
   await art('#momentPanel img','redgum-shed-exterior.webp');
   await page.getByRole('button',{name:'Continue',exact:true}).click();assert.equal(await page.locator('#momentPanel').isVisible(),false);
   await page.evaluate(()=>{
    s=freshState();s.name='Andrew';s.babyfaceNamed=true;s.ringName='Bushido';s.f.sheetLesson=true;
    s.scene=story.findIndex(sc=>sc.stage===6);s.stageSeen=6;s.monthN=2;s.mon=240;s.bod=84;s.mode='month';
    const offer={id:'birthday',v:'widebay',name:'A kid’s birthday party',w:0,carny:'party'};
    s.mo={n:2,wk:0,offers:[offer],picked:['birthday'],cal:[{show:'birthday'},{},{},{}],played:0};
    s.q=genShow(0);s.qi=0;show();
   });
   const partyNext=async()=>{await page.getByRole('button',{name:'Continue',exact:true}).click();await page.evaluate(()=>finishTyping());};
   await partyNext(); // The booker confirms the job first.
   await art('#bgWrap .bg.on img','regional-road-dawn.webp');
   await partyNext();
   await art('#momentPanel img','party-ring-setup.webp');
   assert.match(await page.locator('#dialogue').textContent(),/driveway/);
   await partyNext();
   await art('#momentPanel img','party-crew-choice.webp');
   await page.locator('[data-party-crew="cover"]').click();
   await page.evaluate(()=>finishTyping());
   await partyNext();
   assert.equal(await page.locator('#momentPanel').isVisible(),false);
   await page.evaluate(()=>{const call=s.q[s.qi];s.q=[call.bout];s.qi=0;show();});
   assert.equal(await page.locator('#boutArt').getAttribute('data-house'),'party');
   assert.equal(await page.locator('body').getAttribute('data-scene'),'partyLawn');
   await page.evaluate(()=>{const it=s.q[s.qi];s.q=finishBout(it,{won:true,draw:false,rep:3});s.qi=0;show();});
   assert.match(await page.locator('#place').textContent(),/Front lawn/);
   assert.doesNotMatch(await page.locator('#dialogue').textContent(),/curtain/);
   assert.equal(await page.locator('#momentPanel').isVisible(),false);
   assert.deepEqual(errors,[]);
   await page.close();console.log(width+'×'+height+': all five location paintings, indoor/outdoor transitions and party recap passed.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
