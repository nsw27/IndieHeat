const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height,mode] of [[1366,768,'rush'],[1024,576,'premium'],[390,844,'timeout'],[360,640,'base']]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   await p.evaluate(()=>{
    s=freshState();s.name='Ari';s.scene=story.findIndex(sc=>sc.stage===3);s.stageSeen=3;s.mon=140;s.bod=59;s.mode='month';s.monthN=2;
    s.mo={n:2,stage:3,offers:[],picked:[],wk:0,played:0,cal:[0,1,2,3].map(w=>({w,gap:null,show:null}))};
    s.q=[{t:'ot',w:0,ctx:weekCtx(0,'Day Job','dayJob')},{t:'gap',w:1}];s.qi=0;buildTimeline();showScreen('play');show();finishTyping();save();
   });
   const stats=()=>p.evaluate(()=>[s.mon,s.bod,s.mo.cal[1].gap,s.q[s.qi].t]);
   const fit=async selector=>{
    const clipped=await p.locator(selector+' button:visible').evaluateAll(btns=>btns.filter(el=>{
     const r=el.getBoundingClientRect();return r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1;
    }).map(el=>el.textContent));assert.deepEqual(clipped,[],width+'×'+height+' clipped buttons');
   };
   const panel=p.locator('.quote-desk'), open=()=>p.locator('#otActs [data-k=desk]').click();
   const next=()=>panel.getByRole('button',{name:'Next client',exact:true}).click();
   const normal=()=>panel.getByRole('button',{name:/Plan the queue/}).click();
   const rush=()=>panel.getByRole('button',{name:/Work the rush/}).click();
   const pick=name=>panel.getByRole('button',{name}).click();
   const info=panel.locator('.quote-feedback');
   await fit('#otActs');await open();await fit('.quote-desk');await normal();
   await pick(/Cards plus window posters/);
   await panel.getByRole('button',{name:'Back to overtime choices'}).click();
   assert.deepEqual(await stats(),[140,59,null,'ot']);
   await open();
   if(width===1024){
    await p.reload();await p.locator('#contBtn').click();await open();
    assert.deepEqual(await stats(),[140,59,null,'ot']);
   }
   let amount;
   if(mode==='rush'){
    await rush();await fit('.quote-desk');await p.keyboard.press('2');
    assert.match(await info.textContent(),/\+\$10 bonus/);await next();await p.keyboard.press('1');await next();
    await pick(/Print the essentials/);
    assert.match(await info.textContent(),/\$50 overtime \+ \$23 quotes \+ \$25 rush = \$98/);
    amount=98;
   }else if(mode==='premium'){
    await normal();await pick(/Cards plus window posters/);await next();
    await pick(/Pass on this client/);await next();await pick(/Full signs and installation/);
    assert.match(await info.textContent(),/\$50 overtime \+ \$26 quotes = \$76/);
    amount=76;
   }else if(mode==='timeout'){
    await rush();const clock=panel.locator('.quote-clock');
    await p.locator('#notebookBtn').click();await p.locator('#careerNotebook[open]').waitFor();
    const frozen=await clock.evaluate(e=>e.value);await p.waitForTimeout(300);
    assert.equal(await clock.evaluate(e=>e.value),frozen);
    await p.locator('#notebookClose').click();
    await p.evaluate(()=>{
     const now=challengeNow;challengeNow=()=>now()+13000;
     document.querySelector('.quote-files button').click();challengeNow=now;
    });
    assert.match(await info.textContent(),/Time’s up/);await next();
    await pick(/Labels plus bench signs/);await next();
    assert.equal(await panel.getByRole('button',{name:/Full signs and installation/}).isDisabled(),true);
    await pick(/Print the essentials/);assert.match(await info.textContent(),/\+ \$0 rush = \$69/);
    amount=69;
   }else{
    await normal();for(let i=0;i<3;i++){await pick(/Pass on this client/);if(i<2)await next();}
    assert.match(await info.textContent(),/\$50 overtime \+ \$0 quotes = \$50/);amount=50;
   }
   await fit('.quote-desk');assert.deepEqual(await stats(),[140,59,null,'ot']);
   await panel.getByRole('button',{name:'Collect $'+amount,exact:true}).click();
   assert.deepEqual(await stats(),[140+amount,57,'ot','res']);
   await p.reload();await p.locator('#contBtn').click();
   assert.deepEqual(await stats(),[140+amount,57,'ot','res']);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': '+mode+' route $'+amount+', exact wallet and no second payout');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
