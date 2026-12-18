const A=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});try{
const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
await p.goto((process.env.GAME_URL||'http://127.0.0.1:8080/index.html')+'?fast=1',{waitUntil:'domcontentloaded'});
for(const [load,expected] of [[36,'Clear the knocks penalty'],[60,'Ease knocks · Fatigue penalty remains']]){
 await p.evaluate((load)=>{
 s=freshState();const scene=story.findIndex(sc=>sc.stage===5);
 Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene,stageSeen:5,mode:'month',monthN:4,mon:100,bod:70,sk:9,rp:34,ca:14,bumpLoad:load,bumpCount:100});
 s.f.sheetLesson=true;s.f.publicMatchWorked=true;s.f.paidInRing=true;s.known={tnt:true,awf:true,bcw:true};s.injuries.shoulder=7;
 s.mo={n:4,wk:0,stage:5,offers:[],picked:[],played:1,cal:[{},{},{},{}]};
 busy=false;stopTyping();showScreen('play');resetPlayUI();buildTimeline();updateBars();
 s.q=[{t:'gap',w:0,ctx:{loc:'Your Week',place:'First week',bg:'home'}}];s.qi=0;renderQ();finishTyping();
 },load);
 const rest=p.locator('#acts button[data-k=rest]'),physio=p.locator('#acts button[data-k=physio]');
 A.ok((await rest.innerText()).includes(expected));
 A.match(await physio.innerText(),/7 → 3.*Rest: 7 → 6/);
 await rest.click();await p.evaluate(()=>finishTyping());
 A.deepEqual(await p.evaluate(()=>[s.bumpLoad,bumpFatigue(),s.injuries.shoulder,s.mon]),[load-22,load===60,6,100]);
}
await p.evaluate(()=>{
 s.circuit={season:CIRCUIT_MONTHS,roster:'bushido'};s.sk=30;s.bumpLoad=38;s.mo.cal=[{},{},{},{}];
 s.q=[{t:'gap',w:0,ctx:{loc:'Your Week',place:'Circuit week',bg:'home'}}];s.qi=0;busy=false;buildTimeline();renderQ();finishTyping();
});
A.equal(await p.locator('#acts button[data-k=light]').count(),0);
A.doesNotMatch(await p.locator('#acts button[data-k=rest]').innerText(),/knocks penalty/);
console.log('PASS: actual Story planner distinguishes clearing versus easing fatigue, and paid physio versus free rest');
} finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
