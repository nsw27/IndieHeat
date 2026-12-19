const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const p=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?live-match',{waitUntil:'domcontentloaded'});
   for(const plan of ['on-time','crowd','corner','skipped']){
    await p.evaluate(()=>{
     s=freshState();Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,bod:90,mon:400,
      scene:story.findIndex(sc=>sc.loc==='Robby'&&sc.stage===6),stageSeen:6});
     s.f.interstateRoadShared=true;
     const it=genPost({venue:'interstate',win:false,tag:true},story[s.scene]).find(x=>x.t==='bout');
     Object.assign(it.b,{phase:3,heat:3});
     it.entranced=true;s.q=[it];s.qi=0;busy=false;showScreen('play');buildTimeline();show();finishTyping();save();
    });
    async function move(key){
     const button=p.locator('#choices button[data-move='+key+']:visible');
     for(let i=0;i<4&&!(await button.count());i++){
      const more=p.locator('.live-calls-more:visible').last();
      if(!(await more.count()))throw Error('No '+key+': '+await p.locator('#choices').innerText());
      await more.click();
     }
     const rect=await button.boundingBox();
     assert.ok(rect&&rect.y>=0&&rect.y+rect.height<=height+1,JSON.stringify(rect));
     const label=await button.innerText();
     await button.click();return label;
    }
    if(plan!=='skipped'){
     const outfit=p.locator('#exchangePanel[data-reaction=saltline-clock]');
     assert.match(await outfit.locator('blockquote').textContent(),/Two more/);
     assert.equal(await outfit.isVisible(),true);
     await move(plan==='on-time'?'clock-on-time':'clock-extra');
     if(plan!=='on-time')await move('saltline-'+plan);
     await move('pair-simple');
     await p.locator('#choices [data-primary=cont]').click();
     assert.equal(await p.evaluate(()=>s.f.robbySaltlineCall),plan);
    }
    const before=await p.evaluate(()=>{
     const sc=story.find(x=>x.loc==='Ternhaven');
     const cfg=sc.steps.find(x=>x.post?.foundingTagTitle).post;
     assertOtherTagUnchanged();
     s.scene=story.indexOf(sc);s.step=sc.steps.findIndex(x=>x.post===cfg);
     s.q=genPost(cfg,sc);s.qi=s.q.findIndex(x=>x.t==='bout');
     const b=s.q[s.qi].b;s.q[s.qi].entranced=true;
     busy=false;show();finishTyping();save();
     return [validState(s),b.tagRecall||null,b.heat,b.trust,b.tag.wind,b.finish];
     function assertOtherTagUnchanged(){
      if(genPost({venue:'widebay',win:true,tag:true,johnnyAngle:true},sc).find(x=>x.t==='bout').b.tagRecall)
       throw Error('Saltline leaked into the later rivalry');
     }
    });
    assert.deepEqual(before.slice(0,2),[true,plan==='skipped'?null:plan]);
    assert.equal(before.at(-1),'win','Ternhaven’s booked winner must not change');
    await p.reload({waitUntil:'domcontentloaded'});await p.locator('#contBtn').click();
    await p.locator('#choices[data-call-deck=live]').waitFor();
    const panel=p.locator('#exchangePanel[data-reaction=saltline-recall]');
    if(plan==='skipped'){
     assert.equal(await panel.count(),0);
     assert.equal(await p.locator('#choices [data-move=pair-encore]').count(),0);
     continue;
    }
    assert.equal(await panel.isVisible(),true);
    assert.match(await panel.locator('figcaption').textContent(),/Robby.*Ternhaven/);
    const label=await move({'on-time':'pair-start',crowd:'pair-johnny',corner:'pair-encore'}[plan]);
    assert.match(label,{'on-time':/Short call/i,crowd:/Saltline clap/i,corner:/hand signal/i}[plan]);
    await panel.waitFor();
    assert.match(await panel.locator('blockquote').textContent(),{'on-time':/Right here/i,crowd:/One more/i,corner:/See my hand/i}[plan]);
    const picture=panel.locator('img');
    await p.waitForFunction(()=>document.querySelector('#exchangePanel img').naturalWidth>0);
    assert.match(await picture.getAttribute('src'),plan==='crowd'?/front-row/:plan==='corner'?/hot-tag-close/:/robby/);
    assert.deepEqual(await p.evaluate(()=>{
     const b=s.q[s.qi].b;return [b.heat-b.last.heatBefore,b.trust-b.last.trustBefore,b.tag.wind-b.last.partnerWindBefore,b.tag.legal,b.tag.lane,validState(s)];
    }),{'on-time':[0,1,0,'you',true,true],crowd:[3,0,-2,'johnny',false,true],corner:[1,0,-1,'johnny',true,true]}[plan]);
   }
   assert.deepEqual(errors,[]);
   await p.close();
   console.log(width+'x'+height+': real Saltline finish, restored Ternhaven opener, three distinct effects and comic cuts; skipped match and later rivalry unaffected.');
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
