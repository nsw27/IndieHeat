const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height,rope] of [[1366,768,false],[1024,576,true]]) {
   const p=await browser.newPage({viewport:{width,height},reducedMotion:rope?'reduce':'no-preference'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url);
   await p.evaluate(rope=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,stageSeen:5,bod:85,mon:110});
    s.scene=story.findIndex(sc=>sc.stage===5);s.known.bcw=true;
    const it=makeBout({opp:'Cal Mercer',caller:'showboat',finish:rope?'loss':'win',format:'feature',venue:'bcw',w:1,ctx:{loc:'Redgum',place:'Featured singles',bg:'shed'}});
    Object.assign(it.b,{format:'feature',phase:4,wind:5,heat:3,trust:3,position:'centre',ring:'standard'});
    if(!validBout(it))throw new Error('Illegal test bout');
    if(boutOptions({...it.b,ropeRunEnabled:false}).some(m=>m[0]==='two-rope'))throw new Error('Feature leaked into opening');
    if(boutOptions({...it.b,careerAccess:{...it.b.careerAccess,restricted:true}}).some(m=>m[0]==='two-rope'))throw new Error('Feature leaked into restricted bout');
    s.q=[it];s.qi=0;
    showScreen('play');updateBars();buildTimeline();renderQ();finishTyping();save();
    window.seenCounts=[];
    const n=$('pinCount');
    new MutationObserver(()=>{if(!n.hidden&&n.dataset.beat)window.seenCounts.push(n.dataset.beat);})
      .observe(n,{attributes:true});
   },rope);
   const click=async l=>{
    await l.scrollIntoViewIfNeeded();
    const bounds=await l.boundingBox();
    assert.ok(bounds && bounds.y>=0 && bounds.y+bounds.height<=height+1);
    await l.click();
    await p.evaluate(()=>finishTyping());
   };
   const move=key=>p.locator('[data-move="'+key+'"]');
   const next=()=>p.getByRole('button',{name:/^Next exchange/});
   if(rope){
    await p.evaluate(()=>{const card=document.querySelector('[data-move="two-rope"]');if(card.hidden)document.querySelector('.match-call-pages').reveal(card);});
    const preview=await move('two-rope').innerText();
    assert.match(preview,/Crowd/);assert.match(preview,/Trust/);
    await click(move('two-rope'));
    await p.waitForFunction(()=>$('pinCount').dataset.beat==='2' && $('boutArt').dataset.coverScene==='near');
    await p.waitForFunction(()=>$('ringCoverRelease').dataset.release==='rope' && !$('ringCoverRelease').hidden);
    assert.match(await p.locator('#ringCoverRelease').textContent(),/ROPE BREAK/);
   }else{
    await click(move('take-two'));
    await click(p.getByRole('button',{name:'Start the count'}));
    await p.waitForFunction(()=>document.querySelector('.nearfall-beat[data-count="1"][data-live="true"]'));
    await p.keyboard.press('Space');
    await p.waitForFunction(()=>$('boutArt').dataset.coverTease==='true' && $('pinCount').dataset.beat==='2');
    await p.waitForFunction(()=>$('ringCoverRelease').dataset.release==='shoulder' && !$('ringCoverRelease').hidden);
    assert.match(await p.locator('#ringCoverRelease').textContent(),/SHOULDER UP/);
   }
   assert.deepEqual(await p.evaluate(()=>[...new Set(window.seenCounts)]),['1','2']);
   await next().waitFor();
   assert.deepEqual(await p.evaluate(()=>{const b=s.q[s.qi].b;return [b.wind,b.heat,b.trust,b.wear,b.position,b.last.result,!!parseSave(localStorage.getItem(SAVE_KEY))]}),
    rope?[4,5,2,0,'centre',null,true]:[3,6,3,1,'centre',null,true]);
   if(rope){
    await p.reload();await p.locator('#contBtn').click();await p.evaluate(()=>finishTyping());
    assert.match(await p.locator('#boutExchange').textContent(),/Rope break at two/);
   }
   await click(next());
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.phase),3);
   await click(move('safe-singles'));
   await p.waitForFunction(()=>$('pinCount').dataset.beat==='3' && !$('pinCount').hidden);
   assert.deepEqual(await p.evaluate(()=>{const b=s.q[s.qi].b;return [b.last.result.won,!!b.last.result.changedFinish]}),[!rope,false]);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': '+(rope?'rope save, actual cost, save/reload':'timed near fall and silent third-slap feint')+'; booked finish gets the only three');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
