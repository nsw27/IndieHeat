/* Check the actual image files registered by the live ring code, not only
 * filenames present in the artist's export. Set IH_ASSET_FALLBACK only when
 * testing a split source/assets working tree. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const roots=[root,...(process.env.IH_ASSET_FALLBACK||'').split(path.delimiter).filter(Boolean)];
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const bout=fs.readFileSync(path.join(root,'bout.js'),'utf8');
const value=(src,name,context={})=>{
 const from=src.indexOf('const '+name+'=');
 const spaced=from<0?src.indexOf('const '+name+' ='):from;
 assert.ok(spaced>=0,'Missing registry '+name);
 const end=src.indexOf(';',spaced);
 return vm.runInNewContext(src.slice(spaced,end)+';'+name,context);
};
const groups=[];
const add=(name,files)=>groups.push([name,[...new Set(files)]]);
const combat=value(index,'COMBAT_POSE_GEARS');
add('Bushido and Merc live poses',Object.entries(combat).flatMap(([gear,poses])=>poses.map(p=>'assets/action-poses/'+gear+'-'+p+'.webp')));
const roster=value(bout,'NPC_RING_STYLES');
add('Named opponents: base art, strikes, slams and covers',Object.entries(roster).flatMap(([name,kit])=>[
 'assets/wrestlers/'+kit.file,...['strike','slam','cover'].map(p=>'assets/wrestlers/action/'+name+'-'+p+'.webp')]));
const ROBBY_RING=value(index,'ROBBY_RING');
const OPPONENT_SELL_ART=value(index,'OPPONENT_SELL_ART',{ROBBY_RING});
const rise=value(index,'OPPONENT_RISE_ART',{OPPONENT_SELL_ART});
add('Named standing sells and mat rises',[
 ...Object.values(OPPONENT_SELL_ART),...Object.values(rise)]);
add('Separate anticipation and impact cels',Object.entries(value(index,'NPC_STRIKE_FRAMES')).flatMap(([name,frames])=>
 [frames.prep,frames.contact].filter(Boolean).map(cel=>'assets/wrestlers/action/'+name+'-'+cel+'.webp')));
add('Retained alternate contact cel',['assets/wrestlers/action/shane-strike-contact.webp']);
add('Named ground poses',Object.values(value(index,'OPPONENT_DOWN_BY_STANCE')).map(p=>'assets/wrestlers/downed/'+p+'.webp'));
const own=value(index,'OWN_RING_KIT_BY_STANCE');
add('Billed alternate wrestler kits',Object.entries(own).flatMap(([ready,key])=>[ready,'assets/wrestlers/action/'+key+'-cover.webp']));
add('Circuit custom live poses',Object.keys(value(index,'CIRCUIT_ORIGINAL_ASPECT')).map(p=>'assets/circuit-original/'+p+'.webp'));
add('New technique cards and reaction',[
 ...['chest-chop','leg-drop','elbow-drop'].map(p=>'assets/comic-moves/bushido-'+p+'.webp'),
 'assets/crowd-inserts/chop-wince.webp']);
const missing=[];
const readable=(asset)=>{
 for(const tree of roots){
  const f=path.join(tree,asset);
  if(!fs.existsSync(f)||!fs.statSync(f).isFile())continue;
  const fd=fs.openSync(f,'r'), buf=Buffer.alloc(12);
  try{fs.readSync(fd,buf,0,12,0);}finally{fs.closeSync(fd);}
  // Older .png URLs intentionally point at WebP or JPEG files. Inspect the
  // magic bytes rather than the URL extension, which the browser doesn't use.
  return buf.subarray(8,12).toString()==='WEBP'||buf.subarray(1,4).toString()==='PNG'||buf[0]===255&&buf[1]===216;
 }
 return false;
};
for (const [name,files] of groups){
 for(const f of files) if(!readable(f))missing.push(name+': '+f);
 console.log(name+': '+files.length+' registered');
}
assert.deepEqual(missing,[],'Every registered ring sprite must resolve to a real image');
console.log([...new Set(groups.flatMap(([,f])=>f))].length+' unique match sprite assets are present.');
