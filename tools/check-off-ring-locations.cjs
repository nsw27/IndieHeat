const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(8500);
   const errors=[],missing=[];
   p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>{if(r.url().includes('/off-ring/'))missing.push(r.url());});
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const setup=()=>p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Ari',ringName:'Bushido',babyfaceNamed:true,stageSeen:5,scene:story.findIndex(x=>x.stage===5),mon:250,bod:76,monthN:3,mode:'month'});
    s.mo={n:3,stage:5,offers:[],picked:[],wk:0,played:0,cal:[0,1,2,3].map(w=>({w,gap:null,show:null}))};
    buildTimeline();updateBars();
   });
   const scene=()=>p.locator('body').getAttribute('data-scene');
   const paint=async(key,file)=>{
    assert.equal(await scene(),key);
    await p.waitForFunction(({key,file})=>{
      const img=document.querySelector('.bg.on[data-scene="'+key+'"] img');
      return img?.complete&&img.naturalWidth>0&&(img.src.endsWith('/off-ring/'+file+'.webp')||img.src.startsWith('data:'));
    },{key,file});
    assert.equal(await p.evaluate(()=>document.scrollingElement.scrollWidth<=innerWidth+1),true);
   };
   for(const [key,site,file] of [['trainingYard','crimson','crimson-yard'],['trainingHall','local','local-training'],['redgumTraining','redgum','redgum-practice'],['switchyard','dragon','dragon-den']]){
    await setup();
    await p.evaluate(({key,site})=>{
     const ctx={loc:'Practice',place:'Before the drill',bg:key};
     const it=makeBout({opp:'Training Partner',caller:'veteran',finish:'loss',drill:true,ctx});
     if(site==='redgum')it.b.interruptions='shed';
     s.q=[L('narr','Time for the drill.',null,{ctx}),it];s.qi=0;show();finishTyping();
    },{key,site});
    await paint(key,file);
    await p.getByRole('button',{name:'Continue',exact:true}).click();
    const practice=p.locator('#practiceBackdrop');
    await practice.waitFor({state:'visible'});
    assert.equal(await p.locator('#boutArt').getAttribute('data-practice-room'),site);
    const loose=await practice.evaluate(async e=>{
      const url=e.getAttribute('href'),img=new Image();img.src=url;await img.decode();
      return url.startsWith('data:')?'data':url.split('/').at(-1);
    });
    assert.ok(loose==='data'||loose===site+'-live.webp');
    assert.equal(await p.locator('#ringPlate').isVisible(),true);
    assert.equal(await p.locator('#boutCrowd').evaluate(e=>getComputedStyle(e).display),'none');
    assert.equal(await p.evaluate(async()=>{
      for(const [id,pose] of [['trainFist','fist'],['trainOpen','open']]){
        const figure=$(id),url=figure.getAttribute('href'),img=new Image();
        img.src=url;await img.decode();
        if(!url.endsWith('/practice-'+pose+'.webp')&&!url.startsWith('data:'))return false;
        if(img.naturalHeight<450||Number(figure.getAttribute('y'))+Number(figure.getAttribute('height'))!==196)return false;
      }
      return true;
    }),true,'Both full-body practice poses load and use the same mat anchor');
    if(process.env.OFFRING_SHOTS&&width===1366){await p.waitForTimeout(270);await p.screenshot({path:'/tmp/ih-off-ring-'+site+'.png'});}
   }
   for(const [venue,key,file] of [['pcyc','backstage','hall-locker'],['bcw','redgumLocker','redgum-locker'],['widebay','coastLocker','coast-locker'],['av','framehouseCrew','framehouse-backstage'],['tntInter','expoCrew','expo-crew']]){
    await setup();
    await p.evaluate(venue=>{
     const ctx={loc:'Show night',place:'Before the bell',bg:venueRoom(venue)};
     const bout=makeBout({opp:'Shane Danger',caller:'showboat',finish:'loss',venue,ctx,w:0});
     s.q=[{t:'call',w:0,ctx,bout,fare:offerFare({v:venue})}];s.qi=0;show();finishTyping();
    },venue);
    await paint(key,file);
    await p.evaluate(venue=>{
     // Older save shape: original generic backstage background and venue key.
     s.q=[R({kind:'env',speaker:'After the show',head:'The envelope',txt:'You open it.',e:{mon:12},ctx:{loc:'The hall',place:'Behind the curtain',bg:'backstage'},v:venue})];
     s.qi=0;show();finishTyping();save();
    },venue);
    await paint(key,file);
    await p.reload();await p.locator('#contBtn').click();await paint(key,file);
    assert.equal(await p.evaluate(()=>s.mon),262);
   }
   for(const [ctx,key,file] of [
     [{loc:'Kestrel side door',place:'Outside · Before doors',bg:'street'},'kestrelDoor','kestrel-side-door'],
     [{loc:'Pack-Down',place:'Car park · 1am',bg:'street'},'hallLoadout','hall-loadout'],
     [{loc:'A kid’s birthday party',place:'Front lawn · By the cake table',bg:'partySide'},'partySide','birthday-side']
   ]){
    await setup();await p.evaluate(ctx=>{s.q=[L('narr','A quiet moment.',null,{ctx})];s.qi=0;show();finishTyping();},ctx);await paint(key,file);
   }
   await p.evaluate(()=>{
    const ctx={loc:'The oval',place:'Boots still open',bg:'ovalShow'};
    s.q=[{t:'door',ctx,v:'backyard'}];s.qi=0;show();finishTyping();
   });
   assert.equal(await scene(),'ovalShow','outdoor show does not acquire an indoor locker or hall');
   assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
   await p.close();
   console.log(width+'×'+height+': four practice rooms, five backstage routes, side door/load-out/party, and resume pay verified');
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
