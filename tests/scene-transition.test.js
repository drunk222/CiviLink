import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SceneTransition,isImageScenePair} from '../scene-transition.js';
import {SITE_PAPER} from '../site-theme.js';

function environment(t){
  const original={document:globalThis.document,matchMedia:globalThis.matchMedia,cancelAnimationFrame:globalThis.cancelAnimationFrame};
  globalThis.document={documentElement:{dataset:{}}};globalThis.matchMedia=()=>({matches:false});globalThis.cancelAnimationFrame=()=>{};
  t.after(()=>Object.assign(globalThis,original));return document;
}
const deferred=()=>{let resolve;const promise=new Promise(done=>resolve=done);return {promise,resolve};};
const flush=async()=>{for(let i=0;i<5;i++)await Promise.resolve();};

test('only a home/atlas change uses the image-scene transition',t=>{
  environment(t);assert.equal(isImageScenePair('home','atlas'),true);assert.equal(isImageScenePair('atlas','home'),true);
  for(const pair of [['home','home'],['atlas','patterns'],['patterns','home']])assert.equal(isImageScenePair(...pair),false);
  const transition=new SceneTransition({});let renders=0;transition.run('home','atlas',()=>renders++);
  assert.equal(renders,1,'DOM-only and older environments retain synchronous partial rendering');
});

test('new Canvas pixels are painted after shared sprites are ready and before the browser snapshot completes',async t=>{
  const doc=environment(t),ready=deferred(),finished=deferred();let paint=0,render=0;
  doc.startViewTransition=callback=>({updateCallbackDone:Promise.resolve().then(callback),finished:finished.promise,skipTransition:()=>finished.resolve()});
  const transition=new SceneTransition({});
  const done=transition.run('home','atlas',()=>{render++;assert.equal(transition.rendering,true);return {ready:ready.promise,canvas:{},layout:{},draw(){paint++;}};});
  await flush();assert.equal(render,1);assert.equal(paint,0);assert.equal(doc.documentElement.dataset.sceneTransition,'home-atlas');
  ready.resolve();await done;assert.equal(paint,1);assert.equal(transition.rendering,false);
  finished.resolve();await flush();assert.equal(doc.documentElement.dataset.sceneTransition,undefined);
});

test('a cancelled queued navigation cannot overwrite the latest page',async t=>{
  const doc=environment(t),jobs=[];let stale=0,latest=0;
  doc.startViewTransition=callback=>{const done=deferred(),finish=deferred();jobs.push({callback,done,finish});return {updateCallbackDone:done.promise,finished:finish.promise,skipTransition:()=>finish.resolve()};};
  const transition=new SceneTransition({}),first=transition.run('home','atlas',()=>stale++),second=transition.run('atlas','home',()=>latest++);
  await jobs[0].callback();jobs[0].done.resolve();await first;assert.equal(stale,0);
  await jobs[1].callback();jobs[1].done.resolve();await second;assert.equal(latest,1);
  assert.equal(doc.documentElement.dataset.sceneTransition,'atlas-home');jobs[1].finish.resolve();await flush();
});

test('reduced motion skips snapshots and unsupported snapshot engines use an entrance fade',async t=>{
  const doc=environment(t);let snapshots=0,renders=0,animations=0;
  doc.startViewTransition=()=>snapshots++;globalThis.matchMedia=()=>({matches:true});
  const transition=new SceneTransition({animate(){animations++;return {finished:Promise.resolve()};}});
  transition.run('home','atlas',()=>renders++);assert.equal(renders,1);assert.equal(snapshots,0);assert.equal(animations,0);
  delete doc.startViewTransition;globalThis.matchMedia=()=>({matches:false});
  await transition.run('atlas','home',()=>renders++);assert.equal(renders,2);assert.equal(animations,1);
});

test('both HTML entries load the shared paper palette after their page styles',()=>{
  const root=new URL('../',import.meta.url),css=readFileSync(new URL('site-theme.css',root),'utf8');assert.ok(css.includes(`--site-paper:${SITE_PAPER}`));
  for(const file of ['index.html','dialogues.html']){
    const html=readFileSync(new URL(file,root),'utf8');assert.ok(html.indexOf('site-theme.css')>html.indexOf('home-intro.css'));assert.ok(html.includes(`name="theme-color" content="${SITE_PAPER}"`));
  }
});
