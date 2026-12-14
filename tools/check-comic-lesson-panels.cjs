const {readFileSync}=require('node:fs'),{resolve}=require('node:path');
const {test}=require('node:test'),assert=require('node:assert/strict');
const file=p=>readFileSync(resolve(__dirname,'..',p));
const html=file('index.html').toString(),css=file('ui.css').toString();
for(const [scene,asset,caption] of [
 ['walFirstLesson','wal-first-lesson','Watch first'],
 ['firstMatchPlan','first-match-plan','Agree on the finish'],
 ['framehouseCameraCorner','framehouse-camera-corner','Work the lit corner']
]) test(scene+' is a reachable story panel with a compact offline image',()=>{
  const path='assets/story-moments/'+asset+'.webp', bytes=file(path);
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.ok(bytes.length>20_000 && bytes.length<650_000);
  const art=html.split('\n').find(l=>l.includes(scene+': {src:'));
  assert.ok(art && art.includes(path) && art.includes("impact:'"+caption+"'"));
  assert.match(art,/alt:'[^']{20,}'/);
  assert.match(html,new RegExp("ctx:\\{[^\\n]+bg:'"+scene+"'"));
  assert.match(css,/\.moment-panel\[data-impact-panel\] img\s*\{[\s\S]*?object-fit: contain/);
});

test('Framehouse teaches the camera angle before doors, not while a match is underway',()=>{
  assert.match(html,/place:'Framehouse Wrestling · Camera test before doors',bg:'framehouseCameraCorner'/);
  assert.match(html,/framehouseCameraCorner:.*empty lit corner/);
  assert.match(html,/venue:'av', win:false, opp:'Redgum Regular'/);
});
