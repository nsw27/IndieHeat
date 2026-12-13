const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
try{for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:360,height:640}]){
 const p=await b.newPage({viewport,reducedMotion:'reduce'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto((process.env.GAME_URL||'file://'+require('node:path').resolve('index.html'))+'?fast=1');
 async function setup({money=80,back=5,shoulder=3}={}){
  await p.evaluate(({money,back,shoulder})=>{
   s=freshState();const scene=story.findIndex(sc=>sc.stage===3);
   Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene,stageSeen:3,monthN:2,mon:money,bod:52,mode:'month',injuries:{back,shoulder}});
   const offer={id:'birthday',v:'pcyc',name:'A kid’s birthday party',w:2,carny:'party'};
   s.mo={n:2,wk:2,stage:3,offers:[offer],picked:[offer.id],played:0,cal:[{},{},{show:offer.id},{}]};
   s.q=[{t:'gap',w:2}];s.qi=0;show();finishTyping();
  },{money,back,shoulder});
 }
 await setup();
 assert.match(await p.locator('.week-injury').textContent(),/Back 5\/12.*Shoulder 3\/12.*without big lifts/);
 const rest=p.locator('#acts button[data-k=rest]');
 const physio=p.locator('#acts button[data-k=physio]');
 assert.match(await rest.textContent(),/Back strain 5 → 3/);
 assert.match(await physio.textContent(),/−\$45 Cash.*Back strain 5 → 1/);
 assert.match(await p.locator('#acts button[data-k=work]').textContent(),/\+\$100 Cash.*Back strain 5 → 6/);
 assert.equal(await p.locator('#acts button[data-k=gym]').count(),0);
 await rest.click();
 assert.match(await p.locator('#dialogue').textContent(),/Back strain 5 → 3.*Shoulder strain 3 → 1/);
 assert.deepEqual(await p.evaluate(()=>[s.mon,s.injuries.back,s.injuries.shoulder,injuryRestrictions(s).noLifting]),[80,3,1,false]);
 await p.evaluate(()=>show());
 assert.equal(await p.evaluate(()=>s.injuries.back),3,'Reopen/re-render does not heal twice');
 assert.ok(await p.evaluate(()=>Boolean(loadSave(SAVE_KEY))));
 await setup({money:49,back:7});
 assert.match(await physio.textContent(),/\$4 short for travel/);
 await physio.click();
 assert.deepEqual(await p.evaluate(()=>[s.mon,s.bod,s.injuries.back,s.injuries.shoulder,matchPrepFor(s.mo.cal,2).rested]),[4,55,3,3,false]);
 await setup({money:40});
 assert.equal(await physio.isEnabled(),false);
 await p.locator('#acts button[data-k=work]').click();
 assert.deepEqual(await p.evaluate(()=>[s.mon,s.injuries.back,s.injuries.shoulder]),[140,6,3]);
 await setup({money:40,back:4,shoulder:3});
 assert.equal(await physio.count(),0);
 await p.locator('#acts button[data-k=mobility]').click();
 assert.deepEqual(await p.evaluate(()=>[s.mon,s.injuries.back,s.injuries.shoulder]),[40,3,2]);
 assert.deepEqual(errors,[]);
 await p.close();
 console.log(viewport.width+'×'+viewport.height+': rest, localized treatment, travel cash, work flare, mobility and save passed');
}
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
