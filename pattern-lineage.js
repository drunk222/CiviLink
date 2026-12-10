// Curated decoration relationships, supported by the three Met object records.
// A ribbon is one documented decoration-to-object relationship, not a journey
// or an image-similarity score. Equal-width ribbons have the same unit.
export const PATTERN_RELATIONS=[
  {origin:'china',motif:'grapes',object:'met-451841',part:0},
  {origin:'china',motif:'flowers',object:'met-451841',part:1},
  {origin:'china',motif:'waves',object:'met-451841',part:2},
  {origin:'china',motif:'waves',object:'met-453599',part:2},
  {origin:'china',motif:'lotus',object:'met-453324',part:1},
  {origin:'local',motif:'garden',object:'met-453599',part:1},
  {origin:'local',motif:'geometry',object:'met-453324',part:0}
];
export const LINEAGE_MOTIFS=[
  {id:'grapes',label:'葡萄',origin:'china',sentence:'葡萄留在盘心，枝叶在新的器物上舒展。',detail:'明代青花的葡萄设计，在伊兹尼克被重新描绘。',y:80},
  {id:'flowers',label:'花枝',origin:'china',sentence:'一圈花枝，围起相似的装饰节奏。',detail:'盘壁花枝延续明代青花的设计线索，与盘心葡萄共同组织画面。',y:180},
  {id:'waves',label:'海浪',origin:'china',sentence:'同样的海浪，在不同的盘沿起伏。',detail:'海浪与山石成为共同的边饰，在两件盘中呈现不同的描绘。',y:285},
  {id:'lotus',label:'莲瓣',origin:'china',sentence:'莲瓣从植物的形，展开为几何的序。',detail:'中国灵感的莲瓣被风格化，层叠成向外放射的构图。',y:405},
  {id:'garden',label:'当地花卉',origin:'local',sentence:'熟悉的盘沿之内，长出新的花卉。',detail:'郁金香与风信子加入盘面，成为当地花卉风格的表达。',y:525},
  {id:'geometry',label:'几何秩序',origin:'local',sentence:'借来的莲瓣，在放射的秩序中重生。',detail:'重复、对称与放射构图，让植物灵感拥有新的面貌。',y:625}
];
export function lineageLayout(relations=PATTERN_RELATIONS){
  const thickness=20,originOffsets={china:0,local:0},motifOffsets={},objectOffsets={};
  const originY={china:160,local:541},objectY={'met-451841':126,'met-453599':342,'met-453324':554};
  return relations.map(edge=>{
    const motif=LINEAGE_MOTIFS.find(m=>m.id===edge.motif);
    if(!motif)throw new Error('Unknown motif '+edge.motif);
    const n=relations.filter(e=>e.motif===edge.motif).length;
    const from=originY[edge.origin]+(originOffsets[edge.origin]++)*thickness;
    const middle=motif.y-n*thickness/2+(motifOffsets[edge.motif]||0)*thickness;motifOffsets[edge.motif]=(motifOffsets[edge.motif]||0)+1;
    const to=objectY[edge.object]+(objectOffsets[edge.object]||0)*thickness;objectOffsets[edge.object]=(objectOffsets[edge.object]||0)+1;
    return {...edge,from,middle,to,thickness};
  });
}
export function ribbonPath(x1,y1,x2,y2,width){const c=(x2-x1)*.52;return `M${x1},${y1}C${x1+c},${y1} ${x2-c},${y2} ${x2},${y2}L${x2},${y2+width}C${x2-c},${y2+width} ${x1+c},${y1+width} ${x1},${y1+width}Z`;}
