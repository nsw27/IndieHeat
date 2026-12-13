const assert = require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  try {
    for(const viewport of [{width:1366,height:768},{width:390,height:844}]) {
      const page=await browser.newPage({viewport,reducedMotion:'reduce'});
      await page.goto(process.env.GAME_URL || 'http://127.0.0.1:8942/?fast=1');
      const result=await page.evaluate(async()=>{
        s=freshState();s.name='Andrew';s.ringName='Bushido';s.mercName='Merc';s.babyfaceNamed=true;
        buildTimeline();
        const it=makeBout({opp:'Nate Vale',caller:'veteran',finish:'loss',venue:'bcw',ctx:{loc:'Redgum',bg:'show'}});
        Object.assign(it.b,{mask:true,phase:3,position:'centre',heat:5,wind:5,trust:4,pinRoll:0});
        s.q=[it];s.qi=0;show();
        const base=structuredClone(it.b), art=$('boutArt'), pic=$('boutResultArt');
        async function inspect(expected) {
          if(art.dataset.resultPose!==expected)throw Error('Expected '+expected+', got '+art.dataset.resultPose);
          const source=pic.getAttribute('href'), im=new Image();im.src=source;await im.decode();
          const wanted=artworkURL('assets/merc/result-'+expected.split('-')[1]+'.webp');
          if(source!==wanted)throw Error('Wore the wrong gear');
          const [x,y,w,h]=['x','y','width','height'].map(k=>Number(pic.getAttribute(k)));
          const v=art.viewBox.baseVal;
          if(x<v.x || y<v.y || x+w>v.x+v.width || y+h>v.y+v.height)throw Error('The pose clips');
          return source;
        }
        it.b.last={motion:'near-you',move:'give-two',text:'You lift one shoulder at two.'};
        renderBout(it,true); await inspect('merc-loss');
        it.b=structuredClone(base);
        if(!wrestleBeat(it.b,'booked'))throw Error('No booked result');
        renderBout(it,true); await inspect('merc-loss');
        const lost=it.b.last.result.won;
        it.b=structuredClone(base);
        if(!wrestleBeat(it.b,'steal'))throw Error('No stolen pin option');
        renderBout(it,true);
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        await inspect('merc-win');
        const won=it.b.last.result.won;
        it.b=structuredClone(base);
        wrestleBeat(it.b,'refuse-finish');renderBout(it);
        if(art.dataset.resultPose || pic.hasAttribute('href'))throw Error('A walkout left a result pose');
        it.b={...structuredClone(base),mask:false};
        wrestleBeat(it.b,'booked');renderBout(it);
        if(art.dataset.resultPose!=='result-loss' || pic.getAttribute('href')!==artworkURL('assets/bushido/match/result-loss.webp'))throw Error('Merc carried over to Bushido');
        return [lost,won];
      });
      assert.deepEqual(result,[false,true]);
      console.log(viewport.width+'px: Merc’s mask holds for the kickout, booked loss and stolen win; no pose leak on walkout or switch to Bushido.');
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
