const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(9000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:78,rp:18,mon:250});
    s.scene=story.findIndex(sc=>sc.loc==='Art & Comic Expo');s.stageSeen=story[s.scene].stage;s.f.supa=true;
    s.step=story[s.scene].steps.findIndex(st=>st.bout==='expo');showScreen('play');updateBars();show();finishTyping();
   });
   const exe=await p.evaluate(()=>({tag:s.q.find(x=>x.t==='bout').b.tag,speaker:s.q.some(x=>x.who==='johnny'),active:s.tagTeam.active}));
   assert.deepEqual(exe,{tag:undefined,speaker:true,active:false});
   const afterExpo=await p.evaluate(()=>{
    const it=s.q.find(x=>x.t==='bout');
    const recap=finishBout(it,{won:it.b.finish==='win',rep:2});
    return recap.some(x=>x.who==='johnny' && x.ctx?.bg==='robbyExpoWatch' && /watched from the rail/.test(x.txt));
   });
   assert.ok(afterExpo);
   await p.evaluate(expo=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:78,rp:18,mon:250});
    if(expo)s.f.robbyExpoIntro=true;
    s.scene=story.findIndex(sc=>sc.loc==='Moving North');s.stageSeen=story[s.scene].stage;
    s.step=story[s.scene].steps.findIndex(st=>st.firstTagOrigin);showScreen('play');updateBars();show();finishTyping();
   },width===1366);
   assert.match(await p.locator('#dialogue').textContent(),width===1366?/Larkhaven/:/haven’t worked with/);
   const checkSpread=async (caption,reverse)=>{
    const boxes=await p.evaluate(()=>{
     const box=id=>{const r=$(id).getBoundingClientRect();return {top:r.top,right:r.right,bottom:r.bottom,left:r.left,height:r.height,width:r.width};};
     const action=$('choices').querySelector('button[data-primary="cont"]');
     const button=action?.getBoundingClientRect();
     const detail=$('storyDetail');
     return {
      caption:detail.querySelector('figcaption').textContent,
      inset:box('storyDetail'), hero:box('momentPanel'), reading:box('dbox'),
      next:{top:button.top,bottom:button.bottom,left:button.left,right:button.right},
      source:new URL(detail.firstElementChild.style.backgroundImage.slice(5,-2),location.href).href, image:$('momentPanel').querySelector('img').src,
     };
    });
    assert.equal(boxes.caption,caption);
    if (reverse) {
     assert.notEqual(boxes.source,boxes.image,'This spread needs a new angle, not a crop');
     assert.ok(boxes.source.endsWith('/'+reverse));
     assert.equal(await p.locator('#storyDetail [role=img]').count(),1);
    } else assert.equal(boxes.source,boxes.image,'Detail comes from the current beat only');
    assert.ok(boxes.inset.height>=64 && boxes.hero.right<=boxes.inset.left,'Distinct illustration columns');
    assert.ok(boxes.reading.top>=boxes.inset.bottom,'Dialogue must not cover the detail');
    assert.ok(boxes.next.top>=boxes.reading.bottom && boxes.next.bottom<=height,'Continue must be visible below dialogue');
   };
   const next=()=>p.getByRole('button',{name:'Continue',exact:true}).click().then(()=>p.evaluate(()=>finishTyping()));
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/Fifty each.*eight minutes|Fifty each.*Eight minutes/);
   await p.waitForFunction(()=>$('portSvgR').querySelector('img')?.src.endsWith('wade-clown.webp') && $('portSvgR').querySelector('img').naturalWidth>300);
   assert.equal(await p.evaluate(()=>peopleForCareer(s).has('wade')),true);
   assert.equal(await p.locator('#storyDetail').isVisible(),false);
   if(process.env.FIRST_TAG_SHOTS)await p.screenshot({path:'/tmp/ih-first-tag-wade-booking-'+width+'.png'});
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/laces for me/);
   await next();await next();
   assert.match(await p.locator('#dialogue').textContent(),/pushover/);
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/still tell him no/);
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/one-hour hardcore main event/);
   await next();await next();
   await p.waitForFunction(()=>$('vn').classList.contains('in-bout'));
   assert.deepEqual(await p.evaluate(()=>{const it=s.q[s.qi];return [it.venue,it.b.firstTag,it.b.finish,it.b.trust,s.tagTeam.active,!!parseSave(localStorage.getItem(SAVE_KEY))];}),['oneoff',true,'loss',1,false,true]);
   const panel=p.locator('#exchangePanel');
   const confirmPanel=async(kind,words,asset)=>{
    await p.waitForFunction(name=>$('exchangePanel').querySelector('img').complete &&
      $('exchangePanel').querySelector('img').naturalWidth>0 &&
      $('exchangePanel').querySelector('img').src.endsWith(name),asset);
    assert.equal(await panel.isVisible(),true);
    assert.equal(await panel.getAttribute('data-reaction'),kind);
    assert.equal(await panel.locator('blockquote').textContent(),words);
    const art=await panel.boundingBox(), reading=await p.locator('#dbox').boundingBox();
    const action=await p.getByRole('button',{name:/^Next exchange/}).boundingBox();
    assert.ok(art.height>=73 && art.y+art.height<=reading.y+1, JSON.stringify({art,reading}));
    assert.ok(action && action.y+action.height<=height+1,'Next exchange must fit');
    assert.equal(await p.locator('#tagStatus').isVisible(),true);
    const fits=await p.evaluate(()=>{
     const range=document.createRange();
     range.selectNodeContents($('dialogue'));
     return range.getBoundingClientRect().bottom<=$('dbox').getBoundingClientRect().bottom+1;
    });
    assert.ok(fits,'The complete comic caption must fit without scrolling');
    if(process.env.FIRST_TAG_SHOTS)await p.screenshot({path:'/tmp/ih-'+kind+'-'+width+'.png'});
   };
   await p.locator('button[data-move="pair-johnny"]').click();await p.evaluate(()=>finishTyping());
   await confirmPanel('first-tag-robby','You lot with me?','robby/laughing.webp');
   await p.getByRole('button',{name:/^Next exchange/}).click();await p.evaluate(()=>finishTyping());
   assert.equal(await panel.isVisible(),false,'No replay on the next choice');
   assert.match(await p.locator('[data-move="pair-wait"]').textContent(),/front row/);
   assert.match(await p.locator('[data-move="pair-reach"]').textContent(),/out of the ref’s sight.*won’t count/s);
   assert.match(await p.locator('[data-move="pair-ref"]').textContent(),/Get the ref watching your corner/);
   await p.locator('button[data-move="pair-wait"]').click();await p.evaluate(()=>finishTyping());
   assert.match(await p.locator('#dialogue').textContent(),/kid joins in/);
   await confirmPanel('first-tag-rail','Make the tag!','crowd-inserts/front-row.webp');
   await p.getByRole('button',{name:/^Next exchange/}).click();await p.evaluate(()=>finishTyping());
   assert.equal(await p.locator('button[data-move="pair-double"]').count(),0);
   await p.locator('button[data-move="pair-stay"]').click();await p.evaluate(()=>finishTyping());
   assert.equal(await panel.isVisible(),false,'Staying in is not a tag or crowd cut-in');
   await p.getByRole('button',{name:/^Next exchange/}).click();await p.evaluate(()=>finishTyping());
   assert.equal(await p.locator('button[data-move="extra-finish"]').count(),0);
   assert.match(await p.locator('button[data-move="pair-finish"]').textContent(),/Let Robby take the agreed pin.*3 base Rep/s);
   assert.match(await p.locator('button[data-move="pair-simple"]').textContent(),/1 base Rep/);
   const roomReads=await p.evaluate(()=>{
    const it=s.q[s.qi];
    return [[5,{}],[1,{}],[4,{fumbled:true}],[4,{method:'medical'}]].map(([heat,result])=>
      firstTagAftermath({...it,b:{...it.b,heat}},result).find(x=>x.nm==='Marlowe').txt);
   });
   assert.match(roomReads[0],/front row start to care/);
   assert.match(roomReads[1],/quiet room/);
   assert.match(roomReads[2],/finish come apart/);
   assert.match(roomReads[3],/till you’re cleared/);
   await p.locator('button[data-move="pair-finish"]').click();await p.evaluate(()=>finishTyping());
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.last.result.won),false);
   await p.getByRole('button',{name:/^Through the curtain/}).click();await p.evaluate(()=>finishTyping());
   assert.equal(await p.evaluate(()=>s.tagTeam.active),true);
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/double act|that works both ways/);
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/Groupies everywhere/);
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/You laugh, sign your ring name, and stay for the photo/);
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/in his photo/);
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/standing in the way/);
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/bloody handprints.*kid.*crying/);
   await p.waitForFunction(()=>$('momentPanel').querySelector('img').src.endsWith('one-off-clown-main.webp') && $('momentPanel').querySelector('img').naturalWidth>1200 && !$('momentPanel').hidden);
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/Don’t ring it yet/);
   await p.waitForFunction(()=>$('speaker').querySelector('.wade-dialogue-inset')?.naturalWidth>0 && $('portSvgR').querySelector('img')?.src.endsWith('wade-clown-bloodied.webp'));
   await checkSpread('Wade won’t call it');
   if(process.env.FIRST_TAG_SHOTS)await p.screenshot({path:'/tmp/ih-first-tag-wade-'+width+'.png'});
   await next();
   await p.waitForFunction(()=>$('momentPanel').querySelector('img').src.endsWith('one-off-clown-late.webp') && $('momentPanel').querySelector('img').naturalWidth>1200 && !$('momentPanel').hidden);
   assert.match(await p.locator('#dialogue').textContent(),/another family/);
   if(process.env.FIRST_TAG_SHOTS)await p.screenshot({path:'/tmp/ih-first-tag-wade-late-'+width+'.png'});
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/full hour/);
   await p.waitForFunction(()=>$('momentPanel').querySelector('img').src.endsWith('one-off-crowd-leaves.webp') && $('momentPanel').querySelector('img').naturalWidth>1200 && !$('momentPanel').hidden);
   await checkSpread('The walkout','one-off-walkout-reverse.webp');
   if(process.env.FIRST_TAG_SHOTS)await p.screenshot({path:'/tmp/ih-first-tag-walkout-'+width+'.png'});
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/never noticed it emptying/);
   await next();
   await p.waitForFunction(()=>$('momentPanel').querySelector('img').src.endsWith('one-off-empty-pay-table.webp') && !$('momentPanel').hidden);
   assert.match(await p.locator('#dialogue').textContent(),/Wade is gone/);
   await next();await next();
   assert.match(await p.locator('#dialogue').textContent(),/Framehouse/);
   await p.waitForFunction(()=>$('momentPanel').querySelector('img').complete && $('momentPanel').querySelector('img').naturalWidth>1200);
   await checkSpread('The tag footage','one-off-marlowe-reaction.webp');
   if(process.env.FIRST_TAG_SHOTS)await p.screenshot({path:'/tmp/ih-first-tag-'+width+'.png'});
   await next();
   assert.equal(await p.evaluate(()=>s.mon),250,'No generic payday after Wade disappears.');
   await p.evaluate(()=>{s=parseSave(localStorage.getItem(SAVE_KEY)).s;show();finishTyping();});
   await next();
   assert.match(await p.locator('#dialogue').textContent(),/Marlowe has seen the tag footage/);
   assert.equal(await p.evaluate(()=>s.q),null);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': convention singles, playable first tag, unpaid show, ring return, and no repeat on reload');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
