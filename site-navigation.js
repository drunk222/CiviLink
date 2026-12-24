const destinations=[
  ['home','首页'],['atlas','万象图卷'],
  ['overview','馆藏总览','overview.html'],['ceramics','陶瓷形谱'],
  ['journeys','陶瓷远行'],
];

export class SiteNavigation{
  constructor(){
    const onOverview=/overview\.html$/.test(location.pathname);
    this.legacy=!document.querySelector('#content')&&!onOverview;
    const external=this.legacy||onOverview;
    this.root=document.createElement('aside');this.root.className='site-navigation';
    this.root.setAttribute('aria-label','全站导航');
    this.root.innerHTML=`<div class="floating-menu-panel" id="site-menu" aria-hidden="true" inert>
      <a class="floating-menu-brand" href="${external?'index.html':''}#home"><span>万象同纹</span></a>
      <nav aria-label="主导航">${destinations.map(([route,label,href],i)=>`<a href="${href||`${external?'index.html':''}#${route}`}" data-page="${route}" style="--menu-order:${i}" aria-label="${label}"><span>${label}</span></a>`).join('')}</nav>
      ${this.legacy?'<div class="floating-menu-foot"><div class="floating-menu-local"><a href="#explore">数据图谱</a><a href="#stories">互鉴研究</a><a href="#about">关于数据</a><button id="open-saved">我的策展 <span id="saved-count">0</span></button></div></div>':''}
    </div><button class="floating-menu-toggle" type="button" data-site-menu aria-controls="site-menu" aria-expanded="false" aria-label="Open menu"><span aria-hidden="true">MENU</span></button>`;
    document.body.append(this.root);document.body.classList.add('has-floating-navigation');
    this.panel=this.root.querySelector('#site-menu');this.toggle=this.root.querySelector('[data-site-menu]');
    const enter=event=>{
      if(event.pointerType==='touch')return;
      clearTimeout(this.closeTimer);this.hovering=true;
      if(!this.open){this.openedByHover=true;this.setOpen(true,false,false);}
    };
    const leave=event=>{
      if(event.pointerType==='touch')return;
      this.hovering=false;
      if(this.panel.contains(event.relatedTarget)||this.toggle.contains(event.relatedTarget))return;
      clearTimeout(this.closeTimer);this.closeTimer=setTimeout(()=>{if(!this.hovering)this.setOpen(false,false);},180);
    };
    for(const surface of [this.toggle,this.panel]){surface.addEventListener('pointerenter',enter);surface.addEventListener('pointerleave',leave);}
    this.toggle.addEventListener('click',event=>{
      if(this.openedByHover&&event.detail!==0&&event.pointerType!=='touch'){this.openedByHover=false;return;}
      this.openedByHover=false;this.setOpen(!this.open);
    });
    this.root.addEventListener('focusout',event=>{if(!this.root.contains(event.relatedTarget)&&!this.hovering)this.setOpen(false,false);});
    this.root.addEventListener('click',event=>{if(event.target.closest('a,#open-saved'))this.setOpen(false,false);});
    document.addEventListener('pointerdown',event=>{if(this.open&&!this.root.contains(event.target))this.setOpen(false,false);});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&this.open){event.preventDefault();this.setOpen(false);}});
    window.addEventListener('hashchange',()=>{this.setOpen(false,false);this.sync();});
    window.addEventListener('popstate',()=>{this.setOpen(false,false);this.sync();});
    this.open=false;this.sync();
  }
  setOpen(open,restoreFocus=true,moveFocus=true){
    clearTimeout(this.closeTimer);
    const wasOpen=this.open;this.open=open;
    this.root.classList.toggle('is-open',open);document.body.classList.toggle('site-menu-open',open);
    this.toggle.setAttribute('aria-expanded',String(open));this.toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
    this.panel.setAttribute('aria-hidden',String(!open));this.panel.toggleAttribute('inert',!open);
    if(open&&moveFocus)(this.panel.querySelector('[aria-current="page"]')||this.panel.querySelector('nav a'))?.focus({preventScroll:true});
    else if(wasOpen&&restoreFocus)this.toggle.focus({preventScroll:true});
  }
  sync(){
    const onOverview=/overview\.html$/.test(location.pathname);
    const route=onOverview?'overview':(this.legacy?'':(location.hash.slice(1)||'home'));
    for(const link of this.root.querySelectorAll('[data-page]')){if(link.dataset.page===route)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');}
  }
}

if(!document.querySelector('.site-navigation'))new SiteNavigation();
