const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,args:['--no-sandbox'],headless:true});try{
for(const [w,h] of [[2048,1040],[1366,693],[1920,1080],[720,540],[844,390],[667,375],[390,844],[360,640],[320,568]]){
 const p=await b.newPage({viewport:{width:w,height:h},reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto((process.env.GAME_URL || 'file://'+require('node:path').resolve('index.html'))+'?fast');await p.evaluate(()=>document.fonts.ready);
 for(const scene of ['party','redgum','newspaper','win','loss']){
  await p.evaluate(scene=>{
   s=freshState();s.name='Andrew';s.babyfaceNamed=true;s.ringName='Bushido';s.mercName='The Merc';s.sk=1;s.mon=196;s.bod=18;s.rp=46;s.ca=11;s.stageSeen=3;s.f.sheetLesson=true;
   if(scene==='win'||scene==='loss'){
    s.q=[R({kind:'match',speaker:'After the bell',head:scene==='win'?'Win by pinfall':'Loss by pinfall',look:'wrestler',mood:'h',
        txt:'You can still hear the front row from behind the curtain. Someone on the next match leans out to see what happened.\n\nThe timekeeper points at the clock and gives you a thumbs-up. The birthday kid boos at the right time. His aunt asks if this is your real job.',
        matchCard:{opp:'Shane Danger',tone:scene,line:scene==='win'?'Won as agreed':'Lost as agreed',masked:scene==='loss'},e:{bod:-2,rp:4,ca:2},
        ctx:{loc:'A kid’s birthday party',place:'Behind the curtain',bg:'backstage'}})];
   } else {
    const bg={party:'partySetup',redgum:'redgumExterior',newspaper:'redgumFrontPage'}[scene];
    s.q=[L('narr','The ring’s set up. The promoter walks around the outside one last time and glances at the list. You look up to see a couple of people waiting at the rail and pull the last board out of the van.','n',{ctx:{loc:scene==='party'?'A kid’s birthday party':'Moving North',place:'Front lawn',bg}})];
   }
   s.qi=0;updateBars();show();
  },scene);
  await p.evaluate(()=>Promise.all(Array.from(document.querySelectorAll('img')).filter(e=>e.getClientRects().length&&e.src).map(e=>e.decode().catch(()=>{}))));
  const g=await p.evaluate(()=>{
    const q=s=>document.querySelector(s),r=s=>{const e=q(s);if(!e)return null;const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height,e.scrollHeight,e.clientHeight].map(n=>Math.round(n));};
    const f=q('#portSvg img');const pic=q('#momentPanel img');
    return {main:r('#vn .main'),art:r('#momentPanel img'),ratio:pic?.naturalWidth/pic?.naturalHeight,box:r('#dbox'),copy:r('#dialogue'),recap:r('.match-recap'),name:r('.recap-player b'),verdict:r('.recap-verdict'),button:r('#choices button'),portrait:r('#pcard'),portraitArt:r('#portSvg img'),stats:r('#bars'),track:r('#row-bod .bar'),p_src:f?.getAttribute('src')};
  });

  const tag=w+'×'+h+' '+scene;
  const bottom=t=>t[1]+t[3];
  assert.ok(bottom(g.button)<=h+2,tag+' Continue fits');
  assert.ok(g.track[3]>=8,tag+' career meter thick enough');
  if(g.recap){
    assert.ok(g.box[4]<=g.box[5]+2,tag+' no scrolling of whole result');
    assert.ok(g.recap[4]<=g.recap[5]+2,tag+' no scrolling within poster');
    assert.ok(bottom(g.verdict)<=bottom(g.recap)+2&&bottom(g.name)<=bottom(g.recap)+2,tag+' names and verdict visible');
    assert.ok(bottom(g.recap)<=bottom(g.box)+2,tag+' poster fits');
  } else {
    const min=scene==='newspaper'?(w>=1024?300:w>=560?100:80):(w>=1330?650:w>=560?210:145);
    assert.ok(g.art[2]>=min,tag+' art is wide enough '+g.art[2]);
  }
  console.log(tag+' fits');
 }await p.close();assert.deepEqual(errors,[]);
}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
