const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,720],[1024,576],[1280,480],[390,700]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   await page.locator('#kayfabeBtn').click();
   const seed=(round,shot,player='cleric',won=false)=>page.evaluate(({round,shot,player,won})=>{
    kayfabeRun=newKayfabe(player,0);
    const run=kayfabeRun;run.round=round;run.backstage={shot,after:false};
    run.results=Array.from({length:round},(_,i)=>({won,belt:false,opponent:run.field[i]}));renderKayfabe();
   },{round,shot,player,won});
   const cut=page.locator('.ktv-backstage-frame');
   const verify=async()=>{
    await cut.waitFor({state:'visible'});
    const safe=await page.evaluate(()=>{
      const film=document.querySelector('.ktv-backstage-frame').getBoundingClientRect();
      const prose=[...document.querySelectorAll('.ktv-backstage-script > *, .ktv-backstage-actor img, .ktv-backstage-prop')];
      const buttons=[...document.querySelectorAll('#kayfabe .ktv-footer button:not([hidden])')];
      const box=n=>n.getBoundingClientRect();
      return [...prose,...buttons].map(node=>{
       const r=box(node), inset=prose.includes(node);
       return [node.textContent||node.getAttribute('src'),r.toJSON(),
        r.width>0&&r.height>0&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1&&
        (!inset||r.top>=film.top-1&&r.bottom<=film.bottom+1)];
      }).filter(x=>!x[2]);
    });
    assert.deepEqual(safe,[]);
    if(await cut.locator('[data-prop=invisible]').count()){
     const picture=await cut.locator('.ktv-backstage-picture').boundingBox();
     const gear=await cut.locator('[data-prop=invisible] svg').boundingBox();
     assert.ok(gear.y>=picture.y && gear.y+gear.height<=picture.y+picture.height,JSON.stringify({picture,gear}));
    }
    assert.ok(await cut.locator('img').evaluateAll(async nodes=>{await Promise.all(nodes.map(img=>img.decode()));return nodes.every(img=>img.naturalWidth);}));
   };
   for(const [round,shot,headline] of [[0,0,'One belt'],[0,1,'The first interview'],[0,2,'The curtain is open'],
      [1,0,'The replay'],[2,0,'No comment'],[3,0,'An independent witness'],[6,0,'The witness takes'],[7,0,'Outside the title picture'],[8,0,'The case'],[10,0,'The last call sheet'],[11,0,'The walk']]){
    await seed(round,shot);await verify();
    assert.match(await cut.locator('h2').textContent(),new RegExp(headline));
    if((round===0&&shot===0)||[3,6,11].includes(round)){
     assert.equal(await cut.locator('[data-prop=invisible] svg').count(),1);
     assert.equal(await cut.locator('[data-prop=invisible] figcaption').textContent(),'THE INVISIBLE MAN');
    }else if(round===8)assert.equal(await cut.locator('[data-prop=case]').count(),1);
    if(width===1366 && round===0 && process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/showdown-opening-'+shot+'.png'});
   }
   await seed(6,0,'lucky');await verify();
   assert.equal(await cut.locator('[data-wrestler=lucky]').count(),1);
   await page.locator('#ktvControls [data-scene-next]').click();
   await page.locator('.ktv-board[data-cutscene=court]').waitFor({state:'visible'});
   assert.match(await page.locator('#ktvControls').textContent(),/appeal the count/i);
   await seed(7,0,'bushido',true);await verify();
   assert.match(await cut.locator('h2').textContent(),/before the title match/);
   await seed(11,0,'leroy');await verify();
   assert.equal(await cut.locator('[data-prop]').count(),0,'Leroy’s last walk stays straight');
   await seed(0,0,'leroy');await page.getByRole('button',{name:'Skip to the card',exact:true}).click();
   await page.getByRole('heading',{name:'Open Challenge',exact:true}).waitFor();
   assert.ok(await page.locator('#ktvControls button').count()>1,'Opening angle choices remain');
   assert.equal(await page.evaluate(()=>kayfabeRun.results.length),0);
   await page.evaluate(()=>{
    const old=newKayfabe('leroy',1);kayfabeAngle(old,'focus');kayfabeBell(old);
    old.body=6;kayfabeSave(old);openKayfabe();
   });
   await page.getByRole('button',{name:/Resume · Leroy Read · Month 1/}).click();
   assert.equal(await cut.count(),0);
   assert.equal(await page.evaluate(()=>kayfabeRun.body),6,'Legacy resume does not restart a live match');
   assert.deepEqual(errors,[]);await page.close();
   console.log(width+'×'+height+': backstage cuts fit; actual wrestlers and title stakes, skip preserves the card.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
