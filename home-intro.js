import {atlasSprites} from './atlas-sprites.js';
export function introMarkup(count){
  return `<section class="intro26" aria-labelledby="intro26-title">
    <a class="intro26-brand" href="#home" aria-label="万象同纹首页"><svg viewBox="0 0 70 40" aria-hidden="true"><path d="M5 33Q24 23 35 5Q46 23 65 33M10 33Q26 29 35 19Q44 29 60 33M18 34H52"/></svg><span>万象同纹</span></a>
    <div class="intro26-stage"><canvas class="intro26-canvas" role="img" aria-label="全部文物图片沿无限符号流动，鼠标附近的一组图片随距离平滑放大。"></canvas></div>
    <h1 id="intro26-title" class="intro26-title"><span class="intro-label-left">万象</span><span class="intro-label-right">同纹</span></h1>
    <button class="intro26-motion" data-intro-motion aria-label="暂停图片动画" aria-pressed="false"><span aria-hidden="true">Ⅱ</span></button>
    <div class="intro26-bottom"><a class="intro26-enter" href="#atlas"><svg viewBox="0 0 40 60" aria-hidden="true"><path d="M20 2V52M7 38Q20 40 20 54Q20 40 33 38"/></svg><span>每一件器物，都是一次相遇。</span><small>展开万象图卷 <span aria-hidden="true">↗</span></small></a></div>
    <span class="intro26-edition">CHINAVIS · 2026</span><span class="intro26-count">${count.toLocaleString()} IMAGES, ONE SHARED STORY.</span>
    <p class="intro26-status" role="status">正在让文物相遇…</p>
  </section>`;
}

// One closed, arc-length sampled curve: the two loops share a continuous crossing.
const infinityPath=(()=>{
  const points=[];let length=0,previous;
  for(let i=0;i<=1800;i++){
    const angle=i/1800*Math.PI*2,p={x:780+690*Math.cos(angle),y:450+310*Math.sin(2*angle),depth:(Math.sin(angle)+1)/2};
    if(previous)length+=Math.hypot(p.x-previous.x,p.y-previous.y);
    points.push({...p,d:length});previous=p;
  }
  return {points,length};
})();
export function infinityPointAt(t){
  const path=infinityPath,d=Math.max(0,Math.min(1,t))*path.length;let lo=0,hi=path.points.length-1;
  while(lo<hi){const mid=(lo+hi)>>1;if(path.points[mid].d<d)lo=mid+1;else hi=mid;}
  const b=path.points[lo],a=path.points[Math.max(0,lo-1)],f=(d-a.d)/(b.d-a.d||1);
  return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,depth:a.depth+(b.depth-a.depth)*f};
}
export function introLayout(width,height){
  const mobile=width<700;
  const scale=Math.max(.01,Math.min((width-(mobile?30:100))/1560,(height-(mobile?250:190))/760));
  const ox=(width-1560*scale)/2,oy=height*.49-450*scale;
  return {mobile,scale,ox,oy,left:ox+435*scale,right:ox+1125*scale,centerY:oy+450*scale};
}
export function introHoverInfluence(distance,radius){
  const t=Math.max(0,Math.min(1,distance/Math.max(radius,.001)));
  return 1-t*t*(3-2*t);
}
export function smoothIntroHover(current,target,delta){
  return current+(target-current)*(1-Math.exp(-Math.max(0,delta)/.3));
}
const random=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v);};

