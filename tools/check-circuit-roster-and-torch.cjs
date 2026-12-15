const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');

(async()=>{
 const c=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 const p=await c.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
 let errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
 await p.locator('#circuitBtn').click();
 assert.equal(await p.locator('#circuitRoster button').count(),4);
 assert.match(await p.locator('#circuitRosterProgress').textContent(),/3 of 14/);
 assert.doesNotMatch(await p.locator('#circuitRoster').textContent(),/Crimson Star|Rocco Steel/);
 const unlock=await p.evaluate(()=>{
   s=freshState();s.name='Andrew';
   const it=makeBout({opp:'Rocco Steel',caller:'bully',finish:'lose',venue:'bcw',w:0,ctx:{loc:'Redgum',place:'In the ring',bg:'show'}});
   const recap=finishBout(it,{won:false,rep:2});
   return [recap[0].txt,s.circuit??null,readCircuitUnlocks().has('rocco'),readCircuitUnlocks().has('crimson')];
 });
 assert.match(unlock[0],/Circuit unlock: Rocco Steel/);
 assert.deepEqual(unlock.slice(1),[null,true,false]);
 await p.reload();
 await p.locator('#circuitBtn').click();
 await p.locator('#circuitRoster [data-circuit-wrestler=rocco]').click();
 assert.equal(await p.locator('#circuitRoster [data-circuit-wrestler=rocco]').getAttribute('aria-pressed'),'true');
 if(process.env.CIRCUIT_SHOT)await p.screenshot({path:resolve(process.env.CIRCUIT_SHOT,'Indie-Heat-Circuit-roster.png')});
 await p.getByRole('button',{name:'Set name & start'}).click();
 assert.equal(await p.locator('#nameIn').inputValue(),'Rocco Steel');
 await p.locator('#nameIn').fill('Sam Vale');
 await p.locator('#ringNameIn').fill('The Freight Train');
 await p.locator('#beginBtn').click();
 assert.deepEqual(await p.evaluate(()=>[s.name,billedName(),s.circuit.wrestler]),['Sam Vale','The Freight Train','rocco']);
 assert.equal(await p.evaluate(()=>s.circuit.wrestler),'rocco');
 const slot=await p.evaluate(()=>{
   const saved=JSON.stringify({v:SAVE_V,s});const state=parseSave(saved).s;
   const legacy=JSON.parse(saved);delete legacy.s.circuit.wrestler;
   const malicious=JSON.parse(saved);malicious.s.circuit.wrestler='not-in-roster';
   let rejected=false;try{parseSave(JSON.stringify(malicious))}catch{rejected=true}
   return [state.circuit.wrestler,saveKey(state)===CIRCUIT_SAVE_KEY,bookingOpponentPool(s,'bcw').includes('Rocco Steel'),
     circuitWrestler(parseSave(JSON.stringify(legacy)).s),rejected];
 });
 assert.deepEqual(slot,['rocco',true,false,null,true]);
 await p.reload();
 await p.locator('#circuitBtn').click();
 await p.locator('#resumeCircuit').click();
 assert.deepEqual(await p.evaluate(()=>[billedName(),s.circuit.wrestler]),['The Freight Train','rocco']);
 assert.match(await p.locator('#portSvg img').getAttribute('src'),/bcw-brace\.png/);
 await p.evaluate(()=>{
   const it=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'win',venue:'bcw',w:0,ctx:{loc:'Redgum',place:'In the ring',bg:'show'}});
   s.mode='month';s.q=[it];s.qi=0;showScreen('play');show();finishTyping();
 });
 await p.waitForFunction(()=>document.querySelector('#boutArt').dataset.bushidoPose==='stance');
 assert.match(await p.locator('#bushidoStance').getAttribute('href'),/bcw-brace\.png/);
 assert.match(await p.locator('#portSvg img').getAttribute('src'),/bcw-brace\.png/);
 await p.evaluate(()=>renderResultPose('result-loss'));
 assert.match(await p.locator('#boutResultArt').getAttribute('href'),/downed\/bcw-brace\.webp/);
 await p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:5});
   s.scene=story.findIndex(row=>row.loc==='Crimson Star’s Big Swing');
   s.step=story[s.scene].steps.findIndex(row=>row.ctx?.bg==='crimsonCurtainCall');
   s.f={...s.f,tnt:true,publicMatchWorked:true};
   showScreen('play');show();finishTyping();
 });
 await p.waitForFunction(()=>document.querySelector('#momentPanel img').naturalWidth>0);
 assert.match(await p.locator('#momentPanel img').getAttribute('src'),/crimson-curtain-call\.webp/);
 const torch=await p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:5,bod:80});
   const sc=story.findIndex(row=>row.loc==='Crimson Star’s Big Swing');
   const step=story[sc].steps.findIndex(row=>row.bout==='torch');
   s.scene=sc;s.step=step;s.f={...s.f,tnt:true,publicMatchWorked:true,torchBooked:true};s.q=null;s.qi=0;
   showScreen('play');show();finishTyping();
   const it=s.q[s.qi+1];return [it.opp,it.b.storySpot,it.b.finish,validBout(it),s.circuit??null,story[sc].steps.some(row=>row.bout==='internationalTitle')];
 });
 assert.deepEqual(torch,['Crimson Star','torch','win',true,null,true]);
 const panel=p.locator('.entrance-mic-card');
 await panel.getByRole('button',{name:'Step through the ropes'}).click();
 assert.match(await panel.locator('blockquote').textContent(),/first day/);
 assert.equal(await panel.locator('.mic-portrait[data-side=rival] figcaption').textContent(),'Crimson Star');
 if(process.env.CIRCUIT_SHOT){
   await panel.locator('.mic-portrait img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
   await p.screenshot({path:resolve(process.env.CIRCUIT_SHOT,'Indie-Heat-Crimson-Promo.png')});
 }
 for(const key of ['snap','fans','work']){
   const c=panel.locator('[data-entrance-answer="'+key+'"]');
   const line=await c.locator('small').textContent();
   await c.click();
   if(key==='snap'){
     assert.match(await panel.locator('blockquote').textContent(),/wouldn’t change a damn thing, because this is where I belong!/);
     assert.equal(await panel.locator('.mic-portrait[data-side=rival]').getAttribute('data-expression'),'smirk');
     if(process.env.CIRCUIT_SHOT){
       await panel.locator('.mic-atlas img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
       await p.screenshot({path:resolve(process.env.CIRCUIT_SHOT,'Indie-Heat-Crimson-Belongs.png')});
     }
   }
   assert.equal(await panel.locator('blockquote').textContent(),line);
   assert.equal(await p.evaluate(()=>validState(parseSave(localStorage.getItem(SAVE_KEY)).s)),true);
   await panel.locator('[data-primary=cont]').click();
 }
 assert.deepEqual(await p.evaluate(()=>[s.q[s.qi].b.finish,s.q[s.qi].b.storySpot,s.f.liveMic_crimson,entranceMicKey(s.q[s.qi])]),['win','torch',true,'']);
 await p.waitForFunction(()=>document.querySelector('#oppGlow').dataset.ready==='true');
 assert.match(await p.locator('#oppGlow').getAttribute('href'),/crimson-star-ring\.webp/);
 if(process.env.CIRCUIT_SHOT){await p.waitForTimeout(250);await p.screenshot({path:resolve(process.env.CIRCUIT_SHOT,'Indie-Heat-Crimson-torch.png')});}
 const outcomes=await p.evaluate(()=>{
   const it=s.q[s.qi];Object.assign(it.b,{phase:2,wind:3,trust:4,heat:2});
   if(!wrestleBeat(it.b,'torch-reversal') || it.b.wind!==4 || it.b.heat!==4) throw Error('Reversal cue is missing or did not land');
   Object.assign(it.b,{phase:3,last:null});
   if(!wrestleBeat(it.b,'booked'))throw Error('Booked pin unavailable');
   const clean=finishBout(it,it.b.last.result);
   s.q=[clean[1]];s.qi=0;showScreen('play');show();finishTyping();
   delete s.f.torchPassed;const fallen=finishBout(it,{won:false,rep:-1,fumbled:true});
   window.showRoughTorch=()=>{s.q=[fallen[1]];s.qi=0;showScreen('play');show();finishTyping();};
   const walked=finishBout(it,{won:false,rep:-1,method:'countout'});
   if (walked.length!==1 || !walked[0].txt.includes('counts you out')) throw Error('A walkout must not show an in-ring panel');
   return [clean[0].txt,clean[1].txt,fallen[0].txt,!!s.f.torchPassed,s.f.internationalChampion??false,preloadOpponentDown('assets/wrestlers/crimson-star-ring.webp')?.key,clean[1].ctx.bg,fallen[1].ctx.bg];
 });
 assert.match(outcomes[0],/holds it up himself/);assert.match(outcomes[0],/Circuit unlock: Crimson Star/);assert.match(outcomes[1],/next one’s yours to call/);
 assert.match(outcomes[2],/rests a hand on your shoulder/);assert.deepEqual(outcomes.slice(3),[false,false,'crimson-star','crimsonHandRaise','crimsonQuietFinish']);
 await p.waitForFunction(()=>document.querySelector('#momentPanel img').naturalWidth>0);
 assert.match(await p.locator('#momentPanel img').getAttribute('src'),/crimson-hand-raise\.webp/);
 for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   await p.setViewportSize({width,height});
   const panel=await p.locator('#momentPanel').boundingBox();
   assert.ok(panel && panel.height>=85 && panel.x>=0 && panel.x+panel.width<=width+1);
   assert.equal(await p.locator('#momentPanel img').evaluate(el=>getComputedStyle(el).objectFit),'contain');
   if(process.env.CIRCUIT_SHOT && width===1366)await p.screenshot({path:resolve(process.env.CIRCUIT_SHOT,'Indie-Heat-Crimson-hand-raise.png')});
 }
 await p.evaluate(()=>showRoughTorch());
 await p.locator('#momentPanel img').evaluate(el=>el.decode());
 assert.match(await p.locator('#momentPanel img').getAttribute('src'),/crimson-quiet-finish\.webp/);
 assert.equal(await p.locator('#momentPanel figcaption').textContent(),'A word from Crimson');
 for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   await p.setViewportSize({width,height});
   const box=await p.locator('#momentPanel').boundingBox();
   const next=await p.getByRole('button',{name:'Continue',exact:true}).filter({visible:true}).boundingBox();
   assert.ok(box && box.height>=85 && box.x>=0 && box.x+box.width<=width+1);
   assert.ok(next && next.y+next.height<=height+1);
   if(process.env.CIRCUIT_SHOT && width===1366)await p.screenshot({path:resolve(process.env.CIRCUIT_SHOT,'Indie-Heat-Crimson-rough-finish.png')});
 }
 await p.reload();
 await p.locator('#circuitBtn').click();
 assert.equal(await p.locator('[data-circuit-wrestler=crimson]').count(),1);
 const migrated=await p.evaluate(()=>{
   const old=freshState();old.log=[{t:'Loss by pinfall vs Connor',stage:3,loc:'Local hall'}];old.f.foundingTagChampions=true;
   return [readCircuitUnlocks(old).has('connor'),readCircuitUnlocks(old).has('robby'), readCircuitUnlocks(old).has('duke')];
 });
 assert.deepEqual(migrated,[true,true,false]);
 await p.setViewportSize({width:1024,height:576});
 await p.reload();
 await p.evaluate(()=>{
   const all=new Set(Object.keys(CIRCUIT_ROSTER));storeCircuitUnlocks(all);openCircuitMenu();
 });
 await p.waitForFunction(()=>document.querySelector('#startCircuit').getBoundingClientRect().bottom<=innerHeight);
 const fit=await p.locator('#startCircuit').boundingBox();
 assert.ok(fit && fit.y+fit.height <= 576,'Start button is below the window');
 await p.locator('[data-circuit-wrestler=bull]').click();
 await p.locator('#startCircuit').click();
 assert.equal(await p.locator('#nameIn').inputValue(),'Brayden “The Bull” Hart');
 await p.locator('#nameBack').click();
 assert.equal(await p.evaluate(()=>billedName(loadSave(CIRCUIT_SAVE_KEY))),'The Freight Train');
 assert.deepEqual(errs,[]);
 console.log('Circuit chooser, separate save/migration, selected art and no mirror match passed. Torch exhibition loads Crimson’s art, preserves the title route, and pays off only on a clean booked finish.');
 }finally{await c.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
