const assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
try{
 const p=await browser.newPage({viewport:{width:1024,height:576},reducedMotion:'reduce'});
 await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
 await p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Tester',ringName:'Bushido',babyfaceNamed:true,bod:16,sk:5,rp:23,ca:7,stageSeen:4,scene:story.findIndex(sc=>sc.stage===4)});
   s.f.sheetLesson=true;
   const it=makeBout({opp:'Mister Clean',caller:'veteran',finish:'win',venue:'widebay',
    ctx:{loc:'A Kid’s Birthday Party',place:'Front lawn',bg:'partyLawn'}});
   Object.assign(it.b,{carny:'party',format:'sprint',ring:'tight',production:'curfew',heat:1,wind:3,trust:2});
   s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();save();
 });
 const state=()=>p.evaluate(()=>{
  const parsed=parseSave(localStorage.getItem(SAVE_KEY)).s,b=s.q[s.qi]?.b;
  return [b?.phase,b?.last?.move,parsed?.q?.[parsed?.qi]?.b?.phase,parsed?.q?.[parsed?.qi]?.b?.last?.move,b?.last?.result?.won];
 });
 const click=async id=>{
  const move=p.locator('#choices button[data-move='+id+']');
  const deck=p.locator('#choices .move-slide-next');
  if(await deck.count()){
   const panel=await move.evaluate(el=>document.querySelector('.match-call-pages').detailsFor(el).id);
   const button=p.locator('#choices .move-slide-confirm');
   for(let i=0;i<8&&await button.getAttribute('aria-describedby')!==panel;i++)await deck.click();
   assert.equal(await button.getAttribute('aria-describedby'),panel);await button.click();
  }else await move.click();
  await p.evaluate(()=>finishTyping());
 };
 for(const [phase,move] of [[0,'lock'],[1,'party-gentle'],[5,'lawn-hope-reach'],[6,'lawn-cut-breathe'],[2,'lawn-comeback'],[3,'safe-singles']]){
  assert.equal((await state())[0],phase);
  await click(move);
  assert.deepEqual((await state()).slice(0,4),[phase,move,phase,move]);
  if(phase===3){assert.equal((await state())[4],true);break;}
  if(phase===5){await p.reload();await p.locator('#contBtn').click();await p.evaluate(()=>finishTyping());
    assert.deepEqual((await state()).slice(0,4),[phase,move,phase,move]);}
  await p.locator('#choices button[data-primary=cont]').click();await p.evaluate(()=>finishTyping());
 }
 console.log('1024×576 full Mister Clean UI: six genuine choices, state saves on every result, restored during Hope, booked win kept.');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
