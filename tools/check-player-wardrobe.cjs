const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const result=await p.evaluate(async()=>{
    s=freshState();
    Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,mon:550,bod:72,sk:13,ca:20,
      monthN:2,mode:'month',stageSeen:4,scene:story.findIndex(x=>x.stage===4)});
    s.mo={n:2,stage:4,offers:[],picked:[],cal:[{},{},{},{}],wk:0,played:0};
    showScreen('play');buildTimeline();updateBars();
    const looks={};
    const snapshot=async row=>{
      const portrait=$('portSvg'),img=portrait.querySelector('img');
      if(!img)throw Error('Missing portrait for '+row);
      await img.decode();
      const box=img.getBoundingClientRect();
      looks[row]={outfit:portrait.dataset.outfit,src:decodeURIComponent(img.getAttribute('src')),
        width:img.naturalWidth,frame:img.classList.contains('framed'),role:$('prole').textContent,shown:box.width>0};
    };
    const item=async (tag,it)=>{
      s.q=[it];s.qi=0;show();finishTyping();
      await snapshot(tag);
    };
    const venue={loc:'The Hall',place:'At the curtain',bg:'show'};
    await item('office',regularWorkBeat(0));
    s.q=null;s.qi=0;s.mode='board';show();await snapshot('board after office');
    s.mode='month';
    await item('planner',{t:'gap',w:0});
    await item('class',{t:'gym-call',w:0,ctx:{loc:'Wrestling Training',place:'Between drills',bg:'trainingHall'}});
    await item('gym',{t:'res',kind:'weights',speaker:'Gym',head:'One more set',txt:'Weights.',done:true,w:0,
      ctx:{loc:'Weights Gym',place:'After the set',bg:'gymStrong'}});
    await item('first plan',{t:'line',who:'you',mood:'d',txt:'Same cover?',ctx:{...venue,bg:'firstMatchPlan'}});
    await item('initial crew',{t:'line',who:'you',mood:'d',txt:'Where do these go?',ctx:{loc:'Show Day',place:'Before doors',bg:'backstage'}});
    await item('canteen',{t:'canteen-shift',ctx:CANTEEN_CONTEXT});
    await item('canteen receipt',{t:'res',kind:'canteen-receipt',speaker:'Redgum canteen',head:'Worked the counter',txt:'The window is closed.',done:true,ctx:CANTEEN_CONTEXT});
    await item('party drive',{t:'res',kind:'party-drive',carny:'party',speaker:'The drive',head:'The trip',txt:'Before you see a ring.',done:true,w:0,
      ctx:{loc:'A kid’s birthday party',place:'On the road',bg:'partyLocalRoad'}});
    await item('party set-up',{t:'res',kind:'party-arrival',carny:'party',speaker:'Crew',head:'Get the ring up',txt:'Take the boards.',done:true,w:0,
      ctx:{loc:'A kid’s birthday party',place:'On the lawn',bg:'partySetup'}});
    await item('party photos',{t:'res',kind:'env',carny:'party',speaker:'Photos',head:'The photo they keep',txt:'Stay in gear.',done:true,w:0,
      ctx:{loc:'A kid’s birthday party',place:'By the cake table',bg:'partySide'}});
    await item('drive after the show',{t:'line',look:'wrestler',who:'you',mood:'d',txt:'The tape is on the other seat.',ctx:{...venue,bg:'road'}});
    const bout=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'win',venue:'awf',ctx:venue});
    await item('before bell',{t:'call',bout,fare:0,w:0,ctx:venue});
    await item('in the match',bout);
    const practice=makeBout({opp:'Trainee',caller:'veteran',finish:'loss',venue:'awf',ctx:venue,drill:true});
    practice.b.drill=true;await item('in the drill',practice);
    await item('drill recap',{t:'res',kind:'match',look:'training',speaker:'Training',head:'First practice complete',txt:'The drill’s done.',done:true,ctx:venue});
    await item('winning recap',{t:'res',kind:'match',look:'wrestler',speaker:'After the bell',head:'Win by pinfall',txt:'Good win.',done:true,ctx:venue,
      matchCard:{opp:'Tex Wilde',tag:false,masked:false,tone:'win',line:'Won as agreed',stars:4}});
    bout.b.mask=true;await item('masked match',bout);
    await item('back home',{t:'line',who:'you',mood:'s',txt:'The gear’s in the car.',ctx:{loc:'Home',place:'Kitchen',bg:'home'}});
    return looks;
   });
   const wanted={
    office:['work','Tailored Navy Suit'], 'board after office':['casual','burgundy and denim'],
    planner:['casual','burgundy and denim'], class:['training','between-drills'],
    gym:['weights','weights-session'], 'first plan':['casual','Steady gaze'],
    'initial crew':['casual','Steady gaze'], canteen:['canteen','redgum-counter'], 'canteen receipt':['canteen','redgum-counter'],
    'party drive':['casual','burgundy and denim'],'party set-up':['casual','burgundy and denim'],
    'party photos':['wrestler','bushido-comeback-close'],
    'drive after the show':['casual','Steady gaze'], 'before bell':['prep','before-the-bell'],
    'in the match':['wrestler','bushido-comeback-close'], 'in the drill':['training','between-drills'], 'drill recap':['training','between-drills'],
    'winning recap':['wrestler','bushido-crowd-rally'], 'masked match':['masked','assets/merc/'], 'back home':['casual','Quiet Wallet Worry']
   };
   for(const [key,[outfit,file]] of Object.entries(wanted)){
    const data=result[key];assert.equal(data.outfit,outfit,key);assert.ok(data.src.includes(file),key+': '+data.src);
    assert.ok(data.width>300,key+' failed to load');
   }
   for(const key of ['class','gym','canteen','before bell']) assert.equal(result[key].frame,true,key+' uses measured framing');
   assert.equal(result['party drive'].role,'On the road');
   assert.equal(result.canteen.role,'On the counter');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': '+Object.keys(wanted).length+' portrait contexts loaded; office → planner, prep → ring, apron and mask transitions passed');
   await p.close();
  }
 } finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
