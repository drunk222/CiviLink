import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {CASES,CASE_BY_ID,GROUPS,CLUES,RING_ORDER,FORM_STRIP} from '../voyage-data.js';
import {PATTERN_CASES} from '../patterns-page.js';

const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const official=read('data/official-collection.json'),research=read('data/collection.json'),history=read('data/history-archives.json');
const objects=new Map([...official,...research,...history.objects].map(x=>[x.id,x]));

test('the voyage catalog has nine sourced cases, three for each reading path',()=>{
  assert.equal(CASES.length,9);
  assert.equal(new Set(CASES.map(c=>c.id)).size,9);
  for(const g of GROUPS)assert.equal(CASES.filter(c=>c.group===g.id).length,3,g.id);
  assert.equal(RING_ORDER.length,9);assert.deepEqual(new Set(RING_ORDER),new Set(CASES.map(c=>c.id)));
  const clueLabels=new Set(CLUES.map(x=>x.label));
  for(const c of CASES){
    assert.ok(c.title&&c.shortTitle&&c.periodLabel&&c.headline&&c.change&&c.evidenceText);
    assert.ok(c.clues.length&&c.clues.every(x=>clueLabels.has(x)),c.id+' clue labels');
    assert.ok(c.sources.length&&c.sources.every(x=>/^https?:\/\//.test(x.url)||x.url.startsWith('data/')),c.id+' source URLs');
    assert.ok(objects.has(c.objectId),c.id+' resolves to a real local object');
    assert.equal(c.steps.length,3,c.id+' has three readable steps');
    assert.ok(Number.isFinite(c.sortYear)&&c.timeLabel);
    assert.ok(c.map.from.length===2&&c.map.to.length===2&&Number.isFinite(c.map.bend),c.id+' map geometry');
  }
});

test('motif borrowing reuses the three 纹样共生 plates instead of inventing a parallel set',()=>{
  const motif=CASES.filter(c=>c.group==='motif');
  assert.deepEqual(new Set(motif.map(c=>c.objectId)),new Set(PATTERN_CASES.map(c=>c.id)));
  assert.deepEqual(motif.map(c=>c.id),['kaleido','grape','flowers']);
  assert.equal(CASE_BY_ID.kaleido.objectId,'met-453324');
  assert.equal(CASE_BY_ID.grape.objectId,'met-451841');
  assert.equal(CASE_BY_ID.flowers.objectId,'met-453599');
});

test('the form comparison strip contains the eight local vessel records and keeps the met objects separate',()=>{
  assert.equal(FORM_STRIP.length,8);
  for(const x of FORM_STRIP){assert.ok(objects.has(x.id),x.id+' exists');assert.ok(x.label&&x.tag);}
  assert.ok(CASES.filter(c=>c.group==='motif').every(c=>c.objectId.startsWith('met-')));
  assert.ok(CASES.some(c=>c.id==='belitung'&&/非黑石号出水物/.test(c.imageNote)),'the reference object is labelled, not passed off as wreck material');
});

test('the catalogue lets a reader move from local objects to museum interpretations without a dead source',()=>{
  const urls=CASES.flatMap(c=>c.sources.map(s=>s.url));
  assert.ok(urls.includes('https://www.acm.nhb.gov.sg/galleries/maritime-trade/tang-shipwreck'));
  assert.ok(urls.includes('https://collections.vam.ac.uk/item/O33603/'));
  assert.ok(urls.some(u=>u.includes('collection/search/453324')));
  assert.ok(urls.includes('data/history-archives.json'));
  assert.ok(!urls.some(u=>/undefined|null/.test(u)));
});

test('the voyage page uses the shared site paper and has no surrounding dark frame',()=>{
  const css=readFileSync(new URL('../journey-ring.css',import.meta.url),'utf8');
  assert.match(css,/body\.voyage-page\{background:var\(--site-paper,#fcfaf7\)/);
  assert.match(css,/body\.has-floating-navigation\.voyage-page:not\(\.intro-page\):not\(\.atlas-page\) main#content\{[^}]*padding:0/);
  assert.doesNotMatch(css,/border:6px solid #1d3a42/);
  assert.doesNotMatch(css,/voyage-paper/);
  assert.ok(!existsSync(new URL('../assets/voyage-paper.svg',import.meta.url)),'the removed paper-texture asset stays removed');
  assert.match(css,/body\.voyage-page \.object-drawer\{z-index:50\}/,'the record drawer sits above the sticky tabs');
});
