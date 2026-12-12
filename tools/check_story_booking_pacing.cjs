const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  try {
    const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
    await page.goto(process.env.GAME_URL||'http://127.0.0.1:8960/?fast=1');
    const result=await page.evaluate(()=>{
      function seed(stage,month) {
        s=freshState(); s.scene=story.findIndex(sc=>sc.stage===stage);s.stageSeen=stage;
        s.name='Andrew';s.ringName='Bushido';s.monthN=month;s.rp=80;s.ca=60;
        s.known=Object.fromEntries(Object.keys(SHOW_CARDS).map(v=>[v,true]));s.f.hallMatchOnTape=true;
      }
      const novel=o=>o.rumble?'rumble':o.carny||o.publicShow&&'fair'||'';
      const clean=offers=>offers.map(o=>[o.v,novel(o)]);
      seed(2,3);const wal=clean(genOffers(2).offers);
      seed(3,4);const kestrel=clean(genOffers(3).offers);
      const earlyHood=stageAllowsFirstHood(s);
      seed(4,5);const none=clean(genOffers(4,['stranger']).offers).filter(o=>o[1]);
      seed(5,4);const rumble=clean(genOffers(5,['stranger','av']).offers).filter(o=>o[1]);
      const simultaneousHood=stageAllowsFirstHood(s);
      s.monthN=5;const quiet=clean(genOffers(5,['stranger','av']).offers).filter(o=>o[1]);
      const nextHood=stageAllowsFirstHood(s);
      s.monthN=6;const laterHood=stageAllowsFirstHood(s);
      seed(6,5);
      const later=genOffers(6,['widebay','stranger']).offers;
      const party=later.find(o=>o.carny==='party');
      const fee=offerFare(party)+bookingExtra(party);
      openMonth();s.mo.cal[0].show=party.id;s.mo.offers=[party];s.mon=180;
      const q=genShow(0);
      return {wal,kestrel,earlyHood,none,rumble,quiet,simultaneousHood,nextHood,laterHood,
        later:clean(later).filter(o=>o[1]),partyName:party.name, fee,
        partyCost:Math.abs(q.find(beat=>beat.head===CARNY.party.head)?.e?.mon)};
    });
    assert.deepEqual(result.wal,[['awf','']]);
    assert.deepEqual(result.kestrel.map(x=>x[0]).sort(),['awf','pcyc']);
    assert.ok(result.kestrel.every(x=>!x[1]));
    assert.deepEqual(result.none,[]);
    assert.deepEqual(result.rumble,[['stranger','rumble']]);
    assert.deepEqual(result.quiet,[]);
    assert.deepEqual([result.earlyHood,result.simultaneousHood,result.nextHood,result.laterHood],[false,false,false,true]);
    assert.deepEqual(result.later,[['widebay','party']]);
    assert.match(result.partyName,/Wide Bay/);
    assert.equal(result.fee,80);
    assert.equal(result.partyCost,0);
    console.log('Early WAL/Kestrel only; rumble at another promotion; Wide Bay party without duplicate fuel; cool-down before Merc and other special bookings.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
