// Exercises real modules and real JSON through a DOM implementation. Canvas rasterization,
// pointer hardware, browser layout and fullscreen are deliberately outside this test's scope.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseHTML} from 'linkedom';

test('workbench DOM flow preserves real record subsets, sources, atlas identity and comparison',async t=>{
  const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
  const {window,document,HTMLElement,HTMLCanvasElement,HTMLSelectElement}=parseHTML(fs.readFileSync(path.join(root,'dialogues.html'),'utf8'));
  let url=new URL('http://127.0.0.1:5173/dialogues.html#encounters');
  const location={get href(){return url.href;},get hash(){return url.hash;},set hash(value){url.hash=value;setTimeout(()=>window.dispatchEvent(new window.Event('hashchange')),0);},get search(){return url.search;}};
  const history={replaceState(_state,_title,value){url=new URL(value,url);}};
  const noop=()=>{};
  const context=()=>Object.fromEntries(['save','restore','setTransform','fillRect','clearRect','strokeRect','drawImage','beginPath','moveTo','lineTo','arc','fill','stroke','fillText','setLineDash'].map(key=>[key,noop]));
  HTMLCanvasElement.prototype.getContext=function(){return this._context??=context();};
  HTMLElement.prototype.getBoundingClientRect=function(){return {x:0,y:0,left:0,top:0,width:this.classList.contains('atlas-stage')?1200:1100,height:this.classList.contains('atlas-stage')?700:this.classList.contains('atlas-guide-story')?210:420,right:1200,bottom:700};};
  HTMLElement.prototype.focus=function(){Object.defineProperty(document,'activeElement',{value:this,configurable:true});};
  HTMLElement.prototype.setPointerCapture=noop;HTMLElement.prototype.showModal=function(){this.open=true;this.setAttribute('open','');};HTMLElement.prototype.close=function(){this.open=false;this.removeAttribute('open');};
  Object.defineProperty(HTMLSelectElement.prototype,'value',{configurable:true,get(){return this.querySelector('option[selected]')?.value||this.querySelector('option')?.value||'';},set(value){for(const option of this.querySelectorAll('option'))option.toggleAttribute('selected',option.value===value);}});
  class TestImage{constructor(){this.naturalWidth=180;this.naturalHeight=180;}set src(value){this._src=value;setTimeout(()=>this.onload?.(),0);}get src(){return this._src;}}
  class TestResizeObserver{constructor(callback){this.callback=callback;}observe(target){this.timer=setTimeout(()=>this.callback([{target}]),0);}disconnect(){clearTimeout(this.timer);}}
  const fetchData=async value=>new Response(fs.readFileSync(path.resolve(root,String(value))),{headers:{'Content-Type':'application/json'}});
  window.location=location;window.history=history;window.scrollTo=noop;
  Object.assign(globalThis,{window,document,location,history,HTMLElement,Image:TestImage,ResizeObserver:TestResizeObserver,devicePixelRatio:1,innerWidth:1440,innerHeight:1000,scrollY:0,CSS:{escape:String},fetch:fetchData,requestAnimationFrame:fn=>setTimeout(()=>fn(performance.now()),0),cancelAnimationFrame:clearTimeout});
  const wait=async predicate=>{const end=Date.now()+10000;while(!predicate()){if(Date.now()>end)throw Error('DOM transition timed out; '+document.querySelector('main')?.textContent.slice(0,300));await new Promise(resolve=>setTimeout(resolve,10));}};
  const click=selector=>{const el=document.querySelector(selector);assert.ok(el,'Missing control '+selector);el.dispatchEvent(new window.Event('click',{bubbles:true}));};
  const change=(selector,value)=>{const el=document.querySelector(selector);assert.ok(el,'Missing field '+selector);el.value=value;el.dispatchEvent(new window.Event('change',{bubbles:true}));};
  const navigate=async route=>{
    if(location.hash!==`#${route}`)location.hash=route;
    if(route==='patterns'){await wait(()=>location.hash==='#patterns'&&document.body.classList.contains('patterns-page')&&document.querySelector('.pattern-river'));return;}
    await wait(()=>document.querySelector(`[data-page="${route}"]`)?.getAttribute('aria-current')==='page');
  };
  const count=()=>document.querySelector('.workbench-count strong')?.textContent;
  await import('../app-workspace.js');await wait(()=>document.querySelector('[data-worldmap]'));

  await t.test('geography filters survive the focused pattern story and continue into the atlas',async()=>{
    assert.equal(count(),'4,312');click('.relation-ranking [data-relation="design|jp|cn"]');assert.equal(count(),'21');
    await navigate('patterns');assert.ok(document.querySelector('.pattern-river'));assert.match(location.search,/relation=/);
    assert.equal(document.querySelector('[data-shared-filter]'),null);
    await navigate('encounters');change('[data-shared-filter="material"]','纺织');assert.equal(count(),'6');
    click('[data-open-atlas]');await wait(()=>document.querySelector('.atlas-canvas')?.dataset.totalTiles==='6');
    await navigate('encounters');click('[data-reset-filters]');assert.equal(count(),'4,312');
  });
  await t.test('pattern story keeps documented motif connections without a filter or utility panel',async()=>{
    await navigate('patterns');assert.equal(document.querySelectorAll('.river-connection').length,14);
    assert.equal(document.querySelector('.patterns-experience a,.patterns-experience select,.shared-filters,.matrix-cell'),null);
    click('.pattern-river [data-lineage-motif="lotus"]');
    assert.match(document.querySelector('[data-pattern-story]').textContent,/莲瓣/);
    assert.equal(document.querySelectorAll('[data-pattern-story] figure').length,1);
    click('.pattern-river [data-lineage-motif="waves"]');
    assert.equal(document.querySelectorAll('[data-pattern-story] figure').length,2);
  });
  await t.test('collection locations, localities and visible time brushing use their actual records',async()=>{
    await navigate('encounters');change('[data-view="geoLayer"]','collection');click('[data-collection="gb"]');assert.equal(count(),'2,478');assert.match(location.search,/collection=gb/);assert.ok(!location.search.includes('place='));
    click('[data-reset-filters]');change('[data-view="geoLayer"]','distribution');change('[data-view="geoPrecision"]','locality');assert.ok(document.querySelector('[data-place="delft"]'));
    const svg=document.querySelector('.time-histogram');svg.getBoundingClientRect=()=>({left:0,width:1000});svg.setPointerCapture=()=>{};
    const px=year=>12+(year+3500)/5550*976;
    for(const [type,year] of [['pointerdown',1500],['pointermove',1900],['pointerup',1900]]){const event=new window.Event(type,{bubbles:true});Object.assign(event,{button:0,clientX:px(year),pointerId:1});svg.dispatchEvent(event);if(type==='pointermove')assert.ok(Number(svg.lastElementChild.getAttribute('width'))>0);}
    const query=new URLSearchParams(location.search);assert.equal(Number(query.get('from')),1500);assert.equal(Number(query.get('to')),1900);
    click('[data-reset-filters]');assert.equal(count(),'4,312','controls remain immediately usable after brush');
  });

  await t.test('voyage page follows the paper atlas, links every case and embeds the untouched pattern catalog',async()=>{
    await navigate('journeys');await wait(()=>document.querySelector('.cv'));
    assert.equal(document.querySelector('#cv-method'),null,'the methods and sources section is removed');
    assert.equal(document.querySelector('[data-cv-go="method"]'),null,'no control still targets a removed methods section');
    assert.ok(!document.querySelector('.cv-guide').textContent.includes('查看完整来源'),'guide has no dead sources CTA');
    assert.equal(document.querySelectorAll('.ov-node').length,9,'nine orbital case images');
    assert.equal(document.querySelectorAll('.ov-ribbon-item').length,9,'nine ribbon thumbnails');
    assert.equal(document.querySelectorAll('.site-footer').length,1,'one shared site footer');
    assert.equal(document.querySelectorAll('.cv-footer').length,0,'the duplicate voyage footer is gone');
    assert.match(document.querySelector('[data-ov-detail]').textContent,/一船长沙窑/,'a case is readable without an empty placeholder');
    click('.ov-node[data-ov-case="kendi"]');
    assert.match(document.querySelector('[data-ov-detail]').textContent,/肯迪：器形保留，用途改写/);
    assert.equal(document.querySelector('.ov-node[data-ov-case="kendi"]').getAttribute('aria-pressed'),'true');
    click('.ov-ribbon-item[data-ov-case="flowers"]');
    assert.match(document.querySelector('[data-ov-detail]').textContent,/盘沿续着来处/);
    click('.cv-tab[data-cv-go="route"]');
    assert.equal(document.querySelector('.cv-tab[data-cv-go="route"]').getAttribute('aria-current'),'location');
    click('[data-route-pick="delft"]');
    assert.match(document.querySelector('[data-route-panel]').textContent,/一盘两段/);
    assert.match(document.querySelector('[data-route-overlay]').textContent,/代尔夫特/);
    assert.equal(document.querySelector('[data-route-pick="delft"]').getAttribute('aria-pressed'),'true');
    click('.cv-tab[data-cv-go="form"]');
    click('[data-form-case="barber"]');
    assert.match(document.querySelector('[data-form-stage]').textContent,/器形从欧洲来，画面仍是中国/);
    assert.equal(document.querySelectorAll('.form-hotspot').length,3);
    click('.form-hotspot[data-hotspot="0"]');
    assert.equal(document.querySelector('.form-step[data-form-step="0"]').classList.contains('is-on'),true);
    click('.cv-tab[data-cv-go="overview"]');
    click('.ov-node[data-ov-case="grape"]');
    click('.ov-case [data-case-go]');
    assert.equal(document.querySelector('.cv-tab[data-cv-go="motif"]').getAttribute('aria-current'),'location');
    assert.equal(document.querySelector('.pattern-case-switcher button[aria-pressed="true"]').textContent,'葡萄与海浪');
    assert.equal(document.querySelector('.pattern-river [data-lineage-motif="waves"]').getAttribute('aria-pressed'),'true');
    assert.match(document.querySelector('[data-pattern-story]').textContent,/海浪/);
    click('.pattern-river [data-lineage-motif="lotus"]');
    assert.match(document.querySelector('[data-pattern-story]').textContent,/莲瓣/);
    click('.cv-head [data-cv-guide]');
    assert.equal(document.querySelector('#cv-guide').hasAttribute('open'),true);
    click('#cv-guide [data-guide-close]');
    assert.equal(document.querySelector('#cv-guide').hasAttribute('open'),false);
  });

  await t.test('TimeWeave still exposes historical context markers to its renderer',async()=>{
    const {TimeWeave}=await import('../analysis-charts.js');
    const historyData=JSON.parse(fs.readFileSync(path.join(root,'data/history-archives.json'),'utf8'));
    const event=historyData.events[0],canvas=document.createElement('canvas');let chosen;
    const weave=new TimeWeave(canvas,[],{events:[event],onContextEvent:id=>chosen=id});
    assert.equal(weave.contextPoints.length,1,'historical context markers reach the Canvas renderer');
    for(const type of ['pointerdown','pointerup']){const pointer=new window.Event(type);Object.assign(pointer,{button:0,clientX:weave.contextPoints[0].x,clientY:14,pointerId:1});canvas.dispatchEvent(pointer);}
    assert.equal(chosen,event.id);weave.destroy();
  });

  await t.test('atlas retains category switching while the removed filter form stays absent',async()=>{
    await navigate('atlas');await wait(()=>document.querySelector('.atlas-canvas')?.dataset.totalTiles==='4312');
    assert.equal(document.querySelector('.atlas-browse select,.atlas-browse input,.atlas-browse form,.atlas-browse-foot'),null);
    assert.equal(document.querySelectorAll('[data-atlas-category]').length,3);
    click('[data-atlas-category="museum"]');await wait(()=>document.querySelector('.atlas-canvas').dataset.groupCount==='8');
    assert.equal(document.querySelector('.atlas-canvas').dataset.totalTiles,'4312');
    await navigate('patterns');await navigate('atlas');await wait(()=>document.querySelector('.atlas-canvas').dataset.category==='museum');
    click('[data-atlas-category="all"]');await wait(()=>document.querySelector('.atlas-canvas').dataset.groupCount==='0');
    click('[data-atlas-category="year"]');await wait(()=>Number(document.querySelector('.atlas-canvas').dataset.groupCount)>8);
    assert.equal(document.querySelector('.atlas-canvas').dataset.totalTiles,'4312');
    await wait(()=>document.querySelector('.atlas-canvas').dataset.animating==='false');
    assert.equal(document.querySelector('.atlas-canvas').dataset.spriteSheets,'5');
  });

  await t.test('atlas keyboard selection opens the selected record and full raw fields',async()=>{
    await navigate('atlas');await wait(()=>document.querySelector('.atlas-canvas')?.dataset.totalTiles==='4312');
    assert.ok(Number(document.querySelector('.atlas-canvas').dataset.visibleTiles)>0,JSON.stringify(document.querySelector('.atlas-canvas').dataset));
    const event=new window.Event('keydown',{bubbles:true});event.key='Enter';document.querySelector('.atlas-canvas').dispatchEvent(event);
    await wait(()=>document.querySelector('.atlas-canvas').dataset.focusedId);
    const selectedId=document.querySelector('.atlas-canvas').dataset.focusedId;
    const openEvent=new window.Event('keydown',{bubbles:true});openEvent.key='Enter';document.querySelector('.atlas-canvas').dispatchEvent(openEvent);
    assert.equal(document.querySelector('.object-drawer').hidden,false);
    const selectedRecord=JSON.parse(fs.readFileSync(path.join(root,'data/official-collection.json'),'utf8')).find(item=>item.id===selectedId);
    assert.ok(document.querySelector('.object-drawer h2').textContent.includes(selectedRecord.title));
    click('[data-drawer-tab="raw"]');await wait(()=>document.querySelector('.raw-count'));assert.match(document.querySelector('.object-drawer-body').textContent,/Metadata_EN/);
    click('[data-drawer-close]');assert.equal(document.querySelector('.object-drawer').hidden,true);
  });

  await t.test('Guide keeps the live canvas visible, reclassifies the same records and restores the original view',async()=>{
    await navigate('atlas');await wait(()=>document.querySelector('[data-atlas-guide]'));
    const category=document.querySelector('.atlas-canvas').dataset.category;
    const trigger=document.querySelector('[data-atlas-guide]');trigger.focus();click('[data-atlas-guide]');
    const panel=document.querySelector('.atlas-guide-story');assert.equal(panel.hidden,false);
    assert.match(panel.textContent,/让分散的文物/);
    assert.equal(document.querySelector('.atlas-stage').hasAttribute('inert'),false);
    assert.equal(document.querySelector('.site-navigation').hasAttribute('inert'),false);
    await wait(()=>document.querySelector('.atlas-canvas').dataset.category==='year');
    click('[data-guide-next]');assert.match(panel.textContent,/一个纹样/);
    await wait(()=>document.querySelector('.atlas-canvas').dataset.category==='pair');
    assert.equal(document.querySelector('.atlas-canvas').dataset.totalTiles,'2');
    assert.equal(document.querySelector('.atlas-canvas').dataset.groupCount,'0');
    const comparison=document.querySelector('.atlas-guide-comparison');assert.equal(comparison.hidden,false);
    assert.equal(comparison.querySelectorAll('[data-guide-pair]').length,2);
    assert.match(comparison.textContent,/1127-1200/);assert.match(comparison.textContent,/青釉莲花尊/);
    await wait(()=>document.querySelector('.atlas-canvas').dataset.animating==='false');
    for(const caption of comparison.children){assert.ok(parseFloat(caption.style.width)>100);assert.ok(parseFloat(caption.style.top)>0);}
    click('[data-guide-next]');assert.match(panel.textContent,/代尔夫特/);
    assert.equal(comparison.hidden,true);
    await wait(()=>document.querySelector('.atlas-canvas').dataset.totalTiles==='1');
    click('[data-guide-object="cv-175"]');assert.equal(panel.hidden,true);
    assert.match(document.querySelector('.object-drawer h2').textContent,/盘子/);click('[data-drawer-close]');
    trigger.focus();click('[data-atlas-guide]');click('[data-guide-step="3"]');assert.match(panel.textContent,/看清依据/);
    await wait(()=>document.querySelector('.atlas-canvas').dataset.category==='museum');
    assert.equal(panel.querySelectorAll('.guide-story-links a').length,3);
    click('[data-guide-start]');assert.equal(panel.hidden,true);assert.equal(document.activeElement,trigger);
    await wait(()=>document.querySelector('.atlas-canvas').dataset.category===category);
    click('[data-atlas-guide]');await navigate('patterns');
    assert.equal(document.querySelector('.site-navigation').hasAttribute('inert'),false);
    assert.equal(document.querySelector('.atlas-guide-story'),null);
    assert.equal(document.querySelector('.atlas-guide-comparison'),null);
  });

  await t.test('picture wall anchors zoom, pans diagonally and never opens a record after a pinch or cancellation',async()=>{
    const {ImageAtlas,atlasMarkup}=await import('../image-atlas.js');
    const host=document.createElement('div');host.innerHTML=atlasMarkup();document.body.append(host);
    const records=JSON.parse(fs.readFileSync(path.join(root,'data/official-collection.json'),'utf8'));
    const opened=[],prefs={pendingLocate:'cv-2211'},wall=new ImageAtlas(host.querySelector('.atlas-view'),records,id=>opened.push(id),prefs);
    assert.equal(wall.ordered[wall.focused].id,'cv-2211');
    const anchor={x:400,y:250},world={x:(anchor.x-wall.camera.x)/wall.camera.scale,y:(anchor.y-wall.camera.y)/wall.camera.scale};
    wall.zoom(1.5,anchor.x,anchor.y);
    assert.ok(Math.abs(wall.camera.x+world.x*wall.camera.scale-anchor.x)<.001);
    assert.ok(Math.abs(wall.camera.y+world.y*wall.camera.scale-anchor.y)<.001);
    const pointer=(pointerId,x,y)=>({pointerId,clientX:x,clientY:y,button:0,preventDefault:noop});
    const before={...wall.camera};wall.pointerDown(pointer(1,400,250));wall.pointerMove(pointer(1,490,310));
    assert.equal(wall.camera.x,before.x+90);assert.equal(wall.camera.y,before.y+60);
    wall.cancelGesture();assert.equal(wall.pointers.size,0);
    wall.pointerDown(pointer(1,300,200));wall.pointerDown(pointer(2,500,200));
    const previousScale=wall.camera.scale;wall.pointerMove(pointer(2,600,200));
    assert.equal(wall.camera.scale,previousScale*1.5);
    wall.pointerUp(pointer(2,600,200));wall.pointerUp(pointer(1,300,200));assert.deepEqual(opened,[]);
    wall.zoom(1000);assert.equal(wall.camera.scale,10);wall.zoom(.0001);assert.equal(wall.camera.scale,.025);
    prefs.scope={museum:'卢浮宫博物馆',from:null,to:null,undated:false};wall.init({restore:false});
    assert.equal(wall.ordered.some(item=>item.id==='cv-2211'),false);
    assert.equal(wall.select('cv-2211'),true);assert.equal(wall.ordered[wall.focused].id,'cv-2211');assert.equal(prefs.scope.museum,'');
    wall.destroy();assert.ok(prefs.camera);host.remove();
  });

  await t.test('results directly add two distinct records to a comparison',async()=>{
    await navigate('encounters');const buttons=[...document.querySelectorAll('[data-compare-object]')];buttons[0].dispatchEvent(new window.Event('click',{bubbles:true}));buttons[1].dispatchEvent(new window.Event('click',{bubbles:true}));
    assert.match(document.querySelector('.comparison-tray').textContent,/已选 2/);click('[data-compare-open]');assert.equal(document.querySelector('.object-comparison').open,true);assert.equal(document.querySelectorAll('.object-comparison thead img').length,2);
    click('[data-comparison-close]');click('[data-compare-clear]');assert.equal(document.querySelector('.comparison-tray').hidden,true);
  });
  await t.test('infinity homepage loads all image identities, pauses, opens its menu and cleans up on navigation',async()=>{
    await navigate('home');await wait(()=>document.querySelector('.intro26-canvas')?.dataset.ready==='true');
    await wait(()=>document.querySelector('.intro26-canvas')?.dataset.renderedImages==='560');
    assert.equal(document.querySelector('.intro26-canvas').dataset.totalImages,'4312');
    assert.equal(document.querySelector('.intro26-canvas').dataset.shape,'infinity');
    assert.equal(document.querySelector('.intro-label-left').textContent,'万象');
    assert.equal(document.querySelector('.intro-label-right').textContent,'同纹');
    assert.equal(document.querySelectorAll('main>section').length,1);
    assert.equal(document.body.classList.contains('intro-page'),true);
    click('[data-intro-motion]');assert.equal(document.querySelector('[data-intro-motion]').getAttribute('aria-pressed'),'true');
    click('[data-site-menu]');assert.equal(document.querySelector('[data-site-menu]').getAttribute('aria-expanded'),'true');
    assert.equal(document.querySelectorAll('#site-menu nav a').length,5);
    assert.equal(document.querySelector('#site-menu [data-page="patterns"]'),null);
    await navigate('patterns');assert.equal(document.body.classList.contains('intro-page'),false);
    await wait(()=>document.querySelector('.pattern-river'));
  });
  await t.test('a group of infinity images grows with a smooth distance falloff, retargets continuously and settles on leave even while paused',async()=>{
    const {HomeIntro,introMarkup}=await import('../home-intro.js');
    const host=document.createElement('div');host.innerHTML=introMarkup(4312);document.body.append(host);
    const records=JSON.parse(fs.readFileSync(path.join(root,'data/official-collection.json'),'utf8'));
    const intro=new HomeIntro(host.firstElementChild,records);
    try{
      intro.still=true;await wait(()=>intro.canvas.dataset.renderedImages==='560');
      const card=intro.cards.at(-1),move=new window.Event('pointermove',{bubbles:true});
      Object.assign(move,{clientX:card.x,clientY:card.y,pointerType:'mouse'});intro.canvas.dispatchEvent(move);
      await wait(()=>Number(intro.canvas.dataset.hoveredImages)>2&&intro.hoverWeights[card.key]>.15);
      const group=intro.cards.filter(image=>image.influence>.05);
      assert.ok(group.length>2);assert.ok(group.every(image=>image.drawSide>image.side));
      assert.ok(new Set(group.map(image=>image.influence.toFixed(3))).size>1,'neighboring images enlarge by different amounts');
      assert.equal(intro.elapsed,0,'hover does not resume the paused ribbon');
      const previous=intro.hoverWeights[card.key],other=intro.cards.find(image=>Math.abs(image.x-card.x)>150),next=new window.Event('pointermove',{bubbles:true});
      Object.assign(next,{clientX:other.x,clientY:other.y,pointerType:'mouse'});intro.canvas.dispatchEvent(next);
      assert.equal(intro.hoverWeights[card.key],previous,'moving to a new group does not reset the previous group');
      intro.root.dispatchEvent(new window.Event('pointerleave'));
      await wait(()=>intro.cards.every(image=>image.influence===0));assert.equal(intro.canvas.dataset.hoveredImages,'0');
      assert.equal(intro.cards.length,560,'every ribbon image keeps participating in the same renderer');
    }finally{intro.destroy();host.remove();}
  });
  await t.test('the same non-modal navigation survives every workbench, closes with Escape or outside click and marks the current page',async()=>{
    const menu=document.querySelector('.site-navigation');
    for(const route of ['home','atlas','encounters','ceramics','journeys']){
      await navigate(route);assert.equal(document.querySelector('.site-navigation'),menu);
      assert.equal(document.querySelectorAll('.site-navigation').length,1);
      assert.equal(menu.querySelector(`[data-page="${route}"]`).getAttribute('aria-current'),'page');
      assert.ok(menu.querySelector(`[data-page="${route}"] span`),'page renders preserve the menu labels');
      assert.equal(menu.querySelectorAll('small').length,0,'navigation contains no decorative subtitles');
      assert.equal(menu.querySelector('[data-site-menu] span').textContent,'MENU');
      click('[data-site-menu]');assert.equal(menu.querySelector('#site-menu').hasAttribute('inert'),false);
      const escape=new window.Event('keydown',{bubbles:true,cancelable:true});escape.key='Escape';document.dispatchEvent(escape);
      assert.equal(menu.querySelector('[data-site-menu]').getAttribute('aria-expanded'),'false');
      assert.equal(document.activeElement,menu.querySelector('[data-site-menu]'));
      click('[data-site-menu]');document.querySelector('main').dispatchEvent(new window.Event('pointerdown',{bubbles:true}));
      assert.equal(menu.querySelector('#site-menu').hasAttribute('inert'),true);
      click('[data-site-menu]');
    }
    await navigate('patterns');
    assert.equal(menu.querySelector('[data-page="patterns"]'),null,'纹样共生 is no longer listed in the project menu');
    assert.equal(menu.querySelector('#site-menu [aria-current="page"]'),null,'a route outside the menu must not mis-highlight 首页');
    await navigate('home');assert.equal(menu.classList.contains('is-open'),false);
    assert.equal(menu.querySelector('[data-page="evidence"]'),null);
    location.hash='evidence';await wait(()=>location.hash==='#home'&&document.querySelector('.intro26'));
    assert.equal(document.querySelector('.evidence-sources'),null,'the removed page cannot be reached through an old URL');
    await navigate('patterns');
  });
  await t.test('pattern rings, documented lineage and hover navigation work without utility chrome',async()=>{
    await navigate('patterns');assert.ok(document.body.classList.contains('patterns-page'));
    click('[data-pattern-part="2"]');assert.match(document.querySelector('[data-pattern-detail] h2').textContent,/海浪/);
    assert.equal(document.querySelector('[data-ring="2"]').getAttribute('aria-pressed'),'true');
    const escape=new window.Event('keydown',{bubbles:true});escape.key='Escape';document.querySelector('main').dispatchEvent(escape);
    assert.equal(document.querySelector('[data-ring="2"]').getAttribute('aria-pressed'),'false');
    click('.pattern-case-switcher [data-pattern-case="met-453324"]');click('[data-pattern-part="1"]');assert.match(document.querySelector('[data-pattern-detail] h2').textContent,/莲瓣/);
    click('.pattern-river [data-lineage-motif="geometry"]');assert.match(document.querySelector('[data-pattern-story]').textContent,/秩序/);
    await navigate('journeys');await navigate('patterns');assert.match(document.querySelector('[data-pattern-story]').textContent,/秩序/);
    const enter=new window.Event('pointerenter');enter.pointerType='mouse';document.querySelector('[data-site-menu]').dispatchEvent(enter);
    assert.equal(document.querySelector('[data-site-menu]').getAttribute('aria-expanded'),'true');
    document.dispatchEvent(escape);assert.equal(document.querySelector('[data-site-menu]').getAttribute('aria-expanded'),'false');
  });

});
