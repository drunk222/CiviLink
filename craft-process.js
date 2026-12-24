import {escapeHTML as h} from './lib.js';
import {CRAFTS} from './craft-model.js';

export const PROCESS_STAGES=[
 {id:'form',name:'制泥成形'},
 {id:'decorate',name:'纹样装饰'},
 {id:'fire',name:'施釉烧成'}
];
export const PROCESS_SCENES={
 form:[
  {image:'forming-prepare',title:'泥料制备',description:'将原料处理、筛分并与水调配，去除粗颗粒和杂质，使泥料细腻均匀。泥料的配方与含水量会影响可塑性，也关系到后续干燥和烧成时的收缩。'},
  {image:'forming-knead',title:'揉泥排气',description:'把泥料反复推压、折叠和揉合，使软硬与水分分布更加均匀，并减少夹入的空气。揉好的泥团应具有适当的可塑性，便于在转盘上连续拉伸和调整。'},
  {image:'forming-throw',title:'拉坯成形',description:'将泥团置于转盘中央，借助旋转逐渐开孔、提拉和收拢。双手从内外配合控制泥壁，依次调整瓶腹、肩部与瓶颈，使器形轮廓和壁厚逐渐稳定。'},
  {image:'forming-trim',title:'修坯定形',description:'待坯体适度干燥、达到适合修削的硬度后，将瓶坯倒置固定。用修坯刀削去底部余泥，整理圈足和厚薄，使器物获得更合理的支撑与重心。'}
 ],
 fire:[
  {image:'firing-glaze',title:'施釉',description:'以青花为例，先用钴料在坯体上绘出纹样，再施加透明釉。釉浆覆盖器表，干燥后形成生釉层；经过烧制，釉层才会呈现与施釉时不同的光泽和透明度。'},
  {image:'firing-load',title:'装窑',description:'将器物平稳放入耐火匣钵，再按窑内空间有序装载。匣钵帮助隔挡落灰及火焰的直接影响，装载时还需要考虑支撑、器物间距和受热条件。'},
  {image:'firing-kiln',title:'窑内烧制',description:'通过控制升温过程、烧制时间与窑内气氛，使坯体逐渐致密、釉料熔融。青花的呈色也受原料与烧成条件影响，图中剖视展示火膛、窑室和匣钵的关系。'},
  {image:'firing-finished',title:'冷却出窑',description:'烧制结束后，让窑内充分冷却，再取出器物进行检查。观察釉面是否完整、纹样呈色是否理想，并检查变形和裂纹，最终得到温润的青花成品。'}
 ]
};
export const DECORATION_STEPS={
 paint:[
  {title:'落笔施色',description:'用毛笔蘸取颜料，在器表确定纹样的位置与轮廓。笔尖、笔腹和含料量的变化，会让线条呈现不同的粗细与浓淡。'},
  {title:'运笔成纹',description:'顺着器物的曲面组织枝叶和花朵，通过勾线、填色与层次变化形成完整构图。连续的笔触与适当的留白共同表现纹样的节奏。'},
  {title:'完成画面',description:'图中以同一枚叶片呈现彩绘的结果：颜色与笔触组成图案。实际制作中，颜料的选择以及釉上、釉下的位置，会对应不同的施釉和烧制安排。'}
 ],
 incise:[
  {title:'刻针接触',description:'选择适合刻划的泥坯状态，用尖细工具确定纹样起点和走向。工具角度、下压力度与坯体软硬，会共同影响线痕的深浅和边缘。'},
  {title:'沿纹划线',description:'沿叶片轮廓与叶脉推动刻针，划去局部泥料。保持线条转折连贯，并根据纹样需要控制宽窄，让凹槽组成清楚的图案。'},
  {title:'留下凹槽',description:'完成后，线条低于周围坯面，沟槽边缘在光照下形成细微明暗。叶片内部仍保留原有表面，纹样主要由凹入的线痕表现。'}
 ],
 mould:[
  {title:'借模成形',description:'将适量泥料压入具有纹样的模具，使其贴合凹凸细节。压实程度与泥料状态会影响纹样是否清晰，也会影响后续脱模的完整性。'},
  {title:'分离脱模',description:'待泥料能够保持形状后，按模具结构逐步分离模具与泥坯。控制脱模方向，保护叶尖、叶脉和边缘等较细的部位。'},
  {title:'修整凸纹',description:'清理合模痕和多余泥料，修顺纹样边缘。这里展示同质泥料的浅浮雕效果，叶片与底面连成一体，通过凸起层次表现细节。'}
 ],
 inlay:[
  {title:'制出凹槽',description:'先在泥坯上刻出预定纹样，为填料留出空间。凹槽的边缘、深度与转折需要清楚，便于控制异色泥料进入的位置。'},
  {title:'填入异色泥',description:'将与坯体颜色不同的泥料填入凹槽并压实，使填料贴合槽壁。这里以乳白泥料与暖灰坯体形成对比，逐步显现叶片纹样。'},
  {title:'修平表面',description:'刮去多余填料，整理边缘，使嵌入部分与周围坯面基本齐平。完成的图案依靠材料色差显现，叶片与底面之间保留自然清楚的交界。'}
 ]
};
const asset=name=>`assets/crafts/${name}.png`;
const processAsset=name=>`assets/crafts/process/${name}.png`;
const leftOutline='M486 30Q580 3 691 28L694 64Q681 120 715 202Q744 313 729 500L702 1000L690 1457Q680 1480 598 1512Q453 1514 345 1478L340 1430Q315 1250 282 1050Q225 830 199 600Q175 475 191 402Q216 277 302 213Q358 170 439 140Q493 120 486 72Z';
const rightOutline='M317 35Q413 5 531 29L530 65Q535 113 612 151Q759 216 804 355Q835 460 808 620Q771 824 727 1025Q684 1226 650 1427L656 1480Q585 1535 436 1516L307 1481L304 1450L283 1050L273 650Q267 352 290 190Q319 123 317 66Z';

