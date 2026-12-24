import notes from './ceramic-notes.js';
import {escapeHTML as h} from './lib.js';

// Short labels paraphrased from 描述_EN, Metadata_EN and the digitised profiles.
const labels={
  136:'这只碗先在中国烧成，后来又在英国添了彩。碗内的青花以莲花为心，六瓣向外展开。转到碗外，浅褐色的釉面上另有四处开光，长脚鸟与花枝相间。这层彩绘很可能是十八世纪初在斯塔福德郡加上的。',
  140:'盘心一位女子膝上抱着孩子，身旁另一个孩子手捧两枚桃子。人物被收进一片叶形开光，向外依次是蓝色锦地、粉色六角纹和浅绿菱纹。沿着薄如蛋壳的盘沿，还能看到一圈描金卷花。',
  149:'从口沿看，这只碗有八个折角。碗内施海绿色釉，外壁以蓝色为地，黄花和红花沿着一道道折面铺开。口沿向外微微翻起，露出一线内壁的浅绿。',
  197:'罐身呈倒梨形，宽口下接短颈。肩上原有四枚小环耳，其中一枚已经残缺。釉下以青花绘出两条穿云的龙，釉面还可见细碎的开片。',
  5434:'瓶口向外舒展，随即收成细长的颈。颈下的肩部很短，腹部却一直向下鼓出，最宽处落在瓶身下半段。上窄下宽的轮廓，让这件高近二十七厘米的陶瓶显得格外稳重。',
  7424:'牡丹和卷草沿着瓶腹舒展，深色花叶衬在浅色地子上。花纹采用剔花工艺，工匠剔去部分化妆土，让上下两层不同的颜色勾出枝叶。',
  7825:'这只碗出自北宋河北定窑。象牙白的釉面下刻有莲瓣，花纹的深浅随着光线变化。馆藏介绍特别提到，定窑曾用煤代替木柴烧瓷，窑内的温度和气氛也随之改变。',
  9049:'碗口轻轻向外翻，弧形碗壁向下收拢。与口沿相比，圈足显得窄小。把这只十二世纪的碗和同组的外撇口碗放在一起，口沿相近，碗壁的弧度却各有不同。',
  9423:'这只瓷碗的口沿向外撇开，碗壁斜收，腹部较浅。器表的纹饰以刻花完成。光线掠过釉面时，刻线在明暗之间显出层次。',
  12657:'这件高足杯烧造于浙江龙泉窑。杯身下承细长的高足，青釉下刻有花枝纹。馆藏介绍提到，龙泉一带的青瓷因釉色近玉而受到喜爱，这类器物曾大量销往东南亚和中东。',
  28501:'这件罐上，葡萄、莲花、菊花和小鸟出现在同一幅装饰中。除了花鸟，馆藏著录还列出了回纹、如意和开光。放大罐身，可以顺着每一处开光的边缘，看看花枝如何在框内外展开。'
};
const words={figures:'人物',boat:'舟船',bridge:'桥梁',flowers:'花卉',birds:'鸟禽',dragons:'龙纹',lotus:'莲花','lotus flowers':'莲花',peony:'牡丹',peonies:'牡丹',grapes:'葡萄',leaves:'叶片',scrollwork:'卷草',chrysanthemums:'菊花','geometric patterns':'几何纹',medallion:'团纹',雲紋:'云纹',弦紋:'弦纹',獸面銜環:'兽面衔环',纏枝花卉:'缠枝花卉',蓮:'莲花',蓮瓣紋:'莲瓣纹',蓮葉:'莲叶',菊:'菊花',牡丹:'牡丹',開光:'开光',卷草:'卷草',生肖:'生肖',獸首人身:'兽首人身像'};
function creditText(value){
  if(!value)return '';
  for(const [re,verb] of [[/^Bequeathed by (.+)$/i,'遗赠'],[/^Given by (.+)$/i,'捐赠'],[/^(.+) Bequest$/i,'遗赠']]){
    const match=value.match(re);
    if(match && match[1].length<45 && !/ in | through | on | for /i.test(match[1]))return '由 '+match[1]+' '+verb;
  }
  return value;
}
export function objectStory(o,{mode,atlas,labels:topics},facts){
  const {credit,tags}=notes[o.id]||{};
  const original=o.x.summary?.replace(/_x000D_/g,' ').trim();
  const short=original?.match(/^[\u3400-\u9fff][^。]{8,95}。(?:[^。]{6,68}。)?/)?.[0];
  let story=labels[o.id]||short||'';
  if(!story){
    if(mode){
      const {place,date,technique}=facts;
      const when=[date,place].filter(v=>v&&!/未标注|未知|未提供/.test(v)).join('，');
      if(when)story=when+'。';
      if(technique && !/未标注|未提供/.test(technique))story+='器表工艺包括'+technique+'。';
    }
    const details=[...new Set((tags||'').split(';').map(t=>words[t.trim()]).filter(Boolean))].slice(0,5);
    if(!mode && o.w){
      story='从口沿向下，瓶颈约占器高的 '+o.m[1].toFixed(1)+'%。瓶腹在距口沿约 '+o.m[3].toFixed(1)+'% 器高的位置最宽，随后向足部收拢。';
    }else if(!mode){
      story=o.k.filter(k=>k!=null).map(k=>atlas.notes[k]).join('，')+'。';
    }
    const motifs=details.length?details:mode?o.k.map(k=>topics[k]):o.x.motifs;
    if(motifs.length)story+='馆藏记录提到了'+motifs.join('、')+'。';
  }
  const extra=original && original!==story && original!==short && !labels[o.id];
  return '<section class="rv-story"><p>'+h(story)+'</p>'+
    (credit?'<div class="rv-credit">入藏记录 · '+h(creditText(credit))+'</div>':'')+
    (extra?'<details><summary>展开馆藏介绍</summary><p>'+h(original)+'</p></details>':'')+'</section>';
}
