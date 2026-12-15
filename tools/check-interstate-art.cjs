const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

const scenarios=[
  {loc:'Robby',label:'The undercard',file:'declan-undercard.webp',pick:/^Take them aside/,cost:0,body:-2,rep:4,leadin:true},
  {loc:'Robby',label:'The undercard',file:'declan-undercard.webp',pick:/^Not your card/,cost:0,body:0,rep:-1,leadin:false},
  {loc:'Robby',label:'Twelve minutes',file:'declan-soundcheck.webp',pick:/^Give the room/,cost:0,body:2,rep:0,flag:'passedAsh',leadin:true},
  {loc:'Robby',label:'Twelve minutes',file:'declan-soundcheck.webp',pick:/^Work him/,cost:0,body:0,rep:0,flag:'workedAsh',leadin:false}
];
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  try{
    for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
      for(const {loc,label,file,pick,cost,flag,leadin,body,rep} of scenarios){
        const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
        const errors=[];page.on('pageerror',e=>errors.push(e.message));
        await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
        const base=await page.evaluate(({loc,label,leadin})=>{
          s=freshState();s.name='Andrew';s.bod=55;s.mon=300;s.babyfaceNamed=true;
          s.scene=story.findIndex(sc=>sc.loc===loc);
          const sc=story[s.scene];s.stageSeen=sc.stage;s.step=sc.steps.findIndex(step=>step.label===label)-Number(!!leadin);
          showScreen('play');updateBars();show();finishTyping();
          return {wallet:s.mon,body:s.bod,rep:s.rp};
        },{loc,label,leadin});
        if(leadin){
          await page.getByRole('button',{name:'Continue',exact:true}).click();
          await page.evaluate(()=>finishTyping());
        }
        const panel=page.locator('#momentPanel');
        await page.waitForFunction(f=>{const i=$('momentPanel').querySelector('img');return !$('momentPanel').hidden && i.src.endsWith('/'+f) && i.complete && i.naturalWidth>=1200;},file);
        const art=await panel.boundingBox();
        assert.equal(await panel.locator(".moment-bill").textContent(),"Cleric Declan");
        assert.ok(await panel.locator("figcaption").isVisible());
        const caption=await panel.locator('figcaption').boundingBox();
        for(const tag of ['strong','span']){
          const piece=await panel.locator('figcaption '+tag).boundingBox();
          assert.ok(piece && piece.y>=caption.y && piece.y+piece.height<=art.y+art.height+1
            && piece.x>=art.x && piece.x+piece.width<=art.x+art.width+1,'Opponent label and cue fit in the comic frame '+JSON.stringify({tag,art,caption,piece}));
        }
        assert.ok(art && art.height>=112 && art.y+art.height<=height+1,width+'×'+height+' '+label+' panel bounds '+JSON.stringify(art));
        const choice=page.locator('#choices button.choice-btn').filter({hasText:pick});
        await choice.scrollIntoViewIfNeeded();
        const where=await choice.boundingBox();
        if(process.env.INTERSTATE_CAPTURE && leadin) {
          await page.waitForFunction(()=>document.querySelector('#row-mon').textContent.includes('$300'));
          await page.screenshot({path:'/tmp/ih-interstate-'+file+'-'+width+'.png'});
        }
        assert.ok(where && where.y>=0 && where.y+where.height<=height+1,width+'×'+height+' '+label+' choice bounds '+JSON.stringify(where));
        if(width>=940) assert.ok(art.x+art.width<where.x,'Panel does not cover actionable copy');
        await choice.click();await page.evaluate(()=>finishTyping());
        assert.equal(await panel.isVisible(),false,'Do not show the pre-decision picture as the outcome');
        assert.equal(await page.evaluate(()=>s.mon),base.wallet-cost);
        assert.equal(await page.evaluate(()=>s.bod),base.body+body);
        assert.equal(await page.evaluate(()=>s.rp),base.rep+rep);
        if(flag)assert.equal(await page.evaluate(key=>s.f[key],flag),true);
        await page.evaluate(()=>{
          const saved=parseSave(localStorage.getItem(SAVE_KEY));
          s=saved.s;show();finishTyping();
        });
        assert.equal(await panel.isVisible(),false);
        assert.equal(await page.evaluate(()=>s.mon),base.wallet-cost);
        assert.deepEqual(errors,[]);
        await page.close();
      }
      console.log(width+'×'+height+': both interstate panels, all branches, unchanged consequences and save/resume');
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
