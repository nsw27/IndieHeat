const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const ctx=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'no-preference'});
   const p=await ctx.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.GAME_URL || pathToFileURL(resolve(__dirname,'../index.html')).href);
   await p.evaluate(()=>{
    openKayfabe();
    const run=kayfabeRun=newKayfabe('leroy',0);
    for(let i=0;i<12;i++){
     const options=kayfabeAngleKeys(run);if(options.length)kayfabeAngle(run,options[0]);
     if(!kayfabeBell(run))throw Error('Could not load episode '+(i+1));
     if(['merc','bushido'].includes(run.active.opponent))throw Error('Forbidden opponent');
     if(i<11){kayfabeFinish(run,true);if(!kayfabeNext(run))throw Error('Could not advance');}
    }
    Object.assign(run,{other:0,wind:3,momentum:3,position:'centre',backstage:{shot:3,after:false}});
    renderKayfabe();
   });
   await p.locator('#ktvControls [data-move=pin]').click();
   assert.deepEqual(await p.locator('.ktv-comic-count b').allTextContents(),['ONE!','TWO!']);
   assert.equal(await p.locator('#ktvContent').getAttribute('data-episode'),'recap');
   assert.equal(await p.locator('.ktv-board[data-feed=sacrifice]').count(),0);
   await p.locator('#ktvContent[data-episode=finale]').waitFor();
   const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('indieheat.kayfabe.season.v1')));
   const saved=await read();
   assert.equal(saved.champion,'merc');
   assert.deepEqual(saved.results.at(-1),{opponent:'cleric',won:false,belt:false,method:'sacrifice'});
   const copy=await p.locator('#ktvContent > .ktv-copy').innerText();
   assert.match(copy,/No contest/i);
   assert.doesNotMatch(copy,/before the bell/i);
   await p.locator('.ktv-sacrifice-ledger summary').click();
   assert.equal(await p.locator('.ktv-sacrifice-ledger li').count(),12);
   const back=p.getByRole('button',{name:'Back to the broadcast menu'});
   const box=await back.boundingBox();
   assert.ok(box&&box.y>=0&&box.y+box.height<=height+1);
   await back.click();await p.reload();await p.locator('#kayfabeBtn').click();
   await p.getByRole('button',{name:'View season sign-off'}).click();
   assert.deepEqual(await read(),saved);
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log(width+'×'+height+': Leroy’s interrupted count stays a no contest and survives reload.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
