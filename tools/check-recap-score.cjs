const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for (const [width,height] of [[2048,1152],[1366,768],[1024,576],[390,844],[360,640]]) {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   for(const mode of ['tag','loss','masked','plain']){
    await page.evaluate(mode=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:mode==='tag'?'Bushido of South Coast':'Bushido',babyfaceNamed:true,heelName:'Merc',stageSeen:4,sk:7});
     const win=mode!=='loss';
     s.scene=story.findIndex(sc=>sc.stage===4);s.f.sheetLesson=true;
     s.q=[R({kind:'match',speaker:'After the bell',head:win?'Win by pinfall':'Loss by pinfall',look:'wrestler',mood:win?'h':'n',
       txt:'The front row is still stamping as you get through the curtain. You used every bit of the crowd to pull the rookie through the last exchange. '.repeat(4),
       matchCard:{opp:mode==='tag'?'Ternhaven Challengers':'Shane Danger',tone:win?'win':'',line:win?'Won as agreed':'Lost as agreed',tag:mode==='tag',masked:mode==='masked',
        ...(mode==='plain'?{}:{stars:mode==='loss'?3.5:4.5,best:win,streak:4,behind:win?undefined:'roar'})},e:{bod:-3,rp:4,ca:3},
       ctx:{loc:'Ternhaven',place:'Behind the curtain',bg:'backstage'}})];
     s.qi=0;updateBars();show();finishTyping();
    },mode);
    await page.evaluate(async()=>{await document.fonts.ready; await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
    const snapshot=await page.evaluate(()=>{
     const box=sel=>{const r=document.querySelector(sel)?.getBoundingClientRect();return r&&{top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height}};
     const nodes=Object.fromEntries(['.match-recap','.match-face','.match-card-names','.recap-verdict','.recap-stars','.recap-behind','.recap-streak','#choices [data-primary=cont]','.recap-rewards','#dialogue'].map(k=>[k,box(k)]));
     return {nodes,scroll:document.scrollingElement.scrollHeight,doc:document.scrollingElement.scrollWidth,rating:document.querySelector('.recap-stars')?.textContent};
    });
    const {nodes:n}=snapshot,card=n['.match-recap'];
    assert.ok(n['.match-face'].height >= (width>=881?48:14),JSON.stringify({width,height,mode,n}));
    assert.ok(n['.match-card-names'].bottom<=n['.recap-verdict'].top+1);
    for(const key of ['.recap-verdict','.recap-stars','.recap-behind','.recap-streak']){
     const r=n[key];
     if(r) assert.ok(r.top>=card.top-1 && r.bottom<=card.bottom+1 && r.left>=card.left-1 && r.right<=card.right+1,JSON.stringify({width,mode,key,r,card}));
    }
    for(const key of ['#choices [data-primary=cont]','.recap-rewards']) assert.ok(n[key].bottom<=height+1,JSON.stringify({width,mode,key,n}));
    assert.ok(snapshot.doc<=width+1 && snapshot.scroll<=height+1);
    assert.equal(await page.locator('.recap-crown').count(), mode==='loss'?0:1);
    if(mode!=='plain') assert.match(snapshot.rating,mode==='loss'?/3\.5\/5/:/4\.5\/5/);
    await page.getByRole('region',{name:'After the bell story'}).focus();
    await page.keyboard.press('End');
    if(width===1024) await page.waitForFunction(()=>document.getElementById('dialogue').scrollTop>0);
    if(process.env.CAPTURE && width===1024 && mode==='loss') await page.screenshot({path:process.env.CAPTURE});
   }
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'×'+height+': tag win, booked loss, masked win and no-rating result fit');
  }
 } finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
