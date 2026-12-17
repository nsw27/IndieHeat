/* Run with Playwright/Chromium against the source server or a packaged HTML. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const url = new URL(process.env.GAME_URL || pathToFileURL(resolve(__dirname,'../index.html')));
url.searchParams.set('fast','1');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
  try {
    for(const [width,height] of (process.env.BROADCAST_SIZE?[process.env.BROADCAST_SIZE.split('x').map(Number)]:[[1920,1080],[1366,768],[1024,576],[1280,480]])){
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      const shot=async name=>{if(process.env.SHOT_DIR && !process.env.NO_BROADCAST_SHOTS && width===1366)await page.screenshot({path:resolve(process.env.SHOT_DIR,name+'.png')});};
      await page.goto(url.href);
      await page.locator('#kayfabeBtn').click();
      const panel=page.locator('#ktvContent');
      const visible=async (label,selector='#ktvControls button')=>{
        const boxes=await page.locator(selector).evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom];}));
        assert.ok(boxes.length,label+' missing');
        assert.ok(boxes.every(([l,t,r,b])=>l>=-1&&t>=-1&&r<=width+1&&b<=height+1),label+' offscreen '+JSON.stringify(boxes));
      };
      const fit=async label=>{
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));

        const result=await panel.evaluate(e=>({view:e.clientHeight,total:e.scrollHeight,scrolled:e.scrollTop}));
        assert.ok(result.total<=result.view+1&&result.scrolled===0,label+' scrolls '+JSON.stringify(result));
        await visible(label);
      };
      await fit('Premiere');await shot('premiere');
      assert.equal(await panel.locator('.ktv-star,.ktv-vs').count(),0);
      await page.getByRole('button',{name:'Select your wrestler'}).click();
      await fit('Roster');await shot('roster');
      assert.equal(await panel.locator('[data-fighter]').count(),18);
      assert.equal(await panel.locator('[aria-pressed=true]').count(),0);
      assert.ok(await page.getByRole('button',{name:'Go live',exact:true}).isDisabled());
      await panel.locator('[data-fighter=robby]').click();
      await page.getByRole('button',{name:'Go live as Robby'}).click();
      assert.equal(await page.evaluate(()=>kayfabeRun.player),'robby');
      await fit('First card');
      await page.getByRole('button',{name:/Let your wrestling answer/}).click();
      await page.getByRole('button',{name:'Start match',exact:true}).click();
      const skip=page.getByRole('button',{name:'Skip entrance'});
      if(await skip.isVisible())await skip.click();
      assert.equal(await panel.locator('.ktv-ring').count(),1);
      await page.waitForFunction(() => {
        const g=document.querySelector('#game'), r=g.querySelector('#kayfabe .ktv-shell').getBoundingClientRect();
        return g.hasAttribute('data-kayfabe-match') && r.top<=1 && r.height>=innerHeight-2;
      });
      await fit('Live match');
      const shell=await page.locator('#kayfabe .ktv-shell').boundingBox();
      const board=await panel.locator('.ktv-board').boundingBox();
      assert.ok(shell.x<=1&&shell.y<=1&&shell.width>=width-2&&shell.height>=height-2,
        'Hall still occupies gameplay viewport: '+JSON.stringify(shell));
      const rail=await panel.locator('.ktv-rail').boundingBox();
      assert.ok(board.width>=width*.65&&board.height>=height*.46&&board.width+rail.width>=width*.965,
        'The ring and illustrated reaction should fill the viewport: '+JSON.stringify({board,rail}));
      assert.ok(rail.x>=board.x+board.width-1 && rail.width>=width*.16,'Crowd art should occupy a dedicated side panel');
      assert.equal(await panel.locator('.ktv-near-ropes svg path').count(),2,'No front turnbuckles in the live frame');
      assert.match(await panel.locator('.ktv-forerope').getAttribute('d'),/M-98 154/);
      assert.ok(await page.locator('#ktvControls [data-move=counter] .ktv-effects b').count()>0);
      assert.ok(await panel.locator('.ktv-near-ropes').count()===1);
      await page.evaluate(()=>{
        kayfabeRun=newKayfabe('bushido',0);
        kayfabeRun.round=7;kayfabeRun.wonQualifier=true;
        kayfabeAngle(kayfabeRun,'focus');renderKayfabe();
      });
      await page.waitForFunction(()=>!document.querySelector('#game').hasAttribute('data-kayfabe-match'));
      await fit('Merc title card');
      const merc=panel.locator('.ktv-star[data-corner=red]');
      assert.equal(await merc.locator('figcaption').textContent(),'Merc');
      assert.equal(await merc.locator('img').evaluate(e=>getComputedStyle(e).scale),'-1 1');
      await page.evaluate(()=>{
        kayfabeBell(kayfabeRun);
        Object.assign(kayfabeRun,{wind:3,body:8,other:7,momentum:2,
          position:'ropes',lastVisual:'player',damage:{legs:2,ribs:2,shoulder:2},
          theirDamage:{legs:2,ribs:2},log:'Merc reads you first. You hit the canvas and the ref has an eye on your shoulders.'});
        renderKayfabe();
      });
      await page.waitForFunction(()=>document.querySelector('#kayfabe .ktv-shell').getBoundingClientRect().top<=1);
      await fit('Ring and full damage strip');
      assert.equal(await merc.locator('img').evaluate(e=>getComputedStyle(e).scale),'-1 1');
      await shot('ring');
      await page.evaluate(()=>{
        kayfabeRun=newKayfabe('bushido',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
        kayfabeCall(kayfabeRun,'counter');kayfabeCall(kayfabeRun,'strike');
        renderKayfabe();
      });
      await fit('Rocco after the counter');
      const rocco=panel.locator('.ktv-star[data-corner=red]');
      assert.equal(await rocco.locator('figcaption').textContent(),'Rocco Steel');
      assert.equal(await rocco.locator('img').evaluate(e=>getComputedStyle(e).scale),'-1 1','Rocco faces Bushido on this action cel');
      await shot('rocco-counter');
      const bills=await panel.locator('.ktv-nameplate').evaluateAll(nodes=>nodes.map(node=>{
        const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,right:r.right,name:node.querySelector('strong').textContent};
      }));
      const ringRect=await panel.locator('.ktv-board').boundingBox();
      assert.ok(bills[0].width>ringRect.width*.36&&bills[1].width>ringRect.width*.36&&bills[0].right<bills[1].x);
      assert.deepEqual(bills.map(b=>b.name),['Bushido','Rocco Steel']);
      await page.evaluate(()=>{
        kayfabeRun=newKayfabe('bushido',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
        kayfabeCall(kayfabeRun,'recover');kayfabeCall(kayfabeRun,'counter');renderKayfabe();
      });
      await fit('Four distinct choices against the rush');
      const receipts=await page.locator('#ktvControls .ktv-effects').allTextContents();
      assert.equal(new Set(receipts).size,4);
      assert.match(await page.locator('#ktvControls [data-move=hold]').textContent(),/Submission 1\/2/);
      assert.match(await page.locator('#ktvControls [data-move=strike]').textContent(),/−4 Rival Health/);
      await shot('rocco-rush-options');
      await page.evaluate(()=>{
        kayfabeRun.cover=true;kayfabeRun.lastVisual='undercount';renderKayfabe();
      });
      await fit('Kick out / rope break');
      await visible('Kick out / rope break');
      await shot('ring-count');
      await page.getByRole('button',{name:'Main menu', exact:true}).click();
      assert.equal(await page.locator('#game').getAttribute('data-kayfabe-match'),null);
      assert.ok(await page.locator('#title').isVisible());
      await page.evaluate(()=>{
        showScreen('play');s=freshState();
        Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:18,mon:122,rp:42,ca:9,stageSeen:4});
        setBg('dayJob');setLoc('Day Job','First Week');updateBars();
        renderQRes({done:true,real:{bod:-2,mon:50},kind:'ot',speaker:'Overtime',head:'Extra on top of your weekly pay',amt:50,mood:'tired',
          txt:'You drive out for the late appointment and come straight back to finish the proposal. When you finally get up from the desk, your hips feel locked. The cleaner leaves before you do. You move next week’s evening ring session to make room for the client follow-up. The extra $50 goes into your wallet. Your next regular week still pays $100.'});
      });
      const bg=await page.locator('#dbox').evaluate(e=>getComputedStyle(e).backgroundColor);
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('#dialogue')).color==='rgb(38, 25, 28)',{},{timeout:1500});
      assert.equal(bg,'rgb(255, 243, 213)');
      assert.equal(await page.locator('#dialogue').evaluate(e=>getComputedStyle(e).color),'rgb(38, 25, 28)');
      assert.equal(await page.locator('#dbox .payday-office-shot').count(),1);
      await visible('Overtime continue','#choices [data-primary=cont]');await shot('payday');
      assert.deepEqual(errors,[]);
      console.log(width+'x'+height+': no Kayfabe scroll; premiere, roster, ring, Merc and payday controls visible');
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
