const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[390,844]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:width<800?'reduce':'no-preference'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const cases=await p.evaluate(()=>[
    ...Object.entries(VENUE_ARENA).map(([venue,key])=>({venue,key})),
    ...Object.entries(EVENT_ARENA).map(([carny,key])=>({carny,key,venue:'pcyc'}))
   ]);
   for(const info of cases){
    await p.evaluate(({venue,carny})=>{
     s=freshState();Object.assign(s,{name:'Ari',ringName:'Bushido',stageSeen:5,scene:story.findIndex(x=>x.stage===5)});
     const it=makeBout({opp:'Kid Venom',caller:'showboat',finish:'loss',venue,ctx:{loc:'Venue audit',place:'Ringside',bg:'hall'}});
     if(carny)it.b.carny=carny;
     it.b.heat=5;s.q=[it];s.qi=0;show();finishTyping();
    },info);
    const plate=p.locator('#boutArt[data-illustrated="'+info.key+'"]');
    await plate.waitFor({state:'visible',timeout:8000});
    const a=await p.evaluate(async ({key})=>{
     const group=document.querySelector('#venueSpectators'), images=[...group.querySelectorAll('image')];
     const urls=[document.querySelector('#arenaBackdrop').getAttribute('href'),...new Set(images.map(i=>i.getAttribute('href')))];
     await Promise.all(urls.map(async src=>{const img=new Image();img.src=src;await img.decode();}));
     const kids=images.filter(i=>i.parentNode.dataset.sprite.startsWith('party-')&&i.parentNode.dataset.sprite!=='party-parent');
     return { count:images.length,kids:kids.length,childMax:Math.max(0,...kids.map(i=>+i.getAttribute('height'))),
       unique:new Set(kids.map(i=>i.parentNode.dataset.sprite)).size, painted:urls[0].includes('-room-layer.webp')||urls[0].startsWith('data:'),
       behind:group.nextElementSibling.id==='ringPlate',
       distinct:images.every(i=>i.parentNode.classList.contains('venue-spectator')),
       stable:document.documentElement.scrollWidth<=innerWidth+1,
       motion:images[0]&&getComputedStyle(images[0]).animationName};
    },info);
    assert.ok(a.count>=8&&a.behind&&a.distinct&&a.painted&&a.stable,JSON.stringify({info,a}));
    if(info.key==='party'){
     assert.equal(a.unique,4);
     assert.ok(a.kids>=8 && a.childMax<35,JSON.stringify(a));
     assert.equal(a.motion==='none',width<800);
    }
    if(process.env.CAPTURE_VENUES && width===1366)await p.locator('.bout-stage').screenshot({path:'/tmp/ih-venue-'+info.key+'.png'});
   }
   await p.evaluate(()=>{
    const drill=makeBout({opp:'Training Partner',caller:'veteran',finish:'loss',drill:true,ctx:{loc:'Practice',place:'Ring',bg:'hall'}});
    s.q=[drill];s.qi=0;show();finishTyping();
   });
   assert.equal(await p.locator('#venueSpectators image').count(),0);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': '+cases.length+' room layers and scaled spectators; no crowd in training');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
