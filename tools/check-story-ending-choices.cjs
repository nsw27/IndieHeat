const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const ctx=await b.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const p=await ctx.newPage(),errors=[]; p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(8000);
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   const button=rx=>p.getByRole('button',{name:rx}).first();
   const seed=(loc,label,mon,bod,flags={},head=0)=>p.evaluate(({loc,label,mon,bod,flags,head})=>{
    s=freshState();s.scene=story.findIndex(sc=>sc.loc===loc);
    const sc=story[s.scene];
    Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,mon,bod,rp:53,ow:31,monthN:6,stageSeen:sc.stage,step:sc.steps.findIndex(st=>st.label===label)});
    Object.assign(s.f,flags);s.injuries.head=head;
    showScreen('play');buildTimeline();show();finishTyping();save();
   },{loc,label,mon,bod,flags,head});
   const playToEnding=async()=>{
    for(let i=0;i<30 && !await p.locator('#end.active').count();i++){
     await p.evaluate(()=>finishTyping());
     await p.locator('#choices button[data-primary=cont]:visible:enabled').first().click();
    }
    await p.locator('#end.active').waitFor();
    await p.evaluate(()=>finishTyping());
   };
   const checkEnd=async(title,phrase)=>{
    assert.equal(await p.locator('#endTitle').textContent(),title);
    assert.match(await p.locator('#endText').textContent(),phrase);
    const buttonBox=await p.locator('#againBtn').boundingBox();
    assert.ok(buttonBox&&buttonBox.y+buttonBox.height<=height+1&&buttonBox.y>=0,JSON.stringify(buttonBox));
    await p.locator('#againBtn').click();
    await button(/view career result/i).click();
    await p.evaluate(()=>finishTyping());
    assert.equal(await p.locator('#endTitle').textContent(),title);
    assert.match(await p.locator('#endText').textContent(),phrase);
    assert.equal(await p.locator('#endingSaveNote').isVisible(),false);
   };
   for(const mon of [0,250]){
    await seed('Your Show Night','Show night',mon,70,{promoteNext:true,showPath:true,marloweShowRights:true});
    await button(/cancel before doors/i).click();
    await playToEnding();
    await checkEnd('The Room Stays Dark',mon? /could pay for a smaller show/i : /can’t cover a paid card/i);
    assert.deepEqual(await p.evaluate(()=>[s.mon,!!s.f.warShowBooked,!!s.f.warEnvelopesPaid]),[mon,false,false]);
   }
   await seed('The Line','After Robby',70,28,{},10);
   assert.equal(await button(/take fewer dates/i).count(),0);
   await button(/tell the bookers you’re finished/i).click();
   await p.evaluate(()=>finishTyping());
   for(let i=0;i<20;i++){
    if(await button(/leave saturday free/i).count()) break;
    if(await p.locator("#chBtn:visible").count()){await p.locator("#chBtn").click();await p.evaluate(()=>finishTyping());continue;}
    await p.locator('#choices button[data-primary=cont]:visible:enabled').first().click();
    await p.evaluate(()=>finishTyping());
   }
   await button(/leave saturday free/i).click();
   await playToEnding();
   await checkEnd('The Body Keeps Score',/Saturday comes and you stay home/i);
   console.log(width+'×'+height+': both WAR cancellations and medical retirement survive title reload.');
   assert.deepEqual(errors,[]);
   await ctx.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
