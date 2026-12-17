const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const profiles=[
 {name:'Rocco Steel',key:'rocco',venue:'bcw',prep:'strike-prep',impact:'strike',width:1366,height:768},
 {name:'Shane Danger',key:'shane',venue:'av',prep:'strike',impact:'strike-contact',width:1366,height:768},
 {name:'Shane Danger',key:'shane',venue:'av',prep:'strike',impact:'strike-contact',width:1280,height:480},
];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const profile of profiles){
   const page=await browser.newPage({viewport:{width:profile.width,height:profile.height},reducedMotion:'no-preference'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL||'http://127.0.0.1:8966/index.html',{waitUntil:'domcontentloaded'});
   const fixture=await page.evaluate(({name,venue})=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(r=>r.stage===4),stageSeen:4,bod:85});
    showScreen('play');buildTimeline();
    const ctx={loc:'In the ring',place:'Centre ring',bg:'framehouse'};
    const match=makeBout({opp:name,caller:'veteran',finish:'loss',venue,ctx});
    Object.assign(match.b,{phase:1,bushidoGear:true,format:'feature',heat:2,wind:5,trust:3,production:'normal',position:'centre'});
    s.q=[match];s.qi=0;renderQ();finishTyping();
    return {style:match.b.opponentStyle,moves:boutOptions(match.b).map(([key])=>key)};
   },profile);
   assert.equal(fixture.style,profile.key);
   assert.ok(fixture.moves.includes('sell'),JSON.stringify(fixture));
   await page.waitForFunction(k=>preparedNpcStrike(k),profile.key,{timeout:9000});
   await page.evaluate(()=>{const key=$('choices').querySelector('[data-move="sell"]');$('choices').querySelector('.match-call-pages').reveal(key);});
   await page.locator('.move-slide-confirm').evaluate(e=>e.click());
   await page.waitForFunction(()=>$('boutArt').dataset.npcSetup==='turn');
   const actual=await page.evaluate(()=>{
    const art=$('boutArt'),prep=$('npcStrikePrepArt'),hit=$('npcActionArt');
    const floor=n=>Number(n.getAttribute('y'))+Number(n.getAttribute('height'));
    const frame=art.closest('.ring-frame');
    return {pose:art.dataset.npcPose,kit:art.dataset.npcKit,prep:prep.getAttribute('href'),impact:hit.getAttribute('href'),
     floor:[floor(prep),floor(hit)],fore:!!($('npcActionLayer').compareDocumentPosition(art.querySelector('.depth-front-ropes'))&4),
     move:s.q[0].b.last.move,finish:s.q[0].b.finish,delay:frame.style.getPropertyValue('--move-contact')};
   });
   assert.deepEqual([actual.pose,actual.kit,actual.move,actual.finish,actual.delay],['strike',profile.key,'sell','loss','0.42s']);
   assert.ok(actual.prep.endsWith(profile.key+'-'+profile.prep+'.webp'),actual.prep);
   assert.ok(actual.impact.endsWith(profile.key+'-'+profile.impact+'.webp'),actual.impact);
   assert.deepEqual(actual.floor,[141,141]);
   assert.ok(actual.fore,'Action cels must paint before the foreground rope layer');
   for(const [time,expected,label] of [[150,[1,0,0],'windup'],[420,[0,1,0],'contact'],[900,[0,0,1],'recovery']]){
    const opacity=await page.evaluate(ms=>{
     for(const a of $('boutArt').getAnimations({subtree:true})){a.pause();a.currentTime=ms;}
     return ['npcStrikePrepArt','npcActionArt','paintedOpponent','npcPrepFootprints','npcContactFootprints'].map(k=>+getComputedStyle($(k)).opacity);
    },time);
    assert.deepEqual(opacity,[...expected,expected[0],expected[1]],`${profile.name}: at ${time}ms`);
    if(process.env.SHOT_DIR&&label!=='recovery')await page.screenshot({path:process.env.SHOT_DIR+'/'+profile.key+'-'+label+'-'+profile.width+'x'+profile.height+'.png',animations:'allow'});
   }
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(profile.name+': live Heat choice, matching action cels on canvas, timed swap, stable booked finish and foreground ropes.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
