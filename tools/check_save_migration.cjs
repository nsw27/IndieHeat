const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  const page=await browser.newPage();
  await page.addInitScript(()=>{
   window.indieHeatDesktop={
    onFullscreenChanged:()=>{}, getFullscreen:async()=>false, toggleFullscreen:async()=>{},
    readCareerFile:key=>({ok:true,raw:sessionStorage.getItem('disk:'+key)}),
    writeCareerFile:(key,raw)=>{sessionStorage.setItem('disk:'+key,raw);return{ok:true}},
    clearCareerFile:key=>{sessionStorage.removeItem('disk:'+key);return{ok:true}},
    getSaveFolder:async()=>({path:'C:/Games/Indie Heat Saves',portable:true}),
    openSaveFolder:async()=>{sessionStorage.setItem('opened','1');return ''}
   };
  });
  await page.goto(process.env.GAME_URL);
  const seed=await page.evaluate(()=>{
   const career={...freshState(), name:'Existing wrestler', mon:72, bod:20};
   localStorage.setItem(SAVE_KEY,JSON.stringify({v:SAVE_V,s:career}));
   initTitle();
   return JSON.parse(sessionStorage.getItem('disk:'+SAVE_KEY)).s;
  });
  assert.equal(seed.name,'Existing wrestler');
  assert.equal(seed.mon,72);
  assert.equal(seed.bod,20);
  await page.reload();
  await page.locator('#saveFilesBtn').click();
  assert.match(await page.locator('#saveFolderPath').innerText(),/Beside the EXE.*Indie Heat Saves/);
  await page.locator('#openSaveFolder').click();
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('opened')),'1');
  await page.locator('#saveFiles button[type="submit"]').click();
  await page.locator('#contBtn').click();
  assert.deepEqual(await page.evaluate(()=>[s.name,s.mon,s.bod]),['Existing wrestler',72,20]);
  const clear=await page.evaluate(()=>{
   s.mon+=12;save();
   const after=JSON.parse(sessionStorage.getItem('disk:'+SAVE_KEY)).s.mon;
   const backup=JSON.parse(localStorage.getItem(SAVE_KEY)).s.mon;
   clearSave(SAVE_KEY);
   return [after,backup,sessionStorage.getItem('disk:'+SAVE_KEY),localStorage.getItem(SAVE_KEY)];
  });
  assert.deepEqual(clear,[84,72,null,null]);
  console.log('Browser-side desktop bridge: automatic legacy migration, Continue, folder button, write and clear passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
