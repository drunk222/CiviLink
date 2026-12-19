import {eras,eraYears,metricSummary,range} from './form-model.js';
import {escapeHTML as esc} from './lib.js';

// Museum catalogue examples illustrate shape only; they never enter the 52 measured profiles.
// Metadata and Public Domain image links checked against the museum catalogue, 2026-12-19.
export const catalogueExamples=[
 {id:50967,name:'三彩陶小瓶',date:'唐 · 7—8世纪',type:'小瓶',imageId:78647,
  note:'以三彩陶小瓶观察颈与腹的衔接：小口之下，瓶身向外展开，再向底部收束。'},
 {id:50230,name:'磁州窑白釉梅瓶',date:'北宋 · 11—12世纪',type:'梅瓶',imageId:1824088,
  note:'梅瓶的识别点在上半身：颈短而肩丰，肩以下逐渐收束，轮廓的重心偏上。'},
 {id:52662,name:'钧窑天青釉梅瓶',date:'元 · 13—14世纪',type:'梅瓶',imageId:77636,
  note:'同样是梅瓶，可以沿口、肩、腹依次辨认。先看短颈与丰肩，再看腹部向底部收束的曲线。'},
 {id:48624,name:'法华彩花卉纹葫芦瓶',date:'明 · 16世纪初',type:'葫芦瓶',imageId:80312,
  note:'葫芦瓶以束腰连接上下两个腹部。它提示我们：器形还包含轮廓的转折，不能只用一个宽高比概括。'},
 {id:50037,name:'彩釉葫芦纹葫芦瓶',date:'清乾隆 · 1736—1795',type:'葫芦瓶',imageId:66892,
  note:'葫芦形的上下两腹以细腰相连。观察腰部收束与下腹展开，能比只看高度更快辨认这种器形。'},
 {id:50043,name:'琥珀釉绞胎瓶',date:'20世纪',type:'绞胎瓶',imageId:1375778,
  note:'绞胎纹理属于材质与装饰。辨认器形时，先沿器物的外缘看口、颈、肩、腹，避免把表面纹理当成轮廓。'}
].map(x=>({...x,source:`https://www.metmuseum.org/art/collection/search/${x.id}`,
 image:`https://collectionapi.metmuseum.org/api/collection/v1/iiif/${x.id}/${x.imageId}/main-image`,
 local:`assets/form-examples/met-${x.id}.jpg`,museum:'大都会艺术博物馆',rights:'Public Domain'}));

export const metricNames=['腹宽 / 器高','口沿宽 / 口下宽','颈长 / 器高','肩高 / 器高','最宽处距口沿 / 器高','足高 / 器高'];
const subjects=['腹部宽度','口部外展','颈部长度','肩部长度','最宽处的位置','足部高度'];
const qualities=[['修长','适中','宽腹'],['近直口','微撇口','外展口'],['短颈','中颈','长颈'],['短肩','中肩','长肩'],['上腹宽','中腹宽','下腹宽'],['低足','中足','高足']];
const limits=[[42,60],[120,160],[10,24],[12,20],[45,65],[8,13]];
const percent=v=>Math.round(v)+'%';
export function formDescription(p,k){return qualities[k][p.metrics[k]<limits[k][0]?0:p.metrics[k]<limits[k][1]?1:2]}
export function readingText(rows,k,groups,pool){
 if(!rows.length)return '当前筛选下没有这一时期的样本。切换形态或回到全部样本，即可继续比较。';
 if(groups.length===2){
  const a=metricSummary(rows.filter(p=>p.group===groups[0]),k),b=metricSummary(rows.filter(p=>p.group===groups[1]),k);
  if(!a.count||!b.count)return '其中一个时期没有符合当前形态的样本，暂时无法对照。';
  const diff=Math.abs(a.mid-b.mid),direction=a.mid>b.mid?0:1;
  const intro=k===4?`${eras[groups[direction]]}的腹部最宽处相对更靠下`:`${eras[groups[direction]]}的${subjects[k]}比例更高`;
  return `${intro}，两组${a.count<5||b.count<5?'样本中位数':'中位数'}相差 ${Math.round(diff)} 个百分点。${a.count<5||b.count<5?'其中一组少于五件，只作逐件观察。':`两组中间一半样本分别落在 ${percent(a.low)}—${percent(a.high)} 与 ${percent(b.low)}—${percent(b.high)}。`}`;
 }
 const s=metricSummary(rows,k),word=qualities[k][s.mid<limits[k][0]?0:s.mid<limits[k][1]?1:2];
 if(s.count<5)return `这一组仅有 ${s.count} 件样本，${subjects[k]}比例分别为 ${s.values.map(percent).join('、')}。样本较少，逐件观察轮廓，不据此概括整个时期。`;
 const lead=k===4?`这组瓶器的腹部最宽处以${word.replace('腹宽','腹')}为主`:`这组瓶器的${['全形','口部','颈部','肩部','腹部','足部'][k]}中位形态为${word}`;
 const width=s.high-s.low,whole=metricSummary(pool,k),spread=width>=whole.high-whole.low?'组内轮廓也有明显差异':'中间一半样本的比例较集中';
 return `${lead}，${metricNames[k]}的中位数为 ${percent(s.mid)}。中间一半样本落在 ${percent(s.low)}—${percent(s.high)}，${spread}。`;
}

export function exampleFigure(g,rows,k,useSample=false){
 const ex=catalogueExamples[g],local=rows.length?rows.slice().sort((a,b)=>Math.abs(a.metrics[k]-metricSummary(rows,k).mid)-Math.abs(b.metrics[k]-metricSummary(rows,k).mid))[0]:null;
 if(useSample&&local){
  return `<figure class="reading-art"><div class="reading-photo"><img src="${local.x.image}" alt="${esc(local.name)}" loading="lazy"/></div><figcaption><b>${esc(local.name)}</b><span>${eras[g]} · 样本 ${local.id}</span></figcaption></figure>`;
 }
 return `<figure class="reading-art"><div class="reading-photo"><img data-catalogue="${g}" src="${ex.local}" data-remote="${ex.image}" alt="${esc(ex.name)}" loading="lazy"/><span class="reading-image-unavailable" hidden>馆藏图片暂未载入</span></div><figcaption><b>${ex.name}</b><span>${ex.date} · ${ex.museum}</span></figcaption></figure>`;
}
export function sampleHighlight(p,k){return range(p,k)}
export {subjects};
