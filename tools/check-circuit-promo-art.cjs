const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=n=>fs.readFileSync(path.resolve(__dirname,'..',n),'utf8');
const html=read('index.html');
const get=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)+1));
const t=vm.createContext({});
vm.runInContext(get('const CIRCUIT_MONTHS','const CIRCUIT_UNLOCK_KEY')+
get('function circuitWrestler(state=s)','function circuitWrestlerDown')+
get('function recordedPromoArt','function promoViewfinder')+
'\napi={CIRCUIT_ROSTER,recordedPromoArt};',t);
assert.equal(t.api.recordedPromoArt({}),'assets/moments/promo-phone-take.webp');
const paths=new Set();
for(const [key,entry] of Object.entries(t.api.CIRCUIT_ROSTER)){
 const p=t.api.recordedPromoArt({circuit:{wrestler:key}});
 assert.equal(p,entry.art || (entry.file?'assets/wrestlers/'+entry.file:'assets/action-poses/bushido-fightback.webp'));
 paths.add(p);
}
assert.equal(paths.size,Object.keys(t.api.CIRCUIT_ROSTER).length);
assert.ok(html.includes("(!s.circuit || circuitYear(s)) && canDrive ? openingPrepNotes(b)"));
assert.ok(read('ui.css').includes('promo-vf[data-circuit-avatar]'));
console.log('Recorded Circuit promos use all 17 selected looks; Story art stays intact and season prep notes include promo gains.');
