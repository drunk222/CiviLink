import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateCases, eventScale, featureGroups} from '../dialogue-model.js';
const read = file => JSON.parse(readFileSync(new URL(`../data/${file}`, import.meta.url), 'utf8'));
const cases = read('dialogue-cases.json').cases;
const objects = [...read('collection.json'), ...read('official-collection.json')];

test('case references resolve to actual objects, places and evidence', () => {
  assert.equal(validateCases(cases, objects), cases);
  const invalid = structuredClone(cases);
  invalid[0].relations[0].to = 'missing-place';
  assert.throws(() => validateCases(invalid, objects), /终点引用不存在/);
  invalid[0].relations[0].to = cases[0].relations[0].to;
  invalid[0].features[0].sourceId = 'missing-source';
  assert.throws(() => validateCases(invalid, objects), /来源引用不存在/);
});

test('event scales fit later history, BCE intervals and single-year events', () => {
  for (const events of [cases[0].events, [{start:1860,end:2026}], [{start:-500,end:-300}], [{start:1860,end:1860}]]) {
    const scale = eventScale(events);
    assert.ok(scale.min < scale.max);
    assert.ok(scale.ticks.length >= 2 && scale.ticks.length <= 10);
    for (const e of events) {
      assert.ok(scale.position(e.start) >= 0 && scale.position(e.end) <= 100);
    }
  }
  assert.equal(eventScale([]), null);
});

test('fusion groups preserve each feature and its source without invented weights', () => {
  const groups = featureGroups(cases[0].features);
  assert.equal(groups.length, 2);
  assert.deepEqual(groups.flatMap(g => g.features.map(f => f.id)), ['grapes', 'flowers', 'waves']);
  assert.equal(groups[1].features[0].targetLabel, '盘沿');
});

test('empty journey archive is valid and background imagery stays separate from objects', () => {
  const journey = cases.find(c => c.id === 'yuanmingyuan');
  assert.deepEqual(journey.transfers, []);
  assert.deepEqual(journey.objectIds, []);
  assert.deepEqual(journey.backgroundObjectIds, ['cv-2211']);
  assert.equal(validateCases([journey], objects)[0], journey);
});
