const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[2048,1152],[1366,768],[1024,576],[390,844],[360,640]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   page.setDefaultTimeout(7000);
   await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   for(const wind of [0,1]){
    await page.evaluate(wind=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:3,bod:16});
     const it=makeBout({opp:'Shane Danger',finish:'loss',caller:'showboat',venue:'pcyc',ctx:{loc:'Kestrel Youth Hall',bg:'kestrelHall'}});
     Object.assign(it.b,{phase:3,heat:4,wind,trust:2,position:'centre'});
     s.q=[it];s.qi=0;show();finishTyping();
    },wind);
    const choices=page.locator('#choices button[data-move]:visible');
    const safe=page.locator('[data-move=safe-singles]');
    assert.equal(await safe.isVisible(),true,'safe cover is on the first page');
    assert.deepEqual(await choices.evaluateAll(es=>es.slice(0,2).map(e=>e.dataset.move)),wind?['booked','safe-singles']:['safe-singles','booked']);
    const compact=await choices.evaluateAll(es=>es.every(e=>{
     const b=e.getBoundingClientRect(),c=e.closest('#choices').getBoundingClientRect();
     return b.top>=c.top-1&&b.bottom<=Math.min(innerHeight,c.bottom)+1;
    }));
    assert.equal(compact,true,'finish choices fit '+width+'×'+height);
    const slam=page.locator('[data-move=extra-finish]');
    assert.match(await slam.getAttribute('aria-disabled'),/true/);
    assert.match(await slam.locator('.lock-reason').textContent(),/recover from injury/);
    await safe.click();
    const outcome=await page.evaluate(()=>{
     const b=s.q[0].b;
     return [b.last.result.won,b.last.result.rep,b.takenBumps||0,b.wear];
    });
    assert.deepEqual(outcome,[false,1,0,0]);
    if(wind===0){
     await page.getByRole('button',{name:'Through the curtain'}).click();
     const recap=page.locator('.match-recap');
     await recap.waitFor();
     assert.match(await recap.locator('.match-card-line').textContent(),/Simpler cover · Booked result kept/);
     const footer=await page.locator('#choices button:visible').first().boundingBox();
     assert.ok(footer&&footer.y+footer.height<=height+1,'recap continuation stays on screen');
    }
   }
   console.log(width+'×'+height+': safe cover visible beside booked finish, no bumps or clipping');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
