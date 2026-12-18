const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [width,height] of [[1366,768],[1280,480]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  const setup=async mode=>page.evaluate(mode=>{
   if(mode==='circuit')startCircuitRun('Andrew','Cal Mercer','cal');
   else {s=freshState();openMonth();}
   s.mode='month';s.q=[{t:'gap',w:0,ctx:{loc:'Your Week',place:'First Week',bg:'home'}}];s.qi=0;
   showScreen('play');show();finishTyping();
  },mode);
  await setup('circuit');
  const crew=page.locator('#acts [data-k=errand]');
  assert.match(await crew.innerText(),/help the ring crew/i);
  let text=await page.locator('#vn').innerText();
  assert.doesNotMatch(text,/wife|sausage duty|the little one|bedtime/i);
  const boxes=await page.locator('#acts > button').evaluateAll(items=>items.map(e=>({bottom:e.getBoundingClientRect().bottom,text:e.textContent})));
  assert.ok(boxes.every(e=>e.bottom<=height+2),JSON.stringify(boxes));
  if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/circuit-week-'+width+'x'+height+'.png'});
  await crew.click();
  await page.waitForFunction(()=>$('dialogue').textContent.includes('On the crew sheet')||$('speaker').textContent==='Crew call');
  assert.doesNotMatch(await page.locator('#dbox').innerText(),/wife|kids/i);
  await setup('circuit');
  await page.locator('#acts [data-k=rest]').click();
  await page.evaluate(()=>finishTyping());
  assert.doesNotMatch(await page.locator('#dbox').innerText(),/wife|kids|bedtime|eldest|little one/i);
  await setup('circuit');
  await page.locator('#acts [data-k=gym]').click();
  await page.evaluate(()=>finishTyping());
  const gym=await page.evaluate(()=>({bg:curBg,body:$('dialogue').textContent,head:$('resultHeading').textContent,who:billedName()}));
  assert.equal(gym.bg,'circuitTraining');
  assert.equal(gym.who,'Cal Mercer');
  const art=await page.locator('#momentPanel img').boundingBox(),copy=await page.locator('#dbox').boundingBox();
  const next=await page.getByRole('button',{name:'Continue',exact:true}).boundingBox();
  assert.ok(art.width>width*.25 && art.height>height*.25 && Math.abs(art.y-copy.y)<12 && next.y+next.height<=height+2,JSON.stringify({art,copy,next}));
  assert.match(gym.head,/full ring session/i);
  assert.doesNotMatch(gym.body,/mirror|wife|kids|bedtime/i);
  if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/circuit-gym-'+width+'x'+height+'.png'});
  await setup('story');
  assert.match(await page.locator('#acts [data-k=errand]').innerText(),/go with them/i);
  assert.deepEqual(errors,[]);console.log('Circuit crew, neutral rest and Story family '+width+'x'+height);await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
