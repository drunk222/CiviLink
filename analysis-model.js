import {dateKnown,MATERIALS,TAGS} from './viz-lib.js';
import {MUSEUM_REGIONS} from './geo-model.js';
export const ANALYSIS_DOMAIN=[-3500,2050];
export const analysisDefaults=()=>({query:'',material:'',museum:'',motif:'',place:'',collection:'',relation:'',from:null,to:null,century:null,dates:'all',ids:null});
export const midpoint=x=>(x.start+x.end)/2;
export const centuryKey=x=>dateKnown(x)?Math.floor(midpoint(x)/100)*100:null;
export function filterAnalysis(items,filters={},geo,ignore=[]){
  const f={...analysisDefaults(),...filters};for(const k of ignore)f[k]=analysisDefaults()[k];
  const q=f.query.trim().toLowerCase(),allowed=f.ids?new Set(f.ids):null;
  return items.filter(x=>{
    const known=dateKnown(x),entry=geo?.byId.get(x.id);
    if(f.dates==='unknown'&&known||f.dates==='known'&&!known)return false;
    if(f.from!==null||f.to!==null){if(!known||x.start>(f.to??ANALYSIS_DOMAIN[1])||x.end<(f.from??ANALYSIS_DOMAIN[0]))return false;}
    return (!q||[x.title,x.originalTitle,x.mainId,x.accession,x.museum,x.region,x.summary,x.motifs].join(' ').toLowerCase().includes(q))&&(!f.material||x.material===f.material)&&(!f.museum||x.museum===f.museum)&&(!f.motif||(f.motif==='未识别纹样'?!x.motifs?.length:x.motifs?.includes(f.motif)))&&(!f.place||entry?.refs.some(r=>r.country===f.place||r.id===f.place))&&(!f.collection||MUSEUM_REGIONS[x.museum]===f.collection)&&(!f.relation||entry?.relations.some(r=>r.key===f.relation))&&(f.century===null||centuryKey(x)===f.century)&&(!allowed||allowed.has(x.id));
  });
}
export function timeBins(items,step=100){
  const bins=new Map();for(let year=ANALYSIS_DOMAIN[0];year<=ANALYSIS_DOMAIN[1];year+=step)bins.set(year,{year,count:0});
  for(const x of items){if(!dateKnown(x))continue;const year=Math.floor(midpoint(x)/step)*step;if(!bins.has(year))bins.set(year,{year,count:0});bins.get(year).count++;}
  return [...bins.values()].sort((a,b)=>a.year-b.year);
}
export function motifMatrix(items,axis='museum',geo){
  const columns=axis==='century'?[...new Set(items.filter(dateKnown).map(centuryKey))].sort((a,b)=>a-b):axis==='place'?[...new Set(items.flatMap(x=>geo?.byId.get(x.id)?.refs.map(r=>r.country)||[]))].sort():axis==='material'?[...new Set(items.map(x=>x.material||'资料未提供'))]:[...new Set(items.map(x=>x.museum))];
  const groups=columns.map(key=>({key,items:items.filter(x=>axis==='century'?centuryKey(x)===key:axis==='place'?geo?.byId.get(x.id)?.refs.some(r=>r.country===key):axis==='material'?(x.material||'资料未提供')===key:x.museum===key)}));
  return {columns,cells:[...TAGS,'未识别纹样'].flatMap(motif=>groups.map(group=>{const count=group.items.filter(x=>motif==='未识别纹样'?!x.motifs?.length:x.motifs?.includes(motif)).length;return {motif,column:group.key,count,denominator:group.items.length,ratio:group.items.length?count/group.items.length:0};}))};
}
function jitter(id){let n=2166136261;for(const c of id)n=Math.imul(n^c.charCodeAt(0),16777619);return (n>>>0)/4294967295;}
export function weavePoints(items,width,height,{group='material',domain=ANALYSIS_DOMAIN}={}){
  const bands=group==='museum'?[...new Set(items.map(x=>x.museum))]:MATERIALS.filter(m=>items.some(x=>x.material===m));
  const left=126,right=50,top=34,bottom=34,bandHeight=(height-top-bottom)/Math.max(1,bands.length);
  const xScale=year=>left+(year-domain[0])/(domain[1]-domain[0])*(width-left-right);
  const points=items.filter(dateKnown).map(x=>({id:x.id,item:x,x:xScale(midpoint(x)),x1:xScale(x.start),x2:xScale(x.end),y:top+(bands.indexOf(x[group])+.14+.72*jitter(x.id))*bandHeight}));
  return {bands,points,left,right,top,bottom,bandHeight,domain,xScale};
}
export function analysisQuery(filters){
  const p=new URLSearchParams();for(const [key,value] of Object.entries(filters)){if(value!==null&&value!==''&&!(key==='dates'&&value==='all'))p.set(key,key==='ids'?value.join(','):String(value));}return p.toString();
}
export function parseAnalysisQuery(search){
  const p=new URLSearchParams(search),f=analysisDefaults();for(const k of ['query','material','museum','motif','place','collection','relation'])f[k]=(p.get(k)||'').slice(0,300);
  for(const k of ['from','to','century'])if(p.has(k)&&Number.isFinite(Number(p.get(k))))f[k]=Math.max(ANALYSIS_DOMAIN[0],Math.min(ANALYSIS_DOMAIN[1],Math.round(Number(p.get(k)))));
  if(f.from!==null&&f.to!==null&&f.from>f.to)[f.from,f.to]=[f.to,f.from];if(['known','unknown'].includes(p.get('dates')))f.dates=p.get('dates');
  if(p.get('ids'))f.ids=p.get('ids').split(',').filter(x=>/^cv-[\w-]+$/.test(x)).slice(0,4312);return f;
}
