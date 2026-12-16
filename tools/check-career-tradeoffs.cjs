const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   const normalized=await p.evaluate(()=>{
    const init=()=>{
      s=freshState();
      Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:65,mon:300,rp:12,ca:6,
        monthN:1,mode:'month',scene:story.findIndex(x=>x.stage===3),stageSeen:3});
      s.known.pcyc=true;s.f.hallMatchOnTape=true;
      const offer={id:'regular',v:'pcyc',name:'Kestrel',w:0};
      s.mo={n:1,wk:0,stage:3,offers:[offer],picked:[offer.id],played:0,cal:[{show:offer.id},{},{},{}]};
      const it=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'pcyc',w:0,
        ctx:{loc:'Kestrel',place:'The ring',bg:'show'}});
      Object.assign(it.b,{phase:1,format:'feature',production:'curfew',position:'centre',ring:'standard',
        wind:4,trust:1,heat:3});
      return it;
    };
    const replay=move=>{
      const it=init(), b=it.b;
      s.q=[it];s.qi=0;
      const preview=matchChoiceReadout(b,move);
      if(Object.keys(s.peers).length)throw Error('Preview changed the career');
      if(!wrestleBeat(b,move,{random:()=>.99}))throw Error('Could not make '+move);
      const delta=[b.heat-3,b.trust-1,b.wind-4,b.wear];
      if(parseSave(JSON.stringify({v:SAVE_V,s})).s.q[0].b.ringTrade!==b.ringTrade) throw Error('Mid-match choice did not survive the save');
      b.phase=3;b.position='centre';b.last=null;
      if(!wrestleBeat(b,'safe-singles'))throw Error('Could not keep the finish');
      const recap=finishBout(it,b.last.result)[0];
      const peer=s.peers[it.opp]||null;
      const stored=parseSave(JSON.stringify({v:SAVE_V,s})).s;
      const pool=bookingOpponentPool;bookingOpponentPool=()=>['Tex Wilde'];
      let next;
      try {next=genShow(0).find(row=>row.t==='call').bout.b.trust;}
      finally{bookingOpponentPool=pool;}
      return {delta,peer,next,kept:!b.last.result.won,recap:recap.txt,preview,
        saved:stored.peers[it.opp]||null};
    };
    const shared=replay('sell'),hero=replay('cutoff'),paced=replay('ropes');
    const party=move=>{
      const it=init(), b=it.b;b.carny='party';b.format='sprint';
      s.q=[it];s.qi=0;
      if(!wrestleBeat(b,move,{random:()=>.99}))throw Error('Could not make '+move);
      const phase=[b.heat-3,b.trust-1,b.wind-4,b.wear];
      b.phase=3;b.last=null;b.position='centre';wrestleBeat(b,'safe-singles');
      const recap=finishBout(it,b.last.result)[0];
      return {phase,goodwill:s.rel.pcyc,recap:recap.txt};
    };
    const gentle=party('party-gentle'),rough=party('party-big-bump');
    const it=init();s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
    return {shared,hero,paced,gentle,rough};
   });
   const {shared,hero,paced,gentle,rough}=normalized;
   assert.deepEqual(shared.delta,[1,2,-1,1]);
   assert.deepEqual(hero.delta,[2,-1,-1,1]);
   assert.deepEqual(paced.delta,[-1,0,2,0]);
   assert.deepEqual([shared.peer,hero.peer,paced.peer],['trusted','overruled',null]);
   assert.deepEqual([shared.next,hero.next,paced.next],[3,1,2]);
   assert.deepEqual([shared.saved,hero.saved],['trusted','overruled']);
   assert.ok([shared,hero,paced].every(r=>r.kept));
   assert.match(shared.recap,/If you face him again, you start at 3 Trust/);assert.match(hero.recap,/If you face him again, you start at 1 Trust/);
   assert.deepEqual(gentle.phase,[1,2,-1,0]);assert.deepEqual(rough.phase,[3,-1,-1,2]);
   assert.equal(gentle.goodwill,2);assert.equal(rough.goodwill,0);
   assert.match(gentle.recap,/Booker goodwill \+1/);assert.match(rough.recap,/Booker goodwill −1/);
   for(const [move,n] of [['sell',3],['cutoff',1]]){
    const card=p.locator('#choices button[data-move='+move+']');
    assert.match(await card.locator('.match-career-outlook').textContent(),new RegExp('If you face him again: starts at '+n+' Trust'));
    assert.equal(await card.locator('.bout-body-cost').textContent(),'−1 Body');
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': three Heat trades, actual next-match Trust, booked outcome, parent goodwill and card forecasts');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
