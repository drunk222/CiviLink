import {atlasCollectionGroups,atlasCollectionMatches,primaryMotif,zoomAt,atlasMatches} from './atlas-model.js';
import {AtlasGuide} from './atlas-guide.js';
import {AtlasBrowser} from './atlas-browser.js';
import {packedAtlas,visiblePackedCards,comparisonAtlas} from './atlas-packed.js';
import {createAtlasMotion,sampleAtlasMotion,atlasScreenCards,hitAtlasCards} from './atlas-motion.js';
import {atlasSprites} from './atlas-sprites.js';
import {SITE_PAPER} from './site-theme.js';

const MIN_SCALE=.025,MAX_SCALE=10;
const clampScale=value=>Math.max(MIN_SCALE,Math.min(MAX_SCALE,value));
// Stable mixing keeps the wall varied and preserves every record exactly once.
const hash=id=>{let n=2166136261;for(const char of id)n=Math.imul(n^char.charCodeAt(0),16777619);return n>>>0;};
export function atlasMarkup(){
  return `<section class="atlas-view" aria-label="万象图卷"><h1 class="sr-only">万象图卷</h1>
    <div class="atlas-stage"><canvas class="atlas-canvas" tabindex="0" role="img" aria-label="文物图片画布，可向任意方向拖动，滚轮或双指缩放，点击查看详情" aria-describedby="atlas-help"></canvas>
      <a class="atlas-wordmark" href="#home" aria-label="万象同纹首页">万象同纹<span>一幅文明相遇的图卷</span></a>
      <div class="atlas-browse-host"></div>
      <p id="atlas-help" class="sr-only">拖动浏览图片。滚轮、双指或加减按钮缩放。方向键移动视角，回车查看选中文物，Home重置视角。</p>
      <button class="atlas-guide-trigger" data-atlas-guide aria-controls="atlas-guide-story" aria-expanded="false"><span>Show Guide</span><span>为什么让文物相遇 <i aria-hidden="true">↟</i></span></button>
      <div class="atlas-zoom" role="group" aria-label="视角缩放">
        <button data-atlas-zoom="out" aria-label="缩小图卷" title="缩小">−</button>
        <output data-atlas-percent aria-label="当前缩放比例">100%</output>
        <button data-atlas-zoom="in" aria-label="放大图卷" title="放大">+</button>
        <span class="atlas-zoom-divider" aria-hidden="true"></span>
        <button data-atlas-fit aria-label="重置视角" title="重置视角"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/></svg></button>
      </div>
      <div class="atlas-empty" hidden><p>当前没有匹配的文物</p><button data-atlas-reset>查看全部图片</button></div>
      <div class="atlas-load-error" hidden role="status"><p data-atlas-error></p><button data-atlas-retry>重新加载</button></div>
    </div>
    <p class="sr-only" data-atlas-status role="status">正在展开图片…</p><p class="sr-only" data-atlas-announcement aria-live="polite"></p>
  </section>`;
}

