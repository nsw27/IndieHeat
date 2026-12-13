const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const url = process.env.GAME_URL || 'http://127.0.0.1:8768/';

(async () => {
  const browser = await chromium.launch({ executablePath:process.env.CHROMIUM || undefined, args:['--no-sandbox'] });
  try {
    for (const viewport of [{width:360,height:640}, {width:1366,height:768}]) {
      const page = await browser.newPage({ viewport, reducedMotion:'reduce' });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(url + '?fast');
      const dialogue = () => page.locator('#dialogue').textContent();
      const next = () => page.getByRole('button', {name:'Continue',exact:true}).click();
      const pick = name => page.getByRole('button', {name}).click();
      const seed = (loc, key, flags={}, money=220, stats={}) => page.evaluate(({loc,key,flags,money,stats}) => {
        s=freshState(); s.name='Alex West'; s.babyfaceNamed=true; s.mon=money;
        Object.assign(s,stats);
        Object.assign(s.f,flags);
        s.scene=story.findIndex(sc=>sc.loc===loc);
        const sc=story[s.scene];
        s.step=typeof key==='number' ? key : sc.steps.findIndex(st=>st.label===key);
        if(s.step<0) throw Error(loc+' '+key);
        s.stageSeen=sc.stage;
        showScreen('play'); updateBars(null); buildTimeline(); show();
      }, {loc,key,flags,money,stats});

      // Render actual choices from every active chapter, not an estimate of the cash gate.
      const blocked = await page.evaluate(() => {
        const blocked = [];
        const routes = [{},
          {trainingWork:true,missedKestrelShift:true,delayedTraining:true,recoveryStory:true},
          {paidFullCourse:true,paidFirstBlock:true,paidSecondBlock:true,trainingSix:true,
            earlyDebut:true,workedAsh:true,quietwin:true,johnnyTurn:true,madeDrop:true,heldBelt:true,
            fuelPromised:true,backedShane:true,builtLocals:true,hostBacked:true,lineHeld:true},
          {lateToBlock:true,tookBeltEarly:true,madeDrop:true,walked:true,fuelSatOut:true,disabledHost:true,
            didshow:true,charityCalled:true,limitedDates:true},
          {forcedRetirement:true,steppedAway:true}
        ];
        const starting = s;
        for(const f of routes) for(const cash of [-80,0,59,60,134,300,1500]) {
          s=freshState(); s.f={...f}; s.mon=cash; s.name='Alex';
          for (const [i,sc] of story.entries()) {
            s.scene=i; s.stageSeen=sc.stage;
            for (const [j,st] of sc.steps.entries()) {
              s.step=j;
              if (!st.choice || st.if && !st.if(s)) continue;
              renderChoice(st);
              if (!$('choices').querySelector('button:not(:disabled)')) blocked.push([sc.loc,st.label,cash]);
            }
          }
        }
        s=starting; return blocked;
      });
      assert.deepEqual(blocked, []);

      await seed('Moving North','Where you train',{},0);
      await pick(/Sit this week out/);
      assert.match(await dialogue(), /puts somebody else in your practice match/);
      await next();
      assert.match(await dialogue(),/Tara clears a strip of wall/);
      assert.equal(await page.evaluate(()=>s.mon),0);

      await seed('Ternhaven','Petrol money',{recoveryStory:true},55);
      assert.equal(await page.getByRole('button',{name:/Ask for their share before/}).isEnabled(),false);
      await pick(/Miss this card/);
      assert.match(await dialogue(),/booker fills your place/);
      assert.equal(await page.evaluate(()=>s.mon),55);
      await page.reload();
      await next(); // The existing save lands on the chosen result again.
      assert.match(await dialogue(),/booker fills your place/);
      await next();
      assert.match(await dialogue(),/Kip Rainer and Mara Holt/);
      await seed('The Locals',0,{fuelSatOut:true,selfPromoSeen:true});
      assert.match(await dialogue(),/missed one card/);

      await seed('The Split','Loyalty',{madeDrop:true,heldBelt:true});
      await pick(/Stay and finish/);
      assert.match(await dialogue(),/he’d work another card with you/);
      assert.deepEqual(await page.evaluate(()=>ownCardPlan(s).confirmed),['Connor']);
      await seed('The Split','Loyalty',{madeDrop:true,tookBeltEarly:true});
      await pick(/Stay and finish/);
      assert.match(await dialogue(),/as far as the handshake goes/);
      assert.deepEqual(await page.evaluate(()=>ownCardPlan(s).confirmed),[]);
      await seed('The Split','Loyalty',{madeDrop:true,heldBelt:true});
      await pick(/Walk with Robby/);
      assert.deepEqual(await page.evaluate(()=>ownCardPlan(s).confirmed),[]);

      await seed('Your Show Night','Show night',{showPath:true,charityCalled:true,builtLocals:true},160);
      assert.deepEqual(await page.evaluate(()=>ownCardPlan(s).confirmed),['Kip Rainer','Mara Holt']);
      await pick(/Run it\. Pay people/);
      assert.match(await dialogue(),/The wrestlers get their envelopes/);
      assert.doesNotMatch(await dialogue(),/cause gets its cheque/);
      assert.equal(await page.evaluate(()=>s.mon),45);

      await seed('The Host','The host',{showPath:true,hostBacked:true},0);
      await pick(/Keep him out of the dressing room/);
      assert.match(await dialogue(),/tell the door staff/);
      assert.equal(await page.evaluate(()=>s.mon),0);
      await seed('Your Show Night','Show night',{showPath:true,forcedRetirement:true,charityCalled:true},0);
      await pick(/Cancel before doors/);
      assert.match(await page.evaluate(()=>endingFor(s).title),/The Room Stays Dark/);
      assert.deepEqual(errors,[]);
      console.log(viewport.width+'×'+viewport.height+': all active choices across 5 route × 7 cash fixtures, 2 low-cash exits, recovery/resume, 3 Connor paths, earned local card, host, and retirement/cancellation outcome.');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
