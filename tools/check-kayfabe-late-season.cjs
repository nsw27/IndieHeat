const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try {
 for(const [width,height,allLosses] of [[1366,768,false],[1280,480,false],[1366,768,true]].filter(([, ,loss])=>!process.env.KTV_ONLY_LOSSES || loss)){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  if(process.env.KTV_LEAN)await p.route('**/*',r=>r.request().resourceType()==='image'?r.fulfill({contentType:'image/gif',body:Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7','base64')}):r.continue());
  await p.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  const start=await p.evaluate(()=>{
   const btn=text=>Array.from($('ktvControls').querySelectorAll('button')).find(b=>b.textContent.startsWith(text));
   $('kayfabeBtn').click();btn('Select your wrestler').click();
   $('ktvContent').querySelector('[data-fighter=bushido]').click();
   btn('Go live as Bushido').click();
   return {player:kayfabeRun.player,phase:kayfabeRun.phase};
  });
  assert.deepEqual(start,{player:'bushido',phase:'card'});
  const ledger=[];
  for(let month=0;month<12;month++){
   const report=await p.evaluate(({month,allLosses})=>{
    const run=kayfabeRun, box=$('ktvControls');
    const button=text=>Array.from(box.querySelectorAll('button')).find(b=>b.textContent.startsWith(text));
    const move=key=>box.querySelector('[data-move="'+key+'"]');
    const banner=()=>($('ktvContent').querySelector('.ktv-tag')?.textContent||'');
    const take=key=>{const b=move(key);if(!b||b.disabled)throw Error('Missing '+key+' at episode '+(month+1));b.click();};
    const dimensions=()=>{const rect=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};return {
      board:rect($('ktvContent').querySelector('.ktv-board')),
      footer:rect(document.querySelector('.ktv-footer')),controls:[...box.querySelectorAll('button')].map(rect),
      clipped:$('ktvContent').scrollHeight>$('ktvContent').clientHeight+1
    }};
    if(run.round!==month||run.phase!=='card')throw Error('Wrong card');
    if(!button('Start match'))(button('Let your wrestling answer')||button('Take their corner help')||button('Leave the evidence')||box.firstElementChild).click();
    const card=kayfabeCard(run),cardBanner=banner(),story=$('ktvContent').querySelector('.ktv-copy > p:last-child').textContent;
    const opponent=card.opponent,beltBefore=run.champion;
    button('Start match').click();
    document.querySelector('.ring-walkout-skip')?.click();
    const matchBanner=banner(),cage=$('ktvContent').querySelector('.ktv-board').hasAttribute('data-cage');
    const fit=dimensions();
    const losing=allLosses||[4,8,11].includes(month);
    let usedShortcut=false;
    let maxRecover=0;
    let cageBreak=false;
    let recovered=false;
    for(let i=0;i<55&&run.phase==='match';i++){
      if(run.cover){
       cageBreak ||= !!move('rope');
       if(losing && month===4 && !recovered && move('kickout')){take('kickout');recovered=true;}
       else if(losing)take('stay');
       else if(move('rope'))take('rope');
       else if(move('kickout'))take('kickout');
       else take('stay');
      }else if(losing){
       const before=run.wind;take('recover');maxRecover=Math.max(maxRecover,run.wind-before);
      }else if(month===9 && !usedShortcut && move('shortcut')){
       take('shortcut');usedShortcut=true;if(move('shortcut'))throw Error('Shortcut can be repeated');
      }else{
       const preferred=({rush:'counter',brace:'hold',pose:'strike'})[kayfabeTell(run)];
       const best=['release','pin','signature',preferred,'recover'].find(key=>move(key));
       take(best);
      }
    }
    if(!['recap','finale'].includes(run.phase))throw Error('Match did not conclude');
    const result=run.results.at(-1),phase=run.phase,after=run.champion,endingFit=dimensions(),heading=$('ktvContent').querySelector('h2').textContent,endingCopy=$('ktvContent').querySelector('.ktv-copy > p:last-child').textContent;
    const saved=kayfabeRead();
    if(!saved || saved.phase!==phase || saved.results.length!==month+1)throw Error('Later episode did not round-trip');
    if(phase==='recap')button('Next month on Heat Sports').click();
    return {month,opponent,result,phase,rule:card.rule,cage,cageBreak,maxRecover,recovered,beltBefore,after,fit,endingFit,heading,endingCopy,matchBanner,cardBanner,story,usedShortcut};
   },{month,allLosses});
   ledger.push(report);
   for(const frame of [report.fit,report.endingFit]){
     assert.equal(frame.clipped,false,'Broadcast panels clip at month '+(month+1));
     for(const [x,y,w,h] of frame.controls)assert.ok(x>=0&&y>=0&&x+w<=width+1&&y+h<=height+1);
   }
  }
  const cage=ledger[4],win=ledger[7],loss=ledger[8],nodq=ledger[9],end=ledger[11];
  assert.equal(cage.rule,'cage');assert.ok(cage.cage);assert.ok(!cage.cageBreak);assert.equal(cage.maxRecover,1);assert.equal(cage.result.won,false);
  assert.match(cage.matchBanner,/STEEL CAGE · PINFALL ONLY/);
  assert.equal(nodq.rule,'nodq');assert.equal(nodq.result.belt,false);assert.equal(nodq.after,nodq.beltBefore);
  assert.match(nodq.story,/championship is not on the line/);assert.match(nodq.matchBanner,/NO DQ · NON-TITLE/);
  if(allLosses){
    assert.equal(end.result.belt,false);assert.equal(end.opponent,'cleric');
    assert.match(end.story,/books you against Cleric/);assert.match(end.story,/championship is not on the line/);
  } else {
    assert.equal(win.result.belt,true);assert.equal(win.after,'bushido');assert.match(win.matchBanner,/SHOWDOWN TITLE/);
    assert.match(win.endingCopy,/You hold the Showdown title/);
    assert.equal(loss.result.belt,true);assert.equal(loss.result.won,false);assert.notEqual(loss.after,'bushido');
    assert.match(loss.endingCopy,/holds the Showdown title/);
    assert.equal(nodq.usedShortcut,true);
    assert.equal(end.result.belt,true);assert.match(end.endingCopy,/You lost the title match.*ends the season as champion/);
  }
  assert.equal(end.phase,'finale');assert.equal(end.result.won,false);assert.notEqual(end.after,'bushido');
  assert.equal(await p.locator('.ktv-results li').count(),12);
  await p.locator('#ktvControls button').evaluate(b=>b.click());
  await p.getByRole('button',{name:'View season sign-off'}).evaluate(b=>b.click());
  assert.equal(await p.locator('.ktv-results li').count(),12,'Broadcast menu restores the completed season');
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height,allLosses?'All losses: non-title Cleric finale restored':'Cage loss, title win/defence loss, one-use No DQ, finale title loss restored');
  if(process.env.KTV_SHOT)await p.screenshot({path:process.env.KTV_SHOT+'-'+width+'x'+height+'.png',timeout:3000});
  await p.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
