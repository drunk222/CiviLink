import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseHTML} from 'linkedom';
import {guideSteps} from '../atlas-guide.js';

const items=JSON.parse(readFileSync(new URL('../data/official-collection.json',import.meta.url),'utf8'));

test('Guide derives collection counts and every image or example from actual official records',()=>{
  const steps=guideSteps(items);assert.equal(steps.length,5);
  assert.deepEqual(steps.map(step=>step.cameraScene.category),['all','year','museum','pair','case']);
  assert.match(steps[0].footer,/4,312/);assert.match(steps[0].footer,/<strong>8<\/strong>/);
  const paths=new Set(items.flatMap(item=>[item.image,item.thumbnail]));
  const {document}=parseHTML(steps.map(step=>step.scene).join(''));
  for(const image of document.querySelectorAll('img'))assert.ok(paths.has(image.getAttribute('src')));
  const plate=items.find(item=>item.id==='cv-175');assert.match(plate.region,/China \(made\)/);assert.match(plate.region,/Delft \(decorated\)/);
  assert.match(steps[4].footer,/馆方原页待补核/);
  assert.match(steps[3].footer,/莲瓣环绕器身/);
  assert.match(steps[4].text,/陶瓷如何连接不同地区/);
});

test('the ceramics chapter compares only two pictured records with dates, museums and visible lotus details',()=>{
  const step=guideSteps(items)[3],{document}=parseHTML(step.scene),text=document.querySelector('.guide-pair').textContent;
  assert.equal(document.querySelectorAll('img').length,2);
  assert.notEqual(step.pair[0].museum,step.pair[1].museum);
  for(const item of step.pair){
    assert.ok(item.motifs.includes('莲花'));
    assert.ok(text.includes(item.title));
    assert.ok(text.includes(item.dateLabel));
    assert.ok(text.includes(item.museum));
  }
});

test('Guide counts follow the supplied collection and empty input does not invent examples',()=>{
  const steps=guideSteps(items.slice(0,12));assert.match(steps[0].footer,/<strong>12<\/strong>/);
  const empty=guideSteps([]);assert.match(empty[0].footer,/<strong>0<\/strong>/);
  assert.ok(!empty.some(step=>step.scene.includes('src="undefined"')||step.scene.includes('data-guide-object=')));
});
