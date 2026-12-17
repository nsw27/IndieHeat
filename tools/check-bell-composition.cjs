const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {mkdirSync}=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [width,height,opp,move] of [
   [1366,768,'Shane Danger','booked'],[1280,480,'Shane Danger','safe-singles'],
   [1024,576,'Gabe Ward','safe-singles'],[1920,1080,'Mister Clean','booked']
  ]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const preview=await p.evaluate(({opp,move})=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:3,scene:story.findIndex(r=>r.stage===3)});
    s.f.sheetLesson=true;s.f.missedKestrelShift=true;s.f.publicMatchWorked=true;
    const party=genOffers(4).offers.find(o=>o.carny==='party');
    showScreen('play');buildTimeline();updateBars();preloadMatchPoses();
    const ctx={loc:'Test bell',place:'Ringside',bg:'show'};
    const it=makeBout({opp,caller:opp==='Shane Danger'?'showboat':'veteran',finish:'loss',venue:'awf',w:0,ctx});
    Object.assign(it.b,{phase:3,wind:5,trust:3,heat:4,sixBeat:true,bushidoGear:true,production:'curfew'});
    s.q=[it];s.qi=0;renderQ();finishTyping();
    const read=matchChoiceReadout(it.b,move).curfew;
    const card=$('choices').querySelector('[data-move="'+move+'"]');
    const labels=card?.querySelector('.match-curfew-stake')?.textContent
      || $('choices').querySelector('.move-slide-card[aria-label="'+card?.getAttribute('aria-label')+'"] .match-curfew-stake')?.textContent;
    return {read,labels,party:party?.flav};
   },{opp,move});
   const meets=move==='safe-singles';
   assert.equal(preview.read,meets?'met':'missed');
   assert.equal(preview.labels,meets?'Meets curfew':'Misses curfew');
   assert.match(preview.party,/heard you’d been working local shows/);
   await p.waitForTimeout(890);
   await p.evaluate(move=>{
    const it=s.q[s.qi];
    if(!wrestleBeat(it.b,move))throw Error('Fixture could not work '+move);
    renderBout(it,true);
   },move);
   await p.waitForSelector('#pinCount[data-beat="3"]:visible');
   const invariant=()=>p.evaluate(()=>{
    const stage=$('boutArt').closest('.bout-stage');
    const bounds=stage.getBoundingClientRect();
    const contains=(r,outer=bounds)=>r.top>=outer.top-2&&r.bottom<=outer.bottom+2&&r.left>=outer.left-2&&r.right<=outer.right+2;
    const content=(node)=>node.scrollHeight<=node.clientHeight+2;
    const check=(css)=>{const n=document.querySelector(css);return !n||contains(n.getBoundingClientRect());};
    const cta=$('choices').querySelector('button');
    return {height:bounds.height,cover:$('boutArt').dataset.coverScene,
      dialogue:content($('dbox')),count:check('#pinCount[data-beat="3"]:not([hidden]) span:last-child'),
      finish:check('.finish-stamp'),cta:cta&&contains(cta.getBoundingClientRect(),new DOMRect(0,0,innerWidth,innerHeight)),
      art:['coverVictimArt','coverPressArt','coverRefArt'].every(id=>$(id).getAttribute('href')&&$(id).getBoundingClientRect().width>10)};
   });
   let v=await invariant();
   assert.ok(v.height>=145&&v.art&&v.count,JSON.stringify(v));
   await p.waitForSelector('#choices button[data-primary=cont]:enabled');
   await p.waitForTimeout(290);
   v=await invariant();
   assert.ok(v.height>=145&&v.art&&v.finish&&v.cta&&v.dialogue,JSON.stringify(v));
   const verdict=await p.evaluate(()=>{
    const it=s.q[s.qi];
    return [$('briefProgress').textContent,jobVerdict(it.b,it.b.last.result)];
   });
   assert.equal(verdict[0],meets?'Delivered':'Missed');
   assert.match(verdict[1],meets?/^Job done/:/request missed/);
   if(process.env.FINISH_SHOTS && width>=1280 && width<1920){
    mkdirSync(process.env.FINISH_SHOTS,{recursive:true});await p.screenshot({path:process.env.FINISH_SHOTS+'/'+width+'x'+height+'.png'});
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+' '+opp+': '+Math.round(v.height)+'px ring, visible paired pin/count and receipt, '+verdict.join(' / '));
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
