const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const begin=input=>p.evaluate(x=>{
    s=freshState();const scene=story.findIndex(y=>y.stage===6);
    Object.assign(s,{name:'Andrew',ringName:'Bushido',mercName:'Merc',babyfaceNamed:true,stageSeen:6,scene,mon:175,bod:75,mode:'story'});
    const it=makeBout({opp:'WAL Regular',caller:'veteran',finish:x.finish||'win',venue:'awf',ctx:{loc:'Hall',place:'Ring',bg:'hall'}});
    startTag(it.b,x.sync,'steady');
    Object.assign(it.b,{phase:2,heat:x.heat,wind:4,trust:3,pinRoll:0,position:'centre',mask:!!x.mask});
    Object.assign(it.b.tag,{legal:x.legal,wind:x.wind,lane:x.lane});
    s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
   },input);
   const state=()=>p.evaluate(()=>{
    const b=s.q[0].b;
    return [b.wind,b.tag.wind,b.heat,b.tag.sync,b.tag.legal,b.last?.motion??null];
   });
   const game=p.locator('.hot-tag-beat');
   const open=async()=>{
    await p.locator('[data-move="pair-hot"]').click();
    await game.getByText('THE HOT TAG',{exact:true}).waitFor();
    await game.locator('img').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
   };
   async function visible(){
    const hidden=await game.locator('button').evaluateAll(buttons=>buttons.filter(el=>{
     const b=el.getBoundingClientRect(), c=el.closest('#choices').getBoundingClientRect();
     return b.bottom>innerHeight+1 || b.bottom>c.bottom+1 || b.top<c.top-1 || b.width<10;
    }).map(el=>el.innerText));
    assert.deepEqual(hidden,[],'Hot-tag buttons clipped at '+width+'×'+height);
   }
   await begin({legal:'johnny',lane:false,sync:2,wind:0,heat:2});
   await open(); await visible();
   const initial=await state();
   const locked=game.getByRole('button',{name:/Fake the reach/});
   assert.equal(await locked.getAttribute('aria-disabled'),'true');
   await p.keyboard.press('3');
   assert.match(await game.locator('[role="status"]').textContent(),/Needs 3 Teamwork/);
   assert.deepEqual(await state(),initial);
   await game.getByRole('button',{name:/Call the ref/}).click();
   assert.equal(await game.getAttribute('data-eye'),'yes');
   await game.getByRole('button',{name:'Change approach'}).click();
   assert.equal(await game.getAttribute('data-eye'),'no');
   await game.getByRole('button',{name:'Back to match choices'}).click();
   assert.deepEqual(await state(),initial);
   await open();
   await p.keyboard.press('2');
   await game.getByRole('button',{name:/Slap hands/}).waitFor();
   await visible(); await p.keyboard.press('Enter');
   await p.waitForFunction(()=>s.q[0].b.last);
   assert.deepEqual(await state(),[4,0,2,3,'you','tag']);
   await p.evaluate(()=>{const b=s.q[0].b;b.phase=3;b.last=null;wrestleBeat(b,'pair-finish');});
   assert.equal(await p.evaluate(()=>s.q[0].b.last.result.won),true);
   await begin({legal:'you',lane:true,sync:3,wind:4,heat:1,finish:'loss',mask:width===390});
   await open();await visible();
   await game.getByRole('button',{name:/Fake the reach/}).click();
   assert.match(await game.locator('.hot-tag-lanes [data-guard="true"]').textContent(),/Inside · Blocked/);
   await visible();await game.getByRole('button',{name:/Fake by the ropes/}).click();
   assert.match(await game.locator('[role="status"]').textContent(),/Gap inside/);
   await visible();
   if(process.env.SHOTS && width===1024) await p.screenshot({path:'/tmp/ih-hot-tag-ready.png'});
   await game.getByRole('button',{name:/Dive inside/}).click();
   await p.waitForFunction(()=>s.q[0].b.last);
   assert.deepEqual(await state(),[3,4,4,4,'johnny','tag']);
   await p.evaluate(()=>{const b=s.q[0].b;b.phase=3;b.last=null;wrestleBeat(b,'pair-finish');});
   assert.equal(await p.evaluate(()=>s.q[0].b.last.result.won),false);
   if(width===1024){
    await begin({legal:'you',lane:true,sync:3,wind:4,heat:1});
    await p.evaluate(()=>{s.q[0].b.position='ropes';s.q[0].b.pinRoll=1;show();finishTyping();});await open();
    await game.getByRole('button',{name:/Fake the reach/}).click();
    assert.match(await game.locator('.hot-tag-lanes [data-guard="true"]').textContent(),/By the ropes · Blocked/);
    await game.getByRole('button',{name:/Fake inside/}).click();
    await game.getByRole('button',{name:/Dive inside/}).click();
    assert.deepEqual(await state(),[4,4,1,3,'you',null],'no cost until the legal tag');
    await game.getByRole('button',{name:/Make the plain tag/}).click();
    await p.waitForFunction(()=>s.q[0].b.last);
    assert.deepEqual(await state(),[3,4,1,4,'johnny','tag'],'the failed run costs a breath but earns no Crowd');
    await begin({legal:'you',lane:true,sync:3,wind:4,heat:1});await open();
    await game.getByRole('button',{name:/Fake the reach/}).click();
    await game.getByRole('button',{name:/Fake inside/}).click();
    await game.getByRole('button',{name:/Make the plain tag/}).click();
    await p.waitForFunction(()=>s.q[0].b.last);
    assert.deepEqual(await state(),[4,4,3,4,'johnny','tag'],'an unconvincing fake falls back to a straight tag');
    await begin({legal:'johnny',lane:false,sync:3,wind:4,heat:1});await open();
    await game.getByRole('button',{name:/Work an exchange/}).click();
    await game.getByRole('button',{name:/Slap hands/}).click();
    await p.waitForFunction(()=>s.q[0].b.last);
    assert.deepEqual(await state(),[4,3,2,4,'you','tag']);
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': tag both ways, locked/exhausted route, keyboard, changed approach, finish unchanged');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
