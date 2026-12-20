// Teaching drawings: one material study, four alternative ways to treat it.
export const DEMOS={
 paint:{effect:'色在表面',section:'颜料附着',steps:['落笔施色','运笔成纹','完成画面'],hint:'色彩与笔触形成平面纹样',kind:'surface',material:'颜料层',application:'花卉 · 人物 · 山水',notes:['以笔蘸取颜料','沿器面组织色线','颜料附于表面']},
 incise:{effect:'线入坯体',section:'凹线留痕',steps:['刻针接触','沿纹划线','留下凹槽'],hint:'尖细工具留下凹入线痕',kind:'groove',material:'刻划线槽',application:'枝叶 · 几何 · 细线',notes:['工具接触泥坯','刻线进入器表','线槽凹入坯体']},
 mould:{effect:'同泥凸起',section:'同泥凸起',steps:['借模成形','分离脱模','修整凸纹'],hint:'以模制浅浮雕为例',kind:'relief',material:'同质泥料',application:'浮雕 · 构件 · 重复形体',notes:['由模具获得形体','分离模具与泥坯','凸纹与坯体相连']},
 inlay:{effect:'异色入槽',section:'填料齐平',steps:['制出凹槽','填入异色泥','修平表面'],hint:'以异色泥料镶嵌为例',kind:'fill',material:'异色泥料',application:'双色纹样 · 图底对比',notes:['先在泥坯上制槽','异色泥填入凹槽','填料与坯面齐平']}
};
export const boundedProgress=value=>Math.max(0,Math.min(1,Number.isFinite(+value)?+value:1));
export const stageAt=value=>Math.min(2,Math.floor(boundedProgress(value)*3));
const n=x=>Number(x.toFixed(3));
export function polar(cx,cy,r,angle){const a=angle*Math.PI/180;return {x:n(cx+r*Math.cos(a)),y:n(cy+r*Math.sin(a))}}
export function arc(cx,cy,r,a,b){const p=polar(cx,cy,r,a),q=polar(cx,cy,r,b);return `M${p.x} ${p.y}A${r} ${r} 0 ${Math.abs(b-a)>180?1:0} ${b>a?1:0} ${q.x} ${q.y}`}
export const LEAF='M94 239C72 173 104 111 173 98C226 88 270 91 307 52C293 105 298 169 254 204C209 241 159 257 94 239Z';
const VEINS='M79 256Q174 166 307 52M112 224Q103 175 139 130M144 198Q138 151 174 108M180 168Q182 126 222 94M220 132Q233 105 270 84M112 224Q159 224 197 226M144 198Q198 210 246 196M180 168Q229 182 278 151M220 132Q257 145 291 114';
const PLANE='M34 79L215 31Q220 30 225 33L327 96Q333 100 327 103L146 151Q141 153 136 150L34 87Q28 83 34 79Z';
export function graphicDefs(){return `<defs>
 <linearGradient id="craft-clay" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#f5efe1"/><stop offset=".55" stop-color="#e7ddc8"/><stop offset="1" stop-color="#c9b99c"/></linearGradient>
 <linearGradient id="craft-edge" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c5b596"/><stop offset="1" stop-color="#e0d3ba"/></linearGradient>
 <linearGradient id="craft-relief" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff8e7"/><stop offset=".5" stop-color="#e8dcc3"/><stop offset="1" stop-color="#a99472"/></linearGradient>
 <linearGradient id="craft-ring" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#3f6a77"/><stop offset=".5" stop-color="#71958d"/><stop offset="1" stop-color="#c2ad7c"/></linearGradient>
 <linearGradient id="craft-metal"><stop stop-color="#6e8184"/><stop offset=".5" stop-color="#eff0e9"/><stop offset="1" stop-color="#8d9c9b"/></linearGradient>
 <radialGradient id="craft-halo"><stop stop-color="#e9dfca" stop-opacity=".52"/><stop offset="1" stop-color="#e9dfca" stop-opacity="0"/></radialGradient>
 <pattern id="craft-grain" width="17" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="4" r=".55" fill="#9e8c6e" opacity=".24"/><circle cx="11" cy="8" r=".35" fill="#fffdf3" opacity=".85"/><path d="M7 11l2-.5M14 2l1-.3" stroke="#9e8c6e" stroke-width=".35" opacity=".24"/></pattern>
 <pattern id="craft-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)"><path d="M0 0V5" stroke="#ae9c7f" stroke-width=".5" opacity=".28"/></pattern>
 </defs>`}

