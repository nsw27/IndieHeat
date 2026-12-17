const assert=require('node:assert/strict');
const fs=require('node:fs');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

const fixtures={
 'title':['title','#startBtn'],
 'kayfabe-title':['kayfabe','#ktvControls button'],
 'kayfabe-live':['kay-match','#ktvControls button[data-move]'],
 'rest-with-art-and-rewards':['rest-with-art','#choices button[data-primary=cont]'],
 'long-story-receipt':['long-receipt','#choices button[data-primary=cont]'],
 'circuit-roster':['circuit','#circuitRoster button'],
 'career-name':['name','#nameIn'],
 'chapter-card':['chapter','#chBtn'],
 'story-dialogue':['line','#choices button'],
 'career-meters-unlocked':['line-pull','#choices button'],
 'story-choice':['choice','#choices button'],
 'training-intro':['tnt-intro','#choices button'],
 'coaching-prices':['course','.course-board'],
 'booking-board':['board','#lockBtn'],
 'week-planner':['gap','#acts .act'],
 'inbox':['inbox','#inboxReader'],
 'overtime':['ot','#otActs button'],
 'day-job-receipt':['wage','.wage'],
 'month-ledger':['monthEnd','.month-ledger'],
 'running-order':['call','.running-order'],
 'singles-match':['bout','#ringFrame'],
 'tag-match':['tag','#ringFrame'],
 'exchange-receipt':['exchange-receipt','#choices button[data-primary=cont]'],
 'match-recap':['recap','.match-recap'],
 'pay-envelope':['pay','.show-envelope'],
 'back-pay-collection':['collect','#choices button'],
 'return-date':['return-date','#choices button'],
 'team-planning':['tag-plan','#choices button'],
 'ring-training':['gym-call','#choices button'],
 'recovery-choice':['recovery-story','#choices button'],
 'injury-hold':['injury-review','#choices button'],
 'promo-studio':['promo','.promo-line'],
 'match-tape':['tape-study','.tape-game'],
 'reel-editor':['reel-cut','.reel-game'],
 'merch-counter':['merch-table','.merch-game'],
 'canteen-counter':['canteen','.canteen-game'],
 'pause-recap':['pause','#recapBody'],
 'injury-map':['injuries','#injuriesBody'],
 'career-goals':['goals','#recapBody'],
 'people-notebook':['people','#peopleBody'],
 'promotions-notebook':['promotions','#promotionsBody'],
 'save-files':['save','#saveFiles[open]'],
 'about':['about','#aboutGame[open]'],
 'career-ending':['ending','#againBtn'],
 'road-trip':['drive','.drive-arcade canvas'],
 'lift':['lift','.lift-game .lift-press'],
 'chain':['chain','.chain-game .chain-ready'],
 'pin-timing':['timing','.timing-beat .timing-hit'],
 'rope-break':['rope','.rope-beat .rope-go'],
 'ref-count':['nearfall','.nearfall-beat .nearfall-hit'],
 'read-the-tell':['tuck','.tuck-beat .tuck-hit'],
 'hot-tag':['hot-tag','.hot-tag-beat button'],
 'tag-five-count':['five-count','.five-count-beat button'],
 'crossbody':['crossbody','.crossbody-beat button'],
 'comeback-clap':['clap','.clap-beat .clap-go'],
 'pack-down':['pack','.pack-beat button'],
};
async function seed(page,kind){
 await page.evaluate(kind=>{
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  s=freshState();
  const scene=story.findIndex(sc=>sc.stage===5);
  Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene,stageSeen:5,
    mode:'month',monthN:4,mon:185,bod:74,sk:9,rp:34,ca:14});
  s.f.sheetLesson=true;s.f.publicMatchWorked=true;s.f.paidInRing=true;s.known={tnt:true,awf:true,bcw:true};
  s.owed={widebay:10};
  const ctx={loc:'Redgum',place:'Before the bell',bg:'show'};
  const home={loc:'Your Week',place:'First week',bg:'home'};
  const offers=[{id:'first',v:'pcyc',name:'Showground Carnival Cup',carny:'carnival',w:0},{id:'second',v:'bcw',name:'Redgum Hall',w:1},
   {id:'third',v:'widebay',name:'Ternhaven weekend card',w:2}];
  s.mo={n:4,wk:0,stage:5,offers,picked:['first'],played:1,cal:[{show:'first'},{},{},{}]};
  busy=false;stopTyping();showScreen('play');resetPlayUI();buildTimeline();updateBars();
  const queue=(...items)=>{s.q=items;s.qi=0;renderQ();finishTyping();};
  const bout=(tag=false)=>{
   const it=makeBout({opp:'Lucky Lachlan',caller:'showboat',finish:'loss',venue:'bcw',w:0,ctx});
   Object.assign(it.b,{format:'feature',position:'centre',wind:4,heat:3,trust:3});
   if(tag){startTag(it.b,3,'steady');it.b.phase=2;it.b.tag.wind=4;}
   return it;
  };
  switch(kind){
   case 'title':showScreen('title');return;
   case 'kayfabe':openKayfabe();return;
   case 'kay-match':openKayfabe();kayfabeRun=newKayfabe('bushido',1);
    kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);renderKayfabe();return;
   case 'rest-with-art':{
    s.injuries={elbow:2,back:6};
    const beat=genGap('rest',0)[0];
    beat.txt='Nothing. Glorious, guilty nothing. You read the kids their bedtime book. Your eldest does the wizard; you do the grumpy dragon. Nobody asks what the finish is. They just want another page.';
    snubAsk({who:'tnt',name:'Crimson Star',snub:'He packs the ropes himself. You hear about it on Sunday.'},[beat]);
    queue(beat);return;
   }
   case 'exchange-receipt':{
     const it=bout(false);wrestleBeat(it.b,'lock');queue(it);return;
   }
   case 'long-receipt':queue(R({kind:'interstate-packdown',speaker:'Ring crew',head:'The venue has emptied out',
    txt:'The last family leaves while you shoulder the boards. The booker asks you to stay, but the driver has already handed you the keys. '.repeat(5),
    ctx:{loc:'Milepost',place:'After the show',bg:'show'},e:{bod:-2}}));return;
   case 'circuit':storeCircuitUnlocks(new Set(Object.keys(CIRCUIT_ROSTER).filter(k=>k!=='original')));openCircuitMenu();return;
   case 'name':toName('real');return;
   case 'chapter':s.stageSeen=-1;s.scene=0;s.step=0;s.q=null;show();return;
   case 'line-pull':
    s.ow=5;s.owSeen=true;resetPlayUI();updateBars();
    // Fall through into the same dialogue with all Career meters enabled.
   case 'line':queue(L('tnt','Get your gear out of the rain. We can talk after the session.','n',{ctx}));return;
   case 'choice':s.q=null;s.scene=story.findIndex(sc=>sc.steps.some(st=>st.choice&&Array.isArray(st.options)&&st.options.length>=3));
    s.step=story[s.scene].steps.findIndex(st=>st.choice&&Array.isArray(st.options)&&st.options.length>=3);
    s.stageSeen=story[s.scene].stage;show();finishTyping();return;
   case 'board':s.mode='board';show();return;
   case 'inbox':queue({t:'gap',w:0,ctx:home});document.querySelector('.week-inbox-open').click();return;
   case 'ot':queue({t:'ot',w:0,ctx:{loc:'Day Job',place:'First week',bg:'dayJob'}});return;
   case 'tnt-intro': case 'course':queue({t:kind,w:0,block:1,ctx:{loc:'Wrestling Training',place:'At the side gate',bg:'trainingYard'}});return;
   case 'wage': queue(R({kind:'wage',speaker:'Day Job',head:'What the week paid',txt:'Your pay clears. Set aside the fare for Saturday.',amt:100,e:{mon:100},w:0,ctx:{loc:'Day Job',place:'Payday',bg:'dayJob'}}));return;
   case 'call':queue({t:'call',w:0,ctx,bout:bout(),fare:0});return;
   case 'bout':queue(bout());return;
   case 'tag':queue(bout(true));return;
   case 'recap':queue(R({kind:'match',speaker:'After the bell',head:'Loss by pinfall',look:'wrestler',txt:'You kept the booked finish. The front row was still standing when the bell went.',ctx,e:{bod:-2,rp:3,ca:2},matchCard:{opp:'Shane Danger',tone:'',line:'Lost as agreed',tag:false,stars:4,score:64}}));return;
   case 'promo':queue(...genGap('promo',0));return;
   case 'tape-study':queue(...genGap('tape',0));return;
   case 'reel-cut':
    s.known.av=true;s.f.matchHighlights='clip';s.matchReel={arena:'camera',venue:'av',opponent:'Shane Danger',shot:'frame',heat:4,trust:3,outcome:'loss'};
    queue({t:'reel-cut',w:0,ctx:{loc:'Match Reel',place:'Edit the footage',bg:'home'}});return;
   case 'merch-table':queue(merchVisit('bcw',0,null,true));return;
   case 'canteen':s.scene=story.findIndex(sc=>sc.loc==='The Kitchen');
    s.step=story[s.scene].steps.findIndex(st=>st.label==='Kitchen');s.q=null;show();finishTyping();return;
   case 'pause':case 'injuries':case 'goals':case 'people':case 'promotions':
    s.injuries={elbow:2,back:6,knee:3};queue({t:'gap',w:0,ctx:home});
    openNotebook(kind==='pause'?'recap':kind);return;
   case 'about':showScreen('title');$('aboutBtn').click();return;
   case 'save':showScreen('title');$('saveFilesBtn').click();return;
   case 'ending':ending();return;
   case 'drive':{
    const it=R({kind:'travel',drive:'ternhaven',head:'The long drive',txt:'Four hours up the road.',ctx:home,w:0,e:{mon:-80}});
    queue(it);runDriveArcade(it);return;
   }
   case 'pack':queue({t:'pay',v:'widebay',w:0,ctx});runPackDown($('choices'),()=>{}, {protectBody:true});return;
   case 'lift':case 'chain':case 'timing':case 'rope':case 'nearfall':case 'tuck':case 'hot-tag':case 'five-count':case 'crossbody':case 'clap': {
    const it=bout(kind==='hot-tag'||kind==='five-count'),done=()=>{};queue(it);
    const box=$('choices');box.replaceChildren();
    const render={
     lift:()=>runLiftChallenge(box,{taps:10,ms:4500,deadweight:true},done,done),
     chain:()=>runChainChallenge(box,['turn','hold','wrist'],done,done),
     timing:()=>runTimingBeat(box,'Take the pin. Hit the gold.',done,{tag:'pin',match:it,speed:4,onBack:()=>renderBout(it)}),
     rope:()=>runRopeBreak(box,done),
     nearfall:()=>runNearFall(box,done,{underCover:true,it}),
     tuck:()=>runTuckRead(box,it,done),
     'hot-tag':()=>runHotTag(box,it,done,done),
     'five-count':()=>runTagFiveCount(box,it,done,done),
     crossbody:()=>runCrossbodyCue(box,it,done,done),
     clap:()=>runComebackClap(box,done)
    };render[kind]();return;
   }
   default:queue({t:kind,w:0,v:'widebay',part:'away',ctx:kind==='gap'?home:ctx});
  }
 },kind);
 if(kind==='circuit')await page.locator('#showCircuitRoster').click();
 if(kind==='promo')await page.getByRole('button',{name:'Do it straight. No jokes.'}).click();
 if(kind==='canteen')await page.getByRole('button',{name:/Work the counter. Don’t make it weird/}).click();
}
(async()=>{
 const launch=()=>chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 let browser;
 const reports=[];
 try{
  const errors=[];
  const url=(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast';
  const sizes=process.env.ISSUE_SIZE?[process.env.ISSUE_SIZE.split('x').map(Number)]:process.env.ISSUE_QUICK?[[1366,768]]:[[1366,768],[1024,576],[390,844]];
  for(const [width,height] of sizes){
   let p=null, seeded=0;
   const report={width,height,pass:[],fail:[]};reports.push(report);
   for(const [name,[kind,anchor]] of Object.entries(fixtures)){
    if(process.env.ISSUE_ONLY && !new RegExp(process.env.ISSUE_ONLY).test(name))continue;
    try{
     // Restart periodically so decoding all of the shipped venue art doesn't
     // exhaust Chromium's renderer when the complete gallery is exercised.
     if(seeded++%(process.env.ISSUE_ISOLATE ? 1 : 3)===0 || p?.isClosed()){
      if(browser)await browser.close();
      browser=await launch();
      p=await browser.newPage({viewport:{width,height},reducedMotion:process.env.ISSUE_MOTION?'no-preference':'reduce'});
      await p.addInitScript(()=>{
       const animate=Element.prototype.animate;
       window.comicAnimationChecks=[];
       Element.prototype.animate=function(...args){
        const effect=animate.apply(this,args);
        const node=this, screen=node.closest('.screen')?.id||'', dialog=node.closest('dialog')?.id||'';
        queueMicrotask(()=>{if(effect.id.startsWith('comic-'))window.comicAnimationChecks.push({
         screen,dialog,kind:effect.id,isControl:node.matches('button,input,select,textarea,a')||!!node.querySelector('button,input,select,textarea,a'),node:node.id||node.className
        });});
        return effect;
       };
      });
      p.on('pageerror',e=>errors.push(e.message));
     }
     errors.length=0;await p.goto(url,{waitUntil:'domcontentloaded',timeout:10000});await seed(p,kind);
     const locator=p.locator(anchor).filter({visible:true}).first();
     await locator.waitFor({timeout:8000});
     await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
     assert.deepEqual(errors,[]);
     const state=await p.evaluate(()=>({
      screen:document.querySelector('.screen.active')?.id,
      family:$('vn').dataset.issueFamily||'',
      modal:document.querySelector('dialog[open]')?.id||'',
      pageOverflow:document.scrollingElement.scrollWidth>innerWidth+1
     }));
     assert.equal(state.pageOverflow,false,'Whole-page horizontal overflow');
     const effects=await p.evaluate(()=>window.comicAnimationChecks);
     assert.ok(effects.every(effect=>!effect.isControl),'Comic motion must not move a control');
     if(!process.env.ISSUE_MOTION)assert.deepEqual(effects,[],'Reduced motion should suppress shared comic cues');
     else if(['title','name','circuit','chapter','ending','kayfabe','line','choice','gap','board','wage','recap','pause','injuries'].includes(kind)){
      const visible=effects.filter(effect=>state.modal?effect.dialog===state.modal:effect.screen===state.screen);
      assert.ok(visible.length>0,'No comic entrance cue on '+name+': '+JSON.stringify(effects));
     }
     const enforceFit=/^(long-story-receipt|kayfabe-live)$/.test(name) || width>=1024&&height>=480&&/^(circuit-roster|pay-envelope|ring-training|match-tape|tag-five-count|pack-down|story-dialogue|career-meters-unlocked|story-choice|coaching-prices|booking-board|week-planner|running-order|recovery-choice|day-job-receipt|overtime|singles-match|tag-match|pin-timing)$/.test(name);
     if(enforceFit || process.env.ISSUE_FIT) {
      const clipped=await p.evaluate(()=>{
       if(document.querySelector('dialog[open]'))return [];
       const root=document.querySelector('.screen.active');
       const nodes=[...root.querySelectorAll('button:not([hidden]),input:not([type=hidden]),#bars .bar-row,#bars .cal,.bout-meter,.ktv-meter')];
       return nodes.flatMap(e=>{
        const rect=e.getBoundingClientRect();if(rect.width<2||rect.height<2||getComputedStyle(e).visibility!=='visible')return [];
        let bottom=innerHeight,top=0,right=innerWidth,left=0;
        for(let p=e.parentElement;p;p=p.parentElement){
         const style=getComputedStyle(p),r=p.getBoundingClientRect();
         if(/auto|hidden|clip|scroll/.test(style.overflowY)&&p.clientHeight){bottom=Math.min(bottom,r.top+p.clientTop+p.clientHeight);top=Math.max(top,r.top+p.clientTop);}
         if(/auto|hidden|clip|scroll/.test(style.overflowX)&&p.clientWidth){right=Math.min(right,r.left+p.clientLeft+p.clientWidth);left=Math.max(left,r.left+p.clientLeft);}
        }
        return rect.top<top-2||rect.bottom>bottom+2||rect.left<left-2||rect.right>right+2?[{label:e.id||e.textContent.trim().slice(0,65),rect:[rect.x,rect.y,rect.right,rect.bottom].map(Math.round),limit:[left,top,right,bottom].map(Math.round)}]:[];
       });
      });
      if(clipped.length){console.log('FIT',width,height,name,JSON.stringify(clipped)); if(enforceFit || process.env.ISSUE_FIT==='strict')assert.fail('Clipped controls on '+name);}
     }
     if(width>=980 && ['line','course','long-receipt','call','pay','collect','recap'].includes(kind)){
      const expected={'line':'Redgum','course':'Wrestling Training','long-receipt':'Milepost',
        'call':'Redgum','pay':'Redgum','collect':'Redgum','recap':'Redgum'};
      const title=await p.locator('#sceneCard #loc').evaluate(e=>{
       const box=e.getBoundingClientRect();
       return {text:e.textContent,visible:!e.hidden&&box.width>0&&box.height>0&&box.top>=0&&box.bottom<=innerHeight};
      });
      assert.deepEqual(title,{text:expected[kind],visible:true},'A promotion mark must not replace the scene title');
     }
     if(kind==='course' && width>=980){
      const prices=p.locator('#choices.course-pay > .course-board');
      assert.ok(await prices.isVisible(),'Prices stay with choices, not dialogue');
      assert.deepEqual(await prices.locator('.course-price b,.course-wallet b').allTextContents(),['$1500','$400','$60','$185']);
      assert.ok(await prices.evaluate(board=>[...board.children].every(card=>{
       const r=card.getBoundingClientRect(), p=board.getBoundingClientRect(), actions=board.parentElement.getBoundingClientRect();
       return r.width>0&&r.height>0&&r.left>=p.left&&r.right<=p.right&&r.top>=p.top&&r.bottom<=Math.min(p.bottom,actions.bottom,innerHeight)+1;
      })),'Every training price, including cash on hand, is fully visible');
      if(width===1280 && height===720){
       await p.setViewportSize({width:1280,height:480});
       await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
       assert.ok(await prices.evaluate(board=>board.getBoundingClientRect().bottom<=innerHeight&&board.closest('#choices')),'Resize in place must not send the board into the reading scroll');
       await p.setViewportSize({width,height});
      }
     }
     if(['course','rest-with-art','recap','kay-match'].includes(kind)){
      const failed=await p.evaluate(kind=>{
       const rgb=v=>(v.match(/[\d.]+/g)||[]).slice(0,3).map(Number);
       const lum=v=>rgb(v).reduce((t,c,i)=>{const x=c/255;return t+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);},0);
       const ratio=(f,b)=>{const v=[lum(f),lum(b)];return (Math.max(...v)+.05)/(Math.min(...v)+.05);};
       const sample=kind==='kay-match'
        ? [...document.querySelectorAll('#ktvContent .ktv-copy :is(h2,p)')].map(el=>[el,el.closest('.ktv-copy')])
        : [...document.querySelectorAll('#choices :is(.choice-impacts strong[data-impact],.chips .chip)')].map(el=>[el,el]);
       return sample.filter(([el,bg])=>el.getBoundingClientRect().width>0&&ratio(getComputedStyle(el).color,getComputedStyle(bg).backgroundColor)<4.5)
        .map(([el])=>el.textContent);
      },kind);
      assert.deepEqual(failed,[],'Stat chips and Kayfabe context need readable ink');
     }
     if(['long-receipt','course','wage','choice'].includes(kind)){
      const style=await p.locator('#dbox').evaluate(n=>({
       ink:getComputedStyle(n.querySelector('#dialogue')).color,
       paper:getComputedStyle(n).backgroundColor
      }));
      assert.deepEqual(style,{ink:'rgb(35, 26, 32)',paper:'rgb(255, 253, 246)'});
     }
     if(kind==='exchange-receipt' && width>=980){
      const layout=await p.evaluate(()=>({copy:$('dbox').getBoundingClientRect().bottom,
        actions:$('choices').getBoundingClientRect().top}));
      assert.ok(layout.copy<=layout.actions+1,'Exchange copy must not cover action stats or Continue');
     }
     if(kind==='rest-with-art'){
      assert.equal(await p.locator('#dbox .chips').count(),0);
      assert.ok(await p.locator('#choices .story-receipt-rewards .chip').first().isVisible());
      assert.match(await p.locator('#choices .injury-result-link').innerText(),/back 6 → 5/i);
      if(height>=720) assert.equal(await p.locator('#dbox').evaluate(n=>n.scrollHeight>n.clientHeight+3),false,'This receipt does not need to scroll at desktop height');
     }
     if(kind==='long-receipt'){
      const button=p.locator(anchor).first();
      assert.equal(await button.evaluate(n=>{const b=n.getBoundingClientRect();return n.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));}),true);
      assert.equal(await p.locator('#portSvg').getAttribute('data-outfit'),'casual');
      const well=p.locator('#dbox');
      const progress=await well.evaluate(n=>n.scrollHeight-n.clientHeight);
      if(progress>3){
       await p.waitForFunction(()=>$('dbox').tabIndex===0);
       await well.focus();
       await p.keyboard.press('End');
       await p.waitForFunction(()=>{const n=$('dbox');return n.scrollTop+n.clientHeight+3>=n.scrollHeight;});
       assert.ok(await button.evaluate(n=>{const b=n.getBoundingClientRect();return n.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));}),'Continue stays visible at the end of long prose');
       await well.evaluate(n=>n.scrollTop=0);
      }

     }
     if(state.modal) {
      // Long notebook text can scroll, but closing or changing pages never
      // requires scrolling the dialogue itself.
      const chrome=p.locator('dialog[open] :is(.notebook-top button,.notebook-chrome button)').filter({visible:true});
      for(const bounds of await chrome.evaluateAll(nodes=>nodes.map(e=>e.getBoundingClientRect().toJSON()))) {
       assert.ok(bounds.top>=-1&&bounds.bottom<=height+1&&bounds.left>=-1&&bounds.right<=width+1,'Dialog navigation clipped');
      }
     }
     if(kind==='circuit'&&width>=1024) {
      const last=p.locator('#circuitRoster button').last(), pick=p.locator('#startCircuit');
      await p.locator('#circuitRoster [aria-pressed=true]').press('End');
      assert.ok(await last.isEnabled(),'Fixture exposes last unlocked slot');
      assert.equal(await last.getAttribute('aria-pressed'),'true');
      assert.ok((await pick.boundingBox()).y+(await pick.boundingBox()).height<=height+1);
      assert.ok(await p.locator('#circuitRoster').evaluate(r=>r.scrollTop===0&&r.scrollHeight<=r.clientHeight+1),
       'Arcade select must show all rows without scrolling');
     }
     const rect=await locator.boundingBox();
     assert.ok(rect && rect.x+rect.width>0 && rect.x<width && rect.y+rect.height>0 && rect.y<height,'Screen anchor is outside the viewport');
     if(width>=980&&['lift','chain','timing','rope','nearfall','tuck','hot-tag','five-count','crossbody','clap'].includes(kind)){
      const layout=await p.evaluate(()=>{
       const vn=document.querySelector('#vn'),box=document.querySelector('#choices');
       return {challenge:vn.hasAttribute('data-match-beat-board'),oldDeck:box.hasAttribute('data-call-deck'),
        ring:document.querySelector('#ringFrame').getBoundingClientRect().toJSON(),deck:box.getBoundingClientRect().toJSON()};
      });
      assert.equal(layout.challenge,true,'Timing layout not active');assert.equal(layout.oldDeck,false,'Inherited an out-of-date carousel');
      if(['hot-tag','five-count','clap'].includes(kind)){
       // Tag timing has its own side panel; protect both panels and the
       // ring's height rather than requiring two overlapping full-width panels.
       assert.ok(layout.ring.width>=width*.50 && layout.ring.height>=100,'Tag ring collapsed '+JSON.stringify(layout));
       assert.ok(layout.deck.width>=width*.25 && layout.deck.left>=layout.ring.right-1 &&
        layout.deck.bottom<=height+1 && rect.y+rect.height<=height+1,'Tag timing controls offscreen '+JSON.stringify({rect,layout}));
      }else{
       assert.ok(layout.ring.width>=width*(['timing','nearfall'].includes(kind)&&width>=1120&&height>=620?.64:.84)&&layout.ring.height>=65,'Match action collapsed '+JSON.stringify(layout));
       assert.ok(layout.deck.width>=width*.84&&rect.y+rect.height<=height+1,'Timing controls offscreen '+JSON.stringify({rect,layout}));
      }
      if(kind==='timing'&&width>=1120&&height>=620){
       assert.ok(await p.locator('#pinComicAside').isVisible());
       const meter=await p.locator('.timing-track').boundingBox(), back=await p.locator('.match-challenge-back').boundingBox();
       assert.ok(meter.x+meter.width<rect.x,'Buttons should be beside the timing bar');
       assert.ok(back.y>=rect.y+rect.height-1&&back.y+back.height<=height+1,'Back to calls must be visible below the main action');
       await p.waitForFunction(()=>document.querySelector('#boutArt').dataset.coverScene==='setup');
      }

     }
     if((kind==='line'||kind==='wage') && width===1366 && height===768) {
      await p.waitForFunction(()=>document.getElementById('monBar').parentElement.offsetHeight>=12,
       null,{timeout:1600});
     }
     if(kind==='line-pull') assert.ok(await p.locator('#row-ow').isVisible());
     if(kind==='line'&&width>=1024){
      const layout=await p.evaluate(()=>{
       const panel=$('storyRoomPrint'), copy=$('dbox'), card=$('dialogue');
       return {room:panel.getBoundingClientRect().toJSON(),copy:copy.getBoundingClientRect().toJSON(),
        balloon:getComputedStyle(card,'::before').content,hidden:panel.hidden};
      });
      assert.notEqual(layout.balloon,'none','Spoken lines have a balloon tail');
      assert.ok(rect.y+rect.height<=height+1,'Can continue without scrolling the page');
      if(height<=620 && !layout.hidden){ 
       assert.ok(layout.room.width>=width*.30 && layout.room.height>=70,'Story illustration starved');
       assert.ok(layout.room.right<=layout.copy.left+1,'Short layouts place art beside dialogue');
      }
     }
     if(kind==='timing' && width>=1120 && height>=620) {
      const [art,cap]=await p.locator('#pinComicAside .pin-comic-crowd > *').evaluateAll(nodes=>nodes.map(e=>e.getBoundingClientRect().toJSON()));
      assert.ok(art.bottom<=cap.top+1,'The pin reaction lettering covers its fans');
     }
     if(process.env.ISSUE_SHOTS){
      fs.mkdirSync(process.env.ISSUE_SHOTS,{recursive:true});
      if(process.env.ISSUE_MOTION)await p.waitForTimeout(650);
      await p.screenshot({path:resolve(process.env.ISSUE_SHOTS,width+'x'+height+'-'+name+'.jpg'),type:'jpeg',quality:78});
     }
     report.pass.push({name,...state});
    }catch(e){if(/crashed/i.test(e.message))seeded=0;report.fail.push({name,error:String(e.message).split('\n')[0]});console.log(width,name,'FAIL',e.message);}
   }
   console.log(width+'×'+height+': '+report.pass.length+'/'+(report.pass.length+report.fail.length)+' screens rendered');
  }
 }finally{if(browser)await browser.close();}
 if(process.env.ISSUE_REPORT)fs.writeFileSync(process.env.ISSUE_REPORT,JSON.stringify(reports,null,2)+'\n');
 if(reports.some(r=>r.fail.length))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
