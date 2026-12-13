const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[390,844]]) {
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||'file://'+resolve('index.html'))+'?fast');
   const got=await p.evaluate(()=>{
    s=freshState();s.name='Andrew';s.ringName='Bushido';s.babyfaceNamed=true;
    let ctx={loc:'Test show',bg:'show'};
    const inChapter=k=>{s.scene=story.findIndex(sc=>sc.stage===k);s.stageSeen=k;s.step=0;};
    const make=(venue,award)=>{const it=makeBout({opp:'Lucky Lachlan',caller:'veteran',finish:'win',venue,ctx});it.b.awardCard=award;return it;};
    const win={won:true},loss={won:false},changed={won:true,changedFinish:true};
    inChapter(5);
    s.scene=story.findIndex(sc=>sc.loc==='Crimson Star’s Big Swing');
    s.step=story[s.scene].steps.findIndex(st=>st.bout==='internationalTitle');
    const boutStep=s.step;s.f.tnt=true;buildTimeline();show();
    const advancedPastBout=s.step===boutStep+1 && s.q.some(it=>it.b?.awardCard==='international');
    inChapter(5);
    const intl=make('tntInter','international');
    s.q=[intl];s.qi=0;
    const validIntl=validState(s);
    const lossEmpty=!recordCareerHonor(intl,loss);
    const intlMade=recordCareerHonor(intl,win)?.flag;
    const replayEmpty=!recordCareerHonor(intl,win);
    const fan=make('bcw');fan.b.heat=3;
    const quietEmpty=!recordCareerHonor(fan,loss);
    fan.b.heat=5;const fanMade=recordCareerHonor(fan,loss)?.flag;
    const cup=make('country','cup');cup.b.carny='carnival';cup.b.format='sprint';
    s.q=[cup];const validCup=validState(s);
    const changedEmpty=!recordCareerHonor(cup,changed),cupMade=recordCareerHonor(cup,win)?.flag;
    inChapter(6);
    const tag=genPost({venue:'widebay',win:true,tag:true,foundingTagTitle:true},story.find(sc=>sc.loc==='Ternhaven')).at(-1);
    s.q=[tag];const validTag=validState(s),tagMade=recordCareerHonor(tag,win)?.flag;
    const contender=make('widebay');contender.b.contenderBilled=true;contender.b.storySpot='johnny';
    const newNoTitle=!endingIsCareerTitleWin(contender.b,win,'widebay');
    delete contender.b.contenderBilled;const stillLegacy=endingIsCareerTitleWin(contender.b,win,'widebay');
    s.f.heldBelt=true;s.f.walked=true;s.q=[L('narr','This is after the match.','n',{ctx})];
    buildTimeline();show();
    const launch=johnnyLaunch(s).map(l=>l.txt).join(' ');
    return {advancedPastBout,validIntl,lossEmpty,intlMade,replayEmpty,quietEmpty,fanMade,validCup,changedEmpty,cupMade,validTag,tagMade,newNoTitle,stillLegacy,launch};
   });
   for(const key of ['advancedPastBout','validIntl','lossEmpty','replayEmpty','quietEmpty','validCup','changedEmpty','validTag','newNoTitle','stillLegacy'])assert.equal(got[key],true,key);
   assert.equal(got.intlMade,'internationalChampion');assert.equal(got.fanMade,'redgumFanAward');
   assert.equal(got.cupMade,'carnivalCupWon');assert.equal(got.tagMade,'foundingTagChampions');
   assert.match(got.launch,/Walking cost you a real shot/);assert.match(got.launch,/Leroy won’t be on it/);
   await p.locator('#notebookBtn').click();
   const shelf=p.locator('.honor-shelf');
   for(const label of ['International Championship','Showground Carnival Cup','Redgum Fan Favourite','Ternhaven Tag Team Championship','You left before you could challenge']) assert.match(await shelf.innerText(),new RegExp(label));
   assert.ok(await shelf.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await p.reload();await p.getByRole('button',{name:'Career recap',exact:true}).click();
   assert.match(await shelf.innerText(),/Showground Carnival Cup/);
   assert.deepEqual(errors,[]);
   await p.close();console.log(width+'×'+height+': four earned honours and two distinct Ternhaven paths passed');
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
