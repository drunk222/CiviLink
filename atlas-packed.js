// Equal-size thumbnails keep every record's visual weight consistent.
// Shelves preserve the category order; candidate shelf widths are fitted to the
// available aspect ratio so small groups can share a row, like an archive map.
export function packedAtlas(groups,{aspect=1.3,tileWidth=48,tileHeight=62,gap=1.4,groupGap=106,header=48,minWidth=196}={}){
  const blocks=groups.filter(group=>group.items.length).map(group=>{
    const columns=Math.max(1,Math.min(group.items.length,Math.ceil(Math.sqrt(group.items.length*1.65))));
    const rows=Math.ceil(group.items.length/columns);
    return {...group,columns,rows,width:Math.max(minWidth,columns*(tileWidth+gap)-gap),height:header+rows*(tileHeight+gap)-gap};
  });
  if(!blocks.length)return {cards:[],bands:[],width:1,height:1,count:0,packed:true};
  const largest=Math.max(...blocks.map(block=>block.width)),area=blocks.reduce((sum,block)=>sum+(block.width+groupGap)*(block.height+groupGap),0);
  const ideal=Math.max(largest,Math.sqrt(area*aspect));
  let best;
  for(let step=0;step<=30;step++){
    const limit=Math.max(largest,ideal*(.6+step*.055));let x=0,y=0,rowHeight=0,width=0;
    const positioned=[];
    for(const block of blocks){
      if(x&&x+block.width>limit){y+=rowHeight+groupGap;x=0;rowHeight=0;}
      positioned.push({...block,x,y});width=Math.max(width,x+block.width);x+=block.width+groupGap;rowHeight=Math.max(rowHeight,block.height);
    }
    const height=y+rowHeight,score=Math.min(aspect/width,1/height);
    if(!best||score>best.score)best={positioned,width,height,score};
  }
  const cards=[],bands=[];let index=0;
  for(const block of best.positioned){
    const firstIndex=index;
    for(const [local,item] of block.items.entries())cards.push({id:item.id,item,index:index++,x:block.x+local%block.columns*(tileWidth+gap),y:block.y+header+Math.floor(local/block.columns)*(tileHeight+gap),width:tileWidth,height:tileHeight,opacity:1});
    bands.push({key:block.key,label:block.label,shortLabel:block.kind==='year'?block.label.replace('公元前','前').replace(/年$/,''):block.label,count:block.items.length,x:block.x,y:block.y,width:block.width,height:block.height,firstIndex,lastIndex:index-1});
  }
  return {packed:true,count:index,cards,bands,width:best.width,height:best.height,headerHeight:header};
}
export function visiblePackedCards(cards,camera,width,height,margin=0){
  const left=(-camera.x-margin)/camera.scale,right=(width-camera.x+margin)/camera.scale,top=(-camera.y-margin)/camera.scale,bottom=(height-camera.y+margin)/camera.scale;
  return cards.filter(card=>(card.opacity??1)>.001&&card.x+card.width>=left&&card.x<=right&&card.y+card.height>=top&&card.y<=bottom);
}

// Leave a fixed amount of screen space for readable captions below the images.
export function comparisonAtlas(items,frame){
  const tileWidth=240,tileHeight=280,gap=64,captionHeight=120;
  const width=Math.max(1,items.length*tileWidth+Math.max(0,items.length-1)*gap);
  const scale=Math.max(.05,Math.min(frame.width/width,Math.max(30,frame.height-captionHeight)/tileHeight));
  return {packed:true,count:items.length,cards:items.map((item,index)=>({id:item.id,item,index,x:index*(tileWidth+gap),y:0,width:tileWidth,height:tileHeight,opacity:1})),bands:[],width,height:tileHeight+captionHeight/scale,headerHeight:0};
}
