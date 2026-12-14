const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const road=require('../road-arcade.js');

function cleanLine(traffic){
 return [...new Set(traffic.map(o=>o.at))].map(at=>{
  const row=traffic.filter(o=>o.at===at);
  return {at,lane:row.find(o=>o.kind==='fuel')?.lane??[-1,0,1].find(l=>!row.some(o=>o.lane===l))};
 });
}
for(const variant of [0,1]){
 const s=road.create(variant);
 for(const item of cleanLine(s.traffic)){
  road.advance(s,item.at-.35-s.t);
  while(s.lane!==item.lane){road.steer(s,Math.sign(item.lane-s.lane));}
  road.advance(s,.36);
 }
 road.advance(s,road.LENGTH-s.t);
 assert.equal(s.cans,5);assert.equal(s.contacts,0);assert.equal(s.arrival,true);assert.equal(road.saving(s),12);
 const idle=road.create(variant);road.advance(idle,road.LENGTH);
 assert.equal(idle.arrival,false);assert.equal(idle.fuel,0);assert.equal(road.saving(idle),0);
 const highway=road.create(variant,'highway');
 assert.ok(highway.fuel>road.create(variant).fuel);
 assert.ok(highway.traffic.filter(o=>o.kind!=='fuel').length<s.traffic.filter(o=>o.kind!=='fuel').length);
 for(const item of cleanLine(highway.traffic)){
  road.advance(highway,item.at-.35-highway.t);
  while(highway.lane!==item.lane)road.steer(highway,Math.sign(item.lane-highway.lane));
  road.advance(highway,.36);
 }
 road.advance(highway,road.LENGTH-highway.t);
 assert.deepEqual([highway.arrival,highway.cans,highway.contacts,road.saving(highway)],[true,5,0,6]);
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height,scenario,reduced] of [[1366,768,'win',false],[1024,576,'idle',false],[390,844,'skip',false],[360,640,'low-cash',true],[390,720,'highway',true]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   await p.evaluate(scenario=>{
    s=freshState();s.name='Ari';s.scene=story.findIndex(sc=>sc.loc==='Ternhaven');s.stageSeen=6;s.step=0;s.mon=scenario==='low-cash'?5:120;
    const scene=story[s.scene];
    s.q=genPost({venue:'widebay',win:true,tag:true},scene);s.qi=0;buildTimeline();showScreen('play');show();finishTyping();
   },scenario);
   const stats=()=>p.evaluate(()=>[s.mon,s.qi,s.q[0].drive??null,s.q.at(-1).b.finish]);
   const startBalance=scenario==='low-cash'?0:40;
   assert.deepEqual(await stats(),[startBalance,0,'ternhaven','win']);
   await p.getByRole('button',{name:/play the drive/i}).click();
   const panel=p.locator('.drive-arcade');
   const fit=async()=>{
    const clipped=await panel.locator('canvas,button').evaluateAll(els=>els.filter(e=>{
     const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1;
    }).map(e=>e.textContent));
    assert.deepEqual(clipped,[],width+'×'+height+' clipped');
   };
   await fit();
   const begin=()=>p.getByRole('button',{name:scenario==='highway'?/Quiet highway.*\$6/:/Start driving.*\$12/}).click();
   await begin();
   if(scenario==='skip'){
    await p.reload();await p.locator('#contBtn').click();
    assert.deepEqual(await stats(),[40,0,'ternhaven','win']);
    await p.getByRole('button',{name:/play the drive/i}).click();
    await p.getByRole('button',{name:'Skip drive'}).click();
    assert.deepEqual(await stats(),[40,1,'ternhaven','win']);
   }else if(scenario==='idle'){
    await p.locator('#notebookBtn').click();await p.locator('#careerNotebook[open]').waitFor();
    const t=await p.locator('.drive-distance').evaluate(e=>e.value);
    await p.waitForTimeout(600);
    assert.equal(await p.locator('.drive-distance').evaluate(e=>e.value),t);
    await p.locator('#notebookClose').click();
    await p.getByRole('button',{name:'Continue to the venue'}).waitFor();
    assert.match(await p.locator('.drive-message').innerText(),/Out of fuel/);
    await fit();
    await p.getByRole('button',{name:'Continue to the venue'}).click();
    assert.deepEqual(await stats(),[40,0,null,'win']);
   }else{
    let lane=0;
    const stages=cleanLine(await p.evaluate(()=>RoadArcade.create(s.scene+s.step,document.querySelector('.drive-arcade').dataset.route).traffic));
    for(const {at,lane:next} of stages){
     await p.waitForFunction(t=>document.querySelector('.drive-distance').value>=t,at-.95);
     while(lane!==next){
      const step=Math.sign(next-lane);lane+=step;
      if(width>=1024)await p.keyboard.press(step<0?'ArrowLeft':'ArrowRight');
      else await p.getByRole('button',{name:step<0?'◀ Left':'Right ▶',exact:true}).click();
     }
    }
    await p.getByRole('button',{name:'Continue to the venue'}).waitFor();
    assert.equal(await p.locator('.drive-cans').innerText(),'5');
    assert.match(await p.locator('.drive-message').innerText(),new RegExp(scenario==='low-cash'?'\\$5 saved':scenario==='highway'?'\\$6 saved':'\\$12 saved'));
    await fit();
    assert.equal(await p.locator('.drive-estimate').innerText(),scenario==='low-cash'?'$5':scenario==='highway'?'$6':'$12');
    await p.getByRole('button',{name:'Continue to the venue'}).click();
    const saved=startBalance+(scenario==='low-cash'?5:scenario==='highway'?6:12);
    assert.deepEqual(await stats(),[saved,0,null,'win']);
    await p.reload();await p.locator('#contBtn').click();
    assert.deepEqual(await stats(),[saved,0,null,'win'],'no repeat credit');
   }
   if(scenario!=='skip'){
    await p.evaluate(()=>finishTyping());
    await p.getByRole('button',{name:'Continue',exact:true}).click();
    assert.equal((await stats())[1],1,'authored pre-match scene follows the road');
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+' '+scenario+': route, fare, booked match and save verified');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
