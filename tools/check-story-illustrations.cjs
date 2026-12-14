const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]) {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const showAt=async (target,kind)=>page.evaluate(({target,kind})=>{
    s=freshState();const i=story.findIndex(sc=>sc.loc===target);
    Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:story[i].stage,scene:i,mon:160,bod:63});
    s.f.sheetLesson=true;
    showScreen('play');buildTimeline();updateBars();
    if(kind==='debut')s.step=story[i].steps.findIndex(x=>x.txt?.startsWith?.('You show your grandfather'));
    if(kind==='belts'){
     s.q=genPost({venue:'widebay',win:true,tag:true,foundingTagTitle:true},story[i]);
     s.qi=s.q.findIndex(q=>q.ctx?.bg==='ternhavenBelts');
    }
    if(kind==='shirts'){
     s.f.merchPrinted=true;s.f.redgumBellPressure=true;
     s.step=story[i].steps.findIndex(x=>x.bout==='redgumFans');
    }
    if(kind==='fridge')s.step=story[i].steps.findIndex(x=>x.ctx?.bg==='interstateFridge');
    if(kind==='headbands'){
     s.f.fanHeadbands=true;
     s.step=story[i].steps.findIndex(x=>x.ctx?.bg==='redgumHeadbands');
    }
    if(kind==='physio'){
     s.mode='month';
     s.mo={n:2,wk:0,stage:3,offers:[],picked:[],played:0,cal:[{},{},{},{}]};
     s.injuries={back:7};
     s.q=genGap('physio',0);s.qi=0;
    }
    if(kind==='book'){
     s.mode='month';
     s.mo={n:2,wk:0,stage:3,offers:[],picked:[],played:0,cal:[{},{},{},{}]};
     s.q=genGap('rest',0);s.qi=0;
    }
    show();finishTyping();
   },{target,kind});
   for (const [target,kind,scene,file] of [
    ['After the Debut','debut','debutReplay','debut-replay'],
    ['After the Debut','book','bedtimeBook','bedtime-dragon'],
    ['The Kitchen','shirts','firstShirtTable','first-shirt-table'],
    ['Ternhaven','belts','ternhavenBelts','ternhaven-tag-belts'],
    ['Robby','fridge','interstateFridge','interstate-fridge'],
    ['The Kitchen','headbands','redgumHeadbands','redgum-headbands'],
    ['After the Debut','physio','physioConsult','physio-consult']
   ]){
    await showAt(target,kind);
    const art=page.locator('#momentPanel img');
    await art.evaluate(i=>i.decode());
    await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
    assert.equal(await page.locator('#vn').getAttribute('data-scene'),scene);
    assert.equal(await art.evaluate((img,file)=>img.getAttribute('src')===artworkURL('assets/story-moments/'+file+'.webp'),file),true);
    assert.ok((await art.getAttribute('alt')).length>25);
    assert.ok(await art.evaluate(i=>i.getBoundingClientRect().height > 65),kind+' is too small');
    if(width>=1024){
     assert.ok(await art.evaluate(i=>i.getBoundingClientRect().height>=145),kind+' is a thumbnail on PC');
     assert.ok(await page.locator('#dialogue').evaluate(d=>d.getBoundingClientRect().height>=50),kind+' clips the prose');
    }
    const next=page.getByRole('button',{name:'Continue',exact:true});
    assert.ok(await next.evaluate(b=>b.getBoundingClientRect().bottom<=innerHeight+1),kind+' hides Continue at '+width);
    assert.equal(await page.evaluate(()=>document.scrollingElement.scrollHeight>innerHeight+1),false);
    if(process.env.SHOTS && width===1024) await page.screenshot({path:process.env.SHOTS+'-'+kind+'.png'});
    const data=await page.evaluate(kind=>{
     if(kind==='shirts') return {payout:s.q[s.qi].real.mon,plates:redgumPressureOpening().filter(b=>b.kind==='first-shirts').map(b=>b.plate)};
     if(kind==='book') return {shown:s.f.bedtimeArtSeen,next:genGap('rest',1)[0].ctx.bg};
     if(kind==='belts') return {honor:!!s.f.foundingTagChampions,next:s.q[s.qi+1]?.t};
     if(kind==='headbands') {
      const gate=story[s.scene].steps[s.step].if;
      return {made:gate(s),unmade:gate({...s,f:{...s.f,fanHeadbands:false}})};
     }
     if(kind==='physio') return {paid:s.q[0].real.mon,changed:s.q[0].real.bod};
     return {next:story[s.scene].steps[s.step+1]?.who};
    },kind);
    if(kind==='shirts') assert.deepEqual(data,{payout:30,plates:['firstShirtTable']});
    if(kind==='book') assert.deepEqual(data,{shown:true,next:'home'});
    if(kind==='belts') assert.deepEqual(data,{honor:false,next:'bout'});
    if(kind==='headbands') assert.deepEqual(data,{made:true,unmade:false});
    if(kind==='physio') assert.deepEqual(data,{paid:-45,changed:3});
    if(kind==='debut') assert.deepEqual(data,{next:'wife'});
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': seven story illustrations load without blocking Continue');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
