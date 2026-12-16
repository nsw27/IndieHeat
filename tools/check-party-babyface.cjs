// Use CHROMIUM when Playwright's browser isn't installed.
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const {resolve} = require('node:path');
const {chromium} = require('playwright');

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM, args:['--no-sandbox']});
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(resolve(__dirname, '../index.html')).href+'?fast');
    const checks = await page.evaluate(() => PARTY_VARIANTS.map(({id}) => {
      s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,mon:300,bod:72,monthN:2,stageSeen:3,scene:story.findIndex(sc=>sc.stage===3)});
      const offer={id:'party',v:'pcyc',name:CARNY.party.name,carny:'party',partyId:id,w:0};
      s.mo={n:2,wk:0,offers:[offer],picked:[offer.id],cal:[{show:offer.id},{},{},{}],played:0};
      const it=genShow(0).find(row=>row.t==='call').bout;
      const b=it.b;
      const booked={finish:b.finish,format:b.format,politics:b.politics};
      Object.assign(b,{phase:3,sixBeat:true,position:'centre',trust:3,heat:5,wind:4});
      const play=(move,wind=b.wind)=>{
        const copy={...structuredClone(b),wind};
        if(!wrestleBeat(copy,move,{random:()=>0}) || !copy.last?.result) throw Error(id+': '+move+' did not finish');
        return copy.last;
      };
      const clean=play('booked'), mat=play('technical-cover'), short=play('safe-singles',1);
      const refuses=boutOptions(b).some(([key])=>key==='refuse-finish');
      const recap=finishBout(it,clean.result)[0];
      const nonWin=finishBout(it,{won:false,rep:-1,fumbled:true})[0];
      return {id,booked,clean:clean.result,mat:mat.result,refuses,short:short.result,recap:recap.txt,nonWin:nonWin.txt};
    }));
    for(const row of checks) {
      assert.deepEqual(row.booked,{finish:'win',format:'sprint',politics:null},row.id);
      assert.equal(row.clean.won,true,row.id); assert.equal(row.short.won,true,row.id);
      assert.equal(row.mat.won,true,row.id); assert.equal(row.refuses,false,row.id);
      assert.match(row.recap,/tunnel of high fives/,row.id); assert.doesNotMatch(row.nonWin,/tunnel of high fives/,row.id);
    }
    console.log('All four party variants book the babyface to win. Full, technical and short covers all keep the win.');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
