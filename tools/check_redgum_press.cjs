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
      const seed=(loc,key,carry=false)=>page.evaluate(({loc,key,carry})=>{
        if(!carry){s=freshState();s.name='Logan West';s.babyfaceNamed=true;}
        s.scene=story.findIndex(sc=>sc.loc===loc);
        if(key)s.scene=story.findIndex(sc=>sc.steps.some(x=>x.label===key));
        const sc=story[s.scene]; s.stageSeen=sc.stage; s.step=key?sc.steps.findIndex(x=>x.label===key):0;
        s.q=null; s.qi=0; s.qctx=null; s.res=null; show();
      },{loc,key,carry});
      await seed(null,'How do you take the poster spot?');
      const before=await page.evaluate(()=>s.ca);
      await press(/Pitch your story to the local paper/);
      assert.match(await dialogue(),/ring the newsroom/);
      await press('Continue');
      assert.match(await dialogue(),/small business.*kids/);
      await press('Continue');
      assert.match(await dialogue(),/From Local Business Man and Dad to Wrestling Star/i);
      await press('Continue');
      assert.equal(await page.locator('#resultHeading').textContent(),'You made the front page');
      assert.equal(await page.evaluate(()=>s.ca),before+3);
      await page.reload(); await press('Continue');
      assert.equal(await page.evaluate(()=>s.ca),before+3);
      await seed('The Kitchen',null,true);
      assert.match(await dialogue(),/Next time it goes through us/);
      await press('Continue'); await press('Continue'); await press('Continue');
      assert.match(await dialogue(),/kitchen tonight/);
      await press('Continue'); await press('Continue');
      assert.match(await dialogue(),/unfolds the paper/);
      await press('Continue');
      assert.match(await dialogue(),/no match booked/);
      await seed('Robby',null,true);
      await press(/Messages.*After the show/);
      assert.match(await page.locator('#inboxReader').innerText(),/We left at intermission/);
      await page.keyboard.press('Escape');
      await press('Continue');
      await page.reload(); await press('Continue');
      const chef=width===360;
      await press(chef?/Put a chef’s hat/:/Apologise without reposting/);
      assert.match(await dialogue(),chef?/tall white chef’s hat/:/leave the poster alone/);
      await press('Continue');
      assert.match(await dialogue(),/Sorry/);
      await press('Continue');
      assert.equal(await page.locator('#resultHeading').textContent(),chef?'The chef poster gets shared':'The fans get an answer');
      assert.equal(await page.evaluate(()=>s.ca),before+3+Number(chef));
      await page.reload(); await press('Continue');
      assert.equal(await page.evaluate(()=>s.ca),before+3+Number(chef));
      await press('Continue');
      if(chef){
        assert.match(await dialogue(),/Next time put him on the card/);
        await press('Continue');
      }
      assert.match(await dialogue(),/no follow-up story/);
      await press('Continue');
      assert.match(await dialogue(),/asks for your tape/);
      await press('Continue');
      assert.match(await dialogue(),/You and Robby/);
      await seed('Robby',null,true);
      assert.match(await dialogue(),/You and Robby/);
      await seed(null,'How do you take the poster spot?');
      await press('Stay quiet about it.');
      assert.equal(await page.evaluate(()=>!!s.f.redgumPressPitch),false);
      await seed('The Kitchen',null,true);
      assert.match(await dialogue(),/kitchen tonight/);
      await seed('Robby',null,true);
      assert.match(await dialogue(),/You and Robby/);
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': press and no-press routes, result resume, poster reply, and one-shot follow-up passed.');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
