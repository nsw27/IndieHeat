const assert = require('node:assert/strict');
const {chromium} = require('playwright');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  try {
    for(const [width,height] of [[1920,1080],[1366,768],[1024,576],[390,844],[844,390]]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      const errors=[]; page.on('pageerror',e=>errors.push(e.message));
      await page.goto(process.env.GAME_URL || 'http://127.0.0.1:8926/?fast=1');
      await page.evaluate(()=>{
        s=freshState();s.name='Andrew';s.ringName='Bushido';s.babyfaceNamed=true;s.bod=20;
        buildTimeline();
        const it=makeBout({opp:'Gabe Ward',caller:'veteran',finish:'loss',venue:'pcyc',ctx:{loc:'Kestrel Youth Hall',bg:'show'}});
        Object.assign(it.b,{phase:2,position:'corner',wind:4,heat:5,trust:4,flare:'back',sixBeat:true,prep:{drilled:true}});
        s.q=[it];s.qi=0;show();
      });
      const cuts=await page.locator('#choices .choice-btn[data-tactic]').evaluateAll(buttons=>buttons.filter(button=>{
        const rect=button.getBoundingClientRect(), t=button.querySelector('.bout-action-copy').getBoundingClientRect();
        return t.top < rect.top || t.bottom > rect.bottom || t.right > rect.right;
      }).map(button=>button.innerText));
      assert.deepEqual(cuts,[],width+'x'+height+' clipped options');
      assert.equal(await page.locator('#choices .choice-btn[data-tactic]').count(),5);
      const results=await page.evaluate(async()=>{
        const it=s.q[0], original=structuredClone(it.b), stats={};
        for(const move of ['flash','slam','trained','wait-crowd','audible']) {
          const b=structuredClone(original);
          if (!wrestleBeat(b,move)) throw Error('Missing '+move);
          stats[move]=[b.wind,b.heat,b.wear,matchCrowdAppeal(b,{won:false}),!!b.last.holdPhase];
        }
        it.b.phase=4;
        it.b.last={move:'give-two',motion:'near-you',text:'You kick out at two.',heatBefore:4,trustBefore:3};
        renderBout(it,true);
        const immediate=$('boutArt').dataset.resultPose;
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        const grounded=getComputedStyle($('boutYou')).display==='none' &&
          +$('boutGroundContact').getAttribute('cy') < +$('boutResultArt').getAttribute('y') + +$('boutResultArt').getAttribute('height') &&
          $('boutGroundContact').getAttribute('visibility')==='visible';
        const href=$('boutResultArt').getAttribute('href'), pic=new Image();pic.src=href;await pic.decode();
        const old={...s,log:[{stage:3,loc:'Kestrel',t:'Loss by pinfall vs Gabe Ward'}]};
        const previous=lastSinglesOpponent(old), oldFace=opponentArtwork(previous);
        const next=Array.from({length:20},()=>chooseFreshOpponent([...OPPS,'Gabe Ward'],previous));
        return {stats,immediate,grounded,previous,next,uniqueArt:next.every(n=>opponentArtwork(n)!==oldFace)};
      });
      assert.deepEqual(results.stats.flash,[3,6,0,3,false]);
      assert.deepEqual(results.stats.slam,[1,6,1,4,false]);
      assert.deepEqual(results.stats.trained,[5,6,0,3,false]);
      assert.deepEqual(results.stats['wait-crowd'],[5,3,0,1,true]);
      assert.deepEqual(results.stats.audible,[6,4,0,2,true]);
      assert.equal(results.immediate,'result-loss');
      assert.ok(results.grounded);
      assert.equal(results.previous,'Gabe Ward');
      assert.ok(results.uniqueArt && !results.next.includes('Gabe Ward'));
      const authored=await page.evaluate(()=>{
        s=freshState();s.name='Andrew';s.ringName='Bushido';s.babyfaceNamed=true;buildTimeline();
        s.scene=story.findIndex(sc=>sc.loc==='The Plan');s.stageSeen=story[s.scene].stage;
        s.step=story[s.scene].steps.findIndex(st=>st.bout==='debut');show();
        const it=s.q[s.qi];it.b.phase=3;it.b.position='centre';it.b.wind=4;it.b.trust=3;
        wrestleBeat(it.b,'booked');
        return [it.opp, it.b.last.text, opponentArtwork(it.opp)!==opponentArtwork('The Veteran')];
      });
      assert.equal(authored[0],'Gabe Ward');assert.match(authored[1],/never agreed on the final move/);assert.ok(authored[2]);
      assert.deepEqual(errors,[]);
      console.log(width+'x'+height+': five full choice boxes, distinct outcomes, correct art through the count, fresh opponents and coherent Kestrel finish.');
      await page.close();
    }
  }finally{ await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
