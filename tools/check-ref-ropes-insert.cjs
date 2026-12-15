const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [venue,width,height,reduced,refArt] of [['pcyc',1366,768,false,'hall'],['party',1024,576,true,'club']]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(url);
   const result=await p.evaluate(({venue})=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:3,
      scene:story.findIndex(row=>row.stage===3),bod:63,sk:4,rp:38,ca:17});
    const it=makeBout({opp:'Shane Danger',caller:'showboat',finish:'loss',venue,
      ctx:{loc:'Show',place:'Before the bell',bg:'show'}});
    Object.assign(it.b,{phase:3,position:'ropes',wind:4,heat:2,bushidoGear:true});
    s.q=[it];s.qi=0;buildTimeline();updateBars();showScreen('play');show();finishTyping();
    if(!wrestleBeat(it.b,'booked'))throw Error('Expected a playable booked finish at the ropes');
    renderBout(it,true);finishTyping();
    return [it.b.last.motion,it.b.last.result,it.b.finish];
   },{venue});
   assert.deepEqual(result,['rope-break',null,'loss']);
   const panel=p.locator('#exchangePanel'), picture=panel.locator('img');
   assert.equal(await panel.getAttribute('data-reaction'),'ref');
   assert.equal(await panel.locator('blockquote').textContent(),'Foot on the rope!');
   assert.match(await picture.getAttribute('src'),new RegExp('/'+refArt+'-break-close\\.webp$'));
   await p.waitForFunction(()=>$('exchangePanel').querySelector('img').naturalWidth>0);
   assert.equal(await picture.evaluate(el=>getComputedStyle(el).animationName),reduced?'none':'exchange-ref-stop');
   assert.equal(await p.locator('#choices button').first().isEnabled(),true);
   assert.equal(await p.locator('#pinCount').isVisible(),false);
   assert.match(await p.locator('#boutPayoff').textContent(),/still owe the booked finish/);
   assert.equal(await p.locator('#crowdChant').textContent(),'On the rope!');
   if(process.env.CAPTURE_REF && !reduced){await p.waitForTimeout(950);await p.screenshot({path:process.env.CAPTURE_REF});}
   await p.locator('#choices button').first().click();
   assert.equal(await panel.isVisible(),false,'no stale referee insert on the next call');
   assert.deepEqual(errors,[]);
   console.log(venue,refArt,width+'×'+height,'resolved rope break; no upper hand or winner awarded; original booked finish intact');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
