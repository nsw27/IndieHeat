/* Inventory the actual sprite routes, not just the files that happen to exist.
 * Run "node tools/report-ring-pose-coverage.cjs" from a full checkout, or
 * pass an alternate source directory as the first argument. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dir = process.argv[2] || path.resolve(__dirname,'..');
const read = name => fs.readFileSync(path.join(dir,name),'utf8');
const index = read('index.html'), bout = read('bout.js');
const extract = (src,name,scope={}) => {
  const start = src.search(new RegExp('const '+name+'\\s*='));
  if(start<0)throw new Error('Missing registry '+name);
  const end = src.indexOf(';',start);
  return vm.runInNewContext(src.slice(start,end+1)+name,scope,{timeout:300});
};
const circuit = extract(index,'CIRCUIT_ROSTER');
const npc = extract(bout,'NPC_RING_STYLES');
const staged = extract(index,'NPC_STRIKE_FRAMES');
const cast = extract(index,'KAYFABE_CAST',{
  CIRCUIT_ROSTER:circuit, circuitWrestlerStand:entry=>entry.art||'assets/wrestlers/'+entry.file
});
const signature = extract(index,'KAYFABE_SIGNATURES');
const rise = extract(index,'KAYFABE_RISE');
const sell = extract(index,'KAYFABE_SELLS');
const cover = extract(index,'KAYFABE_NPC_CELS');
const lines = [];
for(const [key,wrestler] of Object.entries({...circuit,...cast})){
  const kit=circuit[key]?.style || (key==='cleric'?'declan':key);
  lines.push({
    wrestler:wrestler.name,
    'Story/Circuit incoming':staged[kit]?(npc[kit]?.strike||'Staged'):npc[kit]?'Single named strike cel':'Outside NPC registry',
    'Kayfabe signature':key in cast?(signature[key]?'Dedicated signature':'Signature reuses spotlight'):'Not in mode',
    'Kayfabe sell':key in cast?(sell[key]?'Dedicated':'Ready fallback'):'Not in mode',
    'Kayfabe rise':key in cast?(rise[key]?'Dedicated':'Reuses standing sell'):'Not in mode',
    'Kayfabe cover':key in cast?(cover[key]||['bushido','merc','robby'].includes(key)?'Dedicated':'Reuses standing sell'):'Not in mode'
  });
}
console.table(lines);
console.log('Additional Story opponents:');
for(const [key,kit] of Object.entries(npc)){
  if(!Object.keys({...circuit,...cast}).some(k=>(circuit[k]?.style||(k==='cleric'?'declan':k))===key))
    console.log('  '+key+': '+kit.strike+(staged[key]?' (staged)':' (single cel)'));
}
console.log('Coverage is per configured route; it does not certify on-screen placement or playback.');
