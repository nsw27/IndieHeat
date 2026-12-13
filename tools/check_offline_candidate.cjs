// Run against the finished offline HTML, using Playwright's Chromium or CHROMIUM.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  try {
    for(const viewport of [{width:360,height:640},{width:720,height:540},{width:1366,height:768}]){
      const page=await browser.newPage({viewport,reducedMotion:'reduce'});
      const failures=[], network=[];
      page.on('pageerror',e=>failures.push(e.message));
      page.on('request', req=>{if(/^https?:/.test(req.url())) network.push(req.url())});
      await page.context().setOffline(true);
      await page.goto(pathToFileURL(process.argv[2]).href+'?fast');
      await page.getByRole('button',{name:'Start Career',exact:true}).click();
      await page.locator('#nameIn').fill('Logan West');
      await page.locator('#beginBtn').click();
      await page.locator('#chBtn').click();
      assert.equal(await page.locator('#play').evaluate(el=>el.classList.contains('active')),true);
      const assetCounts=await page.evaluate(()=>{
        const news=['assets/moments/gym-mirror.png','assets/venues/backyard-ring.jpg','assets/bushido/match/stance.png','assets/robby/ready.png'];
        return [Object.keys(OFFLINE_ART).length,news.every(x=>artworkURL(x).startsWith('data:image/webp;base64,'))];
      });
      assert.ok(assetCounts[0]>90);
      assert.ok(assetCounts[1]);
      await page.evaluate(()=>{
        s.scene = story.findIndex(sc=>sc.steps.some(st=>st.label==='Footage and photos'));
        s.step=story[s.scene].steps.findIndex(st=>st.label==='Footage and photos');
        s.stageSeen=story[s.scene].stage; s.mon=100; show();
      });
      await page.getByRole('button',{name:/Pay \$55/}).click();
      await page.getByRole('button',{name:'Send the photo and match'}).click();
      await page.getByRole('button',{name:'Read the reply'}).click();
      assert.match(await page.locator('#dialogue').textContent(),/small print/);
      assert.equal(await page.evaluate(()=>s.mon),45);
      await page.reload(); await page.getByRole('button',{name:'Continue',exact:true}).click();
      assert.match(await page.locator('#dialogue').textContent(),/small print/);
      assert.equal(await page.evaluate(()=>s.mon),45);
      await page.evaluate(()=>{
        const ctx={loc:'WAL',place:'Trial bout',bg:'show'};
        s.q=[makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'awf',ctx})]; s.qi=0; show();
      });
      assert.ok(await page.locator('#boutArt').isVisible());
      await page.waitForFunction(()=> $('oppGlow').dataset.ready === 'true');
      assert.match(await page.locator('#oppGlow').getAttribute('href'),/^data:image\/webp/);
      assert.deepEqual(failures,[]);
      assert.deepEqual(network,[]);
      console.log(viewport.width+'×'+viewport.height+': standalone launch, embedded artwork, Story save/resume, and match artwork verified offline');
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
