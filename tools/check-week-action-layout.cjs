const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:2048,height:1152},reducedMotion:'reduce'});
  p.setDefaultTimeout(8000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
  for(const [width,height] of [[2560,1080],[2048,1152],[1366,768],[1024,576],[390,844],[360,640]]){
   await p.setViewportSize({width,height});
   await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,
      scene:story.findIndex(sc=>sc.stage===3),stageSeen:3,monthN:2,mon:222,bod:16,rp:42,ca:9,mode:'month'});
    s.injuries.elbow=2;s.injuries.back=6;s.f.sheetLesson=true;
    const w=2,offer={id:'birthday',v:'pcyc',name:'A kid’s birthday party',w,carny:'party'};
    s.mo={n:2,wk:w,stage:3,offers:[offer],picked:[offer.id],played:0,cal:[{},{},{show:offer.id},{}]};
    s.q=[{t:'gap',w}];s.qi=0;buildTimeline();updateBars();show();finishTyping();
   });
   await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
   const condition=p.getByRole('region',{name:'Current injuries',exact:true});
   assert.match(await condition.innerText(),/Back 6\/12.*Lingering[\s\S]*Elbow 2\/12.*Sore/s);
   assert.match(await condition.innerText(),/No big lifts/);
   assert.ok(await condition.evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight+1));
   const map=condition.getByRole('button',{name:'Injury map',exact:true});
   await map.click();
   assert.ok(await p.locator('#injuriesBody').isVisible());
   assert.match(await p.locator('#injuriesBody').innerText(),/Back · 6\/12 · Lingering/);
   await p.locator('#notebookClose').click();
   assert.equal(await p.evaluate(()=>document.activeElement.className),'week-condition-map');
   if(width>450){
    const rest=p.locator('#acts [data-k=rest]'),physio=p.locator('#acts [data-k=physio]');
    assert.match(await rest.innerText(),/Elbow settles[\s\S]*Back −2 strain/);
    assert.match(await physio.innerText(),/Back −4 strain/);
    assert.equal(await physio.getByText('Back −4 strain',{exact:true}).getAttribute('title'),'Back strain 6 → 2');
   }
   const messages=p.locator('.week-inbox-open');
   assert.ok(await messages.isVisible());
   await messages.click();
   assert.match(await p.locator('#inboxReader .inbox-body-copy').innerText(),/The ropes are at my place/);
   await p.keyboard.press('Escape');
   assert.equal(await p.locator('#careerInbox').evaluate(e=>e.open),false);
   assert.equal(await p.locator('#careerNotebook').evaluate(e=>e.open),false);
   assert.equal(await messages.evaluate(e=>document.activeElement===e),true);
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const boxes=async selector=>p.locator(selector).evaluateAll(els=>els.filter(e=>e.getClientRects().length).map(e=>{
    const r=e.getBoundingClientRect(), parent=e.closest('#choices').getBoundingClientRect();
    return [e.dataset.k,Math.round(r.top),Math.round(r.bottom),Math.round(parent.bottom)];
   }));
   const layout=await p.locator('#choices').getAttribute('data-week-layout');
   const rects=await boxes('#acts button:not([data-week-extra])');
   assert.equal(rects.length,width<=450?2:6,JSON.stringify({width,height,layout,rects}));
   if(width>=1024){
    const career=await p.evaluate(()=>{
     const pane=$('bars').getBoundingClientRect();
     return ['sk','mon','bod','rp','ca'].map(id=>{
      const e=document.getElementById('row-'+id), r=e.getBoundingClientRect();
      return {id,top:r.top,bottom:r.bottom,visible:r.height>0 && r.top>=pane.top-1 && r.bottom<=Math.min(innerHeight,pane.bottom)+1};
     });
    });
    assert.ok(career.every(r=>r.visible),JSON.stringify({width,height,career}));
    assert.ok(rects.every(([,top,bottom,parent])=>top>=0&&bottom<=Math.min(parent,height)+2),JSON.stringify({width,height,layout,rects}));
    if(width===2048)assert.ok(new Set(rects.map(([,y])=>y)).size<=2);
   }
   if(layout==='tabs'){
    const extra=p.getByRole('button',{name:/Requests & prep/});
    await extra.click();
    assert.ok(await p.locator('#acts button[data-k=errand]').isVisible());
    await p.getByRole('button',{name:'Routine',exact:true}).click();
    const more=p.getByRole('button',{name:'More actions',exact:true});
    const all=new Set();
    for(let page=0;page<4;page++){
     for(const [id,top,bottom,parent] of await boxes('#acts button:not([data-week-extra])')){
      all.add(id);
      assert.ok(top>=0&&bottom<=Math.min(parent,height)+2,JSON.stringify({id,top,bottom,parent,width,height}));
     }
     if(!await more.isVisible()||await more.isDisabled())break;
     await more.click();
    }
    assert.equal(all.size,6);
    assert.ok(all.has('promo'));
   }
   if(process.env.WEEK_LAYOUT_SHOTS)await p.screenshot({path:'/tmp/ih-week-'+width+'.png'});
   assert.equal(await p.evaluate(()=>document.scrollingElement.scrollWidth<=innerWidth+1),true);
   console.log(width+'×'+height+': request toggle, six routine actions and '+layout);
   await p.evaluate(()=>{
    const w=2;s.q=[{t:'ot',w,ctx:weekCtx(w,'Day Job','dayJob')}];s.qi=0;show();finishTyping();
   });
   assert.equal(await p.locator('#otActs [data-k=stay] [data-impact=gain]').innerText(),'+$50 Cash');
   assert.equal(await p.locator('#otActs [data-k=rush] [data-impact=gain]').innerText(),'+$75 Cash');
   assert.match(await p.locator('#otActs [data-k=rush]').innerText(),/−4 Body/);
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