export class ImageAtlas{
  constructor(root,items,onOpen,prefs={},hooks={}){
    Object.assign(this,{root,items,onOpen,prefs,hooks});prefs.filters??={};
    this.canvas=root.querySelector('.atlas-canvas');this.stage=root.querySelector('.atlas-stage');
    this.ctx=this.canvas.getContext('2d',{alpha:false});this.status=root.querySelector('[data-atlas-status]');
    this.live=root.querySelector('[data-atlas-announcement]');this.percent=root.querySelector('[data-atlas-percent]');
    this.abort=new AbortController();this.photos=new Map();this.pointers=new Map();this.focused=-1;this.activeLoads=0;this.queue=[];
    const on=(el,event,fn,options={})=>el.addEventListener(event,fn,{...options,signal:this.abort.signal});
    on(root,'click',e=>{
      const button=e.target.closest('button');if(!button||button.disabled)return;
      if(button.dataset.atlasZoom)this.zoom(this.camera.scale*(button.dataset.atlasZoom==='in'?1.25:1/1.25));
      else if(button.hasAttribute('data-atlas-fit'))this.fit();
      else if(button.hasAttribute('data-atlas-retry')){this.photos.clear();this.init();}
      else if(button.hasAttribute('data-atlas-reset')){prefs.only=false;prefs.filters={};prefs.scope={museum:'',from:null,to:null,undated:false};this.hooks.onFiltersChange?.({});this.prefs.camera=null;this.init();}
    });
    on(this.canvas,'wheel',e=>{
      e.preventDefault();if(!this.camera)return;this.stopMotion();
      const unit=e.deltaMode===1?16:e.deltaMode===2?this.height:1;
      this.zoom(this.camera.scale*Math.exp(-Math.max(-160,Math.min(160,e.deltaY*unit))*.0025),...this.point(e));
    },{passive:false});
    on(this.canvas,'pointerdown',e=>this.pointerDown(e));
    on(this.canvas,'pointermove',e=>this.pointerMove(e));
    on(this.canvas,'pointerup',e=>this.pointerUp(e));
    on(this.canvas,'pointercancel',()=>this.cancelGesture());
    on(this.canvas,'lostpointercapture',e=>{if(this.pointers.has(e.pointerId))this.cancelGesture();});
    on(this.canvas,'dblclick',e=>{e.preventDefault();clearTimeout(this.clickTimer);this.zoom(this.camera.scale*(e.shiftKey?1/1.6:1.6),...this.point(e));});
    on(this.canvas,'keydown',e=>this.key(e));
    on(window,'blur',()=>this.cancelGesture());
    this.browser=new AtlasBrowser(root.querySelector('.atlas-browse-host'),items,prefs,()=>this.init({restore:false,keepSelection:true}));
    this.guide=new AtlasGuide(root,items,id=>this.onOpen(id),scene=>this.setGuideScene(scene));
    this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(this.stage);this.init();
    this.sheetState='loading';this.ready=atlasSprites().then(({manifest,sheets})=>{if(this.disposed)return;this.manifest=manifest;this.sheets=sheets;this.sheetState='ready';this.requestDraw();}).catch(()=>{if(!this.disposed){this.sheetState='failed';this.requestDraw();}});
  }
  init({restore=true,keepSelection=false}={}){
    const before=this.camera&&this.layout?atlasScreenCards(this.currentCards(),this.camera):null;
    this.cancelGesture();const selectedId=keepSelection&&this.ordered?.[this.focused]?.id;
    this.root.querySelector('.atlas-load-error').hidden=true;
    const filtered=this.hooks.getMatched?this.hooks.getMatched():this.items.filter(item=>atlasMatches(item,this.prefs.filters));
    this.matched=new Set(filtered.map(item=>item.id));
    const base=this.prefs.only?filtered:this.items,scoped=this.guideScene?this.items:base.filter(item=>atlasCollectionMatches(item,this.prefs.scope));
    this.category=this.guideScene?.category||this.prefs.category;
    if(this.category==='all')this.groups=[{key:'all',label:'全部馆藏',items:[...scoped].sort((a,b)=>hash(a.id)-hash(b.id)||a.id.localeCompare(b.id))}];
    else if(this.category==='case')this.groups=[{key:'case',label:'中国制作 · 代尔夫特加彩',items:scoped.filter(item=>this.guideScene.ids.includes(item.id))}];
    else if(this.category==='pair')this.groups=[{key:'pair',items:this.guideScene.ids.map(id=>scoped.find(item=>item.id===id)).filter(Boolean)}];
    else if(this.category==='motif'){
      const groups=new Map();for(const item of scoped){const label=primaryMotif(item);if(!groups.has(label))groups.set(label,{key:label,label:label==='未识别纹样'?'未识别纹样':`${label} · 文字候选`,items:[]});groups.get(label).items.push(item);}this.groups=[...groups.values()];
    }else this.groups=atlasCollectionGroups(scoped,this.category);
    this.ordered=this.groups.flatMap(group=>group.items);
    const frame=this.sceneFrame();this.layout=this.category==='pair'?comparisonAtlas(this.ordered,frame):packedAtlas(this.groups,{aspect:frame.width/frame.height,...(this.category==='case'?{tileWidth:240,tileHeight:300,minWidth:240}:{})});
    this.focused=-1;this.resize();
    if(restore&&this.prefs.camera&&this.width){
      this.camera={...this.prefs.camera,scale:clampScale(this.prefs.camera.scale)};
      this.camera.x+=(this.width-(this.prefs.width||this.width))/2;this.camera.y+=(this.height-(this.prefs.height||this.height))/2;
      this.boundCamera();
    }else this.fit();
    if(this.restoringCamera){this.camera=this.restoringCamera;this.restoringCamera=null;this.boundCamera();}
    if(selectedId)this.select(selectedId,false,false);
    if(this.prefs.pendingLocate){this.select(this.prefs.pendingLocate);delete this.prefs.pendingLocate;}
    this.root.querySelector('.atlas-empty').hidden=!!this.ordered.length;
    this.status.textContent=`${this.ordered.length.toLocaleString()} 张图片 · 匹配 ${this.matched.size.toLocaleString()} / 全库 ${this.items.length.toLocaleString()}`;
    this.browser.update(this.ordered.length,base.length);
    if(before&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)this.transition=createAtlasMotion(before,this.layout.cards,this.camera,performance.now());else this.transition=null;
    this.requestDraw();
  }
  setGuideScene(scene){
    if(this.disposed)return;
    if(scene&&!this.guideScene)this.beforeGuide={camera:{...this.camera}};
    this.guideScene=scene;
    if(!scene){this.restoringCamera=this.beforeGuide?.camera;this.beforeGuide=null;}
    this.init({restore:false});
  }
  sceneFrame(){
    const width=this.width||globalThis.innerWidth||1440,height=this.height||globalThis.innerHeight||900,mobile=width<700;
    if(this.guideScene?.category==='pair'){
      const margin=mobile?18:Math.min(160,width*.08),top=mobile?100:90,bottom=Math.max(mobile?260:220,(this.guide?.panel.getBoundingClientRect().height||0)+40);
      return {x:margin,y:top,width:Math.max(120,width-margin*2),height:Math.max(150,height-top-bottom)};
    }
    const left=mobile?18:this.guideScene?260:385,top=mobile?this.guideScene?75:160:70,bottom=this.guideScene?(mobile?290:230):80;
    return {x:left,y:top,width:Math.max(120,width-left-(mobile?18:75)),height:Math.max(100,height-top-bottom)};
  }
  currentCards(now=performance.now()){
    if(!this.transition)return this.layout?.cards||[];
    const sampled=sampleAtlasMotion(this.transition,now);if(sampled.progress>=1){this.transition=null;return this.layout.cards;}return sampled.cards;
  }
  resize(){
    const {width,height}=this.stage.getBoundingClientRect();if(!width||!height)return;
    const oldW=this.width,oldH=this.height;this.width=width;this.height=height;this.dpr=Math.min(globalThis.devicePixelRatio||1,2);
    this.canvas.width=Math.round(width*this.dpr);this.canvas.height=Math.round(height*this.dpr);
    if(this.category==='pair'&&(width!==oldW||height!==oldH)){
      this.transition=null;this.layout=comparisonAtlas(this.ordered,this.sceneFrame());this.fit();return;
    }
    if(this.camera&&oldW){this.camera.x+=(width-oldW)/2;this.camera.y+=(height-oldH)/2;this.boundCamera();}
    else if(this.layout)this.fit();this.requestDraw();
  }
  fit(){
    if(!this.layout||!this.width)return;this.stopMotion();this.focused=-1;
    const frame=this.sceneFrame(),scale=clampScale(Math.min(frame.width/this.layout.width,frame.height/this.layout.height));this.homeScale=scale;
    this.camera={scale,x:frame.x+(frame.width-this.layout.width*scale)/2,y:frame.y+(frame.height-this.layout.height*scale)/2};
    this.boundCamera();this.requestDraw();
  }
  zoom(scale,x=this.width/2,y=this.height/2){
    if(!this.camera)return;this.stopMotion();this.camera=zoomAt(this.camera,clampScale(scale),x,y);this.boundCamera();this.requestDraw();
  }
  boundCamera(){
    if(!this.camera||!this.layout)return;
    for(const [axis,view,size] of [['x',this.width,this.layout.width],['y',this.height,this.layout.height]]){
      const extent=size*this.camera.scale;
      const leading=axis==='x'?(this.width<700?18:385):80;
      if(extent>view)this.camera[axis]=Math.max(view-extent-30,Math.min(leading,this.camera[axis]));
    }
  }
  point(e){const rect=this.canvas.getBoundingClientRect();return [e.clientX-rect.left,e.clientY-rect.top];}
  stopMotion(){cancelAnimationFrame(this.motion);this.motion=0;}
  pointerDown(e){
    if(e.button!==0||!this.camera)return;e.preventDefault();this.stopMotion();clearTimeout(this.clickTimer);
    this.canvas.focus({preventScroll:true});this.canvas.setPointerCapture(e.pointerId);
    const [x,y]=this.point(e);this.pointers.set(e.pointerId,{x,y});
    if(this.pointers.size===1)this.drag={x,y,startX:x,startY:y,moved:false,vx:0,vy:0,time:performance.now()};
    else{this.drag.moved=true;this.startPinch();}
    this.stage.classList.add('dragging');
  }
  startPinch(){
    const [a,b]=[...this.pointers.values()];if(!b)return;
    this.pinch={distance:Math.hypot(a.x-b.x,a.y-b.y),camera:{...this.camera},x:(a.x+b.x)/2,y:(a.y+b.y)/2};
  }
  pointerMove(e){
    if(!this.camera)return;const [x,y]=this.point(e);
    if(!this.pointers.has(e.pointerId))return;
    this.pointers.set(e.pointerId,{x,y});
    if(this.pointers.size>=2&&this.pinch){
      const [a,b]=[...this.pointers.values()],p=this.pinch;
      this.camera=zoomAt(p.camera,clampScale(p.camera.scale*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,p.distance)),p.x,p.y);
      this.camera.x+=(a.x+b.x)/2-p.x;this.camera.y+=(a.y+b.y)/2-p.y;
    }else if(this.drag){
      const d=this.drag,now=performance.now(),dt=Math.max(8,now-d.time);
      if(Math.hypot(x-d.startX,y-d.startY)>6)d.moved=true;
      if(d.moved){this.camera.x+=x-d.x;this.camera.y+=y-d.y;d.vx=(x-d.x)/dt;d.vy=(y-d.y)/dt;}
      Object.assign(d,{x,y,time:now});
    }
    this.boundCamera();this.requestDraw();
  }
  pointerUp(e){
    if(!this.pointers.has(e.pointerId))return;
    const d=this.drag,single=this.pointers.size===1&&!this.pinch;
    this.pointers.delete(e.pointerId);
    if(single&&d&&!d.moved){
      const index=hitAtlasCards(this.currentCards(),this.camera,...this.point(e));
      if(index>=0){this.focused=index;const id=this.ordered[index].id;this.prefs.selectedId=id;this.clickTimer=setTimeout(()=>{if(!this.disposed)this.onOpen(id);},280);}
    }
    if(!this.pointers.size){
      this.drag=null;this.pinch=null;this.stage.classList.remove('dragging');
      if(single&&d?.moved&&performance.now()-d.time<65)this.glide(d.vx,d.vy);
    }else if(this.pointers.size===1){
      const point=[...this.pointers.values()][0];this.pinch=null;this.drag={...point,startX:point.x,startY:point.y,moved:true,vx:0,vy:0,time:performance.now()};
    }else this.startPinch();
    this.requestDraw();
  }
  glide(vx,vy){
    if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
    let previous=performance.now();
    const tick=now=>{
      if(this.disposed)return;const dt=Math.min(32,now-previous);previous=now;
      const x=this.camera.x,y=this.camera.y;this.camera.x+=vx*dt;this.camera.y+=vy*dt;this.boundCamera();
      if(this.camera.x===x)vx=0;if(this.camera.y===y)vy=0;
      const friction=Math.exp(-dt/110);vx*=friction;vy*=friction;this.requestDraw();
      if(Math.hypot(vx,vy)>.025)this.motion=requestAnimationFrame(tick);else this.motion=0;
    };
    this.motion=requestAnimationFrame(tick);
  }
  cancelGesture(){
    this.pointers.clear();this.drag=null;this.pinch=null;clearTimeout(this.clickTimer);this.stopMotion();this.stage.classList.remove('dragging');
  }
  key(e){
    if(!this.camera)return;
    if(['+','=','-','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home')this.fit();else this.zoom(this.camera.scale*(e.key==='-'?1/1.25:1.25));return;}
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();if(this.focused<0){
        const cards=visiblePackedCards(this.currentCards(),this.camera,this.width,this.height).filter(card=>card.index>=0);
        cards.sort((a,b)=>this.distance(a)-this.distance(b));if(cards.length)this.jump(cards[0].index);
      }else this.onOpen(this.ordered[this.focused].id);return;
    }
    const delta={ArrowLeft:[120,0],ArrowRight:[-120,0],ArrowUp:[0,120],ArrowDown:[0,-120]}[e.key];
    if(delta){e.preventDefault();this.stopMotion();this.camera.x+=delta[0];this.camera.y+=delta[1];this.boundCamera();this.focused=-1;this.requestDraw();}
  }
  select(id,center=true,reveal=true){
    let index=this.ordered.findIndex(item=>item.id===id);
    if(index<0&&reveal&&this.items.some(item=>item.id===id)){
      this.prefs.scope={museum:'',from:null,to:null,undated:false};this.prefs.only=false;this.init({restore:false});index=this.ordered.findIndex(item=>item.id===id);
    }
    if(index<0)return false;
    this.focused=index;this.prefs.selectedId=id;if(center)this.jump(index);else this.requestDraw();return true;
  }
  jump(index){
    const card=this.layout.cards[index];if(!card)return;this.stopMotion();this.focused=index;
    const item=this.ordered[index];this.prefs.selectedId=item.id;
    this.camera.scale=clampScale(Math.max(this.camera.scale,(this.width<600?180:280)/card.width));
    this.camera.x=this.width/2-(card.x+card.width/2)*this.camera.scale;
    this.camera.y=this.height/2-(card.y+card.height/2)*this.camera.scale;this.boundCamera();
    this.live.textContent=`已选中 ${item.title}，Main_ID ${item.mainId}，回车查看详情。`;this.requestDraw();
  }
  distance(card){return (this.camera.x+(card.x+card.width/2)*this.camera.scale-this.width/2)**2+(this.camera.y+(card.y+card.height/2)*this.camera.scale-this.height/2)**2;}
  requestDraw(){if(this.disposed||this.frame)return;this.frame=requestAnimationFrame(()=>{this.frame=0;if(!this.disposed)this.draw();});}
  draw(){
    if(!this.width||!this.camera)return;
    const now=performance.now(),start=now,ctx=this.ctx,{scale,x,y}=this.camera,cards=this.currentCards(now),visible=visiblePackedCards(cards,this.camera,this.width,this.height,32);
    ctx.setTransform(this.dpr,0,0,this.dpr,0,0);ctx.fillStyle=SITE_PAPER;ctx.fillRect(0,0,this.width,this.height);
    const wanted=[];this.fullWanted=new Set();
    for(const card of visible){
      const item=card.item,entry=this.photos.get(card.id),px=x+card.x*scale,py=y+card.y*scale,w=card.width*scale,hh=card.height*scale;
      const tile=this.manifest?.tiles[card.id],sheet=tile&&this.sheets?.[tile.sheet];
      ctx.globalAlpha=card.opacity??1;
      if(entry?.image&&w>=28){
        const image=entry.image,r=Math.min(w/image.naturalWidth,hh/image.naturalHeight);
        ctx.drawImage(image,px+(w-image.naturalWidth*r)/2,py+(hh-image.naturalHeight*r)/2,image.naturalWidth*r,image.naturalHeight*r);
      }else if(sheet){
        const sourceWidth=64*card.width/card.height;
        ctx.drawImage(sheet,tile.slot%32*64+(64-sourceWidth)/2,Math.floor(tile.slot/32)*64,sourceWidth,64,px,py,w,hh);
      }else if(entry?.image)ctx.drawImage(entry.image,px,py,w,hh);
      else{ctx.fillStyle=entry?.failed?'#d9d8cb':'#e7e6d9';ctx.fillRect(px,py,w,hh);}
      if(card.id===this.ordered[this.focused]?.id){ctx.strokeStyle='#a88955';ctx.lineWidth=2;ctx.strokeRect(px-2,py-2,w+4,hh+4);}
      if(card.index>=0&&(w>=28||(!sheet&&this.sheetState!=='loading')))wanted.push(card);
      if(w>=150)this.fullWanted.add(card.id);
    }
    ctx.globalAlpha=1;
    const labels=[];ctx.font='bold 11px "Microsoft YaHei", sans-serif';
    for(const band of this.layout.bands||[]){
      const px=x+band.x*scale,py=y+(band.y+this.layout.headerHeight)*scale-6;
      if(py<18||py>this.height||px>this.width||px+band.width*scale<0)continue;
      const text=scale>.65?`${band.label} · ${band.count.toLocaleString()}`:band.shortLabel;
      const labelWidth=(ctx.measureText?ctx.measureText(text).width:[...text].reduce((sum,char)=>sum+(/[\u2e80-\uffff]/.test(char)?11:6.5),0))+12,rect={x:px,y:py-20,width:labelWidth,height:20};
      if(labels.some(label=>rect.x<label.x+label.width+5&&rect.x+rect.width+5>label.x&&rect.y<label.y+label.height+3&&rect.y+rect.height+3>label.y))continue;
      labels.push(rect);ctx.globalAlpha=this.transition?Math.min(1,Math.max(0,(now-this.transition.start)/this.transition.duration*2-.5)):1;
      ctx.fillStyle='#171a14';ctx.fillRect(rect.x,rect.y,rect.width,rect.height);
      ctx.fillStyle=SITE_PAPER;ctx.font='bold 11px "Microsoft YaHei", sans-serif';ctx.textAlign='left';ctx.fillText(text,rect.x+6,rect.y+14);
    }
    ctx.globalAlpha=1;
    this.guide.positionPair(cards,this.camera);
    const ordered=wanted.sort((a,b)=>this.distance(a)-this.distance(b)).map(card=>card.item);
    this.wanted=new Set(ordered.map(item=>item.id));
    this.queue=ordered.filter(item=>{const entry=this.photos.get(item.id);return !entry||(this.fullWanted.has(item.id)&&entry.image&&!entry.loading&&!entry.full&&!entry.failed);});this.pump();
    this.percent.textContent=`${Math.round(scale/(this.homeScale||1)*100)}%`;
    this.root.querySelector('[data-atlas-zoom="out"]').disabled=scale<=MIN_SCALE;
    this.root.querySelector('[data-atlas-zoom="in"]').disabled=scale>=MAX_SCALE;
    Object.assign(this.canvas.dataset,{category:this.category,groupCount:this.prefs.category==='all'&&!this.guideScene?0:this.layout.bands.length,totalTiles:this.ordered.length,visibleTiles:visible.length,photoCache:this.photos.size,paintMs:(performance.now()-start).toFixed(1),cameraX:x.toFixed(2),cameraY:y.toFixed(2),scale:scale.toFixed(4),focusedId:this.ordered[this.focused]?.id||'',animating:!!this.transition,transitionProgress:this.transition?Math.min(1,(now-this.transition.start)/this.transition.duration).toFixed(3):'1',spriteSheets:this.sheets?.filter(Boolean).length||0});
    if(this.transition)this.requestDraw();
  }
  pump(){
    while(this.activeLoads<8&&this.queue.length){
      const item=this.queue.shift(),existing=this.photos.get(item.id),full=this.fullWanted?.has(item.id);
      if(existing&&(!existing.image||existing.full||!full||existing.failed))continue;
      const entry={image:existing?.image,full,loading:true};this.photos.set(item.id,entry);this.activeLoads++;
      const image=new Image();image.decoding='async';
      const done=()=>{
        this.activeLoads--;if(this.disposed)return;
        entry.loading=false;
        if(this.photos.size>200){for(const [id,value] of this.photos){if(this.photos.size<=160)break;if(!value.loading&&!this.wanted.has(id))this.photos.delete(id);}}
        this.requestDraw();
      };
      let fallback=false;
      image.onload=()=>{entry.image=image;done();};
      image.onerror=()=>{
        if(!fallback&&item.thumbnail&&item.image!==item.thumbnail){fallback=true;image.src=item.thumbnail;return;}
        entry.failed=true;done();
        if([...this.photos.values()].every(value=>value.failed)){
          this.root.querySelector('[data-atlas-error]').textContent='图片暂时未能加载，请重试。';this.root.querySelector('.atlas-load-error').hidden=false;
        }
      };
      image.src=full?(item.image||item.thumbnail):(item.thumbnail||item.image);
    }
  }
  destroy(){
    this.disposed=true;this.guide.destroy();this.browser.destroy();
    const camera=this.beforeGuide?.camera||this.camera;this.prefs.camera=camera&&{...camera};this.prefs.width=this.width;this.prefs.height=this.height;
    this.cancelGesture();this.abort.abort();this.observer.disconnect();cancelAnimationFrame(this.frame);this.photos.clear();this.queue=[];
  }
}
