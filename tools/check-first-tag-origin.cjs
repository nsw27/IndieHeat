const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(9000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:78,rp:18,mon:250});
    s.scene=story.findIndex(sc=>sc.loc==='Art & Comic Expo');s.stageSeen=story[s.scene].stage;s.f.supa=true;
    s.step=story[s.scene].steps.findIndex(st=>st.bout==='expo');showScreen('play');updateBars();show();finishTyping();
   });
   const exe=await p.evaluate(()=>({tag:s.q.find(x=>x.t==='bout').b.tag,speaker:s.q.some(x=>x.who==='johnny'),active:s.tagTeam.active}));
   assert.deepEqual(exe,{tag:undefined,speaker:true,active:false});
   const afterExpo=await p.evaluate(()=>{
    const it=s.q.find(x=>x.t==='bout');
    const recap=finishBout(it,{won:it.b.finish==='win',rep:2});
    return recap.some(x=>x.who==='johnny' && x.ctx?.bg==='robbyExpoWatch' && /watched from the rail/.test(x.txt));
   });
   assert.ok(afterExpo);
   await p.evaluate(expo=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:78,rp:18,mon:250});
    if(expo)s.f.robbyExpoIntro=true;
    s.scene=story.findIndex(sc=>sc.loc==='Moving North');s.stageSeen=story[s.scene].stage;
    s.step=story[s.scene].steps.findIndex(st=>st.firstTagOrigin);showScreen('play');updateBars();show();finishTyping();
   },width===1366);
   assert.match(await p.locator('#dialogue').textContent(),width===1366?/Larkhaven/:/haven’t worked with/);
   const next=()=>p.getByRole('button',{name:'Continue',exact:true}).click().then(()=>p.evaluate(()=>finishTyping()));
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/laces for me/);
   await next();await next();
   assert.match(await p.locator('#dialogue').textContent(),/pushover/);
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/still tell him no/);
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/one-hour hardcore main event/);
   await next();await next();
   await p.waitForFunction(()=>$('vn').classList.contains('in-bout'));
   assert.deepEqual(await p.evaluate(()=>{const it=s.q[s.qi];return [it.venue,it.b.firstTag,it.b.finish,it.b.trust,s.tagTeam.active,!!parseSave(localStorage.getItem(SAVE_KEY))];}),['oneoff',true,'loss',1,false,true]);
   await p.locator('button[data-move="pair-johnny"]').click();await p.evaluate(()=>finishTyping());
   await p.getByRole('button',{name:/^Next exchange/}).click();await p.evaluate(()=>finishTyping());
   assert.match(await p.locator('[data-move="pair-wait"]').textContent(),/front row/);
   await p.locator('button[data-move="pair-wait"]').click();await p.evaluate(()=>finishTyping());
   assert.match(await p.locator('#dialogue').textContent(),/kid starts clapping/);
   await p.getByRole('button',{name:/^Next exchange/}).click();await p.evaluate(()=>finishTyping());
   assert.equal(await p.locator('button[data-move="pair-double"]').count(),0);
   await p.locator('button[data-move="pair-stay"]').click();await p.evaluate(()=>finishTyping());
   await p.getByRole('button',{name:/^Next exchange/}).click();await p.evaluate(()=>finishTyping());
   assert.equal(await p.locator('button[data-move="extra-finish"]').count(),0);
   await p.locator('button[data-move="pair-finish"]').click();await p.evaluate(()=>finishTyping());
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.last.result.won),false);
   await p.getByRole('button',{name:/^Through the curtain/}).click();await p.evaluate(()=>finishTyping());
   assert.equal(await p.evaluate(()=>s.tagTeam.active),true);
   await next();
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/blood on the canvas.*kid.*crying.*full hour/);
   await p.waitForFunction(()=>$('momentPanel').querySelector('img').src.endsWith('one-off-crowd-leaves.webp') && $('momentPanel').querySelector('img').naturalWidth>1200 && !$('momentPanel').hidden);
   if(process.env.FIRST_TAG_SHOTS)await p.screenshot({path:'/tmp/ih-first-tag-walkout-'+width+'.png'});
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/never noticed it emptying/);
   await next();
   await p.waitForFunction(()=>$('momentPanel').querySelector('img').src.endsWith('one-off-empty-pay-table.webp') && !$('momentPanel').hidden);
   assert.match(await p.locator('#dialogue').textContent(),/Wade is gone/);
   await next();await next();
   assert.match(await p.locator('#dialogue').textContent(),/Framehouse/);
   await p.waitForFunction(()=>$('momentPanel').querySelector('img').complete && $('momentPanel').querySelector('img').naturalWidth>1200);
   if(process.env.FIRST_TAG_SHOTS)await p.screenshot({path:'/tmp/ih-first-tag-'+width+'.png'});
   await next();
   assert.equal(await p.evaluate(()=>s.mon),250,'No generic payday after Wade disappears.');
   await p.evaluate(()=>{s=parseSave(localStorage.getItem(SAVE_KEY)).s;show();finishTyping();});
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/Marlowe has seen the tag footage/);
   assert.equal(await p.evaluate(()=>s.q),null);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': convention singles, playable first tag, unpaid show, ring return, and no repeat on reload');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
