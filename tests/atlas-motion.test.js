import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {atlasCollectionGroups} from '../atlas-model.js';
import {packedAtlas,visiblePackedCards,comparisonAtlas} from '../atlas-packed.js';
import {createAtlasMotion,sampleAtlasMotion,atlasScreenCards,hitAtlasCards} from '../atlas-motion.js';

const items=JSON.parse(readFileSync(new URL('../data/official-collection.json',import.meta.url),'utf8'));
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);

test('the two-record comparison reserves readable caption space at desktop and mobile sizes',()=>{
  const pair=['cv-8586','cv-130981'].map(id=>items.find(item=>item.id===id));
  for(const frame of [{width:1100,height:600},{width:354,height:350}]){
    const layout=comparisonAtlas(pair,frame),scale=Math.min(frame.width/layout.width,frame.height/layout.height);
    assert.equal(layout.cards.length,2);assert.equal(layout.bands.length,0);
    assert.ok((layout.height-layout.cards[0].height)*scale>=119.99);
    assert.ok(layout.cards[0].x+layout.cards[0].width<layout.cards[1].x);
    const from=packedAtlas(atlasCollectionGroups(items,'year')),camera={x:0,y:0,scale};
    const motion=createAtlasMotion(atlasScreenCards(from.cards,{x:0,y:0,scale:.1}),layout.cards,camera,0,1000);
    const final=sampleAtlasMotion(motion,1000).cards.filter(card=>card.opacity>0);
    assert.deepEqual(final.map(card=>card.id),pair.map(item=>item.id));
  }
});

test('packed islands conserve all records and their category rectangles never overlap',()=>{
  for(const category of ['year','museum']){
    const layout=packedAtlas(atlasCollectionGroups(items,category));
    assert.equal(layout.cards.length,4312);assert.equal(new Set(layout.cards.map(card=>card.id)).size,4312);
    for(const a of layout.bands)for(const b of layout.bands)if(a!==b)assert.ok(a.x+a.width<=b.x||b.x+b.width<=a.x||a.y+a.height<=b.y||b.y+b.height<=a.y);
    for(const band of layout.bands)for(const card of layout.cards.slice(band.firstIndex,band.lastIndex+1)){
      assert.ok(card.x>=band.x&&card.x+card.width<=band.x+band.width+.001);
      assert.ok(card.y>=band.y&&card.y+card.height<=band.y+band.height+.001);
    }
    const camera={scale:.1,x:300,y:70};assert.ok(visiblePackedCards(layout.cards,camera,1440,1000).length>2000);
  }
});

test('a year-to-museum transition tracks each image by ID and reaches its actual destination',()=>{
  const from=packedAtlas(atlasCollectionGroups(items,'year')),to=packedAtlas(atlasCollectionGroups(items,'museum'));
  const oldCamera={scale:.13,x:350,y:70},newCamera={scale:.2,x:380,y:75};
  const snapshot=atlasScreenCards(from.cards,oldCamera),motion=createAtlasMotion(snapshot,to.cards,newCamera,100,1000);
  const start=atlasScreenCards(sampleAtlasMotion(motion,100).cards,newCamera),end=sampleAtlasMotion(motion,1100).cards;
  const old=new Map(snapshot.map(card=>[card.id,card])),target=new Map(to.cards.map(card=>[card.id,card]));
  assert.equal(new Set(end.map(card=>card.id)).size,4312);
  for(const card of start)for(const key of ['x','y','width','height'])near(card[key],old.get(card.id)[key]);
  for(const card of end)for(const key of ['x','y','width','height'])near(card[key],target.get(card.id)[key]);
  const mid=sampleAtlasMotion(motion,600).cards.find(card=>card.id===items[0].id);
  const screen=atlasScreenCards([mid],newCamera)[0];
  assert.equal(hitAtlasCards([mid],newCamera,screen.x+screen.width/2,screen.y+screen.height/2),mid.index);
});

test('rapid scene changes continue from the current on-screen position without restarting at an old layout',()=>{
  const years=packedAtlas(atlasCollectionGroups(items,'year')),museums=packedAtlas(atlasCollectionGroups(items,'museum'));
  const camera={scale:.15,x:300,y:80},thirdCamera={scale:.12,x:400,y:75};
  const first=createAtlasMotion(atlasScreenCards(years.cards,camera),museums.cards,camera,0,1000);
  const before=atlasScreenCards(sampleAtlasMotion(first,350).cards,camera);
  const second=createAtlasMotion(before,years.cards,thirdCamera,350,1000);
  const after=atlasScreenCards(sampleAtlasMotion(second,350).cards,thirdCamera),positions=new Map(before.map(card=>[card.id,card]));
  for(const card of after)for(const key of ['x','y','width','height'])near(card[key],positions.get(card.id)[key]);
});

test('filter exits cannot open the wrong record and reduced-motion sampling reaches the destination immediately',()=>{
  const before=[{id:'a',item:{id:'a'},index:0,x:20,y:30,width:40,height:50,opacity:1},{id:'b',item:{id:'b'},index:1,x:120,y:30,width:40,height:50,opacity:1}];
  const target=[{id:'b',item:{id:'b'},index:0,x:300,y:200,width:48,height:62}],camera={scale:1,x:0,y:0};
  const motion=createAtlasMotion(before,target,camera,0,1000),mid=sampleAtlasMotion(motion,500).cards;
  const exit=mid.find(card=>card.id==='a');assert.equal(exit.index,-1);assert.equal(hitAtlasCards([exit],camera,exit.x+1,exit.y+1),-1);
  const immediate=sampleAtlasMotion(createAtlasMotion(before,target,camera,0,0),0);assert.equal(immediate.progress,1);
  const final=immediate.cards.find(card=>card.id==='b');near(final.x,300);near(final.y,200);assert.equal(final.index,0);
});
