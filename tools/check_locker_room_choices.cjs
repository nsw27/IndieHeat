const assert = require('node:assert/strict');
const {chromium} = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 try {
  for(const viewport of [{width:1366,height:693},{width:390,height:844}]){
   const p=await b.newPage({viewport,reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||'file://'+require('node:path').resolve('index.html'))+'?fast');
   await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',mon:150,bod:50,monthN:1});
    s.q=[{t:'door',ctx:{loc:'The car park',place:'Boots still open',bg:'street'}}];s.qi=0;show();
   });
   const seed=await p.evaluate(()=>JSON.stringify(s));
   assert.match(await p.locator('#dialogue').textContent(),/I don’t drink/);
   assert.equal(await p.getByRole('button',{name:/stay for one/i}).count(),0);
   await p.getByRole('button',{name:/Stay to hear the plans/}).click();
   assert.match(await p.locator('#resultHeading').textContent(),/Who gets the opener/);
   assert.match(await p.locator('#dialogue').textContent(),/bottle of water/);
   assert.deepEqual(await p.evaluate(()=>[s.bod,s.f.heard]),[49,true]);
   await p.evaluate(raw=>{s=JSON.parse(raw);show();},seed);
   await p.getByRole('button',{name:/Go home/}).click();
   assert.match(await p.locator('#dialogue').textContent(),/dragon book/);
   assert.equal(await p.evaluate(()=>s.bod),51);
   const saved=await p.evaluate(()=>{
    s.q[0].head='One drink';s.q[0].txt='You stay for one. They talk about next week.';
    return parseSave(careerSnapshot()).s.q[0];
   });
   assert.equal(saved.head,'Who gets the opener');assert.match(saved.txt,/water/);
   assert.equal(saved.done,true);assert.equal(saved.real.bod,1,'migration does not touch applied results');
   const smoke=await p.evaluate(()=>story.flatMap(c=>c.steps).find(x=>x.ctx?.loc==='Kestrel side door'&&typeof x.txt==='string'&&x.txt.includes('cigarette')).txt);
   assert.match(smoke,/you don’t smoke/);
   assert.deepEqual(errors,[]);
   console.log(viewport.width+'×'+viewport.height+': stay with water, go home, decline cigarettes, old save wording, unchanged results');
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
