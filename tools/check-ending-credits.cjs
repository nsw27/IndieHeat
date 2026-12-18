const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');

const links=['https://www.thatcherproductions.org/','https://www.patreon.com/thatcherproductions'];
const file=resolve(__dirname,'../main.js');
// Exercise the actual Electron allowlist without launching an external browser.
const sandbox={console,require:id=>id==='electron'?{app:{requestSingleInstanceLock:()=>false,quit(){}}}:require(id)};
vm.createContext(sandbox);
vm.runInContext(readFileSync(file,'utf8'),sandbox);
const opened=[];
for(const url of [...links,'https://www.patreon.com/thatcherproductions-unrelated','https://example.com/']){
 assert.equal(sandbox.openStudioLink({url},async allowed=>{opened.push(allowed);}).action,'deny');
}
assert.deepEqual(opened,links);

(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[1366,768],[1024,576],[1280,480],[390,844]]){
   const c=await b.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000);
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   const credits=p.getByRole('group',{name:'Closing credits'});
   const fit=async(el)=>{
    const box=await el.boundingBox();
    assert.ok(box&&box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,JSON.stringify(box));
   };
   const check=async menu=>{
    assert.equal(await credits.count(),1);
    assert.match(await credits.textContent(),/Game over\.\s*Thank you for playing!\s*Created by Thatcher Productions\./);
    const anchors=credits.getByRole('link');assert.equal(await anchors.count(),2);
    for(const [i,url] of links.entries()){
     const anchor=anchors.nth(i);
     assert.equal(await anchor.getAttribute('href'),url);
     assert.equal(await anchor.getAttribute('target'),'_blank');
     assert.match(await anchor.getAttribute('rel'),/noopener/);
     await fit(anchor);
     await anchor.focus();assert.equal(await anchor.evaluate(e=>e===document.activeElement),true);
    }
    await fit(menu);
   };
   for(const flags of [
    {promoteNext:true,showPath:true,warShowBooked:true,warEnvelopesPaid:true},
    {showPath:true,promoteNext:true,cancelledShow:true}, {injuryExit:true},
    {forcedRetirement:true}, {steppedAway:true}, {limitedDates:true}
   ]){
    await p.evaluate(flags=>{s=freshState();Object.assign(s,{name:'Test',ringName:'Bushido',babyfaceNamed:true,stageSeen:7});Object.assign(s.f,flags);ending();finishTyping();},flags);
    await check(p.getByRole('button',{name:'Main menu',exact:true}));
   }
   // A finished save also reaches the shared credits.
   await p.getByRole('button',{name:'Main menu',exact:true}).click();
   await p.locator('#contBtn').click();
   await check(p.getByRole('button',{name:'Main menu',exact:true}));
   for(const result of ['signed','declined']){
    await p.evaluate(result=>{
     startCircuitRun('Cal Mercer','','cal','craft');
     Object.assign(s,{monthN:12,mode:null,mo:null,q:null});
     Object.assign(s.circuit,{war:result,trial:Object.keys(CIRCUIT_TRIALS)[0]});
     show();finishTyping();
    },result);
    await check(p.getByRole('button',{name:'Main menu',exact:true}));
   }
   for(const mode of ['win','loss','sacrifice']){
    if(mode==='sacrifice'){
     await p.evaluate(()=>{
      openKayfabe();
      const run=kayfabeRun=newKayfabe('leroy',0);
      for(let i=0;i<12;i++){
       const options=kayfabeAngleKeys(run);if(options.length)kayfabeAngle(run,options[0]);
       if(!kayfabeBell(run))throw Error('Could not start Leroy episode');
       if(i<11){kayfabeFinish(run,true);if(!kayfabeNext(run))throw Error('Could not advance');}
      }
      Object.assign(run,{other:0,wind:3,momentum:3,position:'centre',backstage:{shot:3,after:false}});
      renderKayfabe();
     });
     assert.equal(await credits.count(),0,'Not during the match');
     await p.locator('#ktvControls [data-move=pin]').click();
    }else{
     await p.evaluate(win=>{
      openKayfabe();
      const run=kayfabeRun=newKayfabe('merc',0);
      for(let i=0;i<12;i++){
       const options=kayfabeAngleKeys(run);if(options.length)kayfabeAngle(run,options[0]);
       if(!kayfabeBell(run))throw Error('Could not start Merc episode');
       kayfabeFinish(run,i<11||win);
       if(i<11&&!kayfabeNext(run))throw Error('Could not advance');
      }
      if(!kayfabeSave(run))throw Error('Could not save finale');
      renderKayfabe();
     },mode==='win');
    }
    const back=p.getByRole('button',{name:'Back to the broadcast menu'});
    await back.waitFor();
    await check(back);await back.click();
    assert.equal(await credits.count(),0,'Not on the broadcast menu');
    await p.getByRole('button',{name:'View season sign-off'}).click();
    await check(back);
   }
   assert.deepEqual(errors,[]);
   await c.close();
   console.log(width+'×'+height+': credits, links, focus and exits in six Story, two Circuit and three Kayfabe endings.');
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
