const {previewMove,confirmMove,chooseMove}=require('./move-picker-test.cjs');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height,alt] of [[1366,768,false],[1024,576,true]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:alt?'reduce':'no-preference'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(13000);
   await p.goto(url);
   const seed=(mode,gate)=>p.evaluate(({mode,alt,gate})=>{
    s=freshState();const stage=gate?3:5;Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,stageSeen:stage,bod:82,mon:110});
    s.scene=story.findIndex(sc=>sc.stage===stage);
    if(mode==='tag' && gate) {
      const row=firstTagOrigin().find(row=>row.t==='bout');
      row.b.phase=3;row.b.heat=3;return boutOptions(row.b).map(row=>row[0]);
    }
    const match=makeBout({opp:({tag:'Ternhaven Challengers',shane:'Shane Danger',declan:'Cleric Declan',crowd:'Tex Wilde'})[mode],
      caller:mode==='shane'?'showboat':'veteran', finish:alt?'loss':'win',venue:mode==='declan'?'interstate':mode==='crowd'?'country':mode==='tag'?'widebay':'bcw',
      w:1,ctx:{loc:'Playtest hall',place:'In the ring',bg:'hall'}});
    Object.assign(match.b,{phase:mode==='tag'?3:mode==='declan'?1:2,wind:4,heat:3,trust:2,ring:'standard',position:'centre',format:'feature'});
    if(mode==='tag') {
      startTag(match.b,3,'steady',null);
      match.b.tag.legal=alt?'johnny':'you';
    }
    if(mode==='declan' && !alt)match.b.storySpot='ash';
    // Keep this suite covering earlier saves without the live reads.
    if(mode==='shane'||mode==='declan')delete match.b.liveRingTactics;
    if(!validBout(match))throw new Error('Illegal test match: '+mode);
    s.q=[match];s.qi=0;showScreen('play');updateBars();buildTimeline();renderQ();finishTyping();save();
    return boutOptions(match.b).map(row=>row[0]);
   },{mode,alt,gate});
   const move=k=>p.locator('button[data-move="'+k+'"]');
   async function click(button){
    const key=await button.getAttribute('data-move');
    await previewMove(p,key);
    const r=await p.locator('#choices .move-slide-confirm').boundingBox();assert.ok(r&&r.y>=0&&r.y+r.height<=height+1);
    await confirmMove(p);await p.evaluate(()=>finishTyping());
   }
   const values=()=>p.evaluate(()=>{const b=s.q[s.qi].b;return [b.heat,b.wind,b.trust,b.wear,b.phase,b.last?.result?.won??null,!!parseSave(localStorage.getItem(SAVE_KEY))]});
   assert.ok(!(await seed('tag',true)).includes('pair-near-save'));
   assert.ok((await seed('tag')).includes('pair-near-save'));
   const side=alt?'johnny':'you';
   await click(move('pair-near-save'));
   await p.waitForFunction(()=>$('pinCount').dataset.beat==='2' && $('boutArt').dataset.coverScene==='near');
   await p.waitForFunction(()=>$('boutArt').dataset.tagSave==='break' && !$('ringCoverRelease').hidden);
   assert.equal(await p.locator('#ringCoverRelease').textContent(),'SAVE AT TWO!');
   assert.ok((await p.locator('#coverTagOpponent').getAttribute('href')).includes('assets/wrestlers/'));
   const deal=p.getByRole('button',{name:/^Deal with their corner/});
   await click(deal);
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.tag.legal),side);
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.last),null);
   await p.reload();await p.locator('#contBtn').click();await p.evaluate(()=>finishTyping());
   assert.equal(await move('pair-near-save').count(),0);
   await click(move(alt?'pair-bait-save':'pair-screen-save'));
   await p.waitForFunction(alt=>$('boutArt').dataset.tagSave===(alt?'bait':'screen'),alt);
   await p.waitForFunction(()=>$('pinCount').dataset.beat==='3');
   assert.deepEqual(await p.evaluate(()=>{const b=s.q[s.qi].b;return [b.tag.legal,b.tag.sync,b.tag.wind,b.heat,b.last.result.won,!!b.last.result.changedFinish,!!parseSave(localStorage.getItem(SAVE_KEY))]}),
    alt?['johnny',2,4,6,false,false,true]:['you',4,5,6,true,false,true]);
   console.log(width+'×'+height+': tag partner breaks at two, '+(alt?'bait':'screen')+' restores real three, and legal wrestler survives reload');

   await seed('shane',true);
   assert.equal(await move('shane-steal-focus').count(),0);
   await seed('shane');
   const choice=alt?'shane-feed-focus':'shane-steal-focus';
   assert.match(await p.locator('#matchPrompt').textContent(),/cups a hand/);
   await click(move(choice));
   assert.deepEqual(await values(),alt?[4,2,4,0,2,null,true]:[6,3,1,0,2,null,true]);
   assert.match(await p.locator('#exchangePanel blockquote').textContent(),alt?/Your turn/:/my bit/);
   await seed('declan');
   assert.match(await p.locator('#matchPrompt').textContent(),/same big finish/);
   await click(move(alt?'declan-yield-finish':'declan-read-finish'));
   assert.deepEqual(await values(),alt?[2,2,4,2,1,null,true]:[6,3,1,0,1,null,true]);
   console.log(width+'×'+height+': named Shane and Declan choices have different costs and reactions');

   await seed('crowd',true);
   assert.equal(await move('crowd-ride').count(),0);
   await seed('crowd');
   await p.waitForFunction(()=>$('crowdInsert').dataset.call==='kid-chant' && $('crowdInsert').querySelector('img').naturalWidth>=600);
   assert.match(await p.locator('#crowdInsert figcaption').textContent(),/Bushido!/);
   await click(move(alt?'crowd-breathe':'crowd-ride'));
   assert.deepEqual(await values(),alt?[1,6,2,0,2,null,true]:[6,3,2,0,2,null,true]);
   await click(p.getByRole('button',{name:alt?/^Call the comeback/:/^Next exchange/}));
   assert.equal(await move('crowd-ride').count(),0);
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.phase),alt?2:4);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': new kid chant artwork, '+(alt?'breathing costs the chant':'ride the chant to a comeback')+', and no repeat');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
