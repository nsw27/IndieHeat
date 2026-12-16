const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
   for(const helped of [true,false]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    page.setDefaultTimeout(8000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
    await page.evaluate(()=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:70,rp:8,mon:300});
     s.scene=story.findIndex(sc=>sc.loc==='Robby');s.stageSeen=story[s.scene].stage;
     s.step=story[s.scene].steps.findIndex(st=>st.label==='The undercard');
     showScreen('play');updateBars();show();finishTyping();
    });
    await page.getByRole('button',{name:helped?/^Take them aside/:/^Not your card/}).click();
    const state=await page.evaluate(()=>{
     const saved=parseSave(localStorage.getItem(SAVE_KEY)).s;
     return {helped:!!saved.f.showedInterstateCrew,left:!!saved.f.leftInterstateCrew,body:saved.bod};
    });
    assert.deepEqual(state,{helped,left:!helped,body:helped?68:70});
    // Skip the tag bout itself; enter at the original drive step as after the tag payout.
    await page.evaluate(hasHistory=>{
     const saved=parseSave(localStorage.getItem(SAVE_KEY));s=saved.s;s.res=null;s.q=null;s.qi=0;
     if(hasHistory)s.f.oneOffReturnedRing=true;
     s.step=story[s.scene].steps.findIndex(st=>st.interstateLoadout);
     show();finishTyping();
    },helped);
    const panel=page.locator('#momentPanel');
    const file=helped?'interstate-packdown-shared.webp':'interstate-packdown-left.webp';
    await page.waitForFunction(f=>{const i=$('momentPanel').querySelector('img');return !$('momentPanel').hidden && i.src.endsWith(f)&&i.complete&&i.naturalWidth>1000},file);
    assert.equal(await page.locator('#resultHeading').textContent(),helped?'Someone takes the other end':'The boards are still here');
    assert.equal(await page.evaluate(()=>s.bod),68);
    const next=page.getByRole('button',{name:'Continue',exact:true});
    const p=await panel.boundingBox(), n=await next.boundingBox();
    assert.ok(p && p.height>=110 && p.y>=0 && p.y+p.height<=height+1,JSON.stringify({width,height,p}));
    assert.ok(n && n.y>=0 && n.y+n.height<=height+1,JSON.stringify({width,height,n}));
    const d=await page.locator('#dbox').boundingBox();
    if(width>=900)assert.ok(p.width>=width*.38 && p.height>=210 && p.x+p.width<d.x,'Large art beside text: '+JSON.stringify({p,d}));
    if(helped)assert.match(await page.locator('#resultSummary').textContent(),/No extra Body wear/);
    if(process.env.LOADOUT_SHOTS){
      await page.waitForFunction(()=>!document.querySelector('.bars .delta'));
      await page.screenshot({path:'/tmp/ih-loadout-'+(helped?'shared':'left')+'-'+width+'.png'});
    }
    await page.evaluate(()=>{s=parseSave(localStorage.getItem(SAVE_KEY)).s;show();finishTyping();});
    assert.equal(await page.evaluate(()=>s.bod),68,'resuming an applied result does not repeat its effects');
    await next.click(); await page.evaluate(()=>finishTyping());
    assert.match(await page.locator('#dialogue').textContent(),helped?/Just before one/:/Well after one/);
    if(helped){
     for(const line of [/fan club/,/sandwiches/,/This is the big time/]){
      await next.click(); await page.evaluate(()=>finishTyping());
      assert.match(await page.locator('#dialogue').textContent(),line);
      const box=await next.boundingBox();
      assert.ok(box && box.y+box.height<=height+1,'Robby banter must not cut off Continue');
     }
     assert.equal(await page.evaluate(()=>s.bod),68,'The banter changes no Body stats');
    }
    await next.click(); await page.evaluate(()=>finishTyping());
    assert.match(await page.locator('#dialogue').textContent(),/I’m the heel/);
    await page.evaluate(()=>{
     s.q=null;s.qi=0;s.res=null;s.f={};s.step=story[s.scene].steps.findIndex(st=>st.interstateLoadout);show();finishTyping();
    });
    assert.match(await page.locator('#dialogue').textContent(),/^1am/,'legacy save without choice flags keeps the original ride');
    await page.evaluate(()=>{s.f.leftInterstateCrew=true;s.f.ringMedicalSite='head';show();finishTyping();});
    assert.match(await page.locator('#dialogue').textContent(),/^1am/,'medical follow-up does not send the player back to the ring boards');
    assert.equal(await page.evaluate(()=>s.bod),68);
    assert.deepEqual(errors,[]);
    await page.close();
   }
   console.log(width+'×'+height+': both pack-down routes, one-time wear, safe/legacy skip, and story continuity');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
