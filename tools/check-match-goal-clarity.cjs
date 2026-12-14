const {readFileSync} = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const source = n => readFileSync(path.resolve(__dirname, '..', n), 'utf8');
const html = source('index.html');
const bout = source('bout.js');
const logic = html.slice(html.indexOf('function bookedResultLine('), html.indexOf('function bodyRead('));
const thresholds = bout.match(/^const FEATURE_THRESHOLDS = .+;$/m)[0];
const sandbox = { nearRopes: b => !!b.atRopes };
vm.runInNewContext(thresholds + '\n' + logic, sandbox);
const {bookedResultLine, featuredBonusStatus, featureResultLine, readMatchJob} = sandbox;

test('all game scripts compile, including both live callers and the result path', () => {
  const blocks = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.ok(blocks.some(([,js]) => js.includes('function renderBout(')));
  for (const [,js] of blocks) assert.doesNotThrow(() => new vm.Script(js));
  for (const script of ['bout.js','backstage.js','road-arcade.js']) {
    assert.doesNotThrow(() => new vm.Script(source(script)));
  }
  assert.match(html, /finish\.textContent = bookedResultLine\(b\)/);
  assert.match(html, /const featureDelivered = !!featured\?\.ready/);
  assert.match(html, /text \+= '\\n\\n'\+featureResultLine\(featured\)/);
  assert.doesNotMatch(html, /This match bought you/);
});

test('singles, tag and timed plans say who is meant to win; no booked pin in a rumble', () => {
  assert.equal(bookedResultLine({finish:'win'}),'Agreed ending: you win.');
  assert.equal(bookedResultLine({finish:'loss',tag:{}}),'Agreed ending: the other team wins.');
  assert.equal(bookedResultLine({finish:'win',tag:{}}),'Agreed ending: your team wins.');
  assert.equal(bookedResultLine({finish:'draw',format:'timed'}),'Agreed ending: draw at the bell.');
  assert.equal(bookedResultLine({format:'rumble'}),'');
  assert.equal(readMatchJob({drill:true,finish:'loss'}),'');
  assert.match(readMatchJob({format:'rumble'}),/No pin/);
  assert.match(readMatchJob({finish:'loss',wind:3,trust:2}),/clean loss can still build Rep/);
  assert.match(readMatchJob({finish:'win',phase:3,wind:1,atRopes:true}),/Move away from the ropes/);
  assert.match(readMatchJob({finish:'win',wind:4,tag:{legal:'johnny',wind:1}}),/Robby is low/);
});

test('live featured targets, recap reasons and existing payout stay in sync', () => {
  assert.equal(featuredBonusStatus({earnedFeature:false}), null);
  const full = {earnedFeature:true,heat:5,trust:3};
  const needs = featuredBonusStatus({...full,heat:4,trust:2});
  assert.equal(needs.target,'Finish with 5 Crowd and 3 Trust, and keep the agreed ending.');
  assert.equal(needs.reward,'+2 Rep and +2 Crowd Appeal');
  assert.deepEqual(Array.from(needs.gaps),['Crowd 4/5', 'Trust 2/3']);
  assert.equal(featureResultLine(featuredBonusStatus({...full,trust:1},{})), 'Featured bonus missed: Trust 1/3.');
  assert.equal(featureResultLine(featuredBonusStatus(full,{changedFinish:true})), 'Featured bonus missed: agreed ending not kept.');
  assert.match(featureResultLine(featuredBonusStatus(full,{})), /earned/);
  for (let heat=0; heat<=6; heat++) for (let trust=0; trust<=4; trust++)
    for (const result of [{}, {changedFinish:true}, {fumbled:true}, {method:'countout'}, {method:'dq'}]) {
      const oldPayout = !result.changedFinish && !result.fumbled && !result.method && heat>=5 && trust>=3;
      assert.equal(featuredBonusStatus({...full,heat,trust},result).ready,oldPayout);
    }
});
