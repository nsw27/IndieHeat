const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../bout.js'),'utf8')+'\nA={startBout,boutOptions,matchChoiceReadout,wrestleBeat};',ctx);
const A=ctx.A;
const start=wind=>({...A.startBout({body:75,caller:'veteran',finish:'win'}),sixBeat:true,phase:2,
 format:'feature',opponentStyle:'rocco',groundDropEnabled:true,wind,heat:2,trust:3,position:'centre',ring:'standard'});
for(const [wind,follow] of [[2,false],[3,true],[4,true]]){
 const bout=start(wind),card=A.matchChoiceReadout(bout,'suplex');
 assert.equal(card.next,follow?'ground-follow-up':'');
 assert.equal(A.wrestleBeat(bout,'suplex'),true);
 assert.equal(bout.last.holdPhase,follow);
 assert.equal(bout.groundDrop,follow?'open':undefined);
 if(!follow)continue;
 const expected=wind===3?['ground-elbow-drop','ground-back-off','ground-press-cover']:['ground-elbow-drop','ground-leg-drop','ground-back-off','ground-press-cover'];
 assert.deepEqual(Array.from(A.boutOptions(bout),row=>row[0]),expected);
 for(const key of expected){
  const branch=structuredClone(bout);branch.last=null;
  const prior=branch.wind;
  assert.equal(A.wrestleBeat(branch,key),true);
  assert.equal(branch.wind-prior,{'ground-elbow-drop':-1,'ground-leg-drop':-2,'ground-back-off':1,'ground-press-cover':-Math.min(2,prior)}[key]);
  assert.equal(branch.groundDrop,'spent');
  assert.equal(branch.last.result,null);
  assert.equal(branch.finish,'win');
 }
}
console.log('Ground follow-ups stay optional and preserve the booked finish.');

