const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { chromium } = require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  const url=(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast';
  try {
    for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(url);
      const loaded=async (selector,file)=>{
        await page.waitForFunction(([selector,file])=>{
          const img=document.querySelector(selector);
          return img?.getAttribute('src')?.endsWith('/'+file) && img.complete && img.naturalWidth>0;
        },[selector,file]);
      };
      const storyBeat=(loc,step)=>page.evaluate(([loc,step])=>{
        s=freshState();s.name='Andrew';s.scene=story.findIndex(sc=>sc.loc===loc);
        const sc=story[s.scene];s.stageSeen=sc.stage;s.step=step;
        showScreen('play');show();finishTyping();
      },[loc,step]);
      const activeBG='#bgWrap .bg.on img';
      await storyBeat('The Ring',3);
      await loaded(activeBG,'country-ring-check.webp');
      await loaded('#portSvgR img','country-promoter.webp');
      assert.equal(await page.evaluate(()=>s.peopleMet.countryBooker),true);
      await storyBeat('The Whole Building',1);
      await loaded('#portSvgR img','dennis-karp.webp');
      await storyBeat('The Kitchen',0);
      await loaded(activeBG,'redgum-canteen-empty.webp');
      await page.evaluate(()=>{s.step=2;show();finishTyping();});
      await loaded('#momentPanel img','redgum-canteen.webp');
      await page.evaluate(()=>{
        s=freshState();s.name='Andrew';s.q=[L('promo','Raffle at the bell.','n',
          {nm:'The Organiser',ctx:{loc:'The car park',place:'Before the show',bg:'street'}})];s.qi=0;show();finishTyping();
      });
      await loaded(activeBG,'quiet-hall-car-park.webp');
      await loaded('#portSvgR img','raffle-organiser.webp');
      await page.evaluate(()=>{
        const entry=addCareerMail('raffle-passed',null,{channel:'dm',sender:'The Organiser',who:'promo',subject:'The raffle',body:'See you on Saturday.'});
        openCareerInbox(entry.id);
      });
      await loaded('#inboxReader .inbox-avatar img','raffle-organiser.webp');
      await page.keyboard.press('Escape');
      await page.evaluate(()=>openNotebook('people'));
      await loaded('[data-person=raffleOrganiser] img','raffle-organiser.webp');
      await page.keyboard.press('Escape');
      await page.evaluate(()=>{
        s.q=[L('promo','No tickets yet.','n',{nm:'The Promoter',ctx:{loc:'Offstage',bg:'backstage'}})];s.qi=0;show();
      });
      assert.equal(await page.locator('#portSvgR img').count(),0,'Keep the unknown booker unknown');
      const cta=await page.locator('#choices [data-primary=cont]').boundingBox();
      assert.ok(cta && cta.y>=0 && cta.y+cta.height<=height+1,'Continue remains on screen');
      await page.evaluate(()=>{
        s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:88,sk:15});
        const bout=makeBout({opp:'Nate Vale',caller:OPP_CALLERS['Nate Vale'],finish:'loss',venue:'bcw',
          ctx:{loc:'Redgum',place:'In the ring',bg:'show'}});
        Object.assign(bout.b,{sixBeat:true,phase:1,format:'feature',production:null,wind:5,trust:3});
        s.q=[bout];s.qi=0;show();finishTyping();
      });
      await loaded('[data-move="npc-receive-slam"] .comic-move-art img','nate-hip-toss.webp');
      assert.equal(await page.evaluate(()=>ComicHud.moveArt('npc-receive-slam',{opponentStyle:'nate',mask:true},true).childElementCount),0);
      assert.equal(await page.evaluate(()=>ComicHud.moveArt('npc-receive-slam',{opponentStyle:'nate'},false).childElementCount),0);
      assert.equal(await page.evaluate(()=>s.q[s.qi].b.finish),'loss');
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': story paintings, named bookers, inbox and notebook portraits; unknown booker unchanged, Nate’s move gets the right thumbnail');
      await page.close();
    }
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
