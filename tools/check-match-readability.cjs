const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
try{
 const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
 p.setDefaultNavigationTimeout(25000);
 await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
 for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
  await p.setViewportSize({width,height});
  const seed=async locked=>p.evaluate(locked=>{
   s=freshState();Object.assign(s,{name:'Ari',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(sc=>sc.stage===3),stageSeen:3,bod:72});
   s.injuries=locked?{knee:6}:{knee:2};
   const item=makeBout({opp:'Lucky Lachlan',caller:'showboat',finish:'loss',venue:'bcw',w:0,ctx:{loc:'Redgum',place:'At the bell',bg:'show'}});
   Object.assign(item.b,{format:'feature',position:'centre',wind:2,heat:3,trust:2});
   s.q=[item];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
  },locked);
  const reveal=async card=>{
   if (!await card.isVisible()){
    await p.evaluate(move=>document.querySelector('.match-call-pages').reveal(document.querySelector('button[data-move="'+move+'"]')),await card.getAttribute('data-move'));
   }
  };
  await seed(true);
  const rush=p.locator('button[data-move=rush]'),by=p.locator('button[data-move=lock]');
  await reveal(rush);
  assert.match(await rush.locator('.match-lock-requirements').innerText(),/Knee strain\s+6\/12 · needs 0–4/);
  await rush.scrollIntoViewIfNeeded();
  const point=await rush.boundingBox();await p.mouse.click(point.x+point.width/2,point.y+point.height/2);
  assert.match(await p.locator('.lock-next-step').innerText(),/Injury Map/);
  await p.getByRole('button',{name:/Show (Start|Lock|Trade)/}).click();
  assert.ok(await by.evaluate(el=>el===document.activeElement));
  assert.equal(await p.evaluate(()=>s.q[s.qi].b.last),null);
  await seed(false);await reveal(rush);
  assert.match(await rush.locator('.bout-action-cost').innerText(),/Now\s*−2 Stamina/i);
  assert.match(await rush.locator('.bout-action-cost').innerText(),/After bell\s*Knee \+1 strain/i);
  if(width===1366&&process.env.CLARITY_SHOT){await p.waitForTimeout(600);await p.screenshot({path:'/tmp/ih-move-clarity.png'});}
  assert.equal(await p.evaluate(()=>document.scrollingElement.scrollWidth<=innerWidth+1),true);
  console.log(width+'×'+height+': injury requirement, focus-only alternative, immediate and persistent costs passed');
 }
}finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1});
