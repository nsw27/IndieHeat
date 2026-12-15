const assert=require('node:assert/strict');
const {existsSync}=require('node:fs');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  const page=await browser.newPage();
  await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
  const report=await page.evaluate(()=>{
   // The remaining explicitly billed Story opponents aren't in the rotating pool.
   const named=[...new Set([...Object.keys(OPP_CALLERS),...Object.values(STORY_PEOPLE).filter(p=>p.wrestler).map(p=>p.name),
    'Gabe Ward','Robby','Crimson Star','Brother Cade','Jet Palmer','Dean Crowe','Nico Voss','Mick “The Rig” Doyle'])].sort();
   const moments=Object.entries(MOMENTS).map(([scene,m])=>({scene,src:m.src}));
   const wrestlers=named.map(name=>{
    const stance=name==='Robby'?ROBBY_RING.ready:opponentArtwork(name);
    const style=npcStyleForStance(stance);
    const down=opponentDownKey(stance);
    return {name,stance,style:style||null,down:down||null,
      poseFiles:style?['cover','strike','slam'].map(p=>'assets/wrestlers/action/'+style+'-'+p+'.webp'):[]};
   });
   const circuit=Object.entries(CIRCUIT_ROSTER).filter(([key])=>key!=='original')
    .map(([key,v])=>({key,name:v.name,stance:circuitWrestlerStand(v),down:opponentDownKey(circuitWrestlerStand(v)),style:v.style||null}));
   return {chapterCount:new Set(story.map(s=>s.stage)).size,sceneCount:story.length,moments,wrestlers,circuit,
     kits:Object.entries(NPC_RING_STYLES).map(([key,v])=>[key,v.file]),
     downs:[...new Set(Object.values(OPPONENT_DOWN_BY_STANCE))]};
  });
  const files=new Set([...report.moments.map(m=>m.src),...report.wrestlers.flatMap(w=>[w.stance,...w.poseFiles]),
      ...report.circuit.map(w=>w.stance),...report.downs.map(key=>'assets/wrestlers/downed/'+key+'.webp')].filter(Boolean));
  const missing=[...files].filter(f=>!existsSync(resolve(__dirname,'..',f)));
  assert.deepEqual(missing,[],'No missing registered artwork');
  console.log(JSON.stringify(report,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
