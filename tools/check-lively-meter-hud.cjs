const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height,circuit] of [[1366,768,false],[1280,480,true],[1024,576,false]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const seeds=async()=>page.evaluate(circuit=>{
     if(circuit)startCircuitRun('Andrew','Damian','damian');
     else {s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,known:{tnt:true,awf:true,bcw:true}});}
     showScreen('play');resetPlayUI();buildTimeline();
     const it=makeBout({opp:'Rocco Steel',caller:'veteran',finish:'win',venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'show'}});
     Object.assign(it.b,{phase:0,wind:6,trust:3,heat:3,sixBeat:true,bushidoGear:true,format:'feature',ring:'standard',position:'centre'});
     it.entranced=true;s.mode='month';s.q=[it];s.qi=0;busy=false;show();finishTyping();
   },circuit);
   const skip=page.getByRole('button',{name:'Skip entrance',exact:true});
   const storyLock=()=>page.evaluate(()=>{
    const root=$('choices'),b=root.querySelector('[data-move=lock]'),pages=root.querySelector('.match-call-pages');
    if(!b||b.disabled)throw Error('No opening lock-up');
    if(pages){pages.reveal(b);root.querySelector('.move-slide-confirm').click();}
    else b.click();
   });
   async function visualRails(selector){
    return page.locator(selector).evaluateAll(els=>els.flatMap(rail=>{
     if(!rail.getClientRects().length)return [];
     const r=rail.getBoundingClientRect(), parent=rail.parentElement.getBoundingClientRect();
     return [{height:r.height,contained:r.bottom<=parent.bottom+1&&r.bottom<=innerHeight+1&&r.top>=0,
      pips:rail.children.length,filled:rail.querySelectorAll('.filled').length}];
    }));
   }
   async function visibleControls(container,selector){
    const controls=await page.locator(container+' '+selector).evaluateAll(els=>els.filter(e=>!e.disabled&&e.offsetWidth>0&&e.offsetHeight>0).map(b=>{
     const r=b.getBoundingClientRect();return r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1;
    }));
    assert.ok(controls.length && controls.every(Boolean),JSON.stringify(controls));
   }
   const matchBars='#vn.in-bout .bout-meters .stat-blocks';
   const broadcastBars='#ktvContent .ktv-meter-rail';
   const min=height>=700?18:height<=500?10:12;
   await seeds();if(await skip.isVisible())await skip.click();
   let rails=await visualRails(matchBars);
   assert.ok(rails.length>=3 && rails.every(r=>r.height>=min&&r.contained),JSON.stringify(rails));
   await visibleControls('#choices','.move-slide-confirm,button[data-move]');
   await storyLock();
   await page.locator('#vn.in-bout[data-payoff=match] .match-stat-delta').first().waitFor({state:'attached'});
   const read=await page.evaluate(()=>{
    const get=id=>{const el=$(id),parent=el.closest('label'),seg=parent.querySelector('.stat-blocks');return {
     value:el.value,filled:seg.querySelectorAll('.filled').length, gain:seg.querySelectorAll('[data-pip-shift=gain]').length,
     spent:seg.querySelectorAll('[data-pip-shift=spent]').length,
     effect:getComputedStyle(seg.querySelector('[data-pip-shift]')||seg,'::after').animationName};};
    return [get('boutHeat'),get('boutWind')];
   });
   assert.deepEqual(read.map(r=>[r.value,r.filled,r.gain,r.spent]),[[4,4,1,0],[5,5,0,1]]);
   assert.deepEqual(read.map(r=>r.effect),['meter-add-ink','meter-spend-ink']);
   await visibleControls('#choices','[data-primary=cont]');
   rails=await visualRails(matchBars);
   assert.ok(rails.every(r=>r.height>=min&&r.contained),JSON.stringify(rails));

   await page.evaluate(()=>{
    openKayfabe();kayfabeRun=newKayfabe('robby',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
    Object.assign(kayfabeRun,{wind:5,other:7,body:9,momentum:0});renderKayfabe();
   });
   rails=await visualRails(broadcastBars);
   assert.deepEqual(rails.map(r=>r.pips),[10,5,3,8]);
   assert.ok(rails.every(r=>r.height>=min&&r.contained),JSON.stringify(rails));
   assert.equal(await page.locator('#ktvContent [data-pip-shift]').count(),0);
   await page.locator('#ktvControls [data-move=counter]').click();
   const tv=await page.locator('#ktvContent .ktv-meter').evaluateAll(rows=>rows.map(row=>[
    row.dataset.meter,row.querySelector('.ktv-meter-value').textContent,
    row.querySelectorAll('[data-pip-shift=gain]').length,row.querySelectorAll('[data-pip-shift=spent]').length,
    row.querySelector('.ktv-meter-receipt')?.textContent
   ]));
   for(const [key,text,up,down,receipt] of tv){
     const cur=Number(text.split('/')[0]),start={body:9,wind:5,heat:0,rival:7}[key],change=cur-start;
     assert.equal(receipt,change===0?undefined:(change>0?'+':'−')+Math.abs(change));
     assert.equal(up,Math.max(0,change));assert.equal(down,Math.max(0,-change));
   }
   assert.ok(tv.some(r=>r[2])&&tv.some(r=>r[3]),JSON.stringify(tv));
   await visibleControls('#ktvControls','button');
   if(process.env.SHOT_DIR && width!==1024){
    await page.locator('.ktv-rail img').evaluate(img=>img.decode());
    await page.locator('#ktvContent').evaluate(el=>{
      for(const a of el.getAnimations({subtree:true})){
        if(/meter-(add|spend)-ink/.test(a.animationName||'')){a.pause();a.currentTime=145;}
      }
    });
    await page.screenshot({path:process.env.SHOT_DIR+'/chunky-tv-meters-'+width+'.png'});
   }

   await page.emulateMedia({reducedMotion:'reduce'});
   await page.evaluate(()=>renderKayfabe());
   await page.locator('#ktvControls [data-move=recover]').click();
   assert.equal(await page.locator('#ktvContent [data-pip-shift]').count(),0);
   assert.ok(await page.locator('.ktv-meter-receipt').count(),'Keep the signed receipt without animation');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': thicker '+(circuit?'Circuit':'Story')+' and Kayfabe meters; real deltas, in-frame controls and reduced motion.');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
