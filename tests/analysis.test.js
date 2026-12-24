import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {parsePlaces,recordRelations,buildGeoIndex,aggregateRelations,aggregatePlaces,landPath,REGION_ANCHORS} from '../geo-model.js';
import {analysisDefaults,filterAnalysis,timeBins,motifMatrix,weavePoints,analysisQuery,parseAnalysisQuery} from '../analysis-model.js';
import {worldMap,relationFlow,matrixSVG,histogram} from '../analysis-charts.js';
import {AnalysisWorkspace,sharedFiltersMarkup,resultStrip} from '../analysis-workspace.js';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const items=read('data/official-collection.json'),research=read('data/collection.json'),history=read('data/history-archives.json'),land=read('assets/geo/land.geojson');
const geo=buildGeoIndex([...items,...research,...history.objects]),objects=new Map([...items,...research,...history.objects].map(x=>[x.id,x]));

test('place roles preserve explicit countries, city aliases, stages and uncertainty',()=>{
  const refs=parsePlaces('China (made)_x000D_\nDelft (decorated)');
  assert.deepEqual(refs.map(r=>[r.country,r.role]),[['cn','production'],['nl','decoration']]);
  assert.equal(recordRelations(refs)[0].key,'decoration|cn|nl');
  assert.equal(recordRelations(parsePlaces('China (probably, made)Japan(designed)')).length,0);
  assert.equal(recordRelations(parsePlaces('Italy(made)Spain(made)')).length,0);
  assert.equal(recordRelations(parsePlaces('China(made)China(made)')).length,0);
  assert.deepEqual(parsePlaces('Stoke-on-Trent (city)(made)London(designed)').map(r=>r.role),['production','design']);
  assert.equal(parsePlaces('未标注').length,0);
});

test('regional relation group counts are reproducible and each edge counts a record once',()=>{
  assert.equal(geo.links.get('design|jp|cn').ids.length,21);
  assert.equal(geo.links.get('found|cn|vn').ids.length,86); // found plus one excavated record
  assert.equal(geo.links.get('decoration|cn|nl').ids.length,4);
  for(const link of geo.links.values()){assert.equal(new Set(link.ids).size,link.ids.length);assert.ok(REGION_ANCHORS[link.from]);assert.ok(REGION_ANCHORS[link.to]);assert.notEqual(link.from,link.to);}
  const audit=read('data/geo-audit.json');assert.equal(audit.recordsWithResolvedPlaces,items.filter(x=>geo.byId.get(x.id).refs.length).length);
  assert.equal(audit.recordsWithResolvedPlaces+audit.unresolvedRecords,4312);
});

test('shared filtering intersects relation, time, material, motifs and explicit record selection',()=>{
  const f={...analysisDefaults(),relation:'found|cn|vn'},base=filterAnalysis(items,f,geo);assert.equal(base.length,86);
  const ceramics=filterAnalysis(items,{...f,material:'陶瓷',from:1000,to:1900},geo);
  assert.ok(ceramics.length);assert.ok(ceramics.every(x=>x.material==='陶瓷'&&x.start<=1900&&x.end>=1000));
  assert.equal(aggregateRelations(ceramics,geo,'found').find(x=>x.key==='found|cn|vn').count,ceramics.length);
  assert.equal(filterAnalysis(items,{...f,ids:[]},geo).length,0);
  assert.deepEqual(filterAnalysis(items,{...analysisDefaults(),ids:['cv-2211']},geo).map(x=>x.id),['cv-2211']);
  assert.equal(filterAnalysis(items,analysisDefaults(),geo).length,4312);
  assert.equal(filterAnalysis(items,{collection:'gb'},geo).length,2478);
  assert.ok(filterAnalysis(items,{collection:'gb'},geo).some(x=>!geo.byId.get(x.id).refs.some(r=>r.country==='gb')),'collection country does not imply origin');
  const cityItems=filterAnalysis(items,{place:'delft'},geo);assert.ok(cityItems.length);assert.ok(cityItems.every(x=>geo.byId.get(x.id).refs.some(r=>r.id==='delft')));
  const local=aggregatePlaces(items,geo,'all',true,'locality');assert.ok(local.some(x=>x.id==='delft'));assert.ok(local.some(x=>x.precision==='country'));
});

test('time brush uses interval overlap; undated records stay separate and filters round trip',()=>{
  const fixture=[{id:'a',start:1500,end:1600,motifs:[]},{id:'b',start:null,end:null,motifs:[]}];
  assert.deepEqual(filterAnalysis(fixture,{from:1600,to:1600},geo).map(x=>x.id),['a']);
  assert.equal(filterAnalysis(items,{dates:'unknown'},geo).length,12);
  assert.equal(filterAnalysis(items,{dates:'known'},geo).length,4300);
  const f={...analysisDefaults(),query:'莲 & 盘',from:-500,to:1800,motif:'莲花',relation:'found|cn|vn',ids:['cv-2211','cv-2209']};
  assert.deepEqual(parseAnalysisQuery(analysisQuery(f)),f);
  assert.deepEqual([parseAnalysisQuery('?from=1900&to=1500').from,parseAnalysisQuery('?from=1900&to=1500').to],[1500,1900]);
});

