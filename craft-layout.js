import {escapeHTML as h} from './lib.js';
import {CRAFTS} from './craft-model.js';
import {DEMOS,graphicDefs,polar,arc,stageAt,surfaceStudy,processIcon} from './craft-graphics.js';
const asset=name=>`assets/crafts/${name}.png`;
const picture=(name,x,y,w)=>`<image href="${asset(name)}" x="${x}" y="${y}" width="${w}" height="${w}" preserveAspectRatio="xMidYMid meet"/>`;
const group=(cmd,label,content,cls,pressed=false)=>`<g class="${cls}" data-craft-act="${cmd}" ${cmd.startsWith('craft:')?`data-craft-family="${cmd.slice(6)}"`:''} role="button" tabindex="0" aria-label="${h(label)}" aria-pressed="${pressed}">${content}</g>`;
const heading=(x,y,index,text,width=145)=>`<g class="craft-panel-heading"><path d="M${x} ${y+11}H${x+width}"/><text x="${x}" y="${y}"><tspan>${index}</tspan> / ${text}</text></g>`;

export function proofRecords(records,c){
 const candidates=records.filter(r=>r.crafts.includes(c.id));
 return [...c.examples.map(id=>candidates.find(r=>String(r.x.mainId)===id)),...candidates].filter(Boolean).filter((r,i,a)=>a.findIndex(k=>k.x.id===r.x.id)===i).slice(0,3);
}
function radial(c,progress){
 const cx=450,cy=270;
 const tools=CRAFTS.map((k,i)=>{
  const a=-129-i*34,p=polar(cx,cy,238,a),q=polar(cx,cy,219,a),active=c.id===k.id;
  return group('craft:'+k.id,'选择'+k.name,`<path class="craft-classification-band" d="${arc(cx,cy,203,-113-i*34,-143-i*34)}" stroke="${k.color}"/><path class="craft-tool-leader" d="M${q.x} ${q.y}L${p.x} ${p.y}"/>
   <rect class="craft-hit" x="${p.x-102}" y="${p.y-42}" width="151" height="88" rx="24"/>
   <circle class="craft-tool-frame" cx="${p.x}" cy="${p.y}" r="35"/>${picture(k.image,p.x-32,p.y-32,64)}
   <text class="craft-tool-name" x="${p.x-49}" y="${p.y+7}" text-anchor="end">${k.name}</text>`, 'craft-tool'+(active?' is-active':''),active);
 }).join('');
 const processArc=arc(cx,cy,203,-72,72);
 const steps=DEMOS[c.id].steps.map((s,i)=>{
  const a=[-58,0,58][i],p=polar(cx,cy,203,a),gx=[627,724,627][i],gy=[69,244,428][i],active=stageAt(progress)===i;
  return group('step:'+i,c.name+'：'+s,`<path class="craft-step-segment" d="${arc(cx,cy,203,-72+i*48,-28+i*48)}"/>
   <path class="craft-step-leader" d="M${p.x} ${p.y}L${gx+17} ${gy+28}"/>
   <circle class="craft-step-dot" cx="${p.x}" cy="${p.y}" r="7"/>
   <rect class="craft-step-hit" x="${gx-14}" y="${gy-8}" width="112" height="106" rx="15"/>
   <g transform="translate(${gx} ${gy})">${processIcon(c.id,i)}</g>
   <text class="craft-step-number" x="${gx+30}" y="${gy+72}" text-anchor="middle">0${i+1}</text><text class="craft-step-name" x="${gx+30}" y="${gy+92}" text-anchor="middle">${s}</text>`, 'craft-step',active);
 }).join('');
 const leaves=CRAFTS.map((k,i)=>{
  const x=276+i*112,selected=k.id===c.id;
  return group('craft:'+k.id,k.name+'：'+DEMOS[k.id].effect,`<rect class="craft-tile-hit" x="${x-3}" y="549" width="94" height="109" rx="8"/><rect class="craft-specimen-frame" x="${x}" y="553" width="88" height="78" rx="7"/>${picture('craft-leaf-'+k.id,x+6,552,76)}<text class="craft-specimen-name" x="${x+44}" y="649" text-anchor="middle">${k.name}</text>`, 'craft-leaf',selected);
 }).join('');
 return `<g class="craft-radial-atlas" style="--craft-accent:${c.color}">
  ${heading(144,32,'壹','工具与做法',155)}${heading(650,32,'贰','制作拆解',154)}
  <circle class="craft-orbit-halo" cx="450" cy="270" r="181"/>
  <path class="craft-orbit-outline" d="${arc(cx,cy,225,-109,-251)}${arc(cx,cy,225,-75,75)}"/>
  <path class="craft-inner-orbit" d="${arc(cx,cy,177,-108,108)}${arc(cx,cy,177,116,244)}"/>
  ${tools}<path class="craft-process-orbit" d="${processArc}"/><path class="craft-process-progress" d="${processArc}" pathLength="1" stroke-dasharray="${progress} 1"/>
  ${steps}<g class="craft-central-figure" role="img" aria-label="${c.name}工艺示意插画">${picture(c.scene,315,139,270)}<text class="craft-central-name" x="450" y="439" text-anchor="middle">${c.name}</text><text class="craft-central-en" x="450" y="458" text-anchor="middle">${c.english}</text></g>
  <path class="craft-inner-pointer" d="M444 479L450 486L456 479"/><text class="craft-central-effect" x="450" y="514" text-anchor="middle">${DEMOS[c.id].effect}</text>
  ${heading(276,538,'肆','一叶四法',424)}${leaves}</g>`;
}
function details(c,progress,records){
 const proofs=proofRecords(records,c),count=records.filter(r=>r.crafts.includes(c.id)).length;
 return `<g class="craft-detail-column">${heading(8,12,'叁','器表解码',337)}
  <g class="craft-section-detail" transform="translate(0 29)">${surfaceStudy(c.id,progress)}</g>
  <text class="craft-detail-key" x="15" y="325">适合呈现</text><text class="craft-detail-value" x="15" y="349">${DEMOS[c.id].application}</text>
  ${heading(8,392,'伍','馆藏印证',337)}
  ${proofs.map((r,i)=>{
   const x=10+i*115,title=r.x.title.replace(/\s*·\s*\d+$/,'');
   return group('evidence:'+r.x.id,r.x.title+'，查看馆藏依据',`<rect class="craft-proof-hit" x="${x-3}" y="412" width="104" height="131" rx="7"/><rect class="craft-proof-frame" x="${x}" y="416" width="96" height="96" rx="6"/><image href="${h(r.x.thumbnail||r.x.image)}" x="${x+5}" y="421" width="86" height="86" preserveAspectRatio="xMidYMid meet"/><text class="craft-proof-name" x="${x+48}" y="536" text-anchor="middle">${h(title.length>8?title.slice(0,7)+'…':title)}</text>`, 'craft-proof');
  }).join('')}
  ${group('gallery-more','查看全部'+count+'条'+c.name+'馆藏记录',`<rect class="craft-gallery-hit" x="8" y="559" width="337" height="35"/><text class="craft-more-label" x="14" y="582">查看 ${count} 条${c.name}记载 ↗</text>`, 'craft-more')}
 </g>`;
}
export function craftAtlas(c,{compact=false,progress=1,records=[]}={}){
 return `<svg class="craft-graph" viewBox="0 0 ${compact?'760 1770':'1280 660'}" role="group" aria-label="${c.name}工艺图谱：工具环、制作环、器表剖面与馆藏实例">${graphicDefs()}
  <g transform="${compact?'translate(-100 0)':'translate(0 0)'}">${radial(c,progress)}</g>
  ${compact?'':'<path class="craft-column-rule" d="M878 27V627"/>'}
  <g transform="${compact?'translate(55 690) scale(1.8)':'translate(904 25)'}">${details(c,progress,records)}</g></svg>`;
}
