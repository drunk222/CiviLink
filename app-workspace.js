import './site-navigation.js';
import {CeramicForms} from './ceramics.js';
import {SceneTransition} from './scene-transition.js';
import {HomeIntro,introMarkup} from './home-intro.js';
import {escapeHTML as h,csv} from './lib.js';
import {ImageAtlas,atlasMarkup} from './image-atlas.js';
import {ObjectDrawer} from './object-drawer.js';
import {buildGeoIndex,REGION_ANCHORS} from './geo-model.js';
import {analysisDefaults,filterAnalysis,analysisQuery,parseAnalysisQuery} from './analysis-model.js';
import {AnalysisWorkspace} from './analysis-workspace.js';
const main=document.querySelector('#content'),filters=parseAnalysisQuery(location.search);
const sceneTransition=new SceneTransition(main),homePrefs={};
const pages={home:'主题入口',atlas:'万象图卷',ceramics:'陶瓷形谱',encounters:'地理交汇',patterns:'纹样共生',journeys:'陶瓷远行'};
const views={geoLayer:'design',flowType:'design',matrixAxis:'museum',matrixMode:'count',timeGroup:'material',resultPage:1};
const atlasPrefs={mode:'color',filters,only:false,full:false};
let suppressClicksUntil=0,homeIntro=null,requestedSceneURL='';
let official=[],research=[],historyData={objects:[],archives:[],places:[],events:[],sources:[],patternStudies:[]},land=null,geo=buildGeoIndex([]),errors=[],atlas=null,workspace=null,page='home',lastURL='';
const lookup=new Map(),officialIds=new Set();
const drawer=new ObjectDrawer({lookup:id=>{const x=lookup.get(id);if(!x)return null;const refs=geo.byId.get(id)?.refs||[];return {...x,地点角色解析:refs.map(r=>({地点:r.label,角色:r.role,区域:REGION_ANCHORS[r.country]?.label,是否候选:r.uncertain,原文:r.raw})),地区关系:geo.byId.get(id)?.relations||[]};},canLocate:id=>officialIds.has(id),onLocate:(id,navigate)=>{
  if(atlas)atlas.select(id);else if(navigate&&officialIds.has(id)){atlasPrefs.only=false;atlasPrefs.pendingLocate=id;atlasPrefs.selectedId=id;atlasPrefs.camera=null;go('atlas');}
}});
const selected=()=>filterAnalysis(official,filters,geo);
function syncURL(){const url=new URL(location.href);url.search=analysisQuery(filters);window.history.replaceState(null,'',url);lastURL=url.href;}
function setFilters(patch,meta={}){if(meta.fromBrush)suppressClicksUntil=performance.now()+400;Object.assign(filters,patch);views.resultPage=1;atlasPrefs.filters=filters;atlasPrefs.camera=null;syncURL();render(true);}
function resetFilters(){Object.assign(filters,analysisDefaults());setFilters({});}
function go(target){if(location.hash===`#${target}`)render();else location.hash=target;}
function openAtlas(){atlasPrefs.only=true;atlasPrefs.camera=null;atlasPrefs.selectedId='';atlasPrefs.scope={museum:'',from:null,to:null,undated:false};go('atlas');}
function openObject(id){
  if(!lookup.has(id))return;const items=atlas?.ordered||(page==='ceramics'?workspace.matches:selected());drawer.setSequence(items.some(x=>x.id===id)?items:[lookup.get(id),...items]);drawer.open(id);
}
function home(){return introMarkup(official.length);}
function atlasPage(){
  return atlasMarkup(official,atlasPrefs);
}
function render(keepScroll=false){
  if(!sceneTransition.rendering)sceneTransition.cancel();
  if(location.hash==='#evidence'){const url=new URL(location.href);url.hash='home';window.history.replaceState(null,'',url);}
  const previousPage=page;
  if(homeIntro)Object.assign(homePrefs,{elapsed:homeIntro.elapsed,paused:homeIntro.paused});
  const y=scrollY,focused=document.activeElement?.dataset?.sharedFilter;homeIntro?.destroy();homeIntro=null;workspace?.destroy();workspace=null;atlas?.destroy();atlas=null;drawer.close();
  page=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'home';lastURL=location.href;document.title=`${pages[page]} · 万象同纹`;document.body.classList.toggle('atlas-page',page==='atlas');document.body.classList.toggle('intro-page',page==='home');document.body.classList.toggle('patterns-page',page==='patterns');
  document.querySelectorAll('[data-page]').forEach(a=>{if(a.dataset.page===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.body.classList.toggle('ceramic-page',page==='ceramics');document.body.classList.toggle('voyage-page',page==='journeys');
  if(page==='ceramics')workspace=new CeramicForms(main,official);
  else if(['encounters','patterns','journeys'].includes(page))workspace=new AnalysisWorkspace(main,{page,items:official,filters,geo,land,history:historyData,objects:lookup,views,onObject:openObject,onAtlas:openAtlas,onFilters:setFilters,onView:(patch)=>{Object.assign(views,patch);render(true);}});
  else main.innerHTML=page==='atlas'?atlasPage():home();
  if(page==='home')homeIntro=new HomeIntro(main.querySelector('.intro26'),official,{...homePrefs,settled:previousPage!=='home'});
  if(errors.length)main.insertAdjacentHTML('afterbegin',`<div class="load-notice" role="status">${h(errors.join('；'))}<button data-retry>重试连接</button></div>`);
  if(page==='atlas'){
    atlasPrefs.filters=filters;atlas=new ImageAtlas(main.querySelector('.atlas-view'),official,openObject,atlasPrefs,{getMatched:()=>selected(),onFiltersChange:next=>{const copy={...next};Object.assign(filters,analysisDefaults(),copy);atlasPrefs.filters=filters;syncURL();}});
  }
  if(keepScroll){window.scrollTo(0,y);if(focused)main.querySelector(`[data-shared-filter="${CSS.escape(focused)}"]`)?.focus({preventScroll:true});}
  return homeIntro||atlas;
}
function navigateScene(){
  const targetURL=location.href;
  if(lastURL===targetURL||requestedSceneURL===targetURL)return;
  requestedSceneURL=targetURL;
  const next=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'home';
  const result=sceneTransition.run(page,next,()=>{const view=render();main.focus();window.scrollTo(0,0);return view;});
  Promise.resolve(result).finally(()=>{if(requestedSceneURL===targetURL)requestedSceneURL='';}).catch(()=>{});
}
function exportRecords(){const url=URL.createObjectURL(new Blob([csv(selected())],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='civilink-selected-records.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
document.addEventListener('click',e=>{
  if(performance.now()<suppressClicksUntil&&e.target.closest('.time-weave,.time-histogram'))return;
  const target=e.target.closest('button,[role="button"]');if(!target||target.disabled)return;const d=target.dataset;
  if(target.hasAttribute('data-retry')){init();return;}
  if(target.hasAttribute('data-reset-filters')){resetFilters();return;}
  if(d.clearFilter){const key=d.clearFilter;setFilters({[key]:analysisDefaults()[key]});return;}
  if(d.discovery){Object.assign(filters,analysisDefaults(),{relation:d.discovery});views.geoLayer=d.discovery.split('|')[0];views.flowType=views.geoLayer;syncURL();go('encounters');return;}
  if(d.object){openObject(d.object);return;}
  if(d.compareObject){drawer.addComparison(d.compareObject);return;}
  if(workspace?.action?.(target))return;
  if(target.hasAttribute('data-open-atlas')){openAtlas();return;}
  if(target.hasAttribute('data-export-records')){exportRecords();return;}
  if(d.resultPage){views.resultPage=Number(d.resultPage);render(true);}
});
document.addEventListener('change',e=>{
  const d=e.target.dataset;
  if(d.sharedFilter){const patch={[d.sharedFilter]:e.target.value};if(d.sharedFilter==='dates'&&e.target.value==='unknown')Object.assign(patch,{from:null,to:null,century:null});setFilters(patch);}
  else if(d.view){views[d.view]=e.target.value;if(d.view==='transferType')views.archiveEvent=null;if(['geoLayer','flowType'].includes(d.view)&&['design','decoration','found'].includes(e.target.value)){if(d.view==='geoLayer')views.flowType=e.target.value;if(filters.relation&&!filters.relation.startsWith(e.target.value+'|'))filters.relation='';}views.resultPage=1;syncURL();render(true);}
  else if(d.viewCheck){views[d.viewCheck]=e.target.checked;render(true);}
});
document.addEventListener('submit',e=>{
  if(e.target.hasAttribute('data-global-search')){e.preventDefault();setFilters({query:e.target.querySelector('input').value});}
  if(e.target.hasAttribute('data-year-form')){e.preventDefault();const values=['from','to'].map(k=>{const x=e.target.elements.namedItem(k).value;return x===''?null:Math.max(-3500,Math.min(2050,Math.round(Number(x))));});if(values.some(v=>v!==null&&!Number.isFinite(v)))return;if(values[0]!==null&&values[1]!==null&&values[0]>values[1])[values[0],values[1]]=[values[1],values[0]];setFilters({from:values[0],to:values[1],century:null,dates:'all'});}
});
window.addEventListener('hashchange',navigateScene);
window.addEventListener('popstate',()=>{if(lastURL===location.href)return;Object.assign(filters,analysisDefaults(),parseAnalysisQuery(location.search));navigateScene();});
async function init(){
  sceneTransition.cancel();
  homeIntro?.destroy();homeIntro=null;workspace?.destroy();workspace=null;atlas?.destroy();atlas=null;main.innerHTML='<p class="loading" role="status">正在连接全量文物、地区关系与历史档案…</p>';errors=[];
  const files=['data/official-collection.json','data/collection.json','data/history-archives.json','assets/geo/land.geojson'];
  const results=await Promise.allSettled(files.map(async url=>{const r=await fetch(url);if(!r.ok)throw Error(url);return r.json();}));
  official=results[0].status==='fulfilled'?results[0].value:[];research=results[1].status==='fulfilled'?results[1].value:[];
  if(results[2].status==='fulfilled')historyData=results[2].value;land=results[3].status==='fulfilled'?results[3].value:null;
  for(const [i,label] of ['全量文物','补充研究器物','历史与纹样依据','大陆底图'].entries())if(results[i].status==='rejected')errors.push(label+'未能加载');
  if(!official.length){main.innerHTML='<div class="error"><h1>文物数据未能连接</h1><p>请通过本地HTTP服务打开页面。</p><button class="button" data-retry>重新连接</button></div>';return;}
  lookup.clear();officialIds.clear();for(const x of [...official,...research,...historyData.objects])lookup.set(x.id,x);official.forEach(x=>officialIds.add(x.id));geo=buildGeoIndex([...official,...research,...historyData.objects]);render();
}
init();
