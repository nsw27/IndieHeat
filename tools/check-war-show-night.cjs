const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const game = process.env.GAME_URL || pathToFileURL(resolve(__dirname,'../index.html')).href;

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  try {
    for(const [route,width,height] of [['full',1366,768],['small',1024,576],['rebook',1366,768],['cancel',390,844],['legacy',1366,768]]){
      const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      const errors=[];p.on('pageerror',error=>errors.push(error.message));
      await p.goto(game+'?fast');
      const before=await p.evaluate(route=>{
        s=freshState();
        Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,mon:route==='rebook'?0:180,bod:9});
        Object.assign(s.f,{promoteNext:true,builtLocals:true,tnt:true});
        s.scene=story.findIndex(sc=>sc.loc==='Your Show Night');
        s.step=story[s.scene].steps.findIndex(st=>st.label==='Show night');
        s.stageSeen=7;
        if(route==='legacy'){s.step+=3;s.f.smallOwnCard=true;s.mon-=ownCardPlan(s).smallCost;}
        showScreen('play');updateBars();buildTimeline();show();finishTyping();
        return {wallet:s.mon,body:s.bod,plan:ownCardPlan(s)};
      },route);
      const words=()=>p.locator('#dialogue').textContent();
      const click=async(name='Continue')=>{
        const button=p.getByRole('button',{name,exact:typeof name==='string'});
        await button.scrollIntoViewIfNeeded();
        const box=await button.boundingBox();
        assert.ok(box && box.y>=0 && box.y+box.height<=height+1,'Clipped '+name);
        await button.click();await p.evaluate(()=>finishTyping());
      };
      if(route==='rebook'){
        await click(/^Postpone it/);await click();await click();
        assert.match(await words(),/has another Saturday free/);
        await click(/^Work until the smaller card/);await click();
        assert.match(await p.locator(".war-choice-budget").textContent(),/Smaller card/);
      }
      const beforeFunding=await p.evaluate(()=>s.mon);
      if(route==='cancel'){
        await click(/^Cancel before doors/);await click();
        assert.match(await words(),/take the last flier down/);
        assert.equal(await p.evaluate(()=>s.f.warShowBooked),undefined);
        assert.equal(await p.evaluate(()=>s.mon),beforeFunding);
      }else if(route==='legacy'){
        await click();
        assert.match(await words(),/kid in the queue|first bloke to buy a ticket|photo/);
        assert.equal(await p.evaluate(()=>s.f.warEnvelopesPaid),undefined);
        assert.equal(await p.evaluate(()=>s.mon),beforeFunding);
      }else{
        const full=route==='full';
        await click(full?/^Run it/:/^Scale it back/);
        assert.match(await words(),/envelopes are ready in the tin/);
        const afterFunding=beforeFunding-(full?before.plan.fullCost:before.plan.smallCost);
        assert.equal(await p.evaluate(()=>s.mon),afterFunding);
        await click();
        assert.match(await words(),/different start time/);
        await click(full?/^Go to the queue/:/^Put up the new running order/);
        assert.match(await words(),full?/walk the line/:/tapes up the new sheet/);
        await click();
        assert.match(await words(),full?/been working on an intro/:/paid spot in the opener/);
        await click();
        assert.match(await words(),/Your spot stays/);
        await click();
        assert.match(await words(),/calls his name/);
        await click();
        assert.match(await words(),/gets the three/);
        assert.equal(await p.evaluate(()=>s.f.warRookieResult),'corner');
        await click();
        assert.match(await words(),/funded when you booked the card/);
        await click(/^Hand out the envelopes/);
        assert.match(await words(),/tick beside the last name/);
        assert.equal(await p.evaluate(()=>s.mon),afterFunding);
        assert.equal(await p.evaluate(()=>s.bod),route==='rebook'?before.body-3:before.body);
        const saved=await p.evaluate(()=>parseSave(localStorage.getItem(SAVE_KEY))?.s);
        assert.equal(saved?.f.warEnvelopesPaid,true);
        await p.reload();
        await p.locator('#contBtn').click();await p.evaluate(()=>finishTyping());
        assert.match(await words(),/tick beside the last name/);
        await click();
        assert.match(await words(),/rookie takes the other end/);
        assert.equal(await p.evaluate(()=>s.mon),afterFunding);
      }
      for(let i=0;i<8 && !await p.locator('#end.active').count();i++)await click();
      assert.equal(await p.locator('#endTitle').textContent(),route==='cancel'?'The Room Stays Dark':'Your Own Show');
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+' WAR '+route+' passed');
      await p.close();
    }
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
