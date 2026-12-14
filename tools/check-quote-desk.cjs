const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height,expectedHits,reduced] of [[1366,768,3,false],[1024,576,2,false],[390,844,0,false],[360,640,3,true]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   await page.evaluate(()=>{
    s=freshState();s.name='Ari';s.scene=story.findIndex(sc=>sc.stage===3);s.stageSeen=3;s.mon=140;s.bod=59;s.mode='month';s.monthN=2;
    s.mo={n:2,stage:3,offers:[],picked:[],wk:0,played:0,cal:[0,1,2,3].map(w=>({w,gap:null,show:null}))};
    s.q=[{t:'ot',w:0,ctx:weekCtx(0,'Day Job','dayJob')},{t:'gap',w:1}];s.qi=0;buildTimeline();showScreen('play');show();finishTyping();save();
   });
   const stats=()=>page.evaluate(()=>[s.mon,s.bod,s.mo.cal[1].gap,s.q[s.qi].t]);
   const fit=async selector=>{
    const clipped=await page.locator(selector+' button:visible').evaluateAll(btns=>btns.filter(el=>{
     const r=el.getBoundingClientRect();
     return r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1;
    }).map(el=>el.textContent));
    assert.deepEqual(clipped,[],width+'×'+height+' clipped buttons');
   };
   const open=async()=>page.locator('#otActs [data-k=desk]').click();
   await fit('#otActs');
   await open();await fit('.quote-desk');
   await page.locator('.quote-files button').first().click();
   await page.getByRole('button',{name:'Back to overtime choices'}).click();
   assert.deepEqual(await stats(),[140,59,null,'ot']);
   await open();
   if(width===1024){
    await page.reload();await page.locator('#contBtn').click();await open();
    assert.deepEqual(await stats(),[140,59,null,'ot']);
   }
   for(let i=0;i<3;i++){
    const picks=await page.locator('.quote-files button').evaluateAll(btns=>{
     const marks=el=>Array.from(el.querySelectorAll('[data-mark]'),n=>n.dataset.mark).join(',');
     const brief=marks(document.querySelector('.quote-request'));
     return btns.map(el=>marks(el)===brief);
    });
    assert.equal(picks.filter(Boolean).length,1);
    const choice=picks.indexOf(i<expectedHits);
    if(width>=1024)await page.keyboard.press(String(choice+1));
    else await page.locator('.quote-files button').nth(choice).click();
    const feedback=page.locator('.quote-feedback');
    assert.match(await feedback.innerText(),i<expectedHits?/accepted/i:/returned/i);
    await fit('.quote-desk');
    assert.deepEqual(await stats(),[140,59,null,'ot']);
    const amount=50+(expectedHits===3?35:expectedHits===2?20:0);
    await page.getByRole('button',{name:i===2?'Collect $'+amount:'Next brief',exact:true}).click();
   }
   const amount=50+(expectedHits===3?35:expectedHits===2?20:0);
   assert.deepEqual(await stats(),[140+amount,57,'ot','res']);
   await page.reload();await page.locator('#contBtn').click();
   assert.deepEqual(await stats(),[140+amount,57,'ot','res']);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+(reduced?' reduced motion':'')+': '+amount+' pay; visual matches, exit/reload and no duplicate credit');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
