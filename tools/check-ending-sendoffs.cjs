const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

const outcomes=[
 ['Your Own Show','ending-own-show',{showPath:true,showRebooked:true,smallOwnCard:true,redgumFanAward:true},'Nobody brings their own card here'],
 ['The Room Stays Dark','ending-room-dark',{showPath:true,cancelledShow:true},'You lose the deposit'],
 ['Boots by the Door','ending-boots-door',{injuryExit:true},'You ask for the whole match'],
 ['The Body Keeps Score','ending-body-score',{forcedRetirement:true},'stand outside the ropes'],
 ['Saturday Is Yours','saturday-family-sunset',{steppedAway:true},'champion of the world'],
 ['Still on the Card','ending-still-card',{limitedDates:true},'answers|answer isn’t already yes'],
 ['Still getting booked','ending-circuit-booked',null,'write the date down'],
 ['End of the run','ending-circuit-stop',null,'towards home']
];

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for (const [width,height] of [[1366,768],[1024,576],[390,844]]) {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   page.setDefaultTimeout(12000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   for(const [index,[title,asset,flags,line]] of outcomes.entries()){
    const state=await page.evaluate(({flags,index})=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,monthN:3});
     s.f=flags||{};
     if(!flags){
      const good=index===6;
      s.circuit={shows:good?4:2,venues:good?['awf','av','bcw']:['av'],wrestler:'original'};
      // The exact pass boundaries are intentional.
      s.mon=good?0:-12;s.bod=good?35:31;
     }
     ending();finishTyping();
     return {title:$('endTitle').textContent,text:$('endText').textContent,notes:$('endCareerNotes').textContent,
      honours:$('endHonours').textContent,saved:!!parseSave(localStorage.getItem(saveKey(s)))?.s.completed};
    },{flags,index});
    assert.equal(state.title,title);
    assert.match(state.text,new RegExp(line,'i'));
    assert.equal(state.saved,true,'Ending must persist for '+title);
    assert.equal(state.honours.includes('Redgum Fan Favourite'),index===0,'Only earned honours belong on the career record');
    if(index===0){
     assert.match(state.text,/Wrestling Amongst Revolution.*keep their own clip.*Nobody brings their own card here.*entrance of her own/s);
     assert.match(state.notes,/Extra shifts paid.*shorter first card/s);
    }
    if(index===6)assert.match(state.notes,/4 shows across 3 venues.*Body ready/);
    if(index===7)assert.match(state.notes,/Four shows needed.*Three venues needed.*\$12 in the red.*Body below 35/);
    const art=page.locator('#endHeroArt');
    await art.evaluate(img=>img.decode());
    assert.match(await art.getAttribute('src'),new RegExp('/'+asset+'\\.webp$'));
    assert.ok((await art.getAttribute('alt')).length>15);
    for(const id of ['#endHero','#againBtn']){
     const b=await page.locator(id).boundingBox();
     assert.ok(b && b.x>=0 && b.y>=0 && b.y+b.height<=height+1 && b.height>30,id+' not visible for '+title+' at '+width+'×'+height);
    }
    if(width===1024){
     const whole=await page.evaluate(()=>{
      const text=$('endText').getBoundingClientRect(), window=$('endText').parentElement.getBoundingClientRect();
      return text.bottom<=window.bottom+1;
     });
     assert.equal(whole,true,title+' story should fit before the scrollable career record');
    }
    if(process.env.ENDING_CAPTURE && width===1024) await page.screenshot({path:process.env.ENDING_CAPTURE+'/'+asset+'.png'});
   }
   // Optional choices must still describe what the player actually did.
   const variants=await page.evaluate(()=>{
    const cases=[{forcedRetirement:true,cornerOnly:true,tnt:true},{lastLocalMatch:true,dateRebooked:true,limitedDates:true},
      {cornerOnly:true,limitedDates:true,tnt:true}];
    return cases.map(f=>endingFor({...freshState(),f}).text);
   });
   assert.match(variants[0],/Crimson Star.*“What did it look like from there\?”/s);
   assert.match(variants[1],/extra shifts.*Tex Wilde.*short slot/s);
   assert.match(variants[2],/Crimson Star leaves a chair/);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': all eight endings render, save, and leave the Main menu visible');
   await page.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
