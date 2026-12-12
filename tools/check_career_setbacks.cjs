const assert = require('node:assert/strict');
const {chromium} = require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try {
    for(const [width,height] of [[360,640],[1366,768]]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      const errors=[]; page.on('pageerror',e=>errors.push(e.message));
      page.setDefaultTimeout(8000);
      await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
      const injured = () => page.evaluate(()=>{
        s=freshState(); s.name='Logan West'; s.scene=story.findIndex(sc=>sc.stage===6);
        s.stageSeen=6; s.monthN=0; s.bod=18; s.injuries={back:9,shoulder:9}; s.mon=150;
        openMonth();
        s.mo.offers=[0,1,2].map(w=>({id:'tested-'+w,w,v:'av',name:'Framehouse night '+w,flav:'Filmed in the function room.'}));
        s.mo.picked=s.mo.offers.map(o=>o.id); s.mo.cal.forEach((c,w)=>c.show=s.mo.picked[w]||null);
        s.mode='month'; s.q=[0,1,2].map(w=>({t:'show',w})); s.qi=0; busy=false;
        buildTimeline(); updateBars(null); show();
      });
      await injured();
      assert.match(await page.locator('#dialogue').textContent(),/can’t take falls tonight/i);
      await page.getByRole('button',{name:/Consider stepping away/}).click();
      await page.reload();
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      assert.match(await page.locator('#dialogue').textContent(),/ends the career here/);
      await page.getByRole('button',{name:'Go back',exact:true}).click();
      await page.getByRole('button',{name:/Take two weekends out/}).click();
      assert.equal(await page.evaluate(()=>s.bod),32);
      assert.equal(await page.evaluate(()=>s.mon),150);
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      assert.match(await page.locator('#dialogue').textContent(),/still sitting out/);
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      assert.equal(await page.evaluate(()=>s.q[s.qi].t),'call');
      assert.equal(await page.evaluate(()=>s.mo.cal[1].missed),true);
      assert.equal(await page.evaluate(()=>s.mon),150);

      await injured();
      await page.getByRole('button',{name:/Consider stepping away/}).click();
      await page.getByRole('button',{name:'Finish this career',exact:true}).click();
      assert.equal(await page.locator('#endTitle').textContent(),'Boots by the Door');

      const ban = await page.evaluate(()=>{
        s=freshState(); s.name='Logan West'; s.scene=story.findIndex(sc=>sc.stage===6); s.stageSeen=6;
        s.known={av:true,bcw:true,widebay:true}; s.rp=90; s.f.hallMatchOnTape=true;
        openMonth();
        const realBout=()=>{
          const b=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',w:0,venue:'av',ctx:{loc:'Framehouse',place:'Saturday',bg:'show'}});
          Object.assign(b.b,{phase:3,heat:5,trust:3,wind:5,position:'centre',pinRoll:0});
          if (!wrestleBeat(b.b,'steal')) throw Error('Fixture cannot call the surprise pin');
          return b;
        };
        const a=realBout(), first=finishWarning(a,a.b.last.result), activeAfterFirst=bookerHold('av');
        const b=realBout(), second=finishWarning(b,b.b.last.result);
        const elsewhere=bookerHold('bcw');
        openMonth();
        const held=bookerHold('av'), suppressed=!s.mo.offers.some(o=>o.v==='av');
        const valid=validState(s);
        const notice=s.mo.notices.some(n=>n.v==='av'&&n.finishHold);
        openMonth();
        return {first,activeAfterFirst,second,elsewhere,held,suppressed,notice,valid,returned:!bookerHold('av')};
      });
      assert.match(ban.first,/again/); assert.equal(ban.activeAfterFirst,false);
      assert.match(ban.second,/Other promotions/);
      assert.equal(ban.elsewhere,false);
      for(const k of ['held','suppressed','notice','valid','returned']) assert.equal(ban[k],true,k);
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': setback save/resume, unpaid recovery weekends, optional ending, warned local ban and expiration passed.');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
