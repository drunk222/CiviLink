import {mountSpectrum} from './ceramic-spectrum.js';
import {CraftStudy} from './craft-study.js';
import {forms} from './form-model.js';

const topics = ['器形千年','异域同纹','工艺解码'];
const guides = [
  `<h3>怎么选器形</h3>
   <p>先选瓶、碗、盘碟或壶罐。每个部位选一种形状，例如长颈配短肩。再点一次就能取消。</p>
   <p>金线连接同一件器物上相邻的两个部位。点金线，下方只留下同时具备这两种特征的器物。</p>
   <h3>年代与数量</h3>
   <p>外圈数字是每种形状的总件数。六道彩弧从内到外按年代排列。以长颈为例，某一时期的彩弧占满一半，说明当时能看清颈部的瓶子中，有一半是长颈瓶。</p>
   <h3>局部怎么比较</h3>
   <p>瓶身从口沿到瓶底取七处标记，按器高等比例缩放。点开一件瓶子，选中部位，就能对照同组中轮廓最接近的另一件。</p>
   <p>碗、盘碟和壶罐的部位按照片和馆藏描述归类。看不清的部位记为“未辨”，只在统计这个部位时略去。</p>`,
  `<h3>一件器物，几种纹样</h3>
   <p>八种纹样取自馆藏名称与描述。同一件器物可以出现在多个扇区。点两种纹样之间的金线，就能找到同时带有这两种纹样的器物。</p>
   <h3>从里往外看</h3>
   <p>六道彩弧由内向外按年代排列。弧越长，这种纹样在当期入选记录中越常见。短柱表示各类器物在这种纹样中所占的比例，切换到“工艺”可比较不同做法。</p>
   <p>外缘每个点对应一条馆藏记录，颜色表示年代。筛选后，未选中的点变灰。点开缩略图可查看原图。</p>`,
  `<h3>从泥料到成器</h3>
   <p>点击瓶身分区或工序名称，依次查看制泥成形、纹样装饰和施釉烧成。</p>
   <p>在“纹样装饰”中切换彩绘、刻划、模制和镶嵌，比较工匠怎样在器表留下花纹。</p>
   <h3>延伸阅读</h3><p><a href="https://www.vam.ac.uk/articles/a-z-of-ceramics" target="_blank" rel="noopener noreferrer">V&amp;A 陶瓷工艺词典</a>；<a href="https://islamicceramics.ashmolean.org/Technology/decoration.htm" target="_blank" rel="noopener noreferrer">阿什莫林博物馆陶瓷装饰技术</a></p>`
];

export class FormStudy {
  constructor(el, rows) {
    this.el = el;
    this.rows = rows;
    const byId = new Map(rows.map(x => [+x.mainId,x]));
    this.all = forms.filter(p => byId.has(p.id)).map(p => ({...p,x:byId.get(p.id)}));
    this.craft = new CraftStudy(rows);
    el.addEventListener('click', event => {
      const dialog = event.target;
      if (!dialog.matches('dialog[open]')) return;
      const {left,right,top,bottom} = dialog.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
    });
    el.onclick = event => {
      const button = event.target.closest('nav [data-f^="tab:"]');
      if (!button) return;
      const tab = Number(button.dataset.f.split(':')[1]);
      if (tab === this.tab) return;
      this.render(tab);
      window.scrollTo(0,0);
    };
    this.render(1);
  }

  render(tab) {
    this.craft.unmount();
    this.tab = tab;
    this.matches = this.rows;
    this.el.innerHTML = `<nav aria-label="陶瓷形谱专题">${topics.map((name,i) =>
      `<button data-f="tab:${i+1}" aria-pressed="${tab===i+1}"><span>0${i+1}</span> ${name}</button>`
    ).join('')}</nav>
    <div class="${tab===3?'craft-root':'rv-root'}"></div>
    <dialog class="cf-guide" aria-labelledby="ceramic-guide-title">
      <form method="dialog"><button>关闭 ×</button></form>
      <h2 id="ceramic-guide-title">${topics[tab-1]}</h2>
      ${guides[tab-1]}
      ${tab===3?'':'<h3>看互鉴</h3><p>外圈按主题排列，每格一组实物。点照片选器物，点局部看它在实物与线稿上的位置。线稿依据照片及馆藏描述绘制，金圈提示观察区域。双器对照可同步切换两件器物的局部。</p>'}
    </dialog>`;
    if (tab === 3) this.craft.mount(this.el.querySelector('.craft-root'), rows => { this.matches = rows; });
    else mountSpectrum(this.el.querySelector('.rv-root'),this);
  }
}
