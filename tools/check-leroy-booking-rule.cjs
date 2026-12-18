const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  const story=await page.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true});s.f.didshow=true;
   showScreen('play');buildTimeline();
   const route=johnnyLaunchAftermath(s), bout=route.find(node=>node.t==='bout');
   s.q=route;s.qi=route.indexOf(bout);bout.entranced=true;
   show();finishTyping();
   const snapshot=structuredClone(s);
   const legacy=snapshot.q[snapshot.qi];legacy.opp='Leroy';legacy.b.storySpot='daybreakLeroy';legacy.b.phase=2;
   snapshot.q.splice(snapshot.qi,0,{t:'entrance-mic',key:'leroy',step:0,replies:[],maskBilling:false,ringBilling:true,ctx:legacy.ctx});
   const migrated=parseSave(JSON.stringify({v:SAVE_V,s:snapshot})).s;
   const replaced=migrated.q.find(node=>node.t==='bout');
   return {booked:bout.opp,finish:bout.b.finish,live:$('rname').textContent,story:route.filter(node=>node.t==='line').map(n=>n.txt).join(' '),
     saved:replaced.opp,savedPhase:replaced.b.phase,next:migrated.q[migrated.qi].t};
  });
  assert.deepEqual([story.booked,story.finish,story.live,story.saved,story.savedPhase,story.next],
    ['Lucky Lachlan','win','Lucky Lachlan','Lucky Lachlan',0,'line']);
  assert.match(story.story,/handed the running sheet to Leroy/);

  const repeat=await page.evaluate(()=>{
   const rows=[];
   for(const [player,rival] of [['leroy','bushido'],['leroy','merc'],['merc','leroy'],['bushido','leroy']]){
    const run=newKayfabe(player,5);kayfabeAngle(run,'focus');kayfabeBell(run);run.active.opponent=rival;
    const handled=kayfabeCall(run,'hold');const record=kayfabeFinish(run,true);
    kayfabeSave(run);const loaded=kayfabeRead();const card=kayfabeCard(loaded);
    rows.push({handled,record,length:run.results.length,phase:loaded.phase,legal:kayfabeLegalOpponent(player,card.opponent)});
   }
   return rows;
  });
  assert.deepEqual(repeat,Array(4).fill({handled:false,record:false,length:0,phase:'card',legal:true}));
  assert.deepEqual(errors,[]);
  console.log('Daybreak live billing and legacy queue, both sides of each blocked Kayfabe pairing, old in-flight save, no credited win.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
