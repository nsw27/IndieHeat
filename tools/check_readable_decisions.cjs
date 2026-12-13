const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
 for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(4500);
  await p.goto((process.env.GAME_URL||'file://'+resolve('index.html'))+'?fast');
  const model=await p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Player',ringName:'Bushido',babyfaceNamed:true,stageSeen:5,bod:27,mon:20});
   s.scene=story.findIndex(sc=>sc.stage===5);s.injuries.back=6;s.owed.av=15;s.f.matchHighlights='clip';
   const it=makeBout({opp:'Cal Mercer',caller:'veteran',finish:'loss',venue:'av',ctx:{loc:'Framehouse',bg:'show'}});
   Object.assign(it.b,{phase:2,wind:1,trust:2,pinRoll:0});
   const before=JSON.stringify(it.b);
   const b=it.b, flash=matchChoiceReadout(b,'flash'), slam=matchChoiceReadout(b,'slam');
   const unchanged=before===JSON.stringify(it.b), rollSafe=JSON.stringify(slam)===JSON.stringify(matchChoiceReadout({...b,pinRoll:99},'slam'));
   const dry={...b,heat:6,wind:6,phase:0,trust:4}; const max=matchChoiceReadout(dry,'lock');
   s.q=[it];buildTimeline();show();
   const worries=readCareerConcerns(s);
   const purse=readCareerConcerns({...s,owed:{},injuries:{},bod:77,f:{},mode:'month',mo:{wk:1,
     cal:[{},{show:'X'},{},{}],offers:[{id:'X',v:'country',name:'Country Card',w:1}]}});
   return {flash,slam,unchanged,rollSafe,max,worries,purse};
  });
  assert.equal(model.unchanged,true);assert.equal(model.rollSafe,true);
  assert.ok(model.flash.impacts.some(x=>x.name==='Stamina'&&x.value===-1));
  assert.ok(!model.flash.risk);assert.ok(model.slam.risk?.short>=1);
  assert.ok(!model.max.impacts.some(x=>['Crowd','Trust'].includes(x.name)));
  assert.match(model.worries[0][0],/Back strain 6\/12/);
  assert.match(model.worries[1][0],/\$15 in unpaid/);
  assert.match(model.worries[2][0],/match clip/);
  assert.match(await p.locator('#matchJob').innerText(),/Planned: your opponent wins.*low on Stamina/);
  const flash=p.locator('#choices [data-move=flash]');
  assert.match(await flash.innerText(),/−1 Stamina/);
  await flash.focus();assert.equal(await flash.evaluate(el=>document.activeElement===el),true);
  assert.ok(await p.locator('#choices').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.ok(await p.evaluate(()=>document.scrollingElement.scrollWidth<=innerWidth+1));
  await p.locator('#notebookBtn').click();
  assert.match(await p.locator('.career-concerns').innerText(),/Back strain.*\n.*unpaid/s);
  await p.getByRole('button',{name:'Resume',exact:true}).click();
  await p.evaluate(()=>{
   s.q=null;s.qi=0;s.mode=null;s.mon=90;
   s.scene=story.findIndex(sc=>sc.steps.some(st=>st.label==='Footage and photos'));
   s.stageSeen=story[s.scene].stage;s.step=story[s.scene].steps.findIndex(st=>st.label==='Footage and photos');
   show();finishTyping();
  });
  assert.match(await p.getByRole('button',{name:'Ask for a clean phone photo in your ring gear.'}).innerText(),/Keep the money for travel/);
  assert.match(await p.getByRole('button',{name:'Pay $55 for a usable promo shot and a clean match upload.'}).innerText(),/55 Cash.*doesn’t guarantee a booking/s);
  await p.evaluate(()=>{
   renderChoice({label:'Test quote',prompt:'A choice',options:[{t:'Pay the fee',e:state=>({mon:-(state.mon+10)})}]});
  });
  assert.equal(await p.getByRole('button',{name:/Pay the fee/}).isDisabled(),true);
  assert.deepEqual(errors,[]);await p.close();
  console.log(width+'×'+height+': planned finish, actual move tradeoffs, story stakes and career concerns passed');
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
