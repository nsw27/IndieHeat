const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] });
  try {
    const game = process.env.GAME_URL || pathToFileURL(resolve(__dirname, '../index.html')).href;
    for (const [width,height] of [[1366,768],[390,844]]) {
      const page = await browser.newPage({ viewport:{width,height}, reducedMotion:'reduce' });
      const errors=[];page.on('pageerror', e => errors.push(e.message));
      await page.goto(game+'?fast');
      const result = await page.evaluate(() => {
        const init = () => {
          s=freshState();
          Object.assign(s,{name:'Alex',ringName:'Bushido',bod:70,mon:300,monthN:4,
            stageSeen:5,scene:story.findIndex(sc=>sc.stage===5),mode:'month'});
          s.mo={n:4,wk:0,stage:5,offers:[],picked:[],played:0,cal:[{},{},{},{}]};
        };
        init();
        const readiness = [[23,36,8],[24,35,8],[24,36,7],[24,36,8]].map(([ca,rp,sk])=>featureReady({...s,ca,rp,sk}));
        const runOffers = (ca,rp,sk) => {
          init();Object.assign(s,{ca,rp,sk});s.known.av=true;s.known.bcw=true;
          return genOffers(5,['bcw','av']).offers;
        };
        const low=runOffers(23,36,8), high=runOffers(24,36,8);
        const offer=high.find(o=>o.earnedFeature);
        s.mo.offers=high; s.mo.cal[offer.w].show=offer.id;
        const call=genShow(offer.w).find(it=>it.t==='call');
        const feature=call.bout.b, ctx=call.ctx;
        const startFormat=[feature.format,feature.earnedFeature];
        const play=(heat,trust,extra={})=>{
          init(); const it=makeBout({opp:'WAL Regular',caller:'veteran',finish:'loss',venue:'awf',ctx,w:0});
          Object.assign(it.b,{heat,trust,earnedFeature:true,format:'feature'});
          const recap=finishBout(it,{won:false,draw:false,rep:3,...extra})[0];
          return {rp:recap.e.rp,ca:recap.e.ca,bonus:recap.txt.includes('extra Rep and Crowd Appeal')};
        };
        const compare=play(5,3);
        const failed=[play(4,3),play(5,2),play(5,3,{fumbled:true})];
        // Check that the earned offer and the live match survive actual save validation.
        init(); s.mo.offers=high; s.mo.cal[offer.w].show=offer.id; s.mo.picked=[offer.id];
        s.q=[call]; s.qi=0; show(); save();
        const saveOK = !!parseSave(readCareer(SAVE_KEY))?.s.mo.offers.find(o=>o.earnedFeature);
        const training = [storyRoutineChoice('weights',0).e,storyRoutineChoice('gym',0).e,storyRoutineChoice('tape',0).e,storyRoutineChoice('promo',0).e];
        const bout=makeBout({opp:'WAL Regular',caller:'veteran',finish:'loss',venue:'awf',ctx,w:0});
        const sample = (body,trust,heat,phase,restricted=false) => Object.assign(structuredClone(bout.b),{
          phase, wind:3, trust, heat, format:'feature', careerAccess:matchStatAccess({body,crowd:25,rep:40,restricted})
        });
        const test = (b,key) => [boutOptions(b).some(([k])=>k===key),!!wrestleBeat(b,key,{random:()=>.9})];
        const checks = [
          test(sample(37,3,0,0),'rush'), test(sample(38,3,0,0),'rush'),
          test(sample(55,2,3,2),'slam'),test(sample(56,1,3,2),'slam'),test(sample(56,2,3,2,true),'slam'),
          test(sample(56,2,3,2),'slam'),test(sample(72,2,2,4),'take-two'),test(sample(72,2,3,4),'take-two'),
          test(sample(72,3,3,4),'take-two'),test(sample(40,0,0,0),'lock')
        ];
        const stamina = sample(60,2,3,2);stamina.wind=1;
        const risk=matchChoiceReadout(stamina,'slam').risk;
        bout.b=sample(51,1,3,2);s.q=[bout];s.qi=0;show();
        return {readiness,regular:low.length,locked:!low.some(o=>o.earnedFeature),
          feature:[high.filter(o=>o.earnedFeature).length,...startFormat], compare, failed, saveOK, training,checks,risk:!!risk};
      });
      assert.deepEqual(result.readiness,[false,false,false,true]);
      assert.ok(result.regular >= 1 && result.locked);
      assert.deepEqual(result.feature,[1,'feature',true]);
      assert.ok(result.compare.bonus && result.failed.every(out=>!out.bonus));
      assert.equal(result.compare.rp-result.failed[1].rp,2);
      assert.equal(result.compare.ca-result.failed[1].ca,2);
      assert.ok(result.saveOK);
      assert.equal(result.training[0].bod,8);
      assert.ok(result.training[1].mon<0 && result.training[1].bod<0 && result.training[1].sk>=2);
      assert.deepEqual(result.training.slice(2),[{sk:2},{ca:3}]);
      assert.deepEqual(result.checks,[false,true,false,false,false,true,false,false,true,true].map(v=>[v,v]));
      assert.ok(result.risk,'overreach remains available for a conditioned wrestler with Trust');
      assert.match(await page.locator('#matchJob').textContent(),/Big slam locked: Body 51\/56 · Trust 1\/2/);
      assert.equal(await page.locator('[data-move="slam"]').count(),0);
      assert.ok(await page.locator('[data-move="flash"]').isVisible());
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': earned booking, save, training, locked calls and clean-finish rewards passed');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
