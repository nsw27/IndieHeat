const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const [width,height,circuit,legal] of [[1366,768,false,'you'],[1280,480,true,'johnny']]){
   const page=await browser.newPage({viewport:{width,height}}),errors=[];
   page.setDefaultTimeout(10000);page.on('pageerror',err=>errors.push(err.message));
   await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href).replace(/\?.*$/,''));
   const proof=await page.evaluate(({circuit,legal})=>{
    if(circuit){startCircuitRun('Sam','Test Wrestler','bushido');s.mode='month';}
    else{s=freshState();Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(sc=>sc.stage===4),step:0});}
    showScreen('play');buildTimeline();
    const fixture=(patch={})=>{
     const it=makeBout({opp:'Tex Wilde',caller:'veteran',venue:'bcw',finish:'loss',ctx:{loc:'Match night',place:'In the ring',bg:'hall'}});
     Object.assign(it.b,{phase:5,heat:3,wind:legal==='you'?0:4,trust:2,sixBeat:true,ring:'standard',
       position:'corner',production:'local',careerAccess:{condition:82,body:true,crowd:true,rep:true,restricted:false}});
     startTag(it.b,1,'steady',null);Object.assign(it.b.tag,{legal,wind:legal==='johnny'?0:4,...patch});
     it.entranced=true;
     return it;
    };
    const move=(b,key)=>{if(!wrestleBeat(b,key,{random:()=>.99}))throw Error('Could not play '+key);};
    const next=b=>{b.phase=nextBoutPhase(b);b.last=null;};
    const raw=fixture().b;move(raw,'pair-hope-bait');next(raw);
    const noSignal=boutOptions(raw).some(([key])=>key==='pair-corner-slip');
    const spent=fixture().b;move(spent,'pair-hope-signal');next(spent);
    if(legal==='you')spent.tag.wind=0;else spent.wind=0;
    const exhausted=boutOptions(spent,{includeLocked:true}).find(([key])=>key==='pair-corner-slip')[2];
    const alternate=fixture().b;move(alternate,'pair-hope-signal');next(alternate);
    move(alternate,'pair-cutoff-ground');
    const resolved=fixture().b;move(resolved,'pair-hope-signal');next(resolved);
    const forecast=matchChoiceReadout(resolved,'pair-corner-slip');
    const snapshot=[resolved.wind,resolved.tag.wind,resolved.heat,resolved.wear];
    move(resolved,'pair-corner-slip');
    const deltas=[resolved.wind-snapshot[0],resolved.tag.wind-snapshot[1],resolved.heat-snapshot[2],resolved.wear-snapshot[3]];
    const it=fixture();s.q=[it];s.qi=0;busy=false;show();finishTyping();
    return {noSignal,exhausted,alternate:!!alternate.tag.cornerCue,
      resolved:[!!resolved.tag.cornerCue,resolved.tag.legal,resolved.tag.lane,resolved.finish],deltas,
      forecast:[forecast.next,forecast.impacts.map(x=>[x.name,x.value])]};
   },{circuit,legal});
   assert.equal(proof.noSignal,false);assert.equal(proof.alternate,false);
   assert.match(proof.exhausted[0],/Stamina 0\/1/);
   assert.deepEqual(proof.resolved,[false,legal,true,'loss']);
   assert.deepEqual(proof.deltas,legal==='you'?[0,-1,1,0]:[-1,0,1,0]);
   assert.equal(proof.forecast[0],'tag-lane-open');
   assert.ok(proof.forecast[1].some(([n,v])=>n===(legal==='you'?'Robby Stamina':'Stamina')&&v===-1));
   const choose=async key=>{
    const selector='#choices button[data-move='+key+']';
    const paged=await page.evaluate(selector=>{
     const deck=$('choices').querySelector('.match-call-pages');
     if(deck)deck.reveal(document.querySelector(selector));
     return !!deck;
    },selector);
    await page.locator(paged?'#choices .move-slide-confirm':selector).click();
   };
   const cont=()=>page.locator('#choices [data-primary=cont]').click();
   await choose('pair-hope-signal');await cont();
   await page.waitForFunction(()=>s.q?.[s.qi]?.b?.phase===6);
   await page.evaluate(()=>{
     if(!save())throw Error('Save failed');
     parseSave(readCareer(saveKey()));
   });
   await page.reload();
   if(circuit){await page.locator('#circuitBtn').click();await page.locator('#resumeCircuit').click();}
   else await page.locator('#contBtn').click();
   await page.waitForFunction(()=>s.q?.[s.qi]?.b?.tag?.cornerCue===true);
   await choose('pair-corner-slip');
   const ring=page.locator('#boutArt');
   assert.equal(await ring.getAttribute('data-sprite-beat'),'tag-corner-slip');
   assert.equal(await ring.getAttribute('data-legal'),legal);
   assert.ok(await page.locator('#choices [data-primary=cont]').isDisabled());
   await cont();
   assert.deepEqual(await page.evaluate(()=>{const b=s.q[s.qi].b;return [b.phase,b.tag.lane,b.tag.legal,b.finish];}),[2,true,legal,'loss']);
   await choose('pair-hot');
   const plain=page.getByRole('button',{name:/Plain tag/i});
   assert.match(await plain.innerText(),/No Stamina cost/);
   await plain.click();
   await page.waitForFunction(()=>s.q[s.qi].b.last?.move==='pair-hot');
   assert.equal(await page.evaluate(()=>s.q[s.qi].b.tag.legal),legal==='you'?'johnny':'you');
   assert.deepEqual(errors,[]);
   await page.close();console.log(width+'×'+height+': tag signal survives reload, correct partner pays, and the next legal tag costs nothing.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
