const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try {
  for(const [width,height] of [[1366,768],[1280,480]]){
   const ctx=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const p=await ctx.newPage(),errors=[];
   p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack));
   await p.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   const btn=(name)=>p.getByRole('button',{name});
   const prep=async type=>p.evaluate(type=>{
    s=freshState();Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,mon:120,bod:70,sk:3,monthN:4});
    showScreen('play');
    const ctx={loc:'Ternhaven',place:'On the road',bg:'road'};
    if(type==='pack'){window.packResult=null;runPackDown($('choices'),r=>window.packResult=r,{protectBody:true});return;}
    const tape={t:'tape-study',ctx,w:0,e:{sk:1},txt:'Study the match.'};
    if(type==='merch')s.f.merchPrinted=true;
    if(type==='reel'){
     s.mo={offers:[],picked:[],notices:[],n:4,wk:0,cal:[{gap:'media'},{},{},{}]};
     s.q=[{t:'reel-cut',w:0,ctx,txt:''}];s.qi=0;
     renderMatchReel(s.q[0]);return;
    }
    s.q=[type==='drive'?R({speaker:'The drive north',head:'The tank',txt:'Time for the drive.',e:{mon:-80},ctx,drive:'ternhaven'}):
      type==='merch'?merchVisit('bcw',0,undefined,true):tape];
    s.qi=0;renderQ();finishTyping();
   },type);
   const cannotSkip=async()=>assert.equal(await p.locator('#choices button').filter({hasText:/skip|without the drill|pack up without|load at normal pace|post the original/i}).count(),0);

   await prep('tape');await cannotSkip();
   for(const label of ['Next clip','Finish tape study']){
    await p.locator('.tape-answers [data-read=cue]').click();await btn(label).click();
   }
   assert.equal(await p.evaluate(()=>s.sk),5);

   await prep('pack');await cannotSkip();
   for(const job of ['ropes','canvas','boards','steel'])await p.locator('.pack-job[data-job='+job+']').click();
   await p.waitForFunction(()=>window.packResult===0);

   await prep('merch');await cannotSkip();
   await btn(/open the table · untimed/i).click();
   const close=btn('Close table');
   for(const size of ['kids','medium','large']){
    assert.equal(await close.isDisabled(),true);
    await p.locator('.merch-shirt[data-size='+size+']').click();
    await p.locator('.merch-serve').click();
   }
   assert.equal(await close.isEnabled(),true);
   await close.click();
   assert.equal(await p.evaluate(()=>s.careerNumbers.shirts),3);

   await prep('reel');await cannotSkip();
   const publish=p.locator('.reel-export');
   assert.equal(await publish.isDisabled(),true);
   await p.locator('.reel-bank [data-shot=action]').click();
   assert.equal(await publish.isDisabled(),true);
   await p.locator('.reel-bank [data-shot=finish]').click();
   assert.equal(await publish.isEnabled(),true);
   await publish.click();
   assert.equal(await p.evaluate(()=>s.q[s.qi].head),'Your reel is live');

   await prep('drive');await cannotSkip();
   assert.equal(await p.locator('#choices button[data-primary=cont]').count(),1);
   await btn(/play the drive/i).click();await cannotSkip();
   assert.equal(await btn('Continue to the venue').count(),0);
   await btn('Start driving').click();await cannotSkip();
   await btn('Continue to the venue').click({timeout:14000});
   assert.ok(await p.evaluate(()=>s.mon>=40 && s.mon<=80));

   await p.evaluate(()=>{
    kayfabeRun=newKayfabe('merc',1);
    const month=Array.from({length:12},(_,round)=>round).find(round=>{
      kayfabeRun.round=round;return kayfabeBackstageScenes(kayfabeRun).some(scene=>scene.exhibition);
    });
    if(month==null)throw Error('Exhibition missing');
    kayfabeRun.round=month;kayfabeRun.backstage={shot:0,after:false};
    showScreen('kayfabe');renderKayfabe();
   });
   const controls=p.locator('#ktvControls');
   assert.equal(await controls.getByRole('button',{name:/skip to the card/i}).count(),0);
   while(!await controls.locator('[data-exhibition-call]').count())await controls.locator('[data-scene-next]').click();
   assert.equal(await controls.getByRole('button',{name:/skip/i}).count(),0);
   await controls.getByRole('button',{name:'Read the ropes'}).click();
   await controls.getByRole('button',{name:'View tonight’s card'}).click();
   assert.equal(await p.evaluate(()=>kayfabeRun.invisibleExhibition),'wait');
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log(width+'×'+height+': no minigame bypass; six activities reach their normal outcomes.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
