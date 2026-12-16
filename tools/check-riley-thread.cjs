const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(7500);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const seed=async flag=>p.evaluate(flag=>{
     const scene=story.findIndex(sc=>sc.loc==='Debut at Redgum');
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene,stageSeen:story[scene].stage,rp:20,ca:10});
     if(flag)s.f[flag]=true;
     showScreen('play');buildTimeline();updateBars();show();finishTyping();
   },flag);
   const feed=p.getByRole('region',{name:'Public thread about Riley'});
   await seed(null);assert.equal(await feed.count(),0,'no social beat without the prior incident');
   await seed('refusedApronJump');
   await feed.waitFor();
   assert.equal(await p.locator('.riley-feed ol li').count(),3);
   assert.equal(await p.locator('.riley-feed video,.riley-feed a').count(),0,'no replay or real links');
   if(width>=1024)assert.ok(await p.locator('[data-riley-reply]').evaluateAll(els=>els.every(x=>x.getBoundingClientRect().bottom<=innerHeight+1)));
   if(process.env.RILEY_SHOT)await p.screenshot({path:'/tmp/ih-riley-'+width+'.png'});
   await p.getByRole('button',{name:/Messages.*Riley Knox/}).click();
   assert.match(await p.locator('#inboxReader').innerText(),/please don’t share the video again/);
   await p.keyboard.press('Escape');
   await p.reload();await p.locator('#contBtn').click();
   await feed.waitFor();assert.equal(await p.locator('.inbox-unread').textContent(),'');
   await p.locator('[data-riley-reply=dm]').click();
   assert.deepEqual(await p.evaluate(()=>[s.f.rileyRespect,s.rp,s.ca,s.ow]),[true,20,10,1]);
   await p.getByRole('button',{name:'Continue',exact:true}).click();
   assert.equal(await feed.count(),0,'the thread does not repeat when returning to the same story step');
   const payoff=await p.evaluate(()=>{
     const st=story.flatMap(sc=>sc.steps).find(st=>st.byFlag?.rileyRespect);
     const flag=Object.keys(st.byFlag).find(key=>s.f[key]);return st.byFlag[flag];
   });
   assert.match(payoff,/sends a private warning/);

   await seed('tookApronJump');
   await p.locator('[data-riley-reply=reply]').click();
   assert.deepEqual(await p.evaluate(()=>[s.f.rileyBoundary,s.rp,s.ca]),[true,19,11]);
   await seed('tookApronJump');
   await p.locator('[data-riley-reply=admin]').click();
   assert.match(await p.locator('#resultHeading').innerText(),/post comes down/i);
   assert.deepEqual(await p.evaluate(()=>[s.f.rileyModerated,s.rp,s.ca]),[true,21,10]);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': incident gate, DM, all responses and later payoff passed');
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
