const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[1024,576]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url+'?fast');
   const setup=async (fields={})=>p.evaluate(fields=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,bod:70});
    s.scene=story.findIndex(sc=>sc.loc==='Crimson Star’s Big Swing');s.stageSeen=5;
    const it=makeBout({opp:'Cleric Declan',caller:'veteran',finish:'win',venue:'tntInter',
      ctx:{loc:'Crimson Star’s Big Swing',place:'Main event',bg:'convention'}});
    Object.assign(it.b,{phase:1,format:'feature',opponentStyle:'declan',wind:4,heat:4,trust:3,...fields});
    s.q=[it];s.qi=0;showScreen('play');updateBars();buildTimeline();renderQ();finishTyping();
    return {style:it.b.opponentStyle};
   },fields);
   const pick=key=>p.locator('#choices button[data-move="'+key+'"]').click();
   const dialogue=()=>p.locator('#dialogue').textContent();
   const prompt=()=>p.locator('#matchPrompt').textContent();
   const current=()=>p.evaluate(()=>{const b=s.q[s.qi].b;return {heat:b.heat,trust:b.trust,wear:b.wear,phase:b.phase,finish:b.finish};});
   assert.equal((await setup()).style,'declan');
   assert.match(await dialogue(),/open-hand chop/);
   assert.match(await prompt(),/open-hand chop/);
   assert.doesNotMatch(await dialogue(),/forearm/);
   await pick('sell');
   assert.match(await dialogue(),/sell the open-hand chop/);
   await setup({phase:5,wind:1,wear:2});
   const honest=p.locator('#choices button[data-move="squeeze-slow"]');
   const risky=p.locator('#choices button[data-move="squeeze-ok"]');
   assert.equal(await p.locator('#choices button[data-move]').first().getAttribute('data-move'),'squeeze-slow');
   assert.equal(await honest.getAttribute('data-tactic'),'safe');
   assert.equal(await risky.getAttribute('data-tactic'),'push');
   assert.match(await prompt(),/Squeeze twice/);
   assert.match(await risky.textContent(),/costs Body and Trust/);
   await honest.click();
   assert.deepEqual(await current(),{heat:3,trust:4,wear:2,phase:5,finish:'win'});
   await setup({phase:5,wind:3,wear:2});
   assert.equal(await p.locator('#choices button[data-move]').first().getAttribute('data-move'),'squeeze-ok');
   assert.equal(await risky.getAttribute('data-tactic'),'safe');
   await setup({phase:6,heat:6,storySpot:'torch'});
   const cutoff=p.locator('#choices button[data-move="cut-sell"]');
   assert.match(await cutoff.textContent(),/let the room breathe.*Leave room for your comeback/s);
   assert.doesNotMatch(await cutoff.textContent(),/Build Crowd/);
   await pick('cut-sell');
   assert.equal((await current()).heat,4);
   assert.match(await dialogue(),/roar falls to scattered claps/);
   await p.getByRole('button',{name:'Next exchange'}).click();
   assert.equal((await current()).phase,2);
   await pick('torch-reversal');
   assert.equal((await current()).heat,6);
   assert.equal((await current()).finish,'win');
   await setup({phase:6,heat:6});
   await pick('cut-rest');
   assert.equal((await current()).heat,3);
   await setup({phase:6,heat:5,drill:true,tutorial:true});
   await pick('cut-sell');
   assert.equal((await current()).heat,6,'Do not change the opening practice lesson');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': Declan’s cue, tired wrist check, late cutoff/comeback and original practice pacing');
   await p.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
