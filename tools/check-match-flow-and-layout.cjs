const {previewMove,confirmMove,chooseMove}=require('./move-picker-test.cjs');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[2048,1152],[1366,768],[1024,576]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(8000);
   await p.goto(url);
   async function setup(fields={}){
    await p.evaluate(fields=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:12,stageSeen:3,injuries:{back:6}});
     s.scene=story.findIndex(x=>x.stage===3);
     const it=makeBout({opp:'Shane Danger',caller:'showboat',finish:'win',venue:'widebay',
        ctx:{loc:'A kid’s birthday party',place:'On the front lawn',bg:'party'}});
     it.w=2; Object.assign(it.b,{phase:1,carny:'party',format:'sprint',opponentStyle:'showboat',wind:2,heat:2,trust:3,production:'community',
       partyOpenedWithKid:true,wear:3,flare:'back',weekFatigue:'shifts',conditioningSlip:true,...fields});
     s.q=[it];s.qi=0;showScreen('play');updateBars();buildTimeline();renderQ();finishTyping();
    },fields);
   }
   const choose=key=>chooseMove(p,key);
   const snap=()=>p.evaluate(()=>{let b=s.q[s.qi].b;return {phase:b.phase,heat:b.heat,trust:b.trust,wind:b.wind,wear:b.wear,finish:b.finish};});
   const reachable=async sel=>{
     const box=await p.locator(sel).boundingBox();
     assert.ok(box&&box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,sel+' must fit');
   };
   await setup();
   await choose('party-gentle');
   await p.getByRole('button',{name:'Hold to read'}).click();
   await reachable('#choices button[data-primary=cont]');
   assert.equal(await p.locator('#prepStatus').isVisible(),false);
   assert.equal(await p.locator('#boutBrief').isVisible(),false);
   if(await p.locator('#exchangePanel').isVisible()){
     assert.ok(await p.evaluate(()=>{
       const panel=document.querySelector('#exchangePanel').getBoundingClientRect();
       const bubble=document.querySelector('#exchangePanel blockquote').getBoundingClientRect();
       const copy=document.querySelector('#dialogue').getBoundingClientRect();
       const box=document.querySelector('#dbox').getBoundingClientRect();
       const choices=document.querySelector('#choices').getBoundingClientRect();
       const delta=document.querySelector('.exchange-deltas').getBoundingClientRect();
       return choices.top>=box.bottom-1 && delta.top>=choices.top-1 && bubble.top>=panel.top-1 && bubble.bottom<=panel.bottom+1 && copy.bottom<=box.bottom+1;
     }),'The panel contains its balloon and full exchange copy');
   }
   await p.screenshot({path:'/tmp/ih-match-flow-'+width+'.png'});
   assert.match(await p.locator('#choices button[data-primary=cont]').textContent(),/Next exchange/);
   await p.locator('#choices button[data-primary=cont]').click();
   assert.equal((await snap()).phase,3);
   const receipt=p.locator('#previousExchange summary');
   assert.match(await receipt.innerText(),/Last exchange.*Crowd \+1/);
   await receipt.click();
   assert.match(await p.locator('#previousExchange p').textContent(),/big stomp/);
   await setup({phase:0,wind:3});
   await choose('party-high-five');
   await p.locator('#previousExchange').waitFor({state:'visible'});
   assert.equal((await snap()).phase,1);
   await setup({wind:3});
   await choose('party-chant');
   // Keep the test's reaction inside the renderer; runner latency can eat a beat.
   await p.evaluate(()=>{
      const wrap=document.querySelector('.clap-beat');
      const onGo=new MutationObserver(()=>{
        if(!wrap.classList.contains('go-now'))return;
        onGo.disconnect();
        wrap.querySelector('.clap-go').click();
      });
      onGo.observe(wrap,{attributes:true,attributeFilter:['class']});
   });
   await p.getByRole('button',{name:'Ready',exact:true}).click();
   await p.locator('#choices button[data-primary=cont]').waitFor();
   assert.equal((await snap()).heat,5);
   assert.match(await p.locator('#dialogue').innerText(),/right with the kids/);
   await setup({wind:3});
   await choose('party-chant');
   await p.getByRole('button',{name:'Ready',exact:true}).click();
   await p.getByRole('button',{name:'Wait for GO',exact:true}).press('Space');
   await p.locator('#choices button[data-primary=cont]').waitFor();
   assert.equal((await snap()).heat,1);
   assert.match(await p.locator('#dialogue').innerText(),/chant falls apart/);
   await setup({wind:3});
   await choose('party-chant');
   await p.getByRole('button',{name:'Continue without timing'}).click();
   assert.equal((await snap()).heat,4);
   assert.equal((await snap()).finish,'win');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': ring text and controls fit; hold/automatic handoff; chant hit, miss and untimed');
   await p.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
