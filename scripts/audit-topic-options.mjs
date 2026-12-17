import fs from 'node:fs';
import {parsePlaces,recordRelations} from '../geo-model.js';

const raw=JSON.parse(fs.readFileSync('data/official-records.json','utf8'));
const items=JSON.parse(fs.readFileSync('data/official-collection.json','utf8'));
const byId=new Map(raw.map(r=>[String(r.Main_ID),r]));
const present=v=>v!=null&&!['','——','—','none','nan','na'].includes(String(v).trim().toLowerCase());
const top=(values,n=18)=>Object.entries(values.reduce((a,x)=>(a[x]=(a[x]||0)+1,a),{})).sort((a,b)=>b[1]-a[1]).slice(0,n);
const patterns={plate:/\b(dish(?:es)?|plate(?:s)?|saucer(?:s)?)\b/i,bowl:/\b(?:tea[ -]?)?bowls?\b/i,vaseBottle:/\b(vases?|bottles?|flasks?)\b/i,cup:/\b(cups?|beakers?|goblets?)\b/i,jugPot:/\b(jugs?|ewer(?:s)?|teapots?|kettles?|jars?|pots?)\b/i,tile:/\btiles?\b/i,fragment:/\b(sherds?|fragments?)\b/i};
function inspect(rows){
 const detail=rows.map(x=>({x,r:byId.get(String(x.mainId))}));
 return {records:rows.length, museums:top(rows.map(x=>x.museum)),knownDates:rows.filter(x=>Number.isFinite(x.start)&&Number.isFinite(x.end)).length,
 named:detail.filter(({r})=>present(r['藏品名称_EN'])||present(r['藏品名称_ZN'])).length,
 described:detail.filter(({r})=>present(r['描述_EN'])||present(r['描述_ZN'])).length,
 englishDescription:detail.filter(({r})=>present(r['描述_EN'])).length,
 descriptionOver300:detail.filter(({r})=>String(r['描述_EN']||'').length>300).length,
 sizeRecorded:detail.filter(({r})=>present(r['尺寸'])).length,
 regionRecorded:detail.filter(({r})=>present(r['来源地'])).length,
 regionResolved:rows.filter(x=>parsePlaces(x.region).length).length,
 motifTagged:rows.filter(x=>x.motifs?.length).length,
 namedOrClassObjectTypes:Object.fromEntries(Object.entries(patterns).map(([k,re])=>[k,detail.filter(({r})=>re.test([r['藏品名称_EN'],r['分类_EN']].join(' '))).length])),
 classes:top(detail.map(({r})=>r['分类_EN'])),techniques:top(detail.map(({r})=>r['技法_EN'])),
 motifs:top(rows.flatMap(x=>x.motifs||[])),
 periods:top(rows.map(x=>!Number.isFinite(x.start)?'unknown':x.start<0?'BC':x.start<1000?'AD1-999':x.start<1400?'1000-1399':x.start<1600?'1400-1599':x.start<1800?'1600-1799':x.start<1900?'1800-1899':'1900+')),
 regionTexts:top(rows.map(x=>x.region)),
 blueWhiteText:detail.filter(({r})=>/blue[ -]and[ -]white|blue\s*&\s*white|青花/i.test([r['藏品名称_EN'],r['藏品名称_ZN'],r['描述_EN'],r['描述_ZN']].join(' '))).length,
 exportText:detail.filter(({r})=>/\bexport(?:ed|ing|s)?\b|外销/i.test([r['藏品名称_EN'],r['描述_EN'],r['描述_ZN']].join(' '))).length,
 relationRecords:rows.filter(x=>recordRelations(parsePlaces(x.region)).length).length};
}
const report={method:'All official rows joined to normalized model by Main_ID. Types are overlapping English name/class keyword matches, not verified object labels. Periods group start years. Blue-white and export are text matches, not final topics.',total:inspect(items),materials:top(items.map(x=>x.material)),groups:{}};
for(const [material,count] of report.materials)report.groups[material]=inspect(items.filter(x=>x.material===material));
fs.mkdirSync('docs/topic-audit',{recursive:true});fs.writeFileSync('docs/topic-audit/results.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
