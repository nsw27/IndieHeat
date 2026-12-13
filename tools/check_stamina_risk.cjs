const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{for(const viewport of [{width:1366,height:768},{width:390,height:844}]){
 const p=await b.newPage({viewport,reducedMotion:'reduce'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(process.env.GAME_URL+'?fast=1');
 const set=wind=>p.evaluate(wind=>{
  s=freshState();Object.assign(s,{name:'Andrew',stageSeen:3,ringName:'Bushido',babyfaceNamed:true,bod:45});
  const it=makeBout({opp:'Shane Danger',finish:'win',caller:'showboat',venue:'pcyc',ctx:{loc:'Kestrel Youth Hall',bg:'kestrelHall'}});
  it.b.wind=wind;s.q=[it];s.qi=0;show();
 },wind);
 await set(1);
 const rush=p.getByRole('button',{name:/dropkick/i});
 assert.match(await rush.locator('.stamina-risk').textContent(),/1 Stamina short.*−1 Body extra.*18% strain risk/);
 assert.equal(await rush.isEnabled(),true);
 assert.ok(await rush.locator('.stamina-risk').isVisible());
 const outcome=await p.evaluate(()=>{
   const it=s.q[0], before=JSON.stringify(it.b), random=Math.random;
   try{Math.random=()=>{throw Error('Preview consumed RNG')}; staminaOverreach(it.b,'rush');}finally{Math.random=random;}
   if(JSON.stringify(it.b)!==before)throw Error('Preview mutated match');
   if(!wrestleBeat(it.b,'rush',{random:()=>.99}))throw Error('Rush blocked');
   const recap=finishBout(it,{won:true,rep:3})[0];
   return {wind:it.b.wind,wear:it.b.wear,risk:it.b.last.overreach,body:recap.e.bod};
 });
 assert.deepEqual([outcome.wind,outcome.wear,outcome.risk.hit,outcome.body],[0,1,false,-3]);
 await set(0);
 assert.match(await p.locator('.stamina-risk').first().textContent(),/2 Stamina short.*−2 Body extra.*38% strain risk/);
 const hits=await p.evaluate(()=>{
   const it=s.q[0]; const a=wrestleBeat(it.b,'rush',{random:()=>0}); const valid=validBout(it);
   const r=finishBout(it,{won:true,rep:3})[0]; recordImpact(r.impact);
   return {a,valid,wind:it.b.wind,strain:it.b.strain,injuries:s.injuries,body:r.e.bod,recap:r.txt,feedback:it.b.last.text};
 });
 assert.deepEqual([hits.a,hits.valid,hits.wind,hits.strain.back,hits.injuries.back,hits.body],[true,true,0,4,5,-4]);
 assert.match(hits.recap,/carries into the next week/);assert.match(hits.feedback,/back tightens/);
 await set(2);
 assert.equal(await rush.locator('.stamina-risk').count(),0);
 const safe=await p.evaluate(()=>{
  let b=s.q[0].b;wrestleBeat(b,'rush',{random:()=>{throw Error('Exact spend rolled injury')}});
  const exhausted=b.wind===0&&!b.last.overreach;
  b={...b,last:null,phase:0};
  wrestleBeat(b,'lock',{random:()=>{throw Error('Free move rolled injury')}});
  const noCost=b.wind===0&&!b.last.overreach;
  b={...b,last:null,phase:1,format:'tag',tag:{legal:'johnny',wind:1,sync:3,lane:false}};
  const risk=staminaOverreach(b,'pair-wait');wrestleBeat(b,'pair-wait',{random:()=>0});
  return [exhausted,noCost,risk.partner,b.wind,b.tag.wind,b.tag.sync,Boolean(b.strain)];
 });
 assert.deepEqual(safe,[true,true,true,0,0,1,false]);
 assert.deepEqual(errors,[]);
 console.log(viewport.width+'×'+viewport.height+': one and two short, minimum cost, free choice, partner, preview and persistent strain passed.');
 await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
