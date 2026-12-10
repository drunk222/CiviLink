import test from 'node:test';
import assert from 'node:assert/strict';
import {infinityPointAt,introLayout,introHoverInfluence,smoothIntroHover} from '../home-intro.js';

test('infinity is one closed, continuous path with two passes through its center at different depths',()=>{
  const start=infinityPointAt(0),end=infinityPointAt(1);
  assert.ok(Math.hypot(start.x-end.x,start.y-end.y)<.001);
  const a=infinityPointAt(.25),b=infinityPointAt(.75);
  assert.ok(Math.hypot(a.x-780,a.y-450)<.01);assert.ok(Math.hypot(b.x-780,b.y-450)<.01);
  assert.ok(Math.abs(a.depth-b.depth)>.99,'crossing images have a front and a back');
  let previous=start;
  for(let i=1;i<=1000;i++){const point=infinityPointAt(i/1000);assert.ok(Math.hypot(point.x-previous.x,point.y-previous.y)<6);previous=point;}
});

test('both labels stay inside their loops across phone, laptop and wide displays',()=>{
  for(const [width,height] of [[390,844],[1440,900],[2048,1065],[900,450]]){
    const layout=introLayout(width,height);
    assert.ok(layout.scale>0);assert.ok(layout.left>0&&layout.left<width/2);assert.ok(layout.right>width/2&&layout.right<width);
    assert.ok(Math.abs(layout.left+layout.right-width)<.001);
    assert.ok(Math.abs(layout.centerY-height*.49)<.001);
    assert.ok(layout.oy+140*layout.scale>0);assert.ok(layout.oy+760*layout.scale<height);
  }
});

test('a continuous hover field enlarges neighboring images with distance falloff rather than selecting one image',()=>{
  const weights=[0,20,40,60,80,100,120].map(d=>introHoverInfluence(d,100));
  assert.equal(weights[0],1);assert.equal(weights.at(-1),0);assert.equal(weights[5],0);
  assert.ok(weights.filter(weight=>weight>0).length>1);
  for(let i=1;i<weights.length;i++)assert.ok(weights[i]<=weights[i-1]);
  assert.ok(Math.abs(introHoverInfluence(49.999,100)-introHoverInfluence(50.001,100))<.0001);
  assert.ok(introHoverInfluence(99.999,100)<.00001,'no step at the edge of the influence radius');
});

test('hover easing has the same timing at 30, 60 and 144 frames per second and retains continuity on retargeting',()=>{
  const values=[30,60,144].map(fps=>{let value=0;for(let i=0;i<fps;i++)value=smoothIntroHover(value,1,1/fps);return value;});
  for(const value of values)assert.ok(Math.abs(value-values[0])<1e-12);
  const previous=.6,next=smoothIntroHover(previous,0,1/60);
  assert.ok(next>0&&next<previous);assert.ok(previous-next<.04,'leaving does not snap the previous group back');
  assert.equal(smoothIntroHover(previous,1,0),previous);
});
