const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   for(const [choice,cash,body,next] of [['rush',215,55,'ot'],['stay',190,57,'ot'],['home',140,59,null]]){
    await p.evaluate(()=>{
     s=freshState();s.name='Ari';s.scene=story.findIndex(sc=>sc.stage===3);s.stageSeen=3;
     s.mon=140;s.bod=59;s.mode='month';s.monthN=2;s.injuries={elbow:2,back:6};
     s.mo={n:2,stage:3,offers:[],picked:[],wk:0,played:0,cal:[0,1,2,3].map(w=>({w,gap:null,show:null}))};
     s.q=[{t:'ot',w:0,ctx:weekCtx(0,'Day Job','dayJob')},{t:'gap',w:1}];s.qi=0;buildTimeline();showScreen('play');show();finishTyping();save();
    });
    const clipped=await p.locator('#otActs button').evaluateAll(btns=>btns.filter(b=>{
     const r=b.getBoundingClientRect();return r.top<0||r.bottom>innerHeight+1||r.right>innerWidth+1;
    }).map(b=>b.textContent));
    assert.deepEqual(clipped,[]);
    await p.locator('#otActs button[data-k="'+choice+'"]').click();
    const stats=()=>p.evaluate(()=>[s.mon,s.bod,s.mo.cal[1].gap]);
    assert.deepEqual(await stats(),[cash,body,next]);
    await p.reload();
    await p.locator('#contBtn').click();
    assert.deepEqual(await stats(),[cash,body,next],'No double award on resume');
    await p.locator('#notebookBtn').click();
    const record=await p.locator('.stat-record').innerText();
    if(choice==='home')assert.match(record,/New results/);
    else {assert.ok(record.includes('+$'+(cash-140)+' Cash → $'+cash));assert.ok(record.includes('−'+(59-body)+' Body → '+body));}
    await p.getByRole('button',{name:'Injury map',exact:true}).click();
    assert.match(await p.locator('.injury-map').innerText(),/Back · 6\/12 · Lingering/);
    assert.equal(await p.locator('.injury-map circle[data-level="sore"]').count(),1);
    await p.locator('#notebookClose').click();
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': overtime choices, exact saved receipts, no double pay and injury map passed');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
