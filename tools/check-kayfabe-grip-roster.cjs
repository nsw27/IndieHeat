const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const audit=await page.evaluate(async()=>{
    const roster=Object.keys(KAYFABE_CAST);
    const poseKeys=['ready','call-attack','charge','rise','cover','sell','down','signature','grip','caught'];
    const poses=Object.fromEntries(poseKeys.map(p=>[p,roster.map(k=>kayfabePose(k,p))]));
    for(const path of new Set(Object.values(poses).flat())){
     const img=new Image();img.src=artworkURL(path);await img.decode();
    }
    return {roster,registered:Object.keys(KAYFABE_GRIP_POINTS),poses};
   });
   assert.equal(audit.roster.length,18);
   assert.deepEqual(audit.registered.toSorted(),audit.roster.toSorted());
   for(const [pose,paths] of Object.entries(audit.poses)){
    assert.equal(new Set(paths).size,audit.roster.length,pose+' must not borrow another wrestler');
   }
   audit.roster.forEach((k,i)=>{
    assert.match(audit.poses.grip[i],new RegExp('/'+k+'-grip\\.webp$'));
    assert.notEqual(audit.poses['call-attack'][i],audit.poses.ready[i]);
   });
   const ring=page.locator('.ktv-board[data-ring]');
   for(const [i,player] of audit.roster.entries()){
    const rival=audit.roster[(i+3)%audit.roster.length];
    await page.evaluate(({player,rival})=>{
     if(!$('kayfabe').classList.contains('active'))openKayfabe();
     kayfabeRun=newKayfabe(player,1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
     Object.assign(kayfabeRun,{wind:5,other:8,momentum:0,position:'centre'});
     kayfabeRun.active.opponent=rival;renderKayfabe();
    },{player,rival});
    await page.locator('#ktvControls [data-move=hold]').click();
    await ring.locator('.ktv-star > img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
    await ring.evaluate(el=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const shot=await ring.evaluate(el=>{
     const bounds=el.getBoundingClientRect();
     return [...el.querySelectorAll(':scope > .ktv-star')].map(v=>{
      const img=v.querySelector('img'), rect=img.getBoundingClientRect(), point=kayfabeGripPoint(v.dataset.fighter,v.dataset.corner);
      const h=Math.min(rect.height-22,(rect.width-10)*img.naturalHeight/img.naturalWidth);
      return {fighter:v.dataset.fighter,pose:v.dataset.pose,src:img.src,flip:img.classList.contains('ktv-face-inward'),
       x:rect.left+rect.width/2,handX:rect.left+rect.width/2+h*point[0],handY:rect.bottom-2-h*point[1],
       outOfRing:rect.bottom>=bounds.bottom||rect.top<=bounds.top};
     });
    });
    const [blue,red]=shot;
    assert.deepEqual(shot.map(x=>x.fighter),[player,rival]);
    assert.deepEqual(shot.map(x=>x.pose),['grip','caught']);
    assert.equal(blue.flip,false);
    assert.equal(red.flip,rival!=='rocco');
    assert.ok(blue.x<red.x);
    assert.ok(Math.abs(blue.handX-red.handX)<=5,JSON.stringify(shot));
    assert.ok(Math.abs(blue.handY-red.handY)<=5,JSON.stringify(shot));
    assert.ok(!blue.outOfRing&&!red.outOfRing,JSON.stringify(shot));
    if(process.env.SHOT_DIR && ['crimson','damian','nate','cleric'].includes(player)){
      await page.screenshot({path:process.env.SHOT_DIR+'/grip-roster-'+player+'-'+width+'x'+height+'.png'});
    }
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': every Kayfabe wrestler uses their own art on both sides of the live hold; 10 pose roles decoded.');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
