// Source or offline HTML. Set GAME_URL, CHROMIUM and NODE_PATH for Playwright.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox']});
  try {
    for (const viewport of [{width:1366,height:768},{width:390,height:844}]) {
      const page=await browser.newPage({viewport,reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(process.env.GAME_URL || 'http://127.0.0.1:8899/?fast=1');
      const scene=async (type,patch={})=>page.evaluate(({type,patch})=>{
        s=freshState();s.name='Alex';s.babyfaceNamed=true;
        s.scene=story.findIndex(sc=>sc.stage===4);s.step=0;s.stageSeen=4;
        const ctx={loc:'Framehouse',place:'After the show',bg:'backstage'};
        let it={t:type,ctx,v:'av',w:0,...patch};
        if (type==='bout') {
          it=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'av',w:0,ctx});
          Object.assign(it.b,{phase:3,format:'timed',wind:patch.wind,trust:2,production:undefined});
        }
        if (type==='call') {
          it.bout=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'av',w:0,ctx});
          s.mo={cal:[{}, {}, {}, {}]};
        }
        s.q=[it];s.qi=0;show();
      },{type,patch});
      const button=(name)=>page.getByRole('button',{name});
      const inspect=async (text,name)=>assert.match(await button(name).innerText(),text);
      await scene('pay',{v:'widebay',travelAdvance:10});
      await inspect(/\$15 tonight after the travel advance · \$25 still owed/,/Catch the promoter alone/);
      await inspect(/\$25 tonight after the travel advance · \$15 still owed/,/Ask what everyone is getting paid/);
      await inspect(/Same pack-down wear/,/Help with the last gear/);
      await scene('pay');
      await page.evaluate(()=>{s.owed.av=25;renderQ();});
      await inspect(/up to \$15 of back pay/,/Ask about both envelopes in private/);
      await inspect(/Leave the \$25 tab for later/,/leave the old tab alone/);
      await button(/leave the old tab alone/).click();
      const privatePay=await page.evaluate(()=>[s.owed.av,s.rel.av,s.q.some(beat=>beat.speaker==='Back pay')]);
      assert.deepEqual(privatePay,[25,2,false]);
      await scene('backstage',{arc:'tickets',callback:true});
      await page.evaluate(()=>{s.mon=12;renderQ();});
      assert.ok(await button(/Pay the twenty/).isDisabled());
      await inspect(/Need \$20 · You have \$12/,/Pay the twenty/);
      assert.ok(await button(/Return the tickets/).isEnabled());
      await page.evaluate(()=>{s.mon=22;renderQ();});
      await button(/Pay the twenty/).click();
      assert.equal(await page.evaluate(()=>s.q[s.qi].e.mon),-20);
      assert.equal(await page.evaluate(()=>s.bookingReplies.av),'ticket-return');
      await scene('backstage',{arc:'clip',callback:true});
      await inspect(/2 Crowd Appeal/,/your own correction/);
      await button(/your own correction/).click();
      assert.equal(await page.evaluate(()=>s.q[s.qi].e.ca),2);
      assert.equal(await page.evaluate(()=>s.bookingReplies.av),'clip-hold');
      await scene('ringside-promo',{won:false,ending:'pin'});
      await inspect(/2 Crowd Appeal/,/Put your opponent over/);
      await inspect(/3 Crowd Appeal/,/Demand the next main event/);
      await button(/Demand the next main event/).click();
      assert.deepEqual(await page.evaluate(()=>[s.q[s.qi+1].e.ca,s.rel.av,!!s.f.promoNext_av]),[3,-1,false]);
      for (let wind of [0,2]) {
        await scene('bout',{wind});
        await inspect(wind ? /\+3 Rep/i : /\+1 Rep/i,/Work to the bell/);
        await button(/Work to the bell/).click();
        assert.equal(await page.evaluate(()=>s.q[s.qi].b.last.result.rep),wind?3:1);
      }
      await scene('call',{fare:0});
      await inspect(/more Trust/,/Walk through the match/);
      await inspect(/Costs 1 Stamina/,/Work the aisle before the bell/);
      assert.deepEqual(errors,[]);
      console.log(viewport.width+'×'+viewport.height+': match prep, actual draw, payday, story affordability, backstage attention and promo trade-offs');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