if(process.env.GAME_URL)(async()=>{
 const {chromium}=require('playwright');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 for(const [width,height] of [[1366,768],[1280,480]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  await page.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true});showScreen('play');buildTimeline();
   const it=makeBout({opp:'Rocco Steel',caller:'veteran',finish:'win',venue:'bcw',ctx:{loc:'The hall'}});
   Object.assign(it.b,{phase:2,sixBeat:true,format:'feature',opponentStyle:'rocco',wind:4,heat:2,trust:3,position:'centre',ring:'standard',groundDropEnabled:true});
   s.q=[it];s.qi=0;s.mode='month';it.entranced=true;show();finishTyping();
  });
  const choose=key=>page.evaluate(key=>{
   const box=$('choices'),button=box.querySelector('[data-move='+key+']');
   const pages=box.querySelector('.match-call-pages');pages.reveal(button);box.querySelector('.move-slide-confirm').click();
  },key);
  await choose('suplex');
  await page.locator('#boutArt[data-snap-rig]').waitFor({state:'attached'});
  const poses=await page.evaluate(()=>{
   const painted=id=>$(id).getAttribute('href').split('/').at(-1);
   const p=$('snapPlayerMotion'),o=$('snapRivalMotion');
   return [painted('snapPlayerGrip'),painted('snapRivalGrip'),painted('snapPlayerDrive'),
     getComputedStyle(p).animationName,getComputedStyle(o).animationName,p.style.transformOrigin,o.style.transformOrigin];
  });
  assert.deepEqual(poses.slice(0,5),['bushido-grip.webp','rocco-caught-wrist.webp','bushido-slam.webp','ih-snap-player-motion','ih-snap-rival-motion']);
  assert.notEqual(poses[5],poses[6],'each pivot belongs to its own wrestler');
  await page.locator('#boutArt[data-opponent-down=ground]').waitFor({state:'attached'});
  const follow=page.getByRole('button',{name:'Choose a follow-up'});
  await follow.click();
  assert.equal(await page.locator('#boutArt[data-opponent-down=ground]').count(),1);
  assert.equal(await page.locator('#choices .match-call-heading').getAttribute('data-available-moves'),'4');
  await choose('ground-elbow-drop');
  assert.deepEqual(await page.evaluate(()=>[s.q[0].b.wind,s.q[0].b.groundDrop,s.q[0].b.last.move,s.q[0].b.finish]),[1,'spent','ground-elbow-drop','win']);
  await page.evaluate(()=>{
   openKayfabe();kayfabeRun=newKayfabe('cal',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
   Object.assign(kayfabeRun,{wind:4,turn:1,other:3,body:9,momentum:2,position:'ropes'});
   kayfabeRun.active.opponent='rocco';kayfabeRun.active.rule='nodq';renderKayfabe();
  });
  const call=page.locator('#ktvControls [data-move=suplex]');
  await call.waitFor({state:'visible'});
  assert.match(await call.innerText(),/−2 Stamina/);assert.match(await call.innerText(),/−3 Rival Health/);
  assert.match(await call.innerText(),/−1 Momentum/);assert.match(await call.innerText(),/Rival loses the rope escape/);
  const all=await page.locator('#ktvControls [data-move]').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()));
  assert.ok(all.length>=6 && all.every(r=>r.left>=0 && r.top>=0 && r.right<=width+1 && r.bottom<=height+1),JSON.stringify(all));
  const paths=await page.evaluate(async()=>Promise.all(Object.keys(KAYFABE_CAST).map(async key=>{
   const path=kayfabePose(key,'suplex-drive'),im=new Image();im.src=artworkURL(path);
   try{await im.decode();return null;}catch{return [key,path];}
  })));
  assert.deepEqual(paths.filter(Boolean),[]);
  await call.click();
  const beat=page.locator('.ktv-board[data-tv-snap-suplex][data-mat-impact=solid]');
  await beat.waitFor({state:'visible'});
  const picture=await beat.evaluate(board=>{
   const blue=board.querySelector('[data-corner=blue]'), red=board.querySelector('[data-corner=red]');
   const actors=[blue,red];
   const get=(el,cel)=>getComputedStyle(el.querySelector('[data-beat-cel='+cel+']')).backgroundImage;
   const stars=actors.map(el=>el.getAnimations().find(a=>a.animationName.startsWith('ktv-snap-suplex-')));
   const old=stars.map(a=>a?.currentTime);
   stars.forEach(a=>{if(a)a.currentTime=415;});
   const span=Math.abs(parseFloat(getComputedStyle(blue).left)-parseFloat(getComputedStyle(red).left))/board.clientWidth;
   stars.forEach((a,i)=>{if(a)a.currentTime=old[i];});
   return {motions:stars.map(a=>a?.animationName),span,blue:get(blue,'suplex-grip'),red:get(red,'suplex-grip')};
  });
  assert.deepEqual(picture.motions,['ktv-snap-suplex-thrower','ktv-snap-suplex-rival'],'Mat spring must not replace the throw');
  assert.ok(picture.span<.17,JSON.stringify(picture));
  assert.match(picture.blue,/cal-grip.webp/);assert.match(picture.red,/rocco-caught-wrist.webp/);
  assert.equal(await beat.locator('[data-beat-cel=throw-flight]').evaluate(el=>getComputedStyle(el).animationName),'ktv-snap-tv-flight-cut, ktv-snap-suplex-flight');
  assert.match(await beat.locator('.ktv-comic-sound').textContent(),/SUPLEX/);
  await page.waitForFunction(()=>!$('ktvControls').hasAttribute('data-settling'));
  assert.deepEqual(await page.evaluate(()=>[kayfabeRun.wind,kayfabeRun.other,kayfabeRun.body,kayfabeRun.momentum,kayfabeRun.position,kayfabeRun.signature]),[2,0,9,1,'centre',false]);
  const resumed=await page.evaluate(()=>{kayfabeSave(kayfabeRun);const r=kayfabeRead();return r && [r.lastVisual,kayfabeChoices(r).includes('pin')];});
  assert.deepEqual(resumed,['suplex',true]);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width+'×'+height+': Kayfabe suplex, No DQ choice deck, roster cels, save/resume and Story elbow-drop follow-through verified.');
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
