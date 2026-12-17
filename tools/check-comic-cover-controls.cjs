const {chromium}=require('playwright'); const assert=require('assert');
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
for(const [width,height] of [[1024,576],[1366,768]]) {
 const page=await b.newPage({viewport:{width,height}});
 await page.goto(process.env.GAME_URL||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href,{waitUntil:'domcontentloaded'});
 const inside=async(selector)=>{
   const e=page.locator(selector).first();
   const r=await e.boundingBox();
   assert(r && r.width>0 && r.height>=24 && r.x>=0 && r.y>=0 && r.x+r.width<=width+1 && r.y+r.height<=height+1,selector+JSON.stringify(r));
 };
 const click=async(s)=>{await inside(s);await page.locator(s).first().click();};
 const shot=async()=>{};
 for(const id of ['#startBtn','#circuitBtn','#kayfabeBtn','#saveFilesBtn','#aboutBtn'])await inside(id);
 await shot('title'); await click('#saveFilesBtn'); await inside('#chooseCareer'); await click('#saveFiles .notebook-top button'); await click('#aboutBtn'); await click('#aboutGame .notebook-top button');
 await click('#circuitBtn'); await inside('#showCircuitRoster'); await shot('intro'); await click('#showCircuitRoster'); await inside('#startCircuit'); await shot('roster');
 await click('#circuitBack'); if(await page.locator('#circuitMenu.active').count()) await click('#circuitBack');
 await click('#startBtn'); await click('[data-controller-keyboard="nameIn"]'); await inside('.controller-key-done'); await shot('keyboard');
 await page.keyboard.press('Escape'); await page.locator('#nameIn').fill('Test'); await click('#beginBtn');
 if(await page.locator('#chapter.active').count())await click('#chBtn');
 await click('#notebookBtn'); await inside('#notebookClose'); await inside('#viewInjuries'); await shot('pause'); await click('#notebookClose');
 console.log('PASS '+width+'x'+height);
}
await b.close();})().catch(e=>{console.error(e);process.exit(1);});
