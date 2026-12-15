const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
const scenarios=[
 ['Nate Vale','rookie',{faceCoach:true,trust:1},'mentor-full-call','nate','Which arm?','nate-lost-cue-close'],
 ['Tex Wilde','veteran',{phase:6,sixBeat:true},'vet-extend','tex','Your turn after this.','tex-exchange-close'],
 ['Cal Mercer','bully',{botchedSpot:true,wind:2},'retry-spot','cal','Leave it.','cal-exchange-close'],
 ['Rocco Steel','bully',{},'sell','rocco','On your feet.','rocco-exchange-close']
];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height,reduced] of [[1366,768,false],[1024,576,true]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message)); await p.goto(url);
   for(const [opp,caller,overrides,move,kind,line,art] of scenarios) {
    const action=await p.evaluate(({opp,caller,overrides,move})=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:3,
       scene:story.findIndex(row=>row.stage===3),bod:63,sk:4,rp:38,ca:17});
     const it=makeBout({opp,caller,finish:'loss',venue:'pcyc',ctx:{loc:'Kestrel Youth Hall',place:'Before the bell',bg:'show'}});
     Object.assign(it.b,{phase:1,wind:4,heat:2,bushidoGear:true,sixBeat:false},overrides);
     s.q=[it];s.qi=0;buildTimeline();updateBars();showScreen('play');show();finishTyping();
     if(!wrestleBeat(it.b,move))return {available:boutOptions(it.b).map(x=>x[0])};
     renderBout(it,true);finishTyping();
     return {result:it.b.last.result,finish:it.b.finish};
    },{opp,caller,overrides,move});
    assert.equal(action.finish,'loss',JSON.stringify({opp,action}));
    assert.equal(action.result,null);
    const panel=p.locator('#exchangePanel'), photo=panel.locator('img');
    assert.equal(await panel.getAttribute('data-reaction'),kind);
    assert.equal(await panel.locator('blockquote').textContent(),line);
    assert.equal(await panel.locator('figcaption').textContent(),opp);
    assert.match(await photo.getAttribute('src'),new RegExp(art+'\\.webp$'));
    await p.waitForFunction(()=>$('exchangePanel').querySelector('img').complete && $('exchangePanel').querySelector('img').naturalWidth>0);
    assert.equal(await photo.evaluate(el=>getComputedStyle(el).animationName),reduced?'none':kind==='nate'?'exchange-rookie-tremble':'exchange-comic-pan');
    if(kind==='nate')assert.equal(await panel.evaluate(el=>getComputedStyle(el).getPropertyValue('--react-a').trim()),'#50a532');
    const call=await p.locator('#dbox').boundingBox(), insert=await panel.boundingBox();
    assert.ok(insert.height>42 && insert.y+insert.height<=call.y+1,JSON.stringify({opp,width,height,insert,call}));
    if(kind!=='nate') {
     const portrait=await photo.boundingBox();
     assert.ok(portrait.height>insert.height*1.4,'close-up extends below the panel edge');
    }
    if(process.env.CAPTURE_CAST && !reduced){
     await p.waitForTimeout(1000);
     await (kind==='rocco'?p:panel).screenshot({path:process.env.CAPTURE_CAST.replace('.png','-'+kind+'.png')});
    }
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height, 'Nate, Tex, Cal and Rocco use their own results, lines and art; booked finish unchanged');
   await p.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
