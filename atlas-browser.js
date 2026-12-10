export class AtlasBrowser{
  constructor(host,items,prefs,onChange){
    Object.assign(this,{host,items,prefs,onChange});
    prefs.category=['year','museum','all'].includes(prefs.category)?prefs.category:'year';
    // Removed local fields must not leave a hidden museum/year restriction.
    // Explicit workbench subsets are passed separately by ImageAtlas.
    prefs.scope={museum:'',from:null,to:null,undated:false};
    this.count=items.length;this.baseCount=items.length;this.abort=new AbortController();
    host.addEventListener('click',event=>{
      const button=event.target.closest('[data-atlas-category]');if(!button||button.disabled)return;
      prefs.category=button.dataset.atlasCategory;this.onChange();
    },{signal:this.abort.signal});
    this.render();
  }
  update(count,baseCount){this.count=count;this.baseCount=baseCount;this.render();}
  render(){
    const previous=this.host.querySelector('details'),expanded=previous?previous.hasAttribute('open'):(globalThis.innerWidth||1000)>600;
    const focus=this.host.contains(document.activeElement)?document.activeElement.dataset.atlasControl:null;
    this.host.innerHTML=`<details class="atlas-browse" ${expanded?'open':''}><summary><span>万象图卷 <small>COLLECTION</small></span><span class="atlas-browse-count" data-atlas-browse-count>${this.count.toLocaleString()}<i> / ${this.baseCount.toLocaleString()}</i></span><b aria-hidden="true">⌄</b></summary>
      <div class="atlas-browse-body"><div class="atlas-category" role="group" aria-label="图卷分类方式">${[['all','全部图片'],['year','按年份'],['museum','按博物馆']].map(([key,label])=>`<button data-atlas-category="${key}" data-atlas-control="category-${key}" aria-pressed="${this.prefs.category===key}">${label}</button>`).join('')}</div></div></details>`;
    if(focus)this.host.querySelector(`[data-atlas-control="${focus}"]`)?.focus({preventScroll:true});
  }
  destroy(){this.abort.abort();}
}
