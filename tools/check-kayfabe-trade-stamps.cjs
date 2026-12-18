const A=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});try{
for(const reducedMotion of ['no-preference','reduce']){
 const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion});
 await p.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>{openKayfabe();kayfabeRun=newKayfabe('bushido',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);kayfabeRun.active.opponent='rocco';renderKayfabe();});
 await p.locator('#ktvControls [data-move=strike]').click();
 const node=p.locator('.ktv-board[data-ring]'), stamps=node.locator('[data-trade-stamp]');
 if(reducedMotion==='reduce'){A.equal(await stamps.count(),0);await p.close();continue;}
 A.equal(await stamps.count(),2);
 const sampled=await node.evaluate(e=>{
 const stamps=[...e.querySelectorAll('[data-trade-stamp]')];
 const anims=stamps.map(s=>s.getAnimations()[0]);anims.forEach(a=>a.pause());
 const opacity=ms=>{anims.forEach(a=>a.currentTime=ms);return stamps.map(s=>+getComputedStyle(s).opacity>.4)};
 return {texts:stamps.map(s=>s.textContent),delay:anims.map(a=>a.effect.getTiming().delay),
 frames:[0,390,650,675,930].map(opacity)};
 });
 A.deepEqual(sampled.texts,['CRACK!','WHAM!']);
 A.deepEqual(sampled.delay,[381.44,668.16]);
 A.deepEqual(sampled.frames,[[false,false],[true,false],[false,false],[false,true],[false,false]]);
 const travel=await node.evaluate(e=>{
  const actors=['blue','red'].map(k=>e.querySelector('.ktv-star[data-corner='+k+']'));
  const anims=actors.map(el=>el.getAnimations().find(a=>a.animationName.endsWith('-sell')));
  if(!anims.every(Boolean))return null;
  anims.forEach(a=>a.pause());
  return [381.44,493,668.16,850].map(ms=>{
   anims.forEach(a=>a.currentTime=ms);
   return actors.map(el=>parseFloat(getComputedStyle(el).left));
  });
 });
 A.ok(travel,'Both billed wrestlers should have separate sells');
 A.ok(travel[1][1]>travel[0][1]+12,'Rocco gives ground on the first hit');
 A.ok(travel[2][1]<travel[1][1]-12,'Rocco closes before answering');
 A.ok(travel[3][0]<travel[2][0]-12,'Bushido staggers back after the reply');
 await p.close();
}
console.log('PASS actual Kayfabe trade: two impacts at shared audio timings, no duplicate/overlap, reduced motion omits both');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
