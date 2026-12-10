const mix=(a,b,t)=>a+(b-a)*t;
export const atlasEase=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;

// Screen snapshots are converted into the destination camera's world space.
// A pan or zoom can therefore continue while the image arrangement is moving.
export function createAtlasMotion(before,after,camera,start,duration=1050){
  const previous=new Map(before.map(card=>[card.id,card])),next=new Map(after.map(card=>[card.id,card]));
  const entries=[];
  for(const [id,card] of next){
    const old=previous.get(id);
    const from=old?{...old,x:(old.x-camera.x)/camera.scale,y:(old.y-camera.y)/camera.scale,width:old.width/camera.scale,height:old.height/camera.scale}:
      {...card,x:card.x+card.width*.15,y:card.y+card.height*.15,width:card.width*.7,height:card.height*.7,opacity:0};
    entries.push({id,item:card.item,index:card.index,from,to:{...card,opacity:1}});
  }
  for(const [id,old] of previous){
    if(next.has(id))continue;
    const from={...old,x:(old.x-camera.x)/camera.scale,y:(old.y-camera.y)/camera.scale,width:old.width/camera.scale,height:old.height/camera.scale};
    entries.push({id,item:old.item,index:-1,from,to:{...from,x:from.x+from.width*.15,y:from.y+from.height*.15,width:from.width*.7,height:from.height*.7,opacity:0}});
  }
  return {entries,start,duration};
}
export function sampleAtlasMotion(motion,now){
  const progress=motion.duration?Math.max(0,Math.min(1,(now-motion.start)/motion.duration)):1,t=atlasEase(progress);
  return {progress,cards:motion.entries.map(({id,item,index,from,to})=>({id,item,index,x:mix(from.x,to.x,t),y:mix(from.y,to.y,t),width:mix(from.width,to.width,t),height:mix(from.height,to.height,t),opacity:mix(from.opacity??1,to.opacity??1,t)}))};
}
export function atlasScreenCards(cards,camera){
  return cards.map(card=>({...card,x:camera.x+card.x*camera.scale,y:camera.y+card.y*camera.scale,width:card.width*camera.scale,height:card.height*camera.scale}));
}
export function hitAtlasCards(cards,camera,x,y){
  const wx=(x-camera.x)/camera.scale,wy=(y-camera.y)/camera.scale;
  for(let i=cards.length-1;i>=0;i--){const card=cards[i];if(card.index>=0&&(card.opacity??1)>.15&&wx>=card.x&&wx<=card.x+card.width&&wy>=card.y&&wy<=card.y+card.height)return card.index;}
  return -1;
}
