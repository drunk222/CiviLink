export const isImageScenePair=(from,to)=>from!==to&&['home','atlas'].includes(from)&&['home','atlas'].includes(to);

async function waitForScene(ready){
  let timer;
  try{await Promise.race([Promise.resolve(ready).catch(()=>{}),new Promise(resolve=>{timer=setTimeout(resolve,1200);})]);}
  finally{clearTimeout(timer);}
}

// Keep the existing hash router and document alive. Browser snapshots include
// the Canvas pixels, while shared sprite readiness prevents an empty new view.
export class SceneTransition{
  constructor(main){this.main=main;this.ticket=0;this.rendering=false;}
  cancel(){
    this.ticket++;this.active?.skipTransition?.();this.animation?.cancel?.();
    this.active=null;this.animation=null;
    delete document.documentElement.dataset.sceneTransition;
  }
  run(from,to,render){
    this.cancel();const ticket=this.ticket;
    const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if(!isImageScenePair(from,to)||reduced||(!document.startViewTransition&&!this.main.animate))return render();
    const update=async()=>{
      if(ticket!==this.ticket)return;
      let view;this.rendering=true;
      try{view=render();}finally{this.rendering=false;}
      await waitForScene(view?.ready);
      if(ticket!==this.ticket)return;
      // A queued frame may not have run during snapshot rendering suppression.
      if(view?.canvas&&typeof view.draw==='function'&&(view.tiles||view.layout)){
        cancelAnimationFrame(view.frame);view.frame=0;view.draw(performance.now());
      }
    };
    document.documentElement.dataset.sceneTransition=`${from}-${to}`;
    const finish=()=>{if(ticket===this.ticket){this.active=null;this.animation=null;delete document.documentElement.dataset.sceneTransition;}};
    if(typeof document.startViewTransition==='function'){
      try{
        this.active=document.startViewTransition(update);
        this.active.finished.catch(()=>{}).finally(finish);
        return this.active.updateCallbackDone.catch(()=>{});
      }catch{finish();return update();}
    }
    return update().then(()=>{
      if(ticket!==this.ticket)return;
      this.animation=this.main.animate([{opacity:.2,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:360,easing:'ease-out'});
      return this.animation.finished.catch(()=>{});
    }).finally(finish);
  }
}
