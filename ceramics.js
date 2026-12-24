import {FormStudy} from './form-study.js';
export class CeramicForms {
 constructor(root,items){
  this.rows=items.filter(x=>x.material==='陶瓷');
  root.innerHTML='<article class="cf"><header><a href="#home">万象同纹</a><h1>陶瓷形谱</h1><button class="guide-open">读图说明 ⓘ</button></header><div class="fs"></div></article>';
  root.querySelector('.guide-open').onclick=()=>root.querySelector('.cf-guide').showModal();
  this.study=new FormStudy(root.querySelector('.fs'),this.rows);
 }
 get matches(){return this.study.matches||this.rows}
 destroy(){this.study.craft.unmount()}
}
export function period(x){
 if(!Number.isFinite(x.start)||!Number.isFinite(x.end))return 8;
 const y=(x.start+x.end)/2;
 return [0,600,960,1280,1368,1644,1912,Infinity].findIndex(n=>y<n);
}