export function crossSection(id,value=1){
 const p=boundedProgress(value),depth=(id==='incise'?10:13)*Math.min(1,p*4),fill=Math.max(0,Math.min(1,(p-.33)/.56));
 let top='M35 220Q90 209 138 208Q172 205 206 209Q263 210 315 220',extra='';
 if(id==='paint'&&p>0)extra=`<path class="craft-section-pigment" d="M115 207Q${n(115+56*p)} ${n(207-6*p)} ${n(115+113*p)} ${n(207-3*p)}" stroke="#4f7e89" stroke-width="2.8" stroke-linecap="round" fill="none"/>`;
 if(id==='incise')top=`M35 220Q90 209 156 207L164 ${207+depth}Q169 ${210+depth} 175 ${207+depth}L182 207Q247 208 315 220`;
 if(id==='mould')top=`M35 220Q90 209 138 208C148 ${208-14*p} 194 ${208-21*p} 206 209Q263 210 315 220`;
 if(id==='inlay'){
  top=`M35 220Q90 209 138 208L142 ${208+depth}Q172 ${205+depth} 202 ${209+depth}L206 209Q263 210 315 220`;
  const offset=n(depth*(1-fill));
  if(fill>0)extra=`<path class="craft-section-fill" data-flush="${fill===1}" d="M138 ${208+offset}Q172 ${205+offset} 206 ${209+offset}L202 ${209+depth}Q172 ${205+depth} 142 ${208+depth}Z" fill="#f7f0dc" stroke="#bca98a" stroke-width=".65"/>`;
 }
 const outline=`${top}L315 238Q170 214 35 238Z`;
 return `<g class="craft-section" data-section="${id}" data-progress="${p}"><path d="${outline}" fill="url(#craft-edge)" stroke="#b3a084" stroke-width=".65"/><path d="${outline}" fill="url(#craft-hatch)"/><path d="${outline}" fill="url(#craft-grain)"/>${extra}<path class="craft-section-surface" d="${top}" fill="none" stroke="#aa9676" stroke-width=".85"/><path d="M27 220Q170 195 323 220" stroke="#6b8587" stroke-width=".55" stroke-dasharray="2 3" fill="none" opacity=".6"/>
 <path d="M84 224L68 246H44M174 ${id==='mould'?n(203-12*p):208}L247 177H326" fill="none" stroke="#9c947e" stroke-width=".65"/><circle cx="174" cy="${id==='mould'?n(203-12*p):208}" r="1.7" fill="#66838a"/><text class="craft-diagram-label" x="44" y="259">陶瓷胎体</text><text class="craft-diagram-label craft-diagram-note" x="327" y="170" text-anchor="end">${DEMOS[id].notes[stageAt(p)]}</text><text class="craft-diagram-letter" x="22" y="224">A</text><text class="craft-diagram-letter" x="326" y="224">A′</text></g>`;
}

