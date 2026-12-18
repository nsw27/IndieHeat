const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
  try{
    for(const [width,height] of process.env.JOURNEY_SIZE?[process.env.JOURNEY_SIZE.split("x").map(Number)]:[[1366,768],[1280,480]]){
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      page.setDefaultTimeout(6500);
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
      const click=async sel=>{
        await page.locator(sel).first().click();
        await page.evaluate(()=>finishTyping());
      };
      await click('#circuitBtn');await click('#showCircuitRoster');await click('[data-circuit-wrestler=original]');await click('#startCircuit');
      await page.locator('#nameIn').fill('Alex Beacon');await page.locator('#circuitPath').selectOption('pace');
      await page.evaluate(()=>{
        const seed=Array.from({length:500},(_,i)=>i+1).find(seed=>circuitHeadline(1,{circuit:{seed}}).v==='pcyc');
        const random=Math.random;Math.random=()=>{Math.random=random;return (seed-.75)/4294967295;};
      });
      await click('#beginBtn');
      await click('.offer:visible');
      let gym=false, match=false, recap=null;
      const moves=[];
      const state=()=>page.evaluate(()=>({type:s.q?.[s.qi]?.t,phase:s.q?.[s.qi]?.b?.phase,
        last:s.q?.[s.qi]?.b?.last?.move,end:s.q?.[s.qi]?.b?.last?.result,bg:curBg,who:billedName(),
        choices:[...$('choices').querySelectorAll('[data-move]:enabled')].map(e=>e.dataset.move),
        recent:s.q?.[s.qi]?.comicPanels?.length||0,head:$('resultHeading').textContent}));
      for(let i=0;i<110;i++){
        const x=await state();
        if(match && x.type==='res' && x.recent){recap=x;break;}
        const entrance=page.getByRole('button',{name:'Skip entrance',exact:true});
        if(await entrance.isVisible()){await entrance.click();continue;}
        if(x.type==='bout'){
          match=true;
          if(x.choices.length){
            const action=['safe-singles','lock','sell','hold-pressure','cut-sell','steady-comeback','wrap','flash','go-home','hold','breath','sell-heat'].find(k=>x.choices.includes(k)) || x.choices.find(k=>!['booked','rebound-send','slam','chest-chop','party-chant'].includes(k));
            if(action){
              await page.evaluate(key=>{
                const root=$('choices'),btn=root.querySelector('[data-move="'+key+'"]'),pages=root.querySelector('.match-call-pages');
                if(pages){pages.reveal(btn);root.querySelector('.move-slide-confirm').click();}else btn.click();
              },action);
              moves.push(action);continue;
            }
          }
        }
        if(!gym && await page.locator('#acts [data-k=gym]:enabled:visible').count()){
          await click('#acts [data-k=gym]');gym=true;
          const result=await state();
          assert.equal(result.bg,'circuitTraining');
          assert.match(result.head,/full ring session/i);
          assert.equal(result.who,'Alex Beacon');
          assert.doesNotMatch(await page.locator('#dbox').innerText(),/mirror|wife|kids|bedtime/i);
          continue;
        }
        if(await page.locator("#acts [data-k=rest]:enabled:visible").count()){await click("#acts [data-k=rest]");continue;}
        const selector='#lockBtn:enabled:visible,#choices [data-primary=cont]:enabled:visible,#choices .cont:enabled:visible';
        if(await page.locator(selector).count()){await click(selector);continue;}
        const next=page.getByRole('button',{name:/walk through the match together|make your entrance|start show|clock off and go home|hold the place/i}).first();
        if(await next.isVisible()){await next.click();await page.evaluate(()=>finishTyping());continue;}
        if(await page.locator('.offer:visible').count()){await click('.offer:visible');continue;}
        if(x.type==='bout'){await page.waitForTimeout(200);continue;}
        throw Error(JSON.stringify({x,buttons:await page.locator('.screen.active button:visible:enabled').allTextContents()}));
      }
      assert.ok(gym && match && recap && moves.includes('safe-singles'),JSON.stringify({gym,match,recap,moves}));
      assert.equal(recap.who,'Alex Beacon');
      const panel=await page.evaluate(()=>({style:s.circuit.wrestler,path:s.circuit.path,phase:s.q[s.qi].t,actors:s.q[s.qi].comicPanels.at(-1)?.partner}));
      assert.equal(panel.style,'original');assert.equal(panel.path,'pace');assert.equal(panel.actors,'original');
      await page.reload({waitUntil:'domcontentloaded'});
      await click('#circuitBtn');await click('#resumeCircuit');
      assert.equal((await state()).who,'Alex Beacon');
      assert.deepEqual(await page.evaluate(()=>({style:s.circuit.wrestler,path:s.circuit.path,phase:s.q[s.qi].t,actors:s.q[s.qi].comicPanels.at(-1)?.partner})),panel);
      assert.deepEqual(errors,[]);
      console.log('Custom Circuit '+width+'×'+height+': roster/menu, gym, show, match, recap and browser reload passed');
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
