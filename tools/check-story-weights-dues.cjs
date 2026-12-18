const A=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});try{
const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
await p.goto((process.env.GAME_URL||'http://127.0.0.1:8080/index.html')+'?fast=1',{waitUntil:'domcontentloaded'});
for(const [mon,settled,enabled] of [[10,true,true],[10,false,false],[100,false,true]]){
 await p.evaluate(([mon,settled])=>{
 s=freshState();const scene=story.findIndex(sc=>sc.stage===5);
 Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene,stageSeen:5,mode:'month',monthN:4,mon,bod:70,sk:9,rp:34,ca:14});
 s.f.sheetLesson=true;s.f.publicMatchWorked=true;s.f.paidInRing=true;s.known={tnt:true,awf:true,bcw:true};
 if(settled)s.f.gymSettledMonth=4;
 s.mo={n:4,wk:0,stage:5,offers:[],picked:[],played:1,cal:[{},{},{},{}]};
 busy=false;stopTyping();showScreen('play');resetPlayUI();buildTimeline();updateBars();
 s.q=[{t:'gap',w:0,ctx:{loc:'Your Week',place:'First week',bg:'home'}}];s.qi=0;renderQ();finishTyping();
 },[mon,settled]);
 const card=p.locator('#acts button[data-k=weights]'); A.equal(await card.isEnabled(),enabled);
 A.match(await card.innerText(),settled?/No new gym dues/:enabled?/Starts \$50\/month dues/:/Short by \$40/);
 if(settled){await card.click();await p.evaluate(()=>finishTyping());
 A.deepEqual(await p.evaluate(()=>[s.mon,s.bod,gymDues()]),[10,78,0]);}
}
console.log('PASS: actual Story planner agrees with settled, unaffordable, and new due memberships');
} finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