export function surfaceStudy(id,value=1){
 const p=boundedProgress(value),fill=Math.max(0,Math.min(1,(p-.33)/.56));let decoration='';
 if(id==='paint')decoration=`<clipPath id="craft-leaf-reveal"><rect x="60" y="30" width="${n(265*p)}" height="240"/></clipPath><g clip-path="url(#craft-leaf-reveal)"><path d="${LEAF}" fill="#7fa2a4" opacity=".62"/><path d="${VEINS}" fill="none" stroke="#477786" stroke-width="1.4"/></g>`;
 if(id==='incise')decoration=`<path d="${LEAF} ${VEINS}" fill="none" stroke="#9c8565" stroke-width="1.65" pathLength="1" stroke-dasharray="${p} 1"/><path d="${LEAF} ${VEINS}" transform="translate(1.1 1.3)" fill="none" stroke="#fff5df" stroke-width=".75" pathLength="1" stroke-dasharray="${p} 1"/>`;
 if(id==='mould')decoration=`<g opacity="${Math.min(1,p*2.3)}"><path d="${LEAF}" transform="translate(${n(2*p)} ${n(4*p)})" fill="#9c8662" opacity=".32"/><path d="${LEAF}" fill="url(#craft-relief)" stroke="#f4ebd6" stroke-width="1.1"/><path d="${VEINS}" fill="none" stroke="#c1ab85" stroke-width="1.5"/><path d="${VEINS}" fill="none" stroke="#fff8e5" stroke-width=".5" transform="translate(-.8 -.8)"/></g>`;
 if(id==='inlay')decoration=`<path d="${LEAF}" fill="#a99475" opacity="${Math.min(1,p*4)}"/><clipPath id="craft-fill-reveal"><rect x="60" y="30" width="${n(265*fill)}" height="240"/></clipPath><g clip-path="url(#craft-fill-reveal)"><path d="${LEAF}" fill="#f7efdb" stroke="#c5b697" stroke-width=".65"/><path d="${VEINS}" fill="none" stroke="#b29e7c" stroke-width="1.2"/></g>`;
 return `<g class="craft-surface-study" data-progress="${p}" data-kind="${DEMOS[id].kind}">
 <path d="M34 96L141 162L327 114" fill="none" stroke="#d7cebc" stroke-width="10" opacity=".2"/>
 <path d="M34 87L137 150Q141 153 146 151V168Q141 171 136 168L34 105Z" fill="url(#craft-edge)" stroke="#baa789" stroke-width=".6"/>
 <path d="M146 151L327 103V120L146 168Z" fill="#cbbb9c" stroke="#ac9877" stroke-width=".6"/>
 <path d="${PLANE}" fill="url(#craft-clay)" stroke="#bda98b" stroke-width=".75"/><path d="${PLANE}" fill="url(#craft-grain)"/>
 <g transform="matrix(.62 -.16 .34 .24 8 79)">${decoration}</g>
 <path d="M88 66L253 126" fill="none" stroke="#64848b" stroke-width=".65" stroke-dasharray="2 3"/><text class="craft-diagram-letter" x="79" y="62">A</text><text class="craft-diagram-letter" x="258" y="132">A′</text>
 <path d="M238 93L287 51H328" fill="none" stroke="#a3947a" stroke-width=".6"/><circle cx="238" cy="93" r="1.6" fill="#64848b"/><text class="craft-diagram-label" x="328" y="44" text-anchor="end">${DEMOS[id].material}</text>
 ${crossSection(id,p)}</g>`;
}

// Small operation drawings sit on the process arc, rather than replacing the artwork.
export function processIcon(id,stage){
 const final=stage===2;
 const leaf='<path d="M20 43Q15 21 43 19Q41 40 20 43ZM17 47L43 19M23 38L22 29M28 32L36 33"/>';
 let drawing='';
 if(id==='paint')drawing=final?leaf:'<path d="M12 45Q31 38 51 45M20 39Q31 32 39 38"/><path d="M27 35L31 24L48 5Q50 3 52 5L36 28Z"/><path d="M27 35L31 24L36 28Z" fill="#78999e"/>';
 if(id==='incise')drawing=final?leaf:'<path d="M8 45Q29 39 53 45M20 39L27 35L32 38"/><path d="M27 35L37 21L48 5Q51 3 52 6L41 24Z"/><path d="M37 21L41 24"/>';
 if(id==='mould')drawing=final?leaf:`<path d="M${stage?5:12} 12H27V49H${stage?5:12}ZM${stage?38:32} 12H${stage?55:47}V49H${stage?38:32}Z"/><path d="M18 20Q12 29 23 40M41 20Q49 29 38 40"/>${stage?'<path d="M29 25Q25 35 33 43Q40 35 34 25Z"/>':''}`;
 if(id==='inlay')drawing=final?leaf:'<path d="M7 44Q29 39 54 44M20 40V47H38V40"/><path d="M31 35L36 22L49 7Q53 4 54 8L41 26Z"/>'+ (stage?'<path d="M25 43Q30 37 34 43V46H25Z" fill="#e8deca"/>':'');
 return `<g class="craft-operation-icon" fill="none" stroke="#54717a" stroke-width="1" stroke-linejoin="round" stroke-linecap="round">${drawing}</g>`;
}
