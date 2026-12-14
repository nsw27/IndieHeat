const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox']});
  try {
    for (const [width,height,reduced] of [[1366,768,false],[390,844,true]]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'});
      page.setDefaultTimeout(5000); const errors=[]; page.on('pageerror',e=>errors.push(e.message));
      await page.goto(process.env.GAME_URL || 'file://'+path.resolve('index.html'));
      async function setup({mask=false,finish='win',format=null}={}) {
        await page.evaluate(({mask,finish,format})=>{
          s=freshState();s.name='Andrew';s.babyfaceNamed=true;s.maskNamed=true;s.stageSeen=4;
          const ctx={loc:'WAL',place:'Match finish',bg:'walHall'};
          const it=makeBout({opp:'Shane Danger',caller:'showboat',finish,venue:'awf',ctx});
          Object.assign(it.b,{phase:3,position:'centre',wind:5,trust:4,heat:4,mask,format});
          window.pinTestSounds=[]; window.seenCounts=[]; window.seenRefSlaps=[];
          window.countObserver?.disconnect();
          const counter=$('pinCount');
          window.countObserver=new MutationObserver(()=>{
            if(!counter.dataset.beat)return;
            window.seenCounts.push(counter.dataset.beat);
            const id='pin-slap-'+counter.dataset.beat;
            if (document.querySelector('.arena-ref-illustration').getAnimations().some(anim=>anim.id===id))
              window.seenRefSlaps.push(counter.dataset.beat);
          });
          window.countObserver.observe(counter,{attributes:true,attributeFilter:['data-beat']});
          playCues=names=>window.pinTestSounds.push(...names);
          s.q=[it];s.qi=0;show();
        },{mask,finish,format});
      }
      const beat = n=>page.waitForFunction(n=>window.seenCounts.includes(n),String(n));
      const end = page.locator('#boutOutcome');
      const stage = page.locator('#boutArt');
      const finish=async()=>{
        await page.getByRole('button',{name:'Work the agreed pin sequence',exact:true}).click();
        const skip=page.getByRole('button',{name:'Continue without timing',exact:true});
        if(await skip.isVisible()) await skip.click();
      };
      const asset=()=>page.locator('#boutResultArt').getAttribute('href');
      const state=()=>stage.getAttribute('data-pin-victory');
      const sounds=()=>page.evaluate(()=>window.pinTestSounds.slice());
      for (const mask of [false,true]) {
        await setup({mask});
        await finish(); await beat(1);
        assert.equal(await end.isVisible(),false);
        assert.equal(await page.getByRole('button',{name:'Through the curtain'}).isDisabled(),true);
        const styles=await page.evaluate(()=>{
          const el=document.querySelector('#paintedOpponent');
          return [getComputedStyle(el).transform,getComputedStyle(el).filter];
        });
        assert.equal(styles[0],'none'); assert.match(styles[1],/grayscale/);
        await beat(2);
        await beat(3);
        await end.waitFor({state:'visible'});assert.match(await end.textContent(),/You win by pinfall/);
        assert.deepEqual(await sounds(),['pinSlap','pinSlap','pinSlap','bell','cheer']);
        assert.deepEqual(await page.evaluate(()=>window.seenCounts),['1','2','3']);
        assert.deepEqual(await page.evaluate(()=>window.seenRefSlaps),reduced?[]:['1','2','3']);
        assert.equal(await stage.getAttribute('data-result-pose'),mask?'merc-win':'result-win');
        assert.match(await asset(),mask?/merc\/result-win\.webp$/:/bushido\/match\/result-win\.webp$/);
        const p=await state();assert.equal(p,reduced?'held':'dissolve');
        await page.waitForFunction(()=>document.querySelector('#boutArt').dataset.pinVictory==='held');
        await page.waitForFunction(()=>getComputedStyle(document.querySelector('#paintedOpponent')).visibility==='hidden');
        await page.reload();await page.getByRole('button',{name:'Continue',exact:true}).click();
        await end.waitFor({state:'visible'}); assert.equal(await state(),'held');
        assert.equal(await page.locator('#pinCount').isVisible(),false);
        assert.equal(await stage.getAttribute('data-result-pose'),mask?'merc-win':'result-win');
      }
      await setup({finish:'loss'});await finish();await end.waitFor({state:'visible'});
      assert.match(await end.textContent(),/You lose/);assert.equal(await state(),null);
      assert.equal(await stage.getAttribute('data-result-pose'),'result-loss');
      for (const [format,result,caption] of [['timed',{won:false,draw:true,rep:0},/Draw/],[null,{won:false,method:'countout',rep:0},/Count-out/],[null,{won:false,method:'dq',rep:0},/Disqualification/],['rumble',{won:true,rep:0},/win the rumble/]]) {
        await setup({format});
        await page.evaluate(result=>{const it=s.q[s.qi];it.b.last={motion:result.won?'strike':'lock',text:'Finished',result};renderBout(it);},result);
        assert.equal(await state(),null);assert.equal(await page.locator('#pinCount').isVisible(),false);assert.match(await end.textContent(),caption);
      }
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+' '+(reduced?'reduced':'normal')+': actual pin choices, count/bell/cheer order, no opponent rotation, correct victory kit, resumed result, unchanged non-pin endings.');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
