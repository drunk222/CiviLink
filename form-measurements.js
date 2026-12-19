import {range} from './form-model.js';

const rounded=v=>Math.round(v);
const compact=v=>Number(v.toFixed(2)).toString();
export const measureTitles=['腹宽与器高','口部开合','颈部长度','肩部长度','腹部位置','足部高度'];
export const measureUnits=['腹宽占器高','口沿宽 / 口下宽','颈长占器高','肩长占器高','自口沿向下','足高占器高'];
export function measureValue(p,k){return k===1?compact(p.metrics[k]/100)+' 倍':rounded(p.metrics[k])+'%'}
export function compareMeasurement(a,b,k){
 const difference=a.metrics[k]-b.metrics[k];
 if(Math.abs(difference)<.5)return ['两器的腹宽比例接近','两器的口部开合接近','两器的相对颈长接近','两器的相对肩长接近','两器的最宽处位置接近','两器的相对足高接近'][k];
 const side=difference>0?'左器':'右器';
 const descriptions=['腹部相对更宽','口沿相对更外展','颈部相对更长','肩部相对更长','最宽处相对更靠下','足部相对更高'];
 return side+descriptions[k];
}
// All lines use the same lip-to-base coordinates as the measured photograph.
export function dimensionLines(p,k){
 const result=[];
 const vertical=(x,from,to,label)=>result.push({axis:'y',x,from,to,label});
 const horizontal=(y,r,label)=>result.push({axis:'x',y,from:-r,to:r,label});
 if(k!==1)vertical(-52,0,100,'器高');
 if(k===0)horizontal(p.y[4],p.r[4],'腹宽');
 if(k===1){horizontal(p.y[0],p.r[0],'口沿');horizontal(p.y[1],p.r[1],'口下')}
 if([2,3,5].includes(k)){const [a,b]=[[1,2],[2,3],[5,6]][[2,3,5].indexOf(k)];vertical(48,p.y[a],p.y[b],['颈长','肩长','足高'][[2,3,5].indexOf(k)])}
 if(k===4){horizontal(p.y[4],p.r[4],'最宽处');vertical(48,0,p.y[4],'位置')}
 return result;
}
export function dimensionMarkup(p,k){
 return '<g class="vessel-dimensions">'+dimensionLines(p,k).map(d=>{
  const vertical=d.axis==='y';
  const path=vertical?`M${d.x} ${d.from}V${d.to}M${d.x-2} ${d.from}h4M${d.x-2} ${d.to}h4`:`M${d.from} ${d.y}H${d.to}M${d.from} ${d.y-2}v4M${d.to} ${d.y-2}v4`;
  const text=vertical?`<text x="${d.x+(d.x<0?-5:5)}" y="${(d.from+d.to)/2}" class="dimension-vertical">${d.label}</text>`:`<text x="0" y="${d.y+(d.label==='口下'?6:-3)}">${d.label}</text>`;
  const guides=vertical?`<path class="dimension-guide" d="M${d.x} ${d.from}H${d.x<0?-p.w[Math.round(d.from)]:p.w[Math.round(d.from)]}M${d.x} ${d.to}H${d.x<0?-p.w[Math.round(d.to)]:p.w[Math.round(d.to)]}"/>`:'';
  return `${guides}<path class="dimension-underlay" d="${path}"/><path class="dimension-line" d="${path}"/>${text}`;
 }).join('')+'</g>';
}
