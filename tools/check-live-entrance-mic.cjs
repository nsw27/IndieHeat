const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{

  for(const [width,height,opponent,masked,route,expected] of [
    [1366,768,'Shane Danger',false,['snap','fans','work'],[4,3]],
    [1024,576,'Shane Danger',false,['work','snap','snap'],[4,2]],
    [390,844,'Tex Wilde',false,['fans','work','fans'],[3,4]],
    [360,640,'Rocco Steel',true,['fans','snap','fans'],[5,2]]
  ]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:width===1366?'no-preference':'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const gates=await p.evaluate(({opponent,masked})=>{
    s=freshState();
    Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:5,
      scene:story.findIndex(row=>row.stage===5),mon:240,bod:80,sk:10,rp:45,ca:20,monthN:2,mode:'month'});
    s.known.av=true;
    const offer={...offerLabel('av'),id:'show',v:'av',w:0,earnedFeature:true};
    s.mo={n:2,stage:5,wk:0,played:0,offers:[offer],picked:[offer.id],cal:[{show:offer.id},{},{},{}]};
    const ctx={loc:'Framehouse',place:'Before the show',bg:'show'};
    const bout=makeBout({opp:opponent,caller:OPP_CALLERS[opponent],finish:'loss',venue:'av',ctx,w:0});
    Object.assign(bout.b,{format:'feature',heat:1,trust:3});
    const base=entranceMicKey(bout);
    const gate=['sprint','rumble','timed'].map(format=>entranceMicKey({...bout,b:{...bout.b,format}}));
    gate.push(entranceMicKey({...bout,b:{...bout.b,carny:'party'}}));
    gate.push(entranceMicKey({...bout,b:{...bout.b,mask:true}}));
    if(masked){
      s.f.heelRegular=true;
      // Use the same presentation and save shape as the recurring masked booking.
      s.mercName='Merc';
      Object.assign(bout.b,{mask:true,heelCharacter:true,heelLed:true,heelSupport:0});
      s.q=[...entranceMicQueue(bout),bout];s.qi=0;
      showScreen('play');buildTimeline();updateBars();renderQ();
    }else{
      s.q=[{t:'call',w:0,ctx,bout,fare:dueFare(offer)}];s.qi=0;
      showScreen('play');buildTimeline();updateBars();show();finishTyping();
      takeShowCall(s.q[0],'check');finishTyping();
    }
    return {base,gate,pre:s.q[0].t,original:bout.b.finish};
   },{opponent,masked});
   assert.ok(gates.base);assert.deepEqual(gates.gate,['','','','','']);assert.equal(gates.pre,masked?'entrance-mic':'res');
   const next=async()=>{await p.locator('#choices [data-primary=cont]').click();await p.evaluate(()=>finishTyping());};
   if(!masked)await next();
   const panel=p.locator('.entrance-mic-card');
   assert.equal(await panel.getAttribute('data-live-mic'),'walkout');
   assert.equal(await panel.getAttribute('data-heel'),String(masked));
   assert.match(await panel.locator('.mic-score').textContent(),masked?/Opening Heat.*Boos/:/Opening Crowd.*comeback/);
   assert.match(await panel.locator('.mic-score').textContent(),/Starting Trust.*lifts/);
   await panel.getByRole('button',{name:'Step through the ropes'}).click();
   const faceSafe=async()=>assert.equal(await panel.evaluate(el=>{
     const stage=el.querySelector('.mic-stage').getBoundingClientRect(), bubble=el.querySelector('blockquote');
     // The CSS animation scales in from the centre, never outside this safe lane.
     const box=bubble.getBoundingClientRect();
     return Number.parseFloat(getComputedStyle(bubble).fontSize)>=(innerWidth>700?23:19)
       && box.left>=stage.left && box.right<=stage.right && box.top>=stage.top && box.bottom<=stage.bottom
       && [...el.querySelectorAll('.mic-portrait')].every(p=>{
         const portrait=p.getBoundingClientRect();
         return box.bottom+7<=portrait.top || box.left>=portrait.right+3 || box.right<=portrait.left-3;
       });
   }),true,'lettering stays in its own gutter at '+width+'×'+height);
   const fought=[];
   for(const [round,key] of route.entries()){
    assert.equal(await panel.getAttribute('data-live-mic'),'answer');
    assert.equal(await panel.locator('.mic-portrait[data-side=rival] figcaption').textContent(),opponent);
    assert.equal(await panel.locator('[data-entrance-answer]').count(),3);
    assert.equal(await panel.locator('blockquote').getAttribute('data-voice'),opponent);
    assert.equal(await panel.locator('.mic-round').textContent(),'Exchange '+(round+1)+' / 3');
    await faceSafe();
    assert.equal(await panel.locator('.mic-portrait').evaluateAll(els=>{
      const [a,b]=els.map(el=>el.querySelector('.mic-atlas').getBoundingClientRect());
      return Math.abs(a.width-b.width)<1 && Math.abs(a.height-b.height)<1 && els.every((el,i)=>{
        const fig=el.getBoundingClientRect(), cast=[a,b][i];
        return cast.left>=fig.left && cast.right<=fig.right && cast.bottom<=fig.bottom+1;
      });
    }),true,'both promo portraits share the same crop');
    if(masked && round===0) {
      assert.match(await panel.locator('blockquote').textContent(),/my spot/);
      assert.match(await panel.locator('[data-entrance-answer=work]').textContent(),/Get in his face/i);
    }
    if(round===1 && width===1366)assert.match(await panel.locator('blockquote').textContent(),/camera guy/);
    if(round===1 && width===1024)assert.match(await panel.locator('blockquote').textContent(),/negotiating/);
    const allButtons=await panel.locator('[data-entrance-answer]').evaluateAll(bs=>bs.every(b=>b.getBoundingClientRect().right<=innerWidth+1 && b.getBoundingClientRect().bottom<=innerHeight+1));
    assert.equal(allButtons,true,'all replies visible '+width+'x'+height);
    if(process.env.CAPTURE_MIC && round===0 && width===1366){
      await panel.locator('img').evaluateAll(els=>Promise.all(els.map(i=>i.decode())));
      await p.waitForTimeout(650);
      await p.screenshot({path:process.env.CAPTURE_MIC});
    }
    const choice=panel.locator('[data-entrance-answer="'+key+'"]');
    const line=await choice.locator('small').textContent();
    if(width===1024) await p.keyboard.press(String(['snap','fans','work'].indexOf(key)+1));
    else await choice.click();
    assert.equal(await panel.getAttribute('data-live-mic'),'reply');
    assert.equal(await panel.locator('blockquote').textContent(),line);
    assert.equal(await panel.locator('blockquote').getAttribute('data-speaker'),'player');
    await faceSafe();
    assert.match(await panel.locator('.mic-portrait[data-side=player] img').getAttribute('src'),
      masked?/promo-battle\/merc\.webp$/:/promo-battle\/bushido\.webp$/);
    const actor=panel.locator('.mic-portrait[data-side=player]');
    assert.equal(await actor.getAttribute('data-expression'),key==='work'?'angry':'taunt');
    await panel.locator('.mic-after').waitFor({state:'visible'});
    fought.push(await p.evaluate(()=>s.q[s.qi].replies.at(-1)));
    if(process.env.CAPTURE_MIC && round===0 && width===1366){
      await panel.locator('img').evaluateAll(els=>Promise.all(els.map(i=>i.decode())));
      await p.waitForTimeout(750);
      await p.screenshot({path:process.env.CAPTURE_MIC.replace('.png','-reply.png')});
    }
    if(width===1024 || masked){
      const before=await p.evaluate(()=>{const b=s.q[s.qi+1].b; return [b.heat,b.trust];});
      assert.equal(await p.evaluate(()=>validState(parseSave(localStorage.getItem(SAVE_KEY)).s)),true);
      await p.reload();
      await p.evaluate(()=>{s=parseSave(localStorage.getItem(SAVE_KEY)).s;showScreen('play');buildTimeline();updateBars();renderQ();});
      assert.equal(await panel.locator('blockquote').textContent(),line);
      assert.deepEqual(await p.evaluate(()=>{const b=s.q[s.qi+1].b; return [b.heat,b.trust];}),before);
    }
    if(round===2)await p.evaluate(()=>{
      window.micBellCues=[];
      const original=playCues;
      playCues=(names,...args)=>{micBellCues.push(...names);return original(names,...args);};
    });
    await next();
    if(round===2)assert.equal(await p.evaluate(()=>micBellCues.filter(c=>c==='bell').length),1,'only one opening bell');
   }
   assert.deepEqual(fought,route);
   assert.equal(await panel.isVisible(),false);assert.ok(await p.locator('#boutArt').isVisible());
   const state=await p.evaluate(()=>{const it=s.q[s.qi];const b=it.b;return [b.heat,b.trust,b.finish,b.wind,entranceMicKey(it),validState(s)];});
   assert.deepEqual(state,[...expected,gates.original,6,'',true]);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': three taunts, three replies, one set of effects per line, booked finish retained');
   await p.close();
  }
  const check=await browser.newPage();
  await check.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
  const sheets=await check.evaluate(()=>Promise.all(['bushido','merc',...Object.keys(LIVE_MICS)].map(async who=>{
    const atlas=new Image();atlas.src=artworkURL('assets/promo-battle/'+who+'.webp');
    await atlas.decode();return [who,atlas.naturalWidth,atlas.naturalHeight];
  })));
  assert.equal(sheets.length,7);
  assert.ok(sheets.every(([,width,height])=>width===3*height && height>=400));
  const matrix=await check.evaluate(()=>{
    const fixtures=[...Object.entries(LIVE_MICS).map(([key,m])=>[{key},m.rounds]),
      ...Object.entries(MERC_MIC).map(([key,rounds])=>[{key,maskBilling:true},rounds])];
    return fixtures.map(([it,rounds])=>[it.key,!!it.maskBilling,...[1,2].map(round=>{
      const reads=MIC_REPLIES.map(previous=>micExchangeLine(it,round,rounds[round],[previous,previous]));
      return [new Set(reads.map(r=>r.bait)).size,new Set(reads.map(r=>r.answers[0])).size,reads.every(r=>r.angle.reactions.length===3)];
    })]);
  });
  assert.equal(matrix.length,9);
  for(const [name,mask,...rounds] of matrix)assert.deepEqual(rounds,[[3,3,true],[3,3,true]],name+' '+mask);
  assert.deepEqual(await check.evaluate(()=>[entranceMicDeltas({heat:2,trust:3},'snap','snap'),entranceMicDeltas({heat:2,trust:3},'snap','fans')]),[{heat:1,trust:-1},{heat:2,trust:-1}]);
  const personal=await check.evaluate(()=>{
   const init=(bod,injuries)=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,
       scene:story.findIndex(row=>row.stage===5),bod,injuries});
     const match=makeBout({opp:'Shane Danger',caller:'showboat',finish:'win',venue:'av',ctx:{loc:'Framehouse',bg:'show'}});
     match.b.format='feature';
     return [entranceMicQueue(match)[0],match];
   };
   const [healthy,normal]=init(80,{});
   const [hurt,injured]=init(70,{shoulder:4});
   const text=micOpening(hurt,LIVE_MICS.shane.rounds[0])[0];
   const [plain,feud]=init(80,{});
   Object.assign(feud.b,{reelAgenda:true,reelRecall:'threat'});
   const [callback]=entranceMicQueue(feud);

   return [healthy.opening??null,hurt.opening,text,normal.b.finish,injured.b.finish,callback.opening,micOpening(callback,LIVE_MICS.shane.rounds[0])[0]];
  });
  assert.deepEqual(personal,[null,'worn','You want me to put you in my reel? I’d have to cut the bit where you brace yourself to get through the ropes.','win','win','reel','Last time I gave you an inch, you went straight for my camera. Not making that mistake twice.']);
  const portraits=await check.evaluate(()=>{
   return ['n','a','h','tired','win','lost'].map(m=>portraitPath('you',m,'wrestler'))
     .concat(recapPlayerArt(false,{win:true}),recapPlayerArt(false,{win:false,stars:1}));
  });
  assert.deepEqual(portraits.map(x=>x.split('/').at(-1)),[
    'bushido-comeback-close.webp','bushido-comeback-close.webp','bushido-mic-laugh.webp','bushido-seated.webp',
    'bushido-crowd-rally.webp','bushido-seated.webp','bushido-crowd-rally.webp','bushido-seated.webp'
  ]);
  const consequence=await check.evaluate(()=>{
   const b=startBout({body:60,finish:'loss',caller:'showboat'});Object.assign(b,{phase:1,botchedSpot:true,sixBeat:true,wind:2,trust:1,heat:3});
   const played=wrestleBeat(b,'retry-spot');
   const next=nextBoutPhase(b);b.phase=next;b.last=null;
   const options=boutOptions(b).map(row=>row[0]);
   const finish=wrestleBeat(b,'safe-singles') && b.last.result;
   return [played,b.wear,b.fullSpotSaved||false,next,options,b.finish,finish?.won];
  });
  assert.deepEqual(consequence,[true,1,false,3,['safe-singles'],'loss',false]);
  console.log('Cal’s one extra attempt can cost a bump and moves the match on, with no reset');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
