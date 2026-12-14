const a=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});try{
for(const [width,height] of [[1024,576],[390,844],[360,640]]){
 const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
 await p.goto(process.env.GAME_URL+'?fast');
 const findings=await p.evaluate(async()=>{
  await document.fonts.ready;
  const issues=[];
  const fit=(e,pane)=>{const r=e.getBoundingClientRect(),c=pane.getBoundingClientRect();return r.bottom<=Math.min(innerHeight,c.bottom)+1&&r.top>=Math.max(0,c.top)-1&&r.right<=innerWidth+1&&r.left>=-1;};
  const nextFrame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const seed=stage=>{const scene=story.findIndex(x=>x.stage===stage);s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:stage,scene,mon:500,bod:74,sk:20,ca:31,rp:35});showScreen('play');buildTimeline();};
  for(const stage of [6,7]){
   seed(stage);s.monthN=7;s.mode='board';
   const {offers}=genOffers(stage);
   s.mo={n:7,wk:0,stage,offers,picked:[],played:0,cal:[{},{},{},{}]};renderBoard();await nextFrame();
   const lock=$('lockBtn');
   if(!fit(lock,$('game')))issues.push('booking '+stage+' confirm');
   if(!offers.length)issues.push('no booking offers at '+stage);
  }
  for(const phase of [1,2,3,4,5,6])for(const wind of [1,5]){
   seed(5);const it=makeBout({opp:'Shane Danger',caller:'showboat',finish:'loss',venue:'bcw',ctx:{loc:'Redgum',place:'Ring',bg:'shed'}});
   Object.assign(it.b,{phase,heat:5,trust:3,wind,position:'centre',format:'feature'});
   s.q=[it];s.qi=0;show();finishTyping();await nextFrame();
   const pane=$('choices');
   const seen=new Set();
   for(let j=0;j<5;j++){
    const visible=[...pane.querySelectorAll('button[data-move]')].filter(e=>e.getClientRects().length);
    for(const e of visible){seen.add(e.dataset.move);if(!fit(e,pane))issues.push('phase '+phase+' stamina '+wind+' '+e.dataset.move);}
    const next=pane.querySelector('.match-call-pages button:last-child:not(:disabled)');
    if(!next||!next.getClientRects().length)break;
    next.click();await nextFrame();
   }
   if(seen.size!==pane.querySelectorAll('button[data-move]').length)issues.push('unreachable move at phase '+phase);
  }
  return issues;
 });
 console.log(width+'×'+height+': '+JSON.stringify(findings));a.deepEqual(findings,[]);await p.close();
}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
