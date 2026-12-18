const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
  try {
    for (const [width,height] of [[1366,768],[1280,480]]) {
      const page=await browser.newPage({viewport:{width,height}});
      await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
      const read=async(player,rival,turn,lastVisual='')=>page.evaluate(async ([player,rival,turn,lastVisual])=>{
        openKayfabe();kayfabeRun=newKayfabe(player,1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
        Object.assign(kayfabeRun,{turn,lastVisual,other:8,wind:5,momentum:2});
        kayfabeRun.active.opponent=rival;renderKayfabe();
        const sel=s=>document.querySelector(s), img=s=>sel('.ktv-star[data-corner='+s+'] > img');
        const rail=sel('#ktvContent .ktv-rail');
        await Promise.all([img('blue'),img('red'),rail.querySelector('img')].map(i=>i.decode()));
        const data=i=>({path:i.getAttribute('src'),scale:getComputedStyle(i).scale});
        return {blue:data(img('blue')),red:data(img('red')),crowd:data(rail.querySelector('img')),
          captionScale:getComputedStyle(rail.querySelector('figcaption')).scale,
          taunt:img('red').parentElement.hasAttribute('data-taunting')};
      },[player,rival,turn,lastVisual]);
      const opening=await read('merc','duke',0);
      assert.match(opening.red.path,/kayfabe\/poses\/duke\.webp$/);
      assert.ok(parseFloat(opening.red.scale)<0,opening.red.scale);
      assert.equal(opening.taunt,false);
      assert.equal(opening.captionScale,'none');
      const seen=process.env.SHOT_DIR;
      if(seen)await page.screenshot({path:seen+'/Duke faces Merc '+width+'.png',animations:'allow',timeout:12000});
      const charge=await read('merc','duke',2,'rival-charge');
      assert.match(charge.red.path,/duke-strike\.webp$/);
      assert.equal(charge.red.scale,'none');
      const taunt=await read('merc','duke',3);
      assert.equal(taunt.taunt,true);
      assert.match(taunt.red.path,/bcw-scarred\.png$/);
      assert.ok(parseFloat(taunt.red.scale)>0,taunt.red.scale);
      const sell=await read('merc','duke',3,'trade');
      assert.equal(sell.taunt,false);assert.match(sell.red.path,/duke-sell\.webp$/);assert.ok(parseFloat(sell.red.scale)<0,sell.red.scale);
      assert.ok(parseFloat((await read('duke','merc',0)).blue.scale)>0);
      const directed=await page.evaluate(()=>{
        const i=document.createElement('img');
        return ['cheer-crew','boo-crew','chop-wince','declan-one-clap','fan-thumbs-up','kid-chant','birthday','boos','worried','front-row'].map(key=>{
          ComicHud.aimCrowdAtRing(i,'assets/crowd-inserts/'+key+'.webp');
          return i.hasAttribute('data-crowd-mirror');
        });
      });
      assert.deepEqual(directed,[true,true,true,true,true,true,false,false,false,false]);
      await page.close();
      console.log(width+'×'+height+' Duke guard, charge, sell, deliberate taunt, reverse matchup and ringside image directions');
    }
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
