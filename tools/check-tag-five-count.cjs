const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height,mode] of [[1366,768,'four'],[1024,576,'warning'],[390,844,'early'],[360,640,'untimed']]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:width<800?'reduce':'no-preference'});
   p.setDefaultTimeout(9000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   await p.evaluate(mode=>{
    s=freshState();Object.assign(s,{name:'Ari',ringName:'Bushido',babyfaceNamed:true,stageSeen:6,scene:story.findIndex(x=>x.loc==='Ternhaven'),bod:82});
    const it=makeBout({opp:'Ternhaven Challengers',caller:'veteran',finish:mode==='warning'?'loss':'win',venue:'widebay',ctx:{loc:'Ternhaven',place:'Tag title match',bg:'coastHall'}});
    startTag(it.b,4,'together',false);it.b.format='tag';it.b.phase=2;it.b.wind=5;it.b.heat=2;
    it.b.tag.sync=3;it.b.tag.wind=5;it.b.tag.legal=mode==='warning'?'johnny':'you';
    s.q=[it];s.qi=0;buildTimeline();updateBars();show();finishTyping();save();
   },mode);
   const stats=()=>p.evaluate(()=>{const b=s.q[0].b;return [b.wind,b.tag.wind,b.heat,b.tag.sync,b.wear,b.tag.legal,b.finish,b.last?.tagCount??null];});
   const open=()=>p.locator('[data-move=pair-double]').click();
   const start=()=>p.getByRole('button',{name:'Start the double-team'}).click();
   const first=await stats();await open();await p.getByRole('button',{name:'Back to calls'}).click();assert.deepEqual(await stats(),first);
   await open();
   const visible=await p.locator('.five-count-beat button:visible').evaluateAll(els=>els.every(e=>{
    const r=e.getBoundingClientRect(),pane=e.closest('#choices').getBoundingClientRect();
    return r.top>=pane.top-1&&r.bottom<=Math.min(innerHeight,pane.bottom)+1;
   }));
   assert.equal(visible,true,width+'×'+height+' button must fit');
   if(mode==='untimed')await p.getByRole('button',{name:'Untimed: leave early'}).click();
   else {
    if(mode==='four')await p.evaluate(()=>{
      const panel=document.querySelector('.five-count-beat'), action=panel.querySelector('.five-count-action');
      const observe=new MutationObserver(()=>{
        if(panel.dataset.count!=='4')return;
        observe.disconnect();
        action.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true,cancelable:true}));
      });
      observe.observe(panel,{attributes:true,attributeFilter:['data-count']});
    });
    await start();
    if(mode==='warning'){
     await p.locator('#notebookBtn').click();await p.locator('#careerNotebook[open]').waitFor();
     const n=await p.locator('.five-count-beat').getAttribute('data-count');
     await p.waitForTimeout(800);
     assert.equal(await p.locator('.five-count-beat').getAttribute('data-count'),n);assert.deepEqual(await stats(),first);
     await p.locator('#notebookClose').click();
    }else if(mode==='early') await p.getByRole('button',{name:'Robby out!'}).click();
   }
   await p.waitForFunction(()=>s.q[0].b.last?.move==='pair-double');
   const expected=mode==='four'?[3,5,5,3,1,'you','win',4]
    : mode==='warning'?[5,4,1,2,0,'johnny','loss',5]
    : [4,5,3,3,0,'you','win',mode==='untimed'?3:1];
   assert.deepEqual(await stats(),expected);
   await p.reload();await p.locator('#contBtn').click();assert.deepEqual(await stats(),expected);
   await p.evaluate(()=>finishTyping());
   await p.getByRole('button',{name:'Next exchange',exact:true}).click();
   await p.locator('[data-move=pair-finish]').click();
   assert.equal(await p.evaluate(()=>s.q[0].b.last.result.won),mode!=='warning');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+' '+mode+': legal wrestler, exact cost, pause/back, saved count and finish verified');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
