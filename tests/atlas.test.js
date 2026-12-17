import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {orderAtlas,atlasGroups,primaryMotif,atlasLayout,hitAtlas,zoomAt,fitAtlas,atlasMatches,findAtlas,masonryAtlas,visibleAtlasCards,hitMasonryAtlas,atlasCollectionGroups,atlasCollectionMatches,groupedMasonryAtlas} from '../atlas-model.js';
const root=new URL('../',import.meta.url),read=file=>JSON.parse(readFileSync(new URL(file,root),'utf8'));
const items=read('data/official-collection.json'),manifest=read('data/image-atlas.json');

test('year and museum categories partition the collection once and preserve hits through group gutters',()=>{
  for(const by of ['year','museum']){
    const groups=atlasCollectionGroups(items,by),ordered=groups.flatMap(group=>group.items),layout=groupedMasonryAtlas(groups);
    assert.equal(ordered.length,4312);assert.equal(new Set(ordered.map(item=>item.id)).size,4312);
    assert.equal(groups.reduce((sum,group)=>sum+group.items.length,0),4312);
    assert.equal(layout.bands.length,groups.length);assert.equal(layout.cards.length,4312);
    for(const band of layout.bands){
      assert.equal(layout.cards[band.firstIndex].y,band.y+layout.headerHeight);
      assert.equal(hitMasonryAtlas(layout,{x:0,y:0,scale:1},layout.width/2,band.y+20),-1);
      for(const index of [band.firstIndex,band.lastIndex]){
        const card=layout.cards[index],scale=.58,camera={x:720-(card.x+card.width/2)*scale,y:450-(card.y+card.height/2)*scale,scale};
        assert.equal(hitMasonryAtlas(layout,camera,720,450),index);
        assert.ok(visibleAtlasCards(layout,camera,1440,900).some(candidate=>candidate.index===index));
      }
    }
    if(by==='museum'){assert.equal(groups.length,8);assert.equal(groups[0].key,'the V&A');assert.equal(groups[0].items.length,2478);}
    else{assert.equal(groups.at(-1).key,'unknown');assert.equal(groups.at(-1).items.length,12);assert.equal(groups[0].from,Math.floor(Math.min(...items.filter(item=>Number.isFinite(item.start)).map(item=>item.start))/100)*100);}
  }
  const empty=groupedMasonryAtlas([]);assert.equal(empty.count,0);assert.equal(empty.height,0);assert.ok(Number.isFinite(empty.width));
});

test('year filtering intersects original date intervals, combines with museums and retains an explicit unknown option',()=>{
  const item={museum:'one',start:1600,end:1800};
  assert.equal(atlasCollectionMatches(item,{from:1700,to:1750,museum:'one'}),true);
  assert.equal(atlasCollectionMatches(item,{from:1800,to:1800}),true);
  assert.equal(atlasCollectionMatches(item,{from:1801}),false);
  assert.equal(atlasCollectionMatches(item,{to:1599}),false);
  assert.equal(atlasCollectionMatches(item,{museum:'two'}),false);
  assert.equal(atlasCollectionMatches({start:-450,end:-251},{from:-300,to:-300}),true);
  assert.equal(atlasCollectionMatches({start:null,end:null},{}),true);
  assert.equal(atlasCollectionMatches({start:null,end:null},{from:0}),false);
  assert.equal(items.filter(item=>atlasCollectionMatches(item,{undated:true})).length,12);
  assert.equal(items.filter(item=>atlasCollectionMatches(item,{museum:'卢浮宫博物馆'})).length,1495);
});

test('masonry wall retains all identities, leaves gutters and hits the same card through camera changes',()=>{
  const layout=masonryAtlas(items);assert.equal(layout.cards.length,4312);
  for(const stack of layout.stacks)for(let i=1;i<stack.length;i++)assert.ok(stack[i].y>=stack[i-1].y+stack[i-1].height+layout.gap-.001);
  for(const index of [0,65,1000,4311]){
    const card=layout.cards[index],wx=card.x+card.width/2,wy=card.y+card.height/2;
    let camera={x:720-wx,y:450-wy,scale:1};
    for(const scale of [.24,.58,1,2.5]){
      camera=zoomAt(camera,scale,720,450);
      assert.equal(hitMasonryAtlas(layout,camera,720,450),index);
      assert.ok(visibleAtlasCards(layout,camera,1440,900).some(x=>x.index===index));
    }
  }
  assert.equal(hitMasonryAtlas(layout,{x:0,y:0,scale:1},layout.columnWidth+layout.gap/2,20),-1);
  assert.equal(hitMasonryAtlas(layout,{x:0,y:0,scale:1},-1,20),-1);
  const camera={x:-8000,y:-7000,scale:1};
  const visible=visibleAtlasCards(layout,camera,1440,900);
  const brute=layout.cards.filter(card=>card.x+card.width>=8000&&card.x<9440&&card.y+card.height>=7000&&card.y<7900);
  assert.deepEqual(new Set(visible.map(x=>x.index)),new Set(brute.map(x=>x.index)));
  assert.ok(visible.length<100);assert.equal(masonryAtlas([]).height,0);
});

