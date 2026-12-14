// Audit the scene registry and the cut from match -> results -> ringside -> pay.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox']});
  try {
    const page=await browser.newPage({viewport:{width:1638,height:832},reducedMotion:'reduce'});
    await page.goto(process.env.GAME_URL || 'http://127.0.0.1:8874/?fast=1');
    const audit=await page.evaluate(()=>{
      s=freshState();s.name='Alex';s.babyfaceNamed=true;
      const registry=new Set([...Object.keys(SCENES),...Object.keys(PAINTED),...Object.keys(MOMENTS)]);
      let contexts=0;const unknown=[];
      const walk=(node,where)=>{
        if(!node||typeof node!=='object')return;
        if(node.bg && typeof node.bg==='string'){contexts++;if(!registry.has(node.bg))unknown.push([where,node.bg]);}
        if(node.plate && typeof node.plate==='string' && !registry.has(node.plate))unknown.push([where,node.plate]);
        for(const [k,v] of Object.entries(node))walk(v,where+'/'+k);
      };
      story.forEach((scene,i)=>{
        walk(scene,'scene '+i);
        for(const st of scene.steps) if(typeof st.ctx==='function') walk(st.ctx(s),'dynamic scene '+i);
      });
      openMonth();
      const weights=genGap('weights',0)[0];
      const ringTraining=genGap('gym',0)[0];
      const dayJob=genGap('work',0)[0];
      const checks={weights:weights.ctx.bg,ring:ringTraining.ctx.bg,work:dayJob.ctx.bg};
      const transitions=[];
      for(const drill of [false,true])for(const worn of [0,8]) {
        s=freshState(); s.name='Alex';s.babyfaceNamed=true;
        const ctx={loc:'Kestrel Youth Hall',place:'An hour before doors',bg:drill?'trainingYard':'loadIn'};
        const it=makeBout({opp:'The Veteran',caller:'veteran',finish:'loss',ctx,drill,venue:'awf'});
        it.b.wear=worn;if(worn)it.b.impactSite='back';
        const out=finishBout(it,{won:false,rep:0});
        transitions.push({drill,worn,first:out[0].ctx,
          ring:out.find(x=>x.ctx?.place?.startsWith('Ringside'))?.ctx.bg,
          pay:out.find(x=>x.t==='pay')?.ctx.bg,
          door:out.find(x=>x.t==='door')?.ctx.bg});
      }
      return {contexts,unknown,checks,transitions};
    });
    assert.ok(audit.contexts>50);
    assert.deepEqual(audit.unknown,[]);
    assert.match(audit.checks.weights,/^gym(Strong|Hurt)$/);
    assert.equal(audit.checks.ring,'trainingHall');
    assert.equal(audit.checks.work,'dayJob');
    for(const t of audit.transitions){
      assert.equal(t.first.bg,t.drill?'trainingYard':'backstage');
      if(!t.drill)assert.deepEqual([t.ring,t.pay,t.door],['walHall','backstage','hallLoadout']);
    }
    console.log(audit.contexts+' authored contexts resolve; weights, work, ring training, and all post-bell cuts verified.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
