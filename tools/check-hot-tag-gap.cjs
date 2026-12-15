const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height,reducedMotion] of [[1366,768,'no-preference'],[1024,576,'reduce']]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion});
   const errors=[]; page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href);
   const open=async (roll)=> {
    await page.evaluate(roll=>{
     s=freshState(); Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:5,scene:story.findIndex(x=>x.stage===5)});
     const it=makeBout({opp:'Ternhaven Challengers',caller:'veteran',finish:'loss',venue:'widebay',w:0,ctx:{loc:'Ternhaven',place:'Ring',bg:'bay'}});
     startTag(it.b,3,'signal');
     Object.assign(it.b,{phase:2,heat:2,wind:4,trust:2,pinRoll:roll,position:'centre'});
     s.q=[it];s.qi=0;show();finishTyping();
    },roll);
    await page.locator('[data-move="pair-hot"]').click();
    await page.getByRole('button',{name:/Fake the reach/}).click();
   };
   const readBlock=()=>page.locator('.hot-tag-lanes > [data-guard=true]').innerText();
   const snapshot=()=>page.evaluate(()=>{const b=s.q[s.qi].b;return {heat:b.heat,wind:b.wind,legal:b.tag.legal,finish:b.finish};});
   const bait=async()=>page.getByRole('button',{name:(await readBlock()).startsWith('Inside')?'Fake by the ropes':'Fake inside'}).click();
   const dive=page.locator('.hot-tag-route[data-open=true]');
   await open(20);const initial=await readBlock();
   await bait();
   assert.notEqual(await readBlock(),initial,'The actual opponent moved to the fake');
   assert.equal(await page.locator('.hot-tag-lanes img').evaluate(async img=>{await img.decode();return img.naturalWidth>0;}),true);
   assert.ok(await dive.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight+1));
   assert.deepEqual(await snapshot(),{heat:2,wind:4,legal:'you',finish:'loss'});
   await page.keyboard.press(await dive.getAttribute('aria-keyshortcuts'));
   await page.waitForFunction(()=>s.q[s.qi].b.last?.motion==='tag');
   assert.deepEqual(await snapshot(),{heat:5,wind:3,legal:'johnny',finish:'loss'});
   await open(21); assert.notEqual(await readBlock(),initial,'Identical ring position does not give away the lane');
   await bait();
   if(reducedMotion==='reduce') await page.locator('.hot-tag-beat[data-stage=blocked]').waitFor();
   else await page.locator('.hot-tag-route[data-open=false]').click();
   await page.getByRole('button',{name:/Make the plain tag/}).click();
   await page.waitForFunction(()=>s.q[s.qi].b.last?.motion==='tag');
   assert.deepEqual(await snapshot(),{heat:2,wind:3,legal:'johnny',finish:'loss'});
   assert.deepEqual(errors,[]);
   await page.close();
  }
  console.log('Hot-tag keyboard hit, missed lane, and timeout passed; same booked finish at both PC sizes');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
