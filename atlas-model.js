// Specific subjects precede the general flower label. Each record occupies one tile.
import {TAGS} from './viz-lib.js';
export const ATLAS_MOTIFS=[...new Set(['葡萄','莲花','龙凤','鸟禽','人物','海浪','几何',...TAGS])];
export const ATLAS_COLORS=['红','橙','黄','绿','青','蓝','紫','玫红','素色','色彩待计算'];
export const primaryMotif=item=>ATLAS_MOTIFS.find(m=>item.motifs?.includes(m))||'未识别纹样';
export function colorGroup(color){
  if(!color)return '色彩待计算';
  if(color.saturation<.18)return '素色';
  return ATLAS_COLORS[Math.floor(((color.hue+22.5)%360)/45)];
}
export function orderAtlas(items,tiles,mode='color'){
  const motifRank=item=>{const n=ATLAS_MOTIFS.indexOf(primaryMotif(item));return n<0?ATLAS_MOTIFS.length:n;};
  const colorCompare=(a,b)=>{
    const x=tiles[a.id],y=tiles[b.id];if(!x||!y)return Number(!x)-Number(!y);
    const gx=ATLAS_COLORS.indexOf(colorGroup(x)),gy=ATLAS_COLORS.indexOf(colorGroup(y));
    return gx-gy||(gx<8?Math.floor(((x.hue+22.5)%360)/10)-Math.floor(((y.hue+22.5)%360)/10):0)||x.lightness-y.lightness||x.hue-y.hue;
  };
  return [...items].sort((a,b)=>(mode==='motif'?motifRank(a)-motifRank(b):0)||colorCompare(a,b)||a.id.localeCompare(b.id));
}
export function atlasGroups(items,tiles,mode){
  const groups=new Map();items.forEach((x,index)=>{const label=mode==='motif'?primaryMotif(x):colorGroup(tiles[x.id]);if(!groups.has(label))groups.set(label,{label,index,count:0});groups.get(label).count++;});
  return [...groups.values()];
}
export function atlasLayout(count,columns=80,tile=64){
  columns=Math.min(columns,Math.max(1,count));const rows=Math.ceil(count/columns);
  return {count,columns,rows,tile,width:columns*tile,height:rows*tile};
}
export function hitAtlas(layout,camera,x,y){
  const wx=(x-camera.x)/camera.scale,wy=(y-camera.y)/camera.scale;
  if(wx<0||wy<0||wx>=layout.width||wy>=layout.height)return -1;
  const index=Math.floor(wy/layout.tile)*layout.columns+Math.floor(wx/layout.tile);
  return index<layout.count?index:-1;
}
export function zoomAt(camera,scale,x,y){return {scale,x:x-(x-camera.x)*scale/camera.scale,y:y-(y-camera.y)*scale/camera.scale};}
export function fitAtlas(layout,width,height,padding=12){
  const scale=Math.max(.001,Math.min((width-padding*2)/layout.width,(height-padding*2)/Math.max(1,layout.height)));
  return {scale,x:(width-layout.width*scale)/2,y:(height-layout.height*scale)/2};
}
export function atlasMatches(item,{query='',motif='',material='',museum=''}={}){
  const q=query.trim().toLowerCase();
  return (!q||[item.title,item.originalTitle,item.id,item.mainId,item.accession,item.museum,item.motifs].join(' ').toLowerCase().includes(q))&&(!motif||(motif==='未识别纹样'?!item.motifs?.length:item.motifs?.includes(motif)))&&(!material||item.material===material)&&(!museum||item.museum===museum);
}
export function findAtlas(items,query){
  const q=query.trim().toLowerCase();if(!q)return [];
  const exact=items.filter(x=>String(x.mainId).toLowerCase()===q||x.id.toLowerCase()===q);
  return exact.length?exact:items.filter(x=>atlasMatches(x,{query:q}));
}

