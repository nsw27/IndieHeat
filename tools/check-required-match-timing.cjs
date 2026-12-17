const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=new URL(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')));
url.searchParams.set('fast','1');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  const read=await p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:3,scene:story.findIndex(sc=>sc.stage===3),bod:77});
   const it=makeBout({opp:'Damian',caller:'showboat',finish:'win',venue:'pcyc',ctx:{loc:'Birthday',bg:'partyLawn'}});
   Object.assign(it.b,{carny:'party',production:'curfew',phase:3,heat:3,wind:5,trust:3,position:'centre',format:'sprint',ring:'tight',sixBeat:true,bushidoGear:true});
   const moves=boutOptions(it.b).map(([key])=>key);
   const outcomes=[['bushido-360','hit'],['bushido-360','late'],['safe-singles',null]].map(([move,quality])=>{
    const b=structuredClone(it.b);wrestleBeat(b,move,{delivery:quality?{kind:'heel360',quality}:null});
    return [!!b.last.result.won,!!b.last.result.heelKick,b.delivered,ringImpact(b,b.last,false)];
   });
   return {moves,outcomes,ready:matchMoveRequirements(it.b,'bushido-360'),
     hurt:matchMoveRequirements({...it.b,wind:0},'bushido-360')};
  });
  assert.ok(read.moves.includes('bushido-360')&&read.moves.includes('safe-singles'));
  assert.deepEqual(read.ready,[]);
  assert.ok(read.hurt.some(x=>x.includes('Stamina')));
  assert.deepEqual(read.outcomes,[[true,true,true,'heel360'],[true,false,true,'pin'],[true,false,true,'pin']]);
  const reach=mode=>p.evaluate(mode=>{
    const it=makeBout({opp:'Damian',caller:'showboat',finish:'win',venue:'pcyc',ctx:{loc:'Birthday',bg:'partyLawn'}});
    Object.assign(it.b,{carny:'party',phase:1,heat:3,wind:5,trust:3,format:'sprint',ring:'tight',sixBeat:true,bushidoGear:true});
    s.q=[it];s.qi=0;show();finishTyping();
    window.clapQuality=null;
    runComebackClap($('choices'),q=>window.clapQuality=q,{gap:250,party:true,onBack:()=>{window.clapQuality='back';}});
  },mode);
  const play=p.locator('.clap-go');
  for(const mode of ['back','early','late','hit']){
   await reach(mode);
   assert.equal(await p.locator('.clap-beat .untimed-choice').count(),0);
   assert.equal(await play.innerText(),'Ready');
   assert.equal(await play.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(164, 245, 159)');
   if(mode==='back') await p.getByRole('button',{name:'Back to calls'}).click();
   else{
    await play.press('Enter');
    assert.equal(await p.getByRole('button',{name:'Back to calls'}).count(),0);
    if(mode==='early')await play.press('Enter');
    if(mode==='hit'){
     await p.locator('.clap-beat[data-phase=go]').waitFor();
     await play.press('Space');
    }
   }
   await p.waitForFunction(()=>window.clapQuality!==null);
   const q=await p.evaluate(()=>window.clapQuality);
   assert.ok(mode==='hit'?['hit','perfect'].includes(q):q===mode,q+' ≠ '+mode);
  }
  assert.deepEqual(errors,[]);
  console.log('Green Ready, pre-commit back, early/late/timed clap, signature animation routing, cover fallback and unchanged booked winner passed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