export function processVessel(stage,side='left'){
 const left=side==='left',id=`craft-vase-${side}`,outline=left?leftOutline:rightOutline;
 const zones=[
  'M150 0H760V520Q450 530 150 430Z',
  'M150 430Q450 530 760 520V1040Q450 1080 150 990Z',
  'M150 990Q450 1080 760 1040V1536H150Z'
 ];
 return `<svg class="craft-vase craft-vase-${side}" viewBox="${left?'150':'250'} 0 610 1536" role="${left?'group':'img'}" aria-label="${left?'点击半剖瓶的三个分区，切换制作工序':'青花成品半剖瓶，切面朝左'}">
 <defs><clipPath id="${id}"><path d="${outline}"/></clipPath></defs>
 <g clip-path="url(#${id})"><image href="${processAsset('vase-'+side)}" width="1024" height="1536" preserveAspectRatio="none"/>
 ${left?PROCESS_STAGES.map((s,i)=>`<g class="craft-vase-zone" data-craft-act="phase:${s.id}" role="button" tabindex="0" aria-label="${s.name}" aria-pressed="${s.id===stage}"><path class="craft-vase-hit" d="${zones[i]}"/><title>${s.name} · 点击查看制作流程</title></g>`).join(''):''}</g></svg>`;
}

function sceneGrid(phase){
 return `<div class="craft-scene-grid">${PROCESS_SCENES[phase].map((s,i)=>`<article class="craft-scene">
 <div class="craft-scene-art"><img src="${processAsset(s.image)}" alt="${h(s.title)}制作示意" decoding="async"/></div>
 <h3 class="craft-scene-caption"><span class="craft-scene-index">0${i+1}</span><strong>${s.title}</strong></h3>
 <p class="craft-step-description">${s.description}</p></article>`).join('')}</div>`;
}

function decoration(c){
 return `<div class="craft-decoration">
 <div class="craft-technique-tabs" aria-label="选择装饰工艺">${CRAFTS.map(k=>`<button class="craft-tool" data-craft-act="craft:${k.id}" aria-pressed="${k.id===c.id}"><img src="${asset(k.image)}" alt=""/><span>${k.name}</span></button>`).join('')}</div>
 <div class="craft-decoration-flow" aria-label="${c.name}制作步骤">
 ${DECORATION_STEPS[c.id].map((s,i)=>`<article class="craft-step"><div class="craft-operation-art"><img src="${asset(i===0?c.image:i===1?c.scene:'craft-leaf-'+c.id)}" alt="${h(c.name+'：'+s.title)}"/></div><h3 class="craft-step-caption"><span>0${i+1}</span><strong>${s.title}</strong></h3><p class="craft-step-description">${s.description}</p></article>`).join('')}
 </div></div>`;
}

export function craftProcess(c,{phase='decorate'}={}){
 const stage=PROCESS_STAGES.find(s=>s.id===phase)||PROCESS_STAGES[1];
 return `<div class="craft-process-spread" data-phase="${stage.id}">
 <aside class="craft-vessel-column craft-vessel-source"><div class="craft-vessel-body">${processVessel(stage.id)}<div class="craft-phase-labels">${PROCESS_STAGES.map((s,i)=>`<button data-craft-act="phase:${s.id}" aria-pressed="${s.id===stage.id}"><span>${String.fromCharCode(65+i)}</span><strong>${s.name}</strong></button>`).join('')}</div></div></aside>
 <div class="craft-process-center"><div class="craft-process-content" id="craft-current-process" aria-label="${stage.name}制作过程">${stage.id==='decorate'?decoration(c):sceneGrid(stage.id)}</div></div>
 <aside class="craft-vessel-column craft-vessel-result"><div class="craft-vessel-body">${processVessel(stage.id,'right')}</div></aside></div>`;
}
