const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=new URL(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')));
url.searchParams.set('fast','1');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[2048,1152],[1366,768],[1024,576],[1280,480],[390,844]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   await page.goto(url.href);
   const inView=async selector=>{
    const el=page.locator(selector);
    const r=await el.boundingBox();
    assert.ok(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=width+1&&r.y+r.height<=height+1,selector+' outside viewport '+JSON.stringify(r));
    const hittable=await el.evaluate(n=>{const r=n.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return n===hit||n.contains(hit);});
    assert.ok(hittable,selector+' covered');
   };
   const shot=async name=>{if(process.env.SHOT_DIR&&width>=1024)await page.screenshot({path:resolve(process.env.SHOT_DIR,name+'-'+width+'.png')});};
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await inView('#startBtn');await page.locator('#startBtn').click();
   await page.locator('#nameIn').fill('Comic Tester');await inView('#beginBtn');await page.locator('#beginBtn').click();
   for(let ch=0;ch<8;ch++){
    await page.evaluate(i=>chapterCard(story.find(s=>s.stage===i)),ch);
    await inView('#chBtn');
   }
   await page.locator('#chBtn').click();
   for(const [scene,who] of [['home','wife'],['dayJob','you'],['show','narr'],['robbyExpoWatch','johnny'],['recoveryKettle','narr'],['daybreakReplacement','narr']]){
    await page.evaluate(([scene,who])=>{
     s=freshState();Object.assign(s,{name:'Comic Tester',ringName:'Bushido',babyfaceNamed:true,stageSeen:4});
     showScreen('play');showBoutLayout(false);setDesk();setBg(scene);setLoc('Comic screen sample','After the show');updateBars();
     renderLine({who,txt:'There was time to go through it again. Before anybody moved a chair, you told them what the booker had asked for. Someone pulled the curtain shut. You could still hear the people outside.',mood:'n'},()=>{});
    },[scene,who]);
    await inView('#choices [data-primary=cont]');
    assert.equal(await page.locator('#dialogue').evaluate(n=>getComputedStyle(n).color),'rgb(35, 26, 32)');
    if(who==='wife')await shot('story-room');
    if(scene==='robbyExpoWatch')await shot('story-detail');
   }
   await page.evaluate(()=>{
    s.injuries={back:6,neck:2,shoulder:5,knee:4};
    openNotebook('injuries');
   });
   await inView('#notebookClose');await inView('#viewPromotions');
   await page.locator('#notebookPage').evaluate(n=>n.scrollTop=n.scrollHeight);
   await inView('#notebookClose');await inView('#viewRecap');
   await shot('notebook');
   await page.locator('#careerNotebook form button').click();
   await page.evaluate(()=>{
    addCareerMail('fixture',null,{sender:'The booker',subject:'The new running order',body:'You’re on after the break. Make sure you have your gear.',channel:'email'});
    openCareerInbox();
   });
   await inView('#careerInbox form button');await shot('inbox');
   await page.locator('#careerInbox form button').click();
   await page.evaluate(()=>{s.completed=true;s.f.walked=true;ending();});
   await inView('#againBtn');await shot('ending');
   if(width>=980){
    await page.evaluate(()=>{
      s=freshState();
      Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:13,stageSeen:3,sk:8,scene:story.findIndex(sc=>sc.stage===3)});
      buildTimeline();updateTimeline(3);
      const ctx={loc:'A kid’s birthday party',place:'On the lawn',bg:'partySetup'};
      const it=makeBout({opp:'Mister Clean',caller:'veteran',finish:'win',venue:'widebay',ctx});
      Object.assign(it.b,{carny:'party',phase:0,heat:2,wind:5,trust:1,format:'sprint'});
      s.q=[it];s.qi=0;show();
    });
    await page.waitForFunction(()=>!!document.querySelector('#boutArt[data-illustrated="party"]'));
    await page.waitForFunction(()=>document.querySelector("#matchPlateArt").naturalWidth>0);
    assert.deepEqual(await page.locator('#boutSteps .bout-step').allTextContents(), ['1Shine','2Heat','3Hope','4Cutoff','5Comeback','6Finish']);
    await inView('.move-slide-confirm');
    await inView('.move-slide-next');
    const ring=await page.locator('#boutArt').boundingBox();
    assert.ok(ring.height>=120,'Birthday ring has too little room '+JSON.stringify(ring));
    const caption=await page.locator('#matchPrompt').boundingBox(), area=await page.locator('#dbox').boundingBox();
    assert.ok(caption&&area&&caption.y+caption.height<=area.y+area.height,'Birthday prompt is clipped');
    await shot('birthday');
    assert.ok(await page.locator('#matchPlateArt').isVisible());
    assert.equal(await page.locator('#arenaCanvas path').count(),0,'Canvas must not use a drawn grid');
    assert.equal(await page.locator('.match-body-blocks i').count(),10);
    assert.equal(await page.locator('.match-body-blocks i').nth(1).evaluate(el=>el.style.getPropertyValue('--pip-portion')),'30%');
    const crowdBubble=page.locator('#matchCrowdPanel figcaption');
    assert.ok(parseFloat(await crowdBubble.evaluate(el=>getComputedStyle(el).fontSize))>=19,'Crowd reaction is too small');
    await page.locator('#boutCamera').click();
    assert.ok(!(await page.locator('#matchPlateArt').isVisible()));
    await shot('birthday-live');
    await page.locator('#boutCamera').click();
    const before=await page.locator('.move-slide-confirm').getAttribute('aria-describedby');
    await page.locator('.move-slide-next').click();
    assert.notEqual(await page.locator('.move-slide-confirm').getAttribute('aria-describedby'),before);
    await page.locator('.move-slide-prev').click();
    await page.locator('.move-slide-confirm').click();
    await page.waitForFunction(()=>s.q[s.qi].b.last || document.querySelector('#choices .timing-beat'));
    await page.waitForFunction(()=>s.q[s.qi].b.last?.move==='lock');
    assert.ok(await page.locator('#matchPlateArt').isVisible(),'The chosen tie-up should get its own art');
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('#dialogue')).color==='rgb(45, 24, 23)');
    await shot('birthday-tie-up');
    await page.evaluate(()=>finishTyping());
    await page.locator('#choices button[data-primary=cont]').click();
    const strength=page.locator('#choices button[data-move=party-test-strength]');
    const details=await strength.evaluate(el=>document.querySelector('.match-call-pages').detailsFor(el).id);
    const choose=page.locator('.move-slide-confirm');
    for(let i=0;i<8&&await choose.getAttribute('aria-describedby')!==details;i++)await page.locator('.move-slide-next').click();
    assert.equal(await choose.getAttribute('aria-describedby'),details);
    await page.waitForFunction(id=>document.querySelector('#'+id+' img[src*="party-clean-strength"]')?.naturalWidth>0,details);
    await inView('.move-slide-confirm');
    await shot('birthday-strength-card');
    await choose.click();
    const outcome=await page.evaluate(()=>{
      const b=s.q[s.qi].b,last=b.last;
      return [last.move,b.heat-last.heatBefore,b.wind-last.windBefore,b.trust-last.trustBefore,b.wear-last.wearBefore,!!last.result,!!parseSave(localStorage.getItem(SAVE_KEY)).s];
    });
    assert.deepEqual(outcome,['party-test-strength',2,-2,1,0,false,true]);
    await page.waitForFunction(()=>document.querySelector('#matchPlateArt[src*="party-clean-strength"]')?.naturalWidth>0);
    assert.ok(await page.locator('#matchPlateArt').isVisible());
    if(height>=620){
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('#exchangeCrowdPanel')).display!=='none');
      await inView('#exchangeCrowdPanel');
      await inView('#exchangePanel');
      await inView('#choices button[data-primary=cont]');
      await inView('.comic-damage');
      assert.equal(await page.locator('#exchangeCrowdPanel figcaption').textContent(),'Push back!');
      assert.equal(await page.locator('#exchangeCrowdPanel strong').textContent(),'×2 Crowd streak');
      assert.equal(await page.locator('#exchangePanel figcaption').textContent(),'Mister Clean');
      assert.equal(await page.locator('.exchange-paper-title').textContent(),'They’re on their feet!');
    } else assert.equal(await page.locator('#exchangeCrowdPanel').isVisible(),false);
    await shot('birthday-strength');
    await page.locator('#choices button[data-primary=cont]').click();
    assert.equal(await page.locator('#vn').getAttribute('data-payoff-strip'),null);



   }
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'×'+height+': 8 chapter cards, 6 Story compositions, notebook, inbox and ending');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