export class HomeIntro{
  constructor(root,items,options={}){
    this.root=root;this.items=items;this.canvas=root.querySelector('canvas');this.ctx=this.canvas.getContext('2d');
    this.abort=new AbortController();this.pointer={x:0,y:0};this.camera={x:0,y:0};this.elapsed=options.settled?Math.max(3,options.elapsed||0):(options.elapsed||0);this.last=0;this.dead=false;this.paused=!!options.paused;this.cards=[];
    this.hoverPointer={x:0,y:0,active:false};this.hoverWeights=new Float32Array(560);this.previewImages=new Map();this.previewQueue=[];this.activePreviews=0;
    this.reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');this.still=!!this.reduced?.matches;
    const on=(el,event,handler)=>el.addEventListener(event,handler,{signal:this.abort.signal});
    on(root,'pointermove',e=>{
      const box=root.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
      this.pointer={x:x/box.width-.5,y:y/box.height-.5};
      if(e.target===this.canvas&&e.pointerType!=='touch')this.hoverPointer={x,y,active:true};else this.releaseHover();
      this.requestDraw();
    });
    on(root,'pointerleave',()=>{this.pointer={x:0,y:0};this.releaseHover();});
    on(root,'pointercancel',()=>this.releaseHover());
    on(document,'visibilitychange',()=>{this.last=0;if(document.hidden){cancelAnimationFrame(this.frame);this.frame=0;}else this.requestDraw();});
    this.motion=root.querySelector('[data-intro-motion]');
    this.syncMotion();
    on(this.motion,'click',()=>{if(this.still){this.still=false;this.paused=false;}else this.paused=!this.paused;this.syncMotion();this.last=0;this.requestDraw();});
    this.onReduced=()=>{this.still=!!this.reduced.matches;this.syncMotion();this.requestDraw();};this.reduced?.addEventListener?.('change',this.onReduced);
    this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(root);this.resize();this.ready=this.load();
  }
  syncMotion(){const stopped=this.paused||this.still;this.motion.setAttribute('aria-pressed',String(stopped));this.motion.setAttribute('aria-label',stopped?'播放图片动画':'暂停图片动画');this.motion.firstElementChild.textContent=stopped?'▷':'Ⅱ';}
  async load(){
    const status=this.root.querySelector('[role="status"]');
    try{
      const {manifest,sheets}=await atlasSprites();if(sheets.some(image=>!image))throw Error('sheet');
      if(this.dead)return;
      this.sheets=sheets;this.manifest=manifest;this.tiles=this.items.map(x=>manifest.tiles[x.id]?{...manifest.tiles[x.id],id:x.id,preview:x.thumbnail||manifest.tiles[x.id].source}:null).filter(Boolean);
      if(!this.tiles.length)throw Error('empty');
      // Every record participates. A moving window renders the ribbon, rather than
      // downloading thousands of individual files or drawing hidden overlapping cards.
      this.canvas.dataset.totalImages=String(this.tiles.length);this.canvas.dataset.shape='infinity';this.canvas.dataset.ready='true';
      status.hidden=true;this.requestDraw();
    }catch(e){if(this.dead)return;status.textContent='图片暂未展开，仍可进入万象图卷。';this.canvas.dataset.ready='error';}
  }
  resize(){
    const box=this.root.getBoundingClientRect();this.width=box.width;this.height=box.height;const ratio=Math.min(globalThis.devicePixelRatio||1,2);
    this.canvas.width=Math.round(this.width*ratio);this.canvas.height=Math.round(this.height*ratio);this.ctx?.setTransform(ratio,0,0,ratio,0,0);
    const layout=introLayout(this.width,this.height);
    this.root.style.setProperty('--intro-left-x',`${layout.left}px`);this.root.style.setProperty('--intro-right-x',`${layout.right}px`);this.root.style.setProperty('--intro-center-y',`${layout.centerY}px`);
    this.hoverPointer.active=false;this.hoverWeights.fill(0);this.canvas.dataset.hoveredImages='0';this.requestDraw();
  }
  queuePreview(tile){
    const src=tile.preview;
    if(!src||this.previewImages.has(src)||this.previewQueue.length>=8)return;
    const entry={image:null,ready:false,pending:true};this.previewImages.set(src,entry);this.previewQueue.push({src,entry});
    if(this.previewImages.size>64){const oldest=[...this.previewImages].find(([,value])=>!value.pending);if(oldest)this.previewImages.delete(oldest[0]);}
    this.loadPreviews();
  }
  loadPreviews(){
    if(this.dead)return;
    while(this.activePreviews<2&&this.previewQueue.length){
      const {src,entry}=this.previewQueue.shift(),image=new Image();entry.image=image;this.activePreviews++;
      const done=ready=>{entry.pending=false;entry.ready=ready;this.activePreviews--;if(!this.dead){this.requestDraw();this.loadPreviews();}};
      image.onload=()=>done(true);image.onerror=()=>done(false);image.decoding='async';image.src=src;
    }
  }
  releaseHover(){this.hoverPointer.active=false;this.requestDraw();}
  paintCard(card,side=card.side,preview=null){
    const ctx=this.ctx,tile=card.tile,columns=this.manifest.sheetColumns,tileSize=this.manifest.tileSize;
    if(preview?.ready){const image=preview.image,crop=Math.min(image.naturalWidth,image.naturalHeight);ctx.drawImage(image,(image.naturalWidth-crop)/2,(image.naturalHeight-crop)/2,crop,crop,card.x-side/2,card.y-side/2,side,side);}
    else if(this.sheets[tile.sheet])ctx.drawImage(this.sheets[tile.sheet],(tile.slot%columns)*tileSize,Math.floor(tile.slot/columns)*tileSize,tileSize,tileSize,card.x-side/2,card.y-side/2,side,side);
  }
  requestDraw(){if(!this.dead&&!this.frame&&!document.hidden)this.frame=requestAnimationFrame(t=>this.draw(t));}
  draw(now){
    this.frame=0;if(this.dead||!this.tiles)return;
    const animated=!this.paused&&!this.still;
    const delta=this.last?Math.max(0,Math.min((now-this.last)/1000,.1)):1/60;
    if(animated)this.elapsed+=delta;this.last=now;
    const ctx=this.ctx,w=this.width,ht=this.height;ctx.clearRect(0,0,w,ht);
    const {mobile,scale,ox,oy}=introLayout(w,ht);
    const parallax=this.reduced?.matches?0:1;
    this.camera.x+=(this.pointer.x*14*parallax-this.camera.x)*.055;this.camera.y+=(this.pointer.y*10*parallax-this.camera.y)*.055;
    const reveal=this.still?1:Math.min(1,this.elapsed/2.6),ease=1-(1-reveal)**4;
    const count=mobile?330:560,images=this.tiles.length,cards=[];
    // Use the actual loop height rather than the surrounding blank stage so the
    // reference's distance field stays proportional to this infinity layout.
    const ribbonHeight=620*scale,hoverRadius=ribbonHeight*.15,hoverSize=Math.min(200,ribbonHeight*.4);
    let hoverMoving=false,hovered=0;
    for(let i=0;i<count;i++){
      const raw=i/count+this.elapsed*.012,t=raw%1,p=infinityPointAt(t);
      const depth=p.depth;
      const size=(10+depth**2*43)*(mobile?1.5:1),jitter=(random(i+5)-.5)*(12+depth*24);
      const startX=(random(i+10)-.5)*1700,startY=(random(i+22)-.5)*1050;
      const x=p.x+jitter+startX*(1-ease),y=p.y+(random(i+7)-.5)*24+startY*(1-ease);
      const index=(Math.floor(i*images/count)+Math.floor(raw)*(count+1))%images;
      const screenX=ox+x*scale+this.camera.x*depth,screenY=oy+y*scale+this.camera.y*depth,side=size*scale;
      const target=this.hoverPointer.active?introHoverInfluence(Math.hypot(screenX-this.hoverPointer.x,screenY-this.hoverPointer.y),hoverRadius):0;
      let influence=this.reduced?.matches?target:smoothIntroHover(this.hoverWeights[i],target,delta);
      if(Math.abs(influence-target)<.0005)influence=target;else hoverMoving=true;
      this.hoverWeights[i]=influence;if(influence>.05)hovered++;
      const card={key:i,x:screenX,y:screenY,side,drawSide:side+(hoverSize-side)*influence,influence,depth,tile:this.tiles[index],alpha:(.3+depth*.7)*Math.min(reveal*3,1)};
      cards.push(card);if(influence>.45&&card.drawSide>80)this.queuePreview(card.tile);
    }
    cards.sort((a,b)=>a.depth-b.depth);
    this.cards=cards;
    // Preserve normal ribbon depth; lift the enlarged group together, smallest first.
    const highlights=[];
    for(const card of cards){if(card.drawSide>=hoverSize*.7)highlights.push(card);else{ctx.globalAlpha=card.alpha;this.paintCard(card,card.drawSide,this.previewImages.get(card.tile.preview));}}
    highlights.sort((a,b)=>a.drawSide-b.drawSide||a.key-b.key);
    for(const card of highlights){ctx.globalAlpha=card.alpha;this.paintCard(card,card.drawSide,this.previewImages.get(card.tile.preview));}
    ctx.globalAlpha=1;this.canvas.dataset.renderedImages=String(cards.length);this.canvas.dataset.hoveredImages=String(hovered);
    const cameraMoving=Math.abs(this.camera.x-this.pointer.x*14*parallax)+Math.abs(this.camera.y-this.pointer.y*10*parallax)>.05;
    if(animated||hoverMoving||cameraMoving)this.requestDraw();else this.last=0;
  }
  destroy(){this.dead=true;cancelAnimationFrame(this.frame);this.abort.abort();this.observer.disconnect();this.reduced?.removeEventListener?.('change',this.onReduced);this.previewImages.clear();this.previewQueue.length=0;}
}
