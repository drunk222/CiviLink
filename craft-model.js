// Technique matches come from catalogue fields. Knowledge routes are curated
// explanatory relationships, never inferred from photograph colours or counts.
export const CRAFT_SOURCES = [
 {name:'V&A · 陶瓷工艺词典',url:'https://www.vam.ac.uk/articles/a-z-of-ceramics'},
 {name:'阿什莫林博物馆 · 陶瓷装饰技术',url:'https://islamicceramics.ashmolean.org/Technology/decoration.htm'}
];
export const CRAFTS = [
 {id:'paint',name:'彩绘',word:'绘',english:'PAINT',color:'#356780',match:/\b(?:painted|painting)\b/i,tool:'毛笔 · 颜料',verb:'以笔为媒，让色线成画',image:'paint',scene:'paint-scene',
  how:'用笔或绘画工具把颜料施于器物表面；釉下、釉上和釉中彩的施彩位置与烧成安排不同。',
  fit:'适合以色彩与线条组织花卉、人物和山水，也能随器面自由安排构图。',
  condition:'颜料、釉层与烧成条件需要配合；仅有 painted 记载时，不进一步推断釉上或釉下。',examples:['14600','10854','58476']},
 {id:'incise',name:'刻划',word:'刻',english:'INCISE',color:'#a46647',match:/\b(?:incised|incising)\b/i,tool:'刻针 · 泥坯',verb:'以线入泥，在表面留痕',image:'incise',scene:'incise-scene',
  how:'以尖细工具在坯体或化妆土层上划出线条。线槽与周围表面的高低、色差共同呈现纹样。',
  fit:'适合用连续凹线组织枝叶、几何纹和细部肌理，保留手工运线的变化。',
  condition:'坯体状态、工具形状及后续覆盖层影响线痕；刻划与雕刻按原始字段分别处理。',examples:['12657','10780','12656']},
 {id:'mould',name:'模制',word:'模',english:'MOULD',color:'#638578',match:/\b(?:moulded|molded|moulding|molding)\b/i,tool:'模具 · 泥坯',verb:'借模成形，将形体重现',image:'mould',scene:'mould-scene',
  how:'借助模具获得器身、雕塑或局部部件的形状，再根据具体做法脱模、修整或拼接。',
  fit:'适合重复获得相近形体，也能制作立体人物、浮雕部件和需要组合的构件。',
  condition:'成形后仍可能有手工修整。馆藏只记 moulded 时，不把它自动解释成表面印花。',examples:['37456','12656','113723']},
 {id:'inlay',name:'镶嵌',word:'嵌',english:'INLAY',color:'#b59957',match:/\b(?:inlaid|inlay)\b/i,tool:'填泥工具 · 异色泥料',verb:'异色入槽，使纹样显现',image:'inlay',scene:'inlay',
  how:'本页示意泥料镶嵌：在凹入纹样中填入与坯体颜色不同的泥料，整理表面后形成图底对比。',
  fit:'适合用异色材料突出纹样边界，在器物表面组织清楚的图底关系。',
  condition:'不同地区与时期的镶嵌方法并不完全一致；材料与工序以单件馆藏说明为准。',examples:['10621','7968','5907','203']}
];
export const CRAFT_EFFECTS = [
 {id:'colour',name:'色线成画',sub:'以颜色组织画面',y:82},
 {id:'gesture',name:'自由运线',sub:'随手势改变走向',y:158},
 {id:'groove',name:'凹线肌理',sub:'线痕进入器表',y:234},
 {id:'repeat',name:'重复成形',sub:'借模重现形体',y:310},
 {id:'relief',name:'立体起伏',sub:'形体凸出表面',y:386},
 {id:'contrast',name:'异色嵌合',sub:'填料与坯体相衬',y:462}
];
export const CRAFT_USES = [
 {id:'picture',name:'花卉与绘景',sub:'色彩组织的画面',y:100},
 {id:'line',name:'线性纹饰',sub:'枝叶 · 几何 · 细线',y:190},
 {id:'series',name:'系列造型',sub:'相近形体的重复',y:280},
 {id:'sculpture',name:'立体装饰',sub:'人物 · 浮雕 · 构件',y:370},
 {id:'contrast-pattern',name:'双色纹样',sub:'清楚的图底对比',y:460}
];
export const CRAFT_ROUTES = [
 {craft:'paint',effect:'colour',use:'picture',why:'颜料提供色彩与线条，适合组织花卉、人物或山水画面。'},
 {craft:'paint',effect:'gesture',use:'line',why:'笔尖随手势运行，可以在弧形器面上组织连续线条。'},
 {craft:'incise',effect:'gesture',use:'line',why:'尖细工具沿手势划动，能够形成连续变化的线性纹饰。'},
 {craft:'incise',effect:'groove',use:'line',why:'刻线凹入表面，线槽和边缘形成可观察的纹理。'},
 {craft:'mould',effect:'repeat',use:'series',why:'同一模具能够反复获得相近形体，脱模后还可修整。'},
 {craft:'mould',effect:'relief',use:'sculpture',why:'模具能塑出立体细节，适用于人物或装饰部件的成形。'},
 {craft:'inlay',effect:'contrast',use:'contrast-pattern',why:'异色填料与坯体相衬，以图底色差显现纹样。'}
];
export function techniqueIds(row){
 const english=String(row.originalTechnique||'').split('|')[0];
 return CRAFTS.filter(c=>c.match.test(english)).map(c=>c.id);
}
export function craftYear(row){
 return Number.isFinite(row.start)&&Number.isFinite(row.end)?(row.start+row.end)/2:null;
}
export function craftRecords(rows){
 const seen=new Set();
 return rows.filter(x=>{if(seen.has(x.id))return false;seen.add(x.id);return true})
  .map(x=>({x,crafts:techniqueIds(x),year:craftYear(x)})).filter(r=>r.crafts.length);
}
export function withinCraftYears(record,range){
 return !range||(record.year!==null&&record.year>=range[0]&&record.year<=range[1]);
}
export function filterCraftRecords(records,{crafts=[],all=false,range=null,undated=false}={}){
 return records.filter(r=>(undated?r.year===null:withinCraftYears(r,range))&&
  (!crafts.length||(all?crafts.every(id=>r.crafts.includes(id)):crafts.some(id=>r.crafts.includes(id)))));
}
export function craftMatrix(records){
 return CRAFTS.map(a=>CRAFTS.map(b=>records.filter(r=>r.crafts.includes(a.id)&&r.crafts.includes(b.id)).length));
}
export function routesFor(kind,id){
 return CRAFT_ROUTES.filter(r=>!id||r[kind]===id);
}
