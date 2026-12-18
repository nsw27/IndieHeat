const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
function cut(start, end) {
  const a = html.indexOf(start);
  const z = html.indexOf(end, a + start.length);
  assert.ok(a >= 0 && z > a, 'Missing ' + start);
  return html.slice(a, z);
}
const api = vm.runInNewContext([
  'const validCircuitMicArc = arc => arc == null;',
  cut('const CIRCUIT_PATHS=', 'const CIRCUIT_TRIALS='),
  cut('function circuitKeptFinish(', 'function circuitWarContext('),
  cut('function briefSatisfied(', 'function houseFeedback('),
  cut('function validCircuitRoad(', 'const CIRCUIT_PERSONAS='),
  '({CIRCUIT_PATHS, circuitRecordProof, validCircuitRoad})'
].join('\n'));
const ids = ['craft', 'heat', 'grit', 'pace', 'brief', 'heatheel'];
assert.deepEqual(Object.keys(api.CIRCUIT_PATHS), ids);
const select = html.match(/<select[^>]*>\s*<option value="craft">[\s\S]*?<\/select>/);
assert.ok(select);
assert.deepEqual([...select[0].matchAll(/<option value="([^"]+)">/g)].map(match => match[1]), ids);
const samples = {
  craft: [{ trust: 3 }, { trust: 2 }],
  heat: [{ heat: 4 }, { heat: 3 }],
  grit: [{}, {}],
  pace: [{ wind: 3 }, { wind: 2 }],
  brief: [{ production: 'curfew', delivered: true }, { production: 'curfew', delivered: false }],
  heatheel: [{ circuitPersona: 'heel', heat: 3 }, { circuitPersona: 'face', heat: 6 }]
};
const show = (run, opp, stats, result = { won: true }, wear = 4, finish = 'win') =>
  api.circuitRecordProof(run, { opp, b: { ...stats, finish } }, result, wear);
for (const id of ids) {
  const [good, near] = samples[id];
  const run = { path: id, shows: 7, worked: [], marks: [] };
  assert.equal(show(run, 'Near miss', near, undefined, 5), '');
  assert.equal(show(run, 'Wrong winner', good, { won: false }), '');
  assert.equal(show(run, 'Fumbled', good, { won: true, fumbled: true }), '');
  assert.equal(show(run, 'Disqualification', good, { won: true, method: 'DQ' }), '');
  assert.match(show(run, 'First rival', good), /proof 1\/2/);
  assert.equal(show(run, 'First rival', good), '');
  assert.match(show(run, 'Second rival', good, { won: false }, 4, 'loss'), /proof 2\/2/);
  assert.equal(show(run, 'Third rival', good), '');
  assert.deepEqual(run.marks, ['First rival', 'Second rival']);
  assert.equal(api.validCircuitRoad(JSON.parse(JSON.stringify(run)), {}), true);
}
assert.equal(api.validCircuitRoad({}, {}), true);
assert.equal(api.validCircuitRoad({ path: 'invalid', worked: [], marks: [] }, {}), false);
assert.equal(api.CIRCUIT_PATHS.brief.pass({ delivered: true }), false);
assert.equal(api.CIRCUIT_PATHS.brief.pass({ production: 'walkup', heat: 4 }), true);
assert.equal(api.CIRCUIT_PATHS.brief.pass({ production: 'walkup', heat: 3 }), false);
assert.equal(api.CIRCUIT_PATHS.brief.pass({ production: 'community', wear: 2 }), true);
assert.equal(api.CIRCUIT_PATHS.brief.pass({ production: 'community', wear: 3 }), false);
assert.equal(api.CIRCUIT_PATHS.heatheel.pass({ circuitPersona: 'heel', heat: 2 }), false);
console.log('Circuit identities: six selector values, differentiated proofs and save round-trips passed');