test('histogram and material weave conserve the known-date record population',()=>{
  assert.equal(timeBins(items).reduce((n,b)=>n+b.count,0),4300);
  const weave=weavePoints(items,1300,420);assert.equal(weave.points.length,4300);assert.equal(new Set(weave.points.map(x=>x.id)).size,4300);
  assert.ok(weave.points.every(p=>p.x>=weave.left&&p.x<=1300-weave.right&&Number.isFinite(p.y)));
  const a=weave.points.find(p=>p.id==='cv-2211'),b=weavePoints(items,1300,420).points.find(p=>p.id==='cv-2211');assert.deepEqual([a.x,a.y],[b.x,b.y]);
});

test('matrix cells use exact denominators, handle overlapping tags and retain unknown motifs',()=>{
  for(const axis of ['museum','century','place']){
    const matrix=motifMatrix(items,axis,geo);assert.ok(matrix.columns.length);
    for(const c of matrix.cells){assert.ok(c.count<=c.denominator);assert.equal(c.ratio,c.denominator?c.count/c.denominator:0);}
    if(axis==='museum'){assert.equal(matrix.cells.filter(c=>c.motif==='未识别纹样').reduce((n,c)=>n+c.count,0),items.filter(item=>item.motifs.length===0).length);assert.equal(matrix.cells.filter(c=>c.motif==='莲花').reduce((n,c)=>n+c.count,0),90);}
  }
});

test('map and SVG relation charts encode the same filtered population with actionable references',()=>{
  const filtered=filterAnalysis(items,{relation:'design|jp|cn'},geo),map=worldMap(filtered,geo,land,{geoLayer:'design'}),flow=relationFlow(filtered,geo,'design');
  assert.match(map,/21条记录/);assert.match(map,/data-relation="design\|jp\|cn"/);assert.match(flow,/21条记录支撑22条关系/); // one record explicitly has both British and Japanese design roles
  assert.ok(landPath(land).length>10000);assert.ok(!/NaN|Infinity/.test(map+flow));
  assert.ok(aggregatePlaces(items,geo,'collection').reduce((n,p)=>n+p.count,0)===4312);
  const selected=new Set(filtered.map(x=>x.id));assert.ok(aggregateRelations(filtered,geo,'design').every(l=>l.ids.every(id=>selected.has(id))));
});

test('history sources, archive objects, lifecycle dates and known places all resolve',()=>{
  const sources=new Set(history.sources.map(x=>x.id)),places=new Set(history.places.map(x=>x.id)),eventIds=new Set();
  assert.equal(history.archives.length,4);
  for(const archive of history.archives){assert.ok(objects.has(archive.objectId));for(const id of archive.sourceIds)assert.ok(sources.has(id));for(const e of archive.events){assert.ok(!eventIds.has(e.id));eventIds.add(e.id);assert.ok(sources.has(e.sourceId));if(e.start===null)assert.equal(e.end,null);else assert.ok(Number.isFinite(e.start)&&e.start<=e.end);for(const id of [e.placeId,e.from,e.to].filter(Boolean))assert.ok(places.has(id));}}
  for(const e of history.events){assert.ok(sources.has(e.sourceId));for(const id of e.objectIds)assert.ok(items.some(x=>x.id===id));}
  for(const study of history.patternStudies){assert.ok(objects.has(study.objectId));assert.ok(sources.has(study.sourceId));}
  const loot=history.archives.flatMap(a=>a.events).filter(e=>e.type==='战争掠夺');assert.equal(loot.length,2);assert.ok(loot.every(e=>e.to===null));
});

test('every workbench generates its data views and the voyage page renders its paper atlas, without a DOM',()=>{
  for(const page of ['encounters','patterns','journeys']){
    const instance=Object.create(AnalysisWorkspace.prototype);Object.assign(instance,{page,items,filtered:items,filters:analysisDefaults(),geo,land,history,objects,views:{geoLayer:'design',flowType:'design',matrixAxis:'museum',matrixMode:'count',timeGroup:'material',resultPage:1,archiveId:'rat'}});
    const html=instance.markup();assert.ok(html.length>5000);assert.ok(!html.includes('undefined'));assert.ok(!html.includes('NaN'));if(page==='encounters')assert.ok(html.includes('data-open-atlas'));
    if(page==='encounters')assert.ok(html.includes('data-worldmap')&&html.includes('relation-flow-link'));
    if(page==='patterns')assert.ok(html.includes('pattern-river')&&html.includes('data-study-feature')&&!html.includes('data-shared-filter'));
    if(page==='journeys'){
      assert.ok(html.includes('data-ov-detail')&&html.includes('data-route-pick')&&html.includes('data-form-case')&&html.includes('陶瓷远行')&&!html.includes('data-shared-filter'));
      assert.equal((html.match(/class="ov-node"/g)||[]).length,9);assert.equal((html.match(/class="ov-ribbon-item"/g)||[]).length,9);
      assert.ok(html.includes('data-motif-embed')&&html.includes('pattern-river')&&html.includes('万纹相生'));
      assert.ok(!html.includes('cv-footer'));
      assert.ok(!html.includes('cv-method')&&!html.includes('方法与来源')&&!html.includes('data-cv-go="method"'));
    }
  }
});

test('matrix, shared controls and results safely handle empty selections',()=>{
  const m=matrixSVG(motifMatrix([], 'museum',geo),'museum','count');assert.ok(!m.includes('NaN'));
  assert.ok(sharedFiltersMarkup(items,analysisDefaults(),geo).includes('data-shared-filter'));
  assert.ok(resultStrip([],1).includes('没有匹配记录'));
  assert.ok(histogram([],{}).includes('time-histogram'));
  assert.ok(existsSync(new URL('../assets/geo/attribution.json',import.meta.url)));
});
