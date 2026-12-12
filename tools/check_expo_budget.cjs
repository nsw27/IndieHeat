const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  try {
    for (const viewport of [{width:1366,height:768},{width:390,height:844}]) {
      const page=await browser.newPage({viewport,reducedMotion:'reduce'});
      page.on('pageerror',e=>console.error(e));
      await page.goto(process.env.GAME_URL || 'http://127.0.0.1:8931/?fast=1');
      const seed=async(mon,bod)=>page.evaluate(({mon,bod})=>{
        s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,mon,bod});
        s.scene=story.findIndex(sc=>sc.loc==='Art & Comic Expo'); s.step=3; s.stageSeen=story[s.scene].stage;
        buildTimeline();updateBars();show();
      },{mon,bod});
      const choose=regex=>page.getByRole('button',{name:regex});
      const next=async()=>choose(/^Continue$/).click();
      const entrance=async({reload=false}={})=>{
        assert.equal(await page.locator('body').getAttribute('data-scene'),'expoCrowd');
        const panel=page.locator('#momentPanel img');
        assert.match(await panel.getAttribute('alt'),/ring.*packed convention/);
        const image=await panel.getAttribute('src');
        assert.ok(image.endsWith('expo-ring-crowd.webp') || image.startsWith('data:image/webp;'));
        await panel.evaluate(img=>img.decode());
        assert.match(await page.locator('#dialogue').innerText(),/gap between two stalls/);
        await next();
        assert.match(await page.locator('#dialogue').innerText(),/forget every move/);
        if(reload){
          await resume();
          assert.match(await page.locator('#dialogue').innerText(),/forget every move/);
        }
        await next();
        assert.match(await page.locator('#dialogue').innerText(),/Your music finally cuts through/);
        await next();
        assert.ok(await page.locator('#ringBoard').isVisible());
        assert.ok(await page.locator('#momentPanel').isHidden());
      };
      const view=()=>page.evaluate(()=>[s.mon,s.bod,s.q?.[s.qi]?.b?.wind??null]);
      const resume=async()=>{ await page.reload(); await next(); };
      const expectExpoImpacts=async (setup, cash,body)=>{
        const card=choose(/Take overtime/);
        assert.match(await card.locator('.choice-preview').innerText(),setup);
        assert.deepEqual(await card.locator('[data-impact="gain"]').allTextContents(),['+$'+cash+' Cash','+7 Rep']);
        assert.deepEqual(await card.locator('[data-impact="cost"]').allTextContents(),['−$50 Parking','−'+body+' Body']);
      };
      await seed(40,19);
      assert.ok(await choose(/Pay for parking/).isDisabled());
      await expectExpoImpacts(/One extra client session/,32,3);
      await choose(/Take overtime/).click();
      assert.equal(await page.locator('body').getAttribute('data-scene'),'dayJob');
      await resume();
      assert.deepEqual(await view(),[40,19,null]);
      await next();
      assert.equal(await page.locator('body').getAttribute('data-scene'),'road');
      await next();
      assert.deepEqual(await view(),[22,16,null]);
      await resume();
      assert.deepEqual(await view(),[22,16,null]); // don't pay overtime or parking twice
      await next(); await entrance({reload:true});
      assert.deepEqual(await view(),[22,16,2]);
      assert.match(await page.locator('#prepStatus').innerText(),/Tired from shifts/);
      await resume();
      assert.deepEqual(await view(),[22,16,2]);
      const carry=await page.evaluate(()=>{
        const it=s.q[s.qi];it.b.wear=2;
        it.b.heat=5;
        s.q=finishBout(it,{won:false,rep:3});s.qi=0;renderQ();
        const high={crowd:s.f.expoHeldCrowd,photo:/queue to meet you/.test(s.q[0].txt),appeal:s.q[0].e.ca,place:document.body.dataset.scene,stage:s.q[1].ctx.place};
        it.b.heat=2;
        const quiet=finishBout(it,{won:false,rep:3});
        const low={crowd:s.f.expoHeldCrowd,kids:/kids at the rail don’t/.test(quiet[0].txt),appeal:quiet[0].e.ca};
        const after=s.bod;
        closeMonth();openMonth();
        return {after,carry:s.bod,callback:attendedExpo(s),base:storyBaseStamina(s.bod),high,low};
      });
      assert.deepEqual(carry,{after:12,carry:12,callback:true,base:3,high:{crowd:true,photo:true,appeal:4,place:'expoCrowd',stage:'Larkhaven · Crew table after the match'},low:{crowd:false,kids:true,appeal:1}});
      await seed(65,48);
      assert.equal(await choose(/Take overtime/).count(),0);
      await choose(/^Pay for parking/).click();await next();await next();await entrance();
      assert.deepEqual(await view(),[15,48,5]);
      await seed(0,28);
      await expectExpoImpacts(/2 extra client sessions/,64,6);
      await choose(/Take overtime/).click();await next();await next();await next();await entrance();
      assert.deepEqual(await view(),[14,22,2]);
      await seed(40,19);
      await choose(/Skip this date/).click();
      assert.deepEqual(await view(),[40,22,null]);
      assert.equal(await page.evaluate(()=>attendedExpo(s)),false);
      const amounts=await page.evaluate(()=>{
        s=freshState();s.bod=24;openMonth();
        const a=storyRoutineChoice('weights',0);
        applyEffects(a.e);
        const bodyAfterWeights=s.bod, stamina=storyBaseStamina(s.bod);
        const ring=storyRoutineChoice('gym',0);
        s.injuries.back=10;
        const damaged=storyRoutineChoice('weights',0);
        const worked=genGap('work',0)[0].e;
        return [a.light,a.e,bodyAfterWeights,stamina,ring.e,damaged.e,worked.bod,worked.mon];
      });
      assert.deepEqual(amounts.slice(0,-1),[true,{mon:-10,bod:1},25,4,{mon:-10,bod:-1},{mon:-10,bod:0},-2]);
      assert.ok(amounts.at(-1)>=56);
      console.log(viewport.width+'px: direct, overtime, broke and skip routes; mid-route resume, ledger, retained Body and illustrated entrance, noise cue, crowd payoff and distinct week activities pass.');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