test('all official records resolve once to measured colors and valid atlas source slots',()=>{
  assert.equal(manifest.count,4312);assert.equal(Object.keys(manifest.tiles).length,items.length);
  const slots=new Set();
  for(const item of items){
    const tile=manifest.tiles[item.id];assert.ok(tile);assert.equal(tile.source,item.thumbnail);
    const key=`${tile.sheet}:${tile.slot}`;assert.ok(!slots.has(key));slots.add(key);
    assert.ok(tile.slot>=0&&tile.slot<1024);assert.ok(tile.sheet>=0&&tile.sheet<manifest.cover.length);
    assert.ok(tile.hue>=0&&tile.hue<360);assert.ok(tile.saturation>=0&&tile.saturation<=1);assert.ok(tile.lightness>=0&&tile.lightness<=1);
    assert.equal(tile.rgb.length,3);for(const v of tile.rgb)assert.ok(Number.isInteger(v)&&v>=0&&v<=255);
  }
  for(const file of [...manifest.cover,...manifest.full,'assets/atlas/overview-color.jpg'])assert.ok(existsSync(new URL(file,root)));
});

test('both atlas orders preserve every record exactly once and groups conserve counts',()=>{
  const original=items.map(x=>x.id);
  for(const mode of ['color','motif']){
    const sorted=orderAtlas(items,manifest.tiles,mode);assert.deepEqual(new Set(sorted.map(x=>x.id)),new Set(original));
    assert.equal(sorted.length,items.length);assert.equal(atlasGroups(sorted,manifest.tiles,mode).reduce((n,g)=>n+g.count,0),4312);
    assert.deepEqual(sorted.map(x=>x.id),orderAtlas(items,manifest.tiles,mode).map(x=>x.id));
  }
  assert.deepEqual(items.map(x=>x.id),original);
  const motifGroups=atlasGroups(orderAtlas(items,manifest.tiles,'motif'),manifest.tiles,'motif');
  assert.equal(motifGroups.find(x=>x.label==='未识别纹样').count,items.filter(item=>item.motifs.length===0).length);
});

test('screen hits remain tied to the correct record after pan and cursor-anchored zoom',()=>{
  const layout=atlasLayout(4312);let camera=fitAtlas(layout,1300,700);
  for(const index of [0,79,80,2211,4311]){
    const wx=(index%layout.columns+.5)*64,wy=(Math.floor(index/layout.columns)+.5)*64;
    let x=camera.x+wx*camera.scale,y=camera.y+wy*camera.scale;
    assert.equal(hitAtlas(layout,camera,x,y),index);
    const zoomed=zoomAt(camera,camera.scale*4,x,y);
    assert.equal(hitAtlas(layout,zoomed,x,y),index);
    camera={...zoomed,x:zoomed.x+135,y:zoomed.y-72};
    x=camera.x+wx*camera.scale;y=camera.y+wy*camera.scale;
    assert.equal(hitAtlas(layout,camera,x,y),index);
  }
  assert.equal(hitAtlas(layout,{x:0,y:0,scale:1},-1,20),-1);
  assert.equal(hitAtlas(layout,{x:0,y:0,scale:1},layout.width,20),-1);
  assert.equal(hitAtlas(layout,{x:0,y:0,scale:1},79*64+20,53*64+20),-1);
});

test('multi-label filtering includes secondary motifs and exact IDs take precedence in search',()=>{
  const item={id:'cv-test',mainId:'test',title:'莲花与花卉',motifs:['花卉','莲花'],material:'陶瓷'};
  assert.equal(primaryMotif(item),'莲花');assert.equal(atlasMatches(item,{motif:'花卉'}),true);
  assert.equal(atlasMatches(item,{motif:'莲花',material:'陶瓷'}),true);
  assert.equal(atlasMatches(item,{motif:'未识别纹样'}),false);
  assert.deepEqual(findAtlas(items,'2211').map(x=>x.id),['cv-2211']);
  assert.deepEqual(findAtlas(items,'cv-2211').map(x=>x.id),['cv-2211']);
  assert.deepEqual(findAtlas(items,'impossible-search-no-match'),[]);
  assert.ok(Number.isFinite(fitAtlas(atlasLayout(0),500,500).scale));
});
