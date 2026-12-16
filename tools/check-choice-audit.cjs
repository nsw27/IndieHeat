const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',error=>errors.push(error.message));
   await page.goto((process.env.GAME_URL || pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const report=await page.evaluate(()=>{
    showScreen('play');
    const find=label=>{
     for(const [scene,sc] of story.entries()){
      const step=sc.steps.findIndex(x=>x.label===label&&x.choice);
      if(step>=0)return {scene,step,st:sc.steps[step]};
     }
     throw Error('No choice '+label);
    };
    const seed=(scene=0,step=0)=>{
     stopTyping();busy=false;
     s=freshState();Object.assign(s,{scene,step,stageSeen:story[scene].stage,mon:550,bod:67,sk:12,ca:20,
       name:'Andrew',ringName:'Bushido',babyfaceNamed:true});
    };
    const effect=(label,idx)=>{
      const {scene,step,st}=find(label);
      seed(scene,step);
      const option=st.options[idx];
      renderChoice(st);finishTyping();
      const card=[...$('choices').querySelectorAll('button')].find(b=>b.textContent.startsWith(option.t));
      if(!card || card.disabled)throw Error('Choice missing '+option.t);
      const read=card.innerText;
      card.click();finishTyping();
      const result=s.q?.find(x=>x.t==='res')?.e || s.res?.real;
      return {read,body:result?.bod||0,cash:result?.mon||0,pull:result?.ow||0,rep:result?.rp||0,
       relation:s.rel.widebay || 0};
    };
    const author=story.flatMap((sc,i)=>sc.steps.filter(st=>st.choice&&st.options).map(st=>({i,label:st.label,count:st.options.length,
      missing:st.options.filter((o,index)=>!o.preview && !STORY_CHOICE_STAKES[st.label]?.[index]).length})));
    let rendered=0;
    for(const [scene,sc] of story.entries()){
      for(const [step,st] of sc.steps.entries()){
        if(!st.choice || !st.options) continue;
        for(const cash of [0,50,550]){
          seed(scene,step);s.mon=cash;
          const visible=st.options.filter(o=>!o.if || o.if(s));
          renderChoice(st);finishTyping();
          const cards=[...$('choices').querySelectorAll('button')];
          if(cards.length!==visible.length)throw Error('Missing choices: '+st.label);
          for(const [i,o] of visible.entries()){
            const e=typeof o.e==='function'?o.e(s):o.e;
            if(cards[i].disabled!==(!!e?.mon && -e.mon>cash))throw Error('Incorrect cash gate: '+o.t);
          }
          rendered++;
        }
      }
    }
    const damaged=effect('How hard do you train?',0);
    const pledged=effect('Petrol money',1),solo=effect('Petrol money',2),collect=effect('The missing share',0);
    const backing=effect('Shane’s envelope',0),press=effect('Unsafe',0),outspoken=effect('Kitchen',1);
    const quick=effect('The photo',1);
    const takeStand=effect('The champion won’t drop it',0);
    {
      const {scene,step,st}=find('Gear');
      seed(scene,step);s.mon=10;renderChoice(st);finishTyping();
      const [high,free,cheap]=$('choices').querySelectorAll('button');
      if(!high.disabled || free.disabled || !cheap.disabled) throw Error('Cash gate did not preserve the free option');
    }
    seed();
    const ctx={loc:'Test Hall',place:'Ringside',bg:'show'};
    const make=()=>makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'av',w:0,ctx}).b;
    const prepare=Object.assign(make(),{wind:2,heat:1,trust:1});
    const starting={};
    for(const k of ['talk','check','fire']){
      const copy={...prepare};const read=showCallPrepRead(prepare,k);
      applyShowCallPrep(copy,k);
      starting[k]={read,wind:copy.wind,heat:copy.heat,trust:copy.trust};
    }
    const tag=(lane,move)=>{
      const b=make();startTag(b,2,'steady');
      Object.assign(b,{phase:1,heat:4,wind:3,trust:2});b.tag.lane=lane;
      const preview=matchChoiceReadout(b,move);
      if(!wrestleBeat(b,move,{random:()=>.99}))throw Error('Could not make tag call '+move);
      return {preview,actual:[b.heat,b.wind,b.tag.sync,b.tag.legal]};
    };
    const tagOpen=tag(true,'pair-ref'),tagClosed=tag(false,'pair-ref'),tagReach=tag(true,'pair-reach'),tagSell=tag(false,'pair-wait');
    s.mo={cal:[{},{},{},{}]};s.sk=29;
    const gym=storyWeekPreview('gym',0,0,{},null);
    const booker=showPayChoiceRead('widebay','quiet',{early:false,travelAdvance:0});
    const strong=backPayChoiceRead('full',30,backPayFollowUp(30,3),'av');
    const weak=backPayChoiceRead('full',30,backPayFollowUp(30,0),'av');
    const circuit=circuitWeekPreview('gym',0,0,{});
    return {author,rendered,damaged,pledged,solo,collect,backing,press,outspoken,quick,takeStand,starting,
      tagOpen,tagClosed,tagReach,tagSell,gym,booker,strong,weak,circuit};
   });
   const r=report;
   assert.equal(r.author.length,56);
   assert.equal(r.rendered,168);
   assert.deepEqual(r.author.filter(st=>st.missing).map(st=>st.label),[]);
   assert.match(r.damaged.read,/Back \+3 strain/);
   assert.match(r.damaged.read,/Elbow \+2 strain/);
   assert.match(r.pledged.read,/−\$80 Cash/);
   assert.match(r.pledged.read,/−2 Body/);
   assert.deepEqual([r.pledged.cash,r.pledged.body,r.pledged.pull],[-80,-2,1]);
   assert.deepEqual([r.solo.cash,r.solo.body,r.solo.pull],[-80,-1,0]);
   assert.deepEqual([r.collect.cash,r.collect.pull],[20,-1]);
   assert.deepEqual([r.backing.relation,r.backing.pull],[-1,2]);
   assert.match(r.backing.read,/−1 Booker goodwill/);
   assert.deepEqual([r.press.rep,r.press.pull],[3,-1]);
   assert.deepEqual([r.outspoken.rep,r.outspoken.pull],[-1,2]);
   assert.equal(r.quick.rep,1);
   assert.equal(r.takeStand.body,-2);
   assert.deepEqual(Object.values(r.starting).map(x=>[x.wind,x.heat,x.trust]),[[2,1,2],[3,1,1],[1,3,1]]);
   assert.match(r.starting.check.read,/\+1 Starting Stamina/);
   assert.deepEqual(r.tagOpen.actual,[3,4,2,'you']);
   assert.deepEqual(r.tagOpen.preview.impacts,[{name:'Stamina',value:1},{name:'Crowd',value:-1}]);
   assert.deepEqual(r.tagClosed.actual,[4,3,3,'you']);
   assert.deepEqual(r.tagReach.actual,[5,3,3,'johnny']);
   assert.deepEqual(r.tagSell.actual.slice(0,2),[6,1]);
   assert.match(r.gym.hits.join(' '),/\+1 Skill/);
   assert.match(r.booker,/\$25 tonight.*\+1 Booker goodwill/);
   assert.match(r.strong,/\$30 now.*−2 Booker goodwill/);
   assert.match(r.weak,/No transfer.*\$30 stays owed/);
   assert.match(r.circuit.hits.join(' '),/−\$.*Cash −2 Body \+2 Rep/);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': '+r.author.length+' authored menus at three wallet balances; verified money, wear, reputation, relationship and tag decisions');
   await page.close();
  }
 } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