// A finite, balanced wall: every record has one stable position. Only intersecting
// columns and cards need to be painted when the camera moves.
export function masonryAtlas(items,{columns=Math.ceil(Math.sqrt(items.length)),width=280,gap=28}={}){
  columns=Math.max(1,Math.min(columns,items.length||1));
  const stacks=Array.from({length:columns},()=>[]),bottoms=Array(columns).fill(0),cards=[];
  for(const [index,item] of items.entries()){
    const column=bottoms.indexOf(Math.min(...bottoms)),photo=item.images?.[0];
    const ratio=photo?.width>0&&photo?.height>0?photo.width/photo.height:1;
    const height=width/Math.max(.48,Math.min(2.4,ratio));
    const card={index,column,x:column*(width+gap),y:bottoms[column],width,height};
    cards.push(card);stacks[column].push(card);bottoms[column]+=height+gap;
  }
  return {count:items.length,columns,stacks,cards,gap,columnWidth:width,width:columns*(width+gap)-gap,height:Math.max(0,...bottoms)- (items.length?gap:0)};
}
export function visibleAtlasCards(layout,camera,width,height,margin=0){
  const left=(-camera.x-margin)/camera.scale,right=(width-camera.x+margin)/camera.scale;
  const top=(-camera.y-margin)/camera.scale,bottom=(height-camera.y+margin)/camera.scale;
  const first=Math.max(0,Math.floor(left/(layout.columnWidth+layout.gap)));
  const last=Math.min(layout.columns-1,Math.floor(right/(layout.columnWidth+layout.gap))),visible=[];
  for(let col=first;col<=last;col++){
    if(col*(layout.columnWidth+layout.gap)+layout.columnWidth<left)continue;
    const stack=layout.stacks[col];let lo=0,hi=stack.length;
    while(lo<hi){const mid=(lo+hi)>>1;if(stack[mid].y+stack[mid].height<top)lo=mid+1;else hi=mid;}
    for(let i=lo;i<stack.length&&stack[i].y<bottom;i++)visible.push(stack[i]);
  }
  return visible;
}
export function hitMasonryAtlas(layout,camera,x,y){
  const wx=(x-camera.x)/camera.scale,wy=(y-camera.y)/camera.scale;
  if(wx<0||wy<0||wx>=layout.width||wy>=layout.height)return -1;
  const column=Math.floor(wx/(layout.columnWidth+layout.gap));
  if(wx-column*(layout.columnWidth+layout.gap)>layout.columnWidth)return -1;
  const stack=layout.stacks[column];let lo=0,hi=stack.length;
  while(lo<hi){const mid=(lo+hi)>>1;if(stack[mid].y+stack[mid].height<wy)lo=mid+1;else hi=mid;}
  const card=stack[lo];return card&&wy>=card.y&&wy<=card.y+card.height?card.index:-1;
}

export const atlasHasDate=item=>Number.isFinite(item.start)&&Number.isFinite(item.end);
export const atlasMuseumLabel=name=>({'the V&A':'V&A 博物馆','北京故宫博物院（故宫专题）':'北京故宫博物院'}[name]||name||'馆藏未标注');
export function atlasPeriodLabel(from,to=from+99){
  if(to<0)return `公元前${Math.abs(from)}—${Math.abs(to)}年`;
  if(from<0)return `公元前${Math.abs(from)}—公元${to}年`;
  return `${from}—${to}年`;
}
export function atlasCollectionMatches(item,{museum='',from=null,to=null,undated=false}={}){
  if(museum&&(item.museum||'unknown')!==museum)return false;
  if(undated)return !atlasHasDate(item);
  if(from===null&&to===null)return true;
  return atlasHasDate(item)&&(from===null||Math.max(item.start,item.end)>=from)&&(to===null||Math.min(item.start,item.end)<=to);
}
export function atlasCollectionGroups(items,by='year'){
  const groups=new Map();
  for(const item of items){
    const period=atlasHasDate(item)?Math.floor(Math.min(item.start,item.end)/100)*100:null;
    const key=by==='museum'?(item.museum||'unknown'):period===null?'unknown':String(period);
    if(!groups.has(key))groups.set(key,{key,kind:by,label:by==='museum'?atlasMuseumLabel(item.museum):period===null?'年代未知':atlasPeriodLabel(period),from:period,to:period===null?null:period+99,items:[]});
    groups.get(key).items.push(item);
  }
  const ordered=[...groups.values()].sort((a,b)=>by==='museum'?b.items.length-a.items.length||a.label.localeCompare(b.label,'zh'):a.from===null?(b.from===null?0:1):b.from===null?-1:a.from-b.from);
  for(const group of ordered)group.items.sort((a,b)=>Number(!atlasHasDate(a))-Number(!atlasHasDate(b))||(a.start??0)-(b.start??0)||(a.end??0)-(b.end??0)||a.id.localeCompare(b.id));
  return ordered;
}
export function groupedMasonryAtlas(groups,{columns=Math.min(18,Math.ceil(Math.sqrt(groups.reduce((sum,group)=>sum+group.items.length,0)))),width=240,gap=24,headerHeight=76,groupGap=52}={}){
  columns=Math.max(1,columns);const cards=[],stacks=Array.from({length:columns},()=>[]),bands=[];
  let y=0,index=0;
  for(const group of groups){
    const local=masonryAtlas(group.items,{columns,width,gap}),offset=Math.floor((columns-local.columns)/2);
    const firstIndex=index;
    for(const card of local.cards){
      const placed={...card,index:index++,column:card.column+offset,x:card.x+offset*(width+gap),y:card.y+y+headerHeight};
      cards.push(placed);stacks[placed.column].push(placed);
    }
    bands.push({key:group.key,label:group.label,count:group.items.length,y,height:local.height+headerHeight,firstIndex,lastIndex:index-1});
    y+=local.height+headerHeight+groupGap;
  }
  return {count:index,columns,cards,stacks,bands,headerHeight,columnWidth:width,gap,width:columns*(width+gap)-gap,height:Math.max(0,y-(groups.length?groupGap:0))};
}
