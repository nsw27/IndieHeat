const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const context=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const p=await context.newPage(),errors=[];
   p.setDefaultTimeout(8000);
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>{Math.random=()=>0;});
   await p.goto(process.env.GAME_URL || pathToFileURL(resolve(__dirname,'../index.html')).href);
   const btn=name=>p.getByRole('button',{name});
   await p.locator('#kayfabeBtn').click();
   await btn(/select your wrestler/i).click();
   await p.locator('#ktvContent [data-fighter=merc]').click();
   await btn(/go live as Merc/i).click();
   await btn(/skip to the card/i).click();
   await btn(/dare them to boo/i).click();
   await btn(/start match/i).click();
   const skip=btn(/skip entrance/i);
   if(await skip.isVisible())await skip.click();
   const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('indieheat.kayfabe.season.v1')));
   const move=key=>p.locator('#ktvControls [data-move="'+key+'"]');
   assert.equal((await read()).active.opponent,'shane');
   await move('signature').click();
   await move('strike').click();
   const before=await read();
   assert.deepEqual([before.other,before.wind,before.position],[0,0,'ropes']);
   assert.match(await move('pin').innerText(),/Reset in the middle rather than cover within reach of the rope/i);
   assert.match(await move('recover').innerText(),/give them room to get up/);
   assert.match(await move('pin').innerText(),/\+2 Stamina/);
   assert.match(await move('recover').innerText(),/\+3 Stamina/);
   async function visibleStakes(key, expected, consequence){
    const card=move(key);
    assert.match(await card.locator('.ktv-rope-wind').innerText(),expected);
    assert.match(await card.locator('.ktv-rope-pin').innerText(),consequence);
    for(const marker of ['.ktv-rope-wind','.ktv-rope-pin']){
     const proof=await card.locator(marker).evaluate(el=>{
      const box=el.getBoundingClientRect(),parent=el.closest('button').getBoundingClientRect();
      const mid=document.elementFromPoint(box.left+box.width/2,box.top+box.height/2);
      return {inCard:box.left>=parent.left && box.right<=parent.right && box.top>=parent.top && box.bottom<=parent.bottom,
       inWindow:box.width>0 && box.top>=0 && box.bottom<=innerHeight,topmost:el.contains(mid),
       safe:getComputedStyle(el).color!==getComputedStyle(el).backgroundColor};
     });
     assert.deepEqual(proof,{inCard:true,inWindow:true,topmost:true,safe:true});
    }
   }
   await visibleStakes('pin',/\+2 Stamina.*0 → 2\/5/s,/Rival gets a breath/);
   await visibleStakes('recover',/\+3 Stamina.*0 → 3\/5/s,/Rival recovers more/);
   const actual=await p.evaluate(()=>{const run=structuredClone(kayfabeRun);kayfabeRun.wind=1;kayfabeRun.momentum=1;renderKayfabe();return run;});
   await visibleStakes('centre',/−1 Stamina.*1 → 0\/5/s,/Keep the pin opening/);
   await visibleStakes('pin',/\+2 Stamina.*1 → 3\/5/s,/Lose the pin opening/);
   if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+width+'x'+height+'.png',timeout:10000});
   await p.evaluate(run=>{kayfabeRun=run;renderKayfabe();},actual);
   const balance=await p.evaluate(()=>{
    const actions=['pin','recover','centre'];
    return [0,1,2,3,4,5].flatMap(wind=>[0,1,2].flatMap(other=>[0,1,2,3].flatMap(momentum=>actions.flatMap(key=>{
     const run={...structuredClone(kayfabeRun),wind,other,momentum};
     if(!kayfabeCanCover(run)||!kayfabeChoices(run).includes(key)||key==='recover'&&other>0)return [];
     const forecast=kayfabeMovePreview(run,key);
     const shown=+(forecast.effects.find(effect=>/^[+−]\d+ Stamina$/.test(effect.text))?.text.replace('−','-').split(' ')[0]||0);
     const warns=forecast.effects.some(effect=>effect.text==='Lose the pin opening');
     kayfabeCall(run,key);
     const expected=key==='centre'?-1:Math.min(5-wind,key==='pin'?2:3);
     const otherAfter=key==='centre'?other:other+(key==='pin'?1:2);
     if(run.position!=='centre'||run.wind-wind!==expected||shown!==expected||run.other!==otherAfter||
        warns===kayfabeCanCover(run))throw Error(JSON.stringify({key,wind,other,momentum,expected,shown,otherAfter,run}));
     return 1;
    }))));
   });
   assert.ok(balance.length>=60);
   const risk=await p.evaluate(()=>{
    const fresh=()=>({...structuredClone(kayfabeRun),momentum:1});
    return ['pin','recover'].map(key=>{
     const run=fresh(),shown=kayfabeMovePreview(run,key).effects.some(effect=>effect.text==='Lose the pin opening');
     kayfabeCall(run,key);return [shown,kayfabeCanCover(run),run.log];
    });
   });
   for(const [shown,open,log] of risk){
    assert.equal(shown,true);assert.equal(open,false);assert.match(log,/pin opening|opening for the pin/i);
   }
   for(const key of ['pin','recover']){
    const box=await move(key).boundingBox();
    assert.ok(box && box.y>=0 && box.y+box.height<=height+1);
   }
   const dialog=p.locator('#kayfabePause');
   await p.keyboard.press('Escape');
   assert.ok(await dialog.evaluate(e=>e.open));
   assert.equal(await p.evaluate(()=>document.activeElement.textContent),'Resume');
   assert.deepEqual(await read(),before);
   await p.keyboard.press('Escape');
   assert.equal(await dialog.evaluate(e=>e.open),false);
   assert.deepEqual(await read(),before);
   await p.locator('#kayfabePauseBtn').click();
   await dialog.getByRole('button',{name:'Quit game'}).click();
   assert.ok(await p.locator('#quitConfirm').evaluate(e=>e.open));
   await p.locator('#keepPlaying').click();
   assert.ok(await dialog.evaluate(e=>e.open));
   await dialog.getByRole('button',{name:'Save & return to menu'}).click();
   await p.locator('#title.screen.active').waitFor();
   await p.reload({waitUntil:'domcontentloaded'});
   await p.locator('#kayfabeBtn').click();
   await btn(/resume · Merc/i).click();
   assert.deepEqual(await read(),before);
   await move('pin').click();
   assert.deepEqual([(await read()).position,(await read()).wind,(await read()).other],['centre',2,1]);
   assert.equal(await p.locator('.ktv-board .ktv-star[data-corner=red]').getAttribute('data-pose'),'down');
   await move('pin').click();
   const after=await read();
   assert.equal(after.results.at(-1).won,true);
   assert.equal(after.phase,'recap');
   assert.deepEqual(errors,[]);
   await context.close();
   console.log('Kayfabe '+width+'x'+height+': rope decisions and pause/save/reload preserve the active match.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
