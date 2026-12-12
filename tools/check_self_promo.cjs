const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try {
    for(const [width,height] of [[360,640],[1366,768]]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      page.setDefaultTimeout(7000);
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
      const press=name=>page.getByRole('button',{name}).click();
      const dialogue=()=>page.locator('#dialogue').textContent();
      const stats=()=>page.evaluate(()=>[s.mon,s.ca,s.rp,s.f.selfPromoRoute]);
      for(const [key,button,money,ringName,sound] of [
        ['clip',/^Pay \$120 for Mack/,120,'Bushido',/B-buhushido/],
        ['podcast',/^Do the local wrestling podcast/,119,'東 7',null],
        ['both',/^Do both/,165,'Écho Storm',/É-éuhcho S-sehtorm/],
        ['skip',/^Keep your money/,0,'X',null]
      ]) {
        await page.evaluate(({money,ringName})=>{
          s=freshState();s.name='Logan';s.ringName=ringName;s.babyfaceNamed=true;s.mon=money;s.ca=0;s.rp=10;
          s.scene=story.findIndex(x=>x.loc==='The Locals');s.stageSeen=story[s.scene].stage;show();
        },{money,ringName});
        assert.match(await dialogue(),/worked a few more towns/);
        await press('Continue');
        await page.reload(); await press('Continue');
        assert.match(await dialogue(),/a reason to ask for you/);
        if(money<120) {
          assert.equal(await page.getByRole('button',{name:/^Pay \$120 for Mack/}).isDisabled(),true);
          assert.equal(await page.getByRole('button',{name:/^Do both/}).isDisabled(),true);
        }
        await press(button);
        if(sound){
          assert.deepEqual(await stats(),[money-120,0,10,key]);
          await page.reload();await press('Continue');
          assert.deepEqual(await stats(),[money-120,0,10,key]);
          await press('Continue');
          assert.match(await dialogue(),sound);
          assert.doesNotMatch(await dialogue(),/Logan/);
          await press('Continue'); await press('Continue');
        }
        if(key==='podcast'||key==='both'){
          assert.match(await dialogue(),/host asks/);
          await press('Continue'); await press('Continue'); await press('Continue');
        }
        if(key==='skip')await press('Continue');
        assert.deepEqual(await stats(),[sound?money-120:money,key==='both'?3:key==='clip'?2:key==='podcast'?1:0,
          key==='both'||key==='podcast'?11:10,key]);
        assert.match(await dialogue(),/You and Robby are the regulars/);
        await page.evaluate(()=>{
          s.step=story[s.scene].steps.findIndex(x=>x.selfPromoPayoff); show();
        });
        if(key!=='skip'){
          assert.match(await dialogue(),key==='both'?/podcast.*asks where/:key==='clip'?/way Mack did/:/A listener waits/);
          await page.reload(); await press('Continue');
          assert.equal(await page.evaluate(()=>s.f.selfPromoFollowed),true);
          await press('Continue'); assert.equal(await page.evaluate(()=>s.mode),'board');
        } else assert.equal(await page.evaluate(()=>s.mode),'board');
      }
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(width+'×'+height+': four choices, billed-name stumbles, affordability, no duplicate charge on resume, and unique callbacks passed.');
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
