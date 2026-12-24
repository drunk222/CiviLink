import {atlases,partKeys,vesselGlyph} from './vessel-atlas.js';
import data from "./ceramic-data.js";
import { formEra, distance, range, eras as E } from "./form-model.js";
import { escapeHTML as esc } from "./lib.js";
const types = ["瓶", "碗", "盘碟", "壶罐", "其余"],
  crafts = ["烧造施釉", "彩绘印刷", "雕刻镶嵌", "其他工艺", "未标注"];
const examples = [
  [14600, 22771],
  [50065, 58989],
  [37020, 76809],
  [28501],
  [58640, 28428],
  [14649, 17122],
  [20044, 7440],
  [1402, 92182],
];
const C = ["#557994", "#287b7a", "#83a573", "#bb8d41", "#b65538", "#7d5364"],
  B = "#113c50",
  G = "#d7ae68",
  P = "#fcf4dd",
  R = "#af4227",
  T = ["莲花", "花卉", "鸟禽", "葡萄", "人物", "龙凤", "海浪", "几何"],
  L = [
    "小展幅",
    "微撇",
    "外展",
    "短颈",
    "中颈",
    "长颈",
    "短肩",
    "中肩",
    "长肩",
    "上腹宽",
    "中腹宽",
    "下腹宽",
    "低足",
    "中足",
    "高足",
  ];
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(""),
  pt = (r, a) =>
    [r * Math.sin((a * Math.PI) / 180), -r * Math.cos((a * Math.PI) / 180)].map(
      (v) => +v.toFixed(2),
    ),
  tr = (r, a) => "translate(" + pt(r, a) + ")",
  dot = (x, y, r, c, s = "none", w = 1) =>
    '<circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="' +
    r +
    '" fill="' +
    c +
    '" stroke="' +
    s +
    '" stroke-width="' +
    w +
    '"/>',
  path = (d, s, w = 1, f = "none", etc = "") =>
    '<path d="' +
    d +
    '" fill="' +
    f +
    '" stroke="' +
    s +
    '" stroke-width="' +
    w +
    '" ' +
    etc +
    "/>",
  arc = (r, a, b, s, w = 1, attr = "") =>
    path(
      "M" + pt(r, a) + " A" + r + " " + r + " 0 0 1 " + pt(r, b),
      s,
      w,
      "none",
      attr,
    ),
  txt = (r, a, t, z, c = B) =>
    '<text transform="' +
    tr(r, a) +
    '" dy=".34em" font-size="' +
    z +
    '" fill="' +
    c +
    '">' +
    t +
    "</text>",
  group = (a, body) => '<g transform="' + a + '">' + body + "</g>",
  rep = (n, f) => seq(n, (i) => group("rotate(" + (i * 360) / n + ")", f(i))),
  match = (x, i) => x.k.includes(i);
function flower(n, r) {
  return group(
    "scale(" + r / 30 + ")",
    rep(n, () =>
      path("M0 0Q-17-22 0-30Q17-22 0 0M0-8V-25", P, 1.4, "#2a626d"),
    ) +
      dot(0, 0, 9, G, B) +
      rep(9, () => dot(0, -6, 1.4, B)),
  );
}
function art(i) {
  let ink = (d, f = "none", w = 1.35) => path(d, P, w, f),
    leaf = ink(
      "M0 0 Q-13-10 0-25Q12-11 0 0 M0 0V-21M0-7l5-7M0-11l-4-5",
      "#38716d",
    );
  return [
    seq(2, (j) =>
      group(
        "translate(0 " + (12 + j * 7) + ")",
        seq(7, (k) =>
          group(
            "rotate(" + (k - 3) * 24 + ") scale(" + (1 - j * 0.36) + ")",
            ink(
              "M0 0C-18-17 -6-34 0-42C8-32 16-14 0 0M0-3Q-6-22 0-35Q6-22 0-3",
              j ? "#af7142" : "#276578",
            ),
          ),
        ),
      ),
    ) + ink("M-27 23Q0 14 27 23Q0 33-27 23", G),
    ink("M-30 19Q32 38 23-17M-17 23Q-35-26 6-29") +
      group("translate(-6 -7)", flower(8, 22)) +
      group("translate(18 14)", flower(6, 12)) +
      group("translate(-14 23) rotate(-56)", leaf) +
      group("translate(24 -7) rotate(-19)", leaf),
    ink(
      "M-32 26Q0 22 33 4 M-8 20L-4 11M1 18L3 10M-32-6L-21-12Q-17-27-6-17Q1-6 29-25L17-9L33-13Q21 0 10 7Q-12 21-19-5Z",
      "#306675",
    ) +
      ink("M-10 0Q1-7 26-5Q8 10-10 0M-5 2L14-3M-12-7Q-4-13 13-11") +
      dot(-14, -13, 2, G) +
      group("translate(25 10) scale(.55)", flower(6, 18)),
    ink("M-29-19Q-2-33 21-17C38-2 16 1 17-9Q18-16 24-9M0-22L-6-10") +
      group("translate(6 -20) rotate(88)", leaf) +
      seq(4, (j) =>
        seq(
          4 - j,
          (k) =>
            dot(-18 + j * 6 + k * 12, -8 + j * 11, 6, "#537782", P) +
            dot(-20 + j * 6 + k * 12, -10 + j * 11, 1.5, G),
        ),
      ),
    ink(
      "M-31 25Q0 17 31 25M-25 30L-17 0Q-7-9 3-5L24 19L14 19L20 28M-13-4L6 15L-4 27M4 0L-17 23M-19 5L-4 17M-9-9Q-24-28-3-26Q7-24 3-18L7-13L0-8Z",
      "#356474",
    ) +
      dot(-11, -28, 5, G) +
      ink("M-16-16Q-9-15-6-22L3-19M12 9L26-20M17-13L32-20L27-6Z"),
    ink(
      "M-28 21C-15 35 29 22 20 1S-26 6-19-17L-28-11L-21-26L-6-19L-2-10L-10-11C1-6 19-23 28-6S22 36-28 21Z",
      "#297078",
    ) +
      ink(
        "M-18-20L-8-32M-13-26V-32M-22-14Q-35-2-28 10M-26 20Q32 19 21-9M-8-6l5 6 4-8 5 6 5-7 5 6 4-7",
      ) +
      dot(-17, -16, 2, G),
    seq(7, (j) =>
      ink(
        "M-35 " +
          (12 + j * 4) +
          "Q-20 " +
          (9 + j * 4) +
          " -13 " +
          (-8 + j * 4) +
          "Q1 " +
          (-36 + j * 5) +
          " 17 " +
          (-12 + j * 4) +
          "Q22 " +
          (-4 + j * 4) +
          " 34 " +
          (-7 + j * 4),
      ),
    ) +
      ink("M-17-2Q-5-32 13-21Q29-11 14-2Q20-17 7-11Q10-18-1-12L-15 1", P) +
      seq(5, (k) => dot(13 + k * 4, -21 + k * k * 0.6, 1.6, G)),
    rep(12, () =>
      ink("M0-35L8-23L0-13L-8-23ZM0-30L4-23L0-19L-4-23Z", "#357274"),
    ) + flower(8, 14),
  ][i];
}

// Each icon isolates one feature. Shared anchors keep the three variants comparable.
const parts = ["口部","颈部","肩部","腹部","足部"];
const rules = ["口沿宽 ÷ 口下宽","颈长 ÷ 器高","肩长 ÷ 器高","最宽处距口沿 ÷ 器高","足高 ÷ 器高"];
const bounds = [[120,160],[10,24],[12,20],[45,65],[8,13]];
function explain(i){
  const p=Math.floor(i/3), [a,b]=bounds[p];
  return rules[p]+[" ＜ "+a+"%"," "+a+"% 至不足 "+b+"%"," ≥ "+b+"%"][i%3];
}
function fragment(i,selected=false){
  const p=Math.floor(i/3), j=i%3;
  const ink=selected?"#963e22":B, ground=selected?"#efc47c":"url(#celadon-glaze)";
  let outline, edge="", mark="";
  if(p===0){
    const r=[25,36,49][j];
    outline="M-"+r+" -22 Q-22 -8 -22 10V27 H22V10 Q22 -8 "+r+" -22Z";
    edge='<ellipse cy="-22" rx="'+r+'" ry="5" fill="'+P+'" stroke="'+ink+'" stroke-width="3"/>';
    mark="M-21 24H21";
  }else if(p===1){
    const h=[10,32,59][j];
    outline="M-23 -33 Q-17 -28 -17 -23 v"+h+" q0 6 -9 11 h52 q-9 -5 -9 -11 v-"+h+" Q17 -28 23 -33Z";
    edge=path("M-24-33H24 M-18-25H18",ink,2);
    mark="M31 -23h6m-3 0v"+h+"m-3 0h6";
  }else if(p===2){
    const y=[-6,12,32][j];
    outline="M-12 -36V-26C-12 -14 -44 "+(y-22)+" -44 "+y+"v8h88v-8C44 "+(y-22)+" 12 -14 12 -26V-36Z";
    mark="M-42 "+y+"H42";
  }else if(p===3){
    const y=[-22,0,22][j];
    outline="M-24 -39C-30 -35 -39 "+(y-9)+" -39 "+y+"S-27 35 -21 39H21C27 35 39 "+(y+9)+" 39 "+y+"S30 -35 24 -39Z";
    mark="M-45 "+y+"H45";
    edge=dot(-39,y,3,R)+dot(39,y,3,R);
  }else{
    const h=[9,24,43][j];
    outline="M-42 "+(14-h)+"Q-37 "+(26-h)+" -22 "+(30-h)+"L-25 30H25L22 "+(30-h)+"Q37 "+(26-h)+" 42 "+(14-h)+"Z";
    edge=path("M-28 30H28M-24 25H24",ink,2);
    mark="M-24 "+(30-h)+"H24";
  }
  return path(outline,ink,3,ground)+path(mark,R,1.8,"none",'stroke-dasharray="4 3"')+edge;
}
function partPanel(x,p,all){
  const i=x.k[p];
  const nearest=all.filter(y=>y!==x&&y.k[p]===i)
    .sort((a,b)=>distance(x,a,p+1)-distance(x,b,p+1))[0];
  const line=(z,c)=>{
    const [a,b]=z.r[p];
    const coords=Array.from({length:b-a+1},(_,j)=>[z.w[a+j]*2.6,12+96*j/(b-a)]);
    return [1,-1].map(s=>path("M"+coords.map(([u,v])=>[s*u,v].join(",")).join("L"),c,3)).join("");
  };
  return '<strong>'+parts[p]+' · '+L[i]+'</strong><div>'+rules[p]+'　'+x.m[p].toFixed(1)+'%</div>'+
    (nearest?'<div class="rv-near"><svg viewBox="-145 0 290 120">'+line(nearest,R)+line(x,B)+'</svg><button data-id="'+nearest.id+'"><img src="'+esc(nearest.t)+'">查看 '+nearest.id+' · '+nearest.m[p].toFixed(1)+'%</button></div><small>青线为本件，朱线为同类中轮廓最接近的局部。上下端对齐，横向按各自器高折算。</small>':'');
}
function seal(i, active) {
  const tone = active ? R : [B, "#226165", "#174f63", "#305265"][i % 4];
  // Layered enamel, scalloped rim, twisted wire and hand-drawn central emblem.
  return (
    dot(0, 0, 52, P, tone, 1.5) +
    dot(0, 0, 49, tone, G, 1.6) +
    rep(
      24,
      () =>
        path("M-6-45Q0-51 6-45Q0-40-6-45", G, 0.8, "#316873") +
        dot(0, -45, 1.3, P),
    ) +
    dot(0, 0, 41, "none", G, 1.1) +
    rep(16, () => path("M-8-39Q0-32 8-39", G, 0.55)) +
    group("scale(.96)", art(i)) +
    [
      seq(2, (k) =>
        group("translate(" + (k ? 22 : -22) + " 20)", flower(6, 6)),
      ),
      group("translate(16 -19)", flower(7, 9)),
      path("M-19-4q8 2 13-6M-14-1q6 4 13-5M-7 8Q8 4 21-3", G, 1) +
        group("translate(-17 18)", flower(5, 8)),
      path(
        "M-20-14q-15-3-7-12q6-3 3 4M-9 26q15 7 28-4q10-12 0-13q-6 1-2 6",
        G,
        1.5,
      ),
      path(
        "M-31 11q4-16 6-21l4 18M-10 8l11 9-7 8M-7 0l9 9M8 4l8 14M-11-15h4",
        G,
        1.2,
      ),
      seq(9, (k) => path("M" + (-13 + k * 3) + " 24q5-2 4-6", G, 1)) +
        path("M-25-20l-8-2M-20-13Q-36 0-24 12Q-16 15-21 8", G, 1.3),
      dot(-13, -20, 6, G) +
        seq(8, (k) => dot(k * 5 - 22, -9 - Math.sin(k) * 4, 1, P)),
      rep(12, () => dot(0, -23, 2, G)),
    ][i]
  );
}
const defs =
  '<defs><linearGradient id="celadon-glaze"><stop stop-color="#658f91"/><stop offset=".23" stop-color="#c2d6cb"/><stop offset=".42" stop-color="#fffbed"/><stop offset=".7" stop-color="#d0e1d8"/><stop offset="1" stop-color="#679398"/></linearGradient><clipPath id="rv-disc"><circle r="29"/></clipPath></defs>';
function photo(x, r, a) {
  return group(
    tr(r, a),
    '<g data-id="' +
      x.id +
      '" data-tip="查看 ' +
      x.id +
      '">' +
      dot(0, 0, 32, P, G, 1.5) +
      '<image href="' +
      esc(x.t) +
      '" x="-30" y="-30" width="60" height="60" preserveAspectRatio="xMidYMid slice" clip-path="url(#rv-disc)"/></g>',
  );
}
const kindPaths = [
  "M-4-11H4L3-5Q14 1 6 10H-6Q-14 1-3-5Z",
  "M-12-5H12Q10 5 4 7V9H-4V7Q-10 5-12-5Z",
  "M-13-2Q0-4 13-2L5 4H-5ZM-12-2Q0 2 12-2",
  "M-6-7H6Q15-3 7 9H-7Q-15-3-6-7M-7-9H7M0-9V-12",
  "M0-10L10 0L0 10L-10 0Z",
];
function kind(j) {
  return path(kindPaths[j], B, 1.5, "url(#celadon-glaze)");
}
export function spectrumData(study) {
  const base = (x) => {
    const [t, h, d] = data[x.mainId] || [],
      type = types.indexOf(t),
      craft = crafts.indexOf(x.technique);
    return {
      x,
      id: +x.mainId,
      t: x.thumbnail,
      img: x.image,
      e: formEra(x),
      type: type < 0 ? 4 : type,
      craft: craft < 0 ? 3 : craft,
      h,
      d,
      k: x.motifs.map((t) => T.indexOf(t)).filter((i) => i >= 0),
    };
  };
  const F = study.all.map((p) => ({
    ...base(p.x),
    w: p.w, y:p.y,
    r: [1, 2, 3, 4, 5].map((i) => range(p, i)),
    m: p.metrics.slice(1),
    k: bounds.map(
      ([l, h], i) =>
        3 * i + (p.metrics[i + 1] < l ? 0 : p.metrics[i + 1] < h ? 1 : 2),
    ),
  }));
  const all = study.rows.map(base),
    M = all.filter((x) => x.k.length);
  const sets=atlases.map((atlas,t)=>t===0 ? F : all
    .filter(x=>x.type===t && atlas.codes[x.id])
    .map(x=>({...x,k:partKeys(atlas.codes[x.id])}))
    .sort((x,y)=>x.k.includes(null)-y.k.includes(null)||x.id-y.id));
  return { F, M, sets };
}
// The band spans all three variants. Captions stay upright at any angle.
const partColors = ["#1f5064","#42736d","#865e41","#45617c","#6c5360"];
const partWash = ["#e6eff1","#e3eee8","#f3e9d9","#e6eaf2","#f0e6e8"];
function partBands(names, labels, selection) {
  const angle = 360 / names.length;
  return names.map((name, p) => {
    const a = angle * p, start = a - angle / 2;
    const color = selection.some(k=>Math.floor(k/3)===p) ? R : partColors[p];
    const hint = name + " · " + labels.slice(p*3,p*3+3).join("、");
    return '<g data-part-band="'+p+'" data-tip="'+hint+'">' +
      path("M"+pt(209,start)+"L"+pt(538,start),"#bda77d",2) +
      arc(521,start+1,start+angle-1,color,19) +
      arc(540,start+1,start+angle-1,color,1.8) +
      group(tr(520,a),
        '<rect x="-45" y="-29" width="90" height="58" rx="9" fill="'+color+'" stroke="#fffaf0" stroke-width="4"/>'+
        '<rect x="-40" y="-24" width="80" height="48" rx="6" fill="none" stroke="#e3c795" stroke-width="1.4"/>'+
        txt(0,0,name,33,P)) +
      '</g>';
  }).join("");
}
export function mountSpectrum(root, study) {
  const { F, M, sets } = (study.spectra ??= spectrumData(study));
  const mode = study.tab === 2,
    state = ((study.spectrumState ??= {})[study.tab] ??= {
      sel: [],
      era: -1,
      facet: "type",
      category: -1,
    });
  let { sel, era, facet, category, vessel=0 } = state,
    atlas, names,
    rows,
    labels,
    filtered,
    zoom = 1;
  const $ = (s) => root.querySelector(s);
  root.innerHTML =
    '<div class="rv-stage"><div class="rv-read"></div><div class="rv-scroll"><div class="rv-wheel"></div></div><div class="rv-key"></div></div><div class="rv-strip"></div><dialog class="rv-dialog"></dialog><div class="rv-tip" hidden></div>';
  function pick(i) {
    sel = sel.includes(i)
      ? sel.filter((k) => k !== i)
      : [
          ...sel.filter((k) => mode || Math.floor(i / 3) !== Math.floor(k / 3)),
          i,
        ];
    render();
  }
  const btn = (cmd, name, on = false) =>
    '<button data-rv="' +
    cmd +
    '" aria-pressed="' +
    on +
    '">' +
    name +
    "</button>";
  // Show one directly testable comparison, keeping the five sectors independent.
  const glyph=(k,hit)=>vessel?vesselGlyph(vessel,k,hit):fragment(k,hit);
  function suggestNext(list,chosen) {
    if (!list.length) return "";
    const free=[1,2,0,3,4].find(p=>p<names.length && list.some(x=>x.k[p]!=null) && !chosen.some(i=>Math.floor(i/3)===p));
    if(free===undefined)return "";
    const counts=[0,1,2].map(j=>list.filter(x=>x.k[free]===free*3+j).length);
    return '<div class="rv-next"><small>可辨的 '+counts.reduce((a,b)=>a+b,0)+' 件'+names[free]+'有何不同？</small>'+
      counts.map((n,j)=>{
        const i=free*3+j;
        return '<button data-k="'+i+'" '+(n?'':'disabled')+'>'+labels[i]+' '+n+' 件</button>'
      }).join('、')+'</div>';
  }
  function render() {
    $(".rv-wheel").classList.remove("tracing");
    Object.assign(state, { sel, era, facet, category, vessel });
    atlas=atlases[vessel];
    names=atlas.parts||parts;
    $(".rv-tip").hidden = true;
    const cats = facet === "type" ? types : crafts;
    rows = mode ? M : sets[vessel];
    labels = mode ? T : atlas.labels||L;
    const base = rows.filter(
      (x) => category < 0 || x[facet] === category,
    );
    let pool = base.filter((x) => era < 0 || x.e === era);
    filtered = pool.filter((x) => sel.every((i) => match(x, i)));
    study.matches = filtered.map((x) => x.x);
    let N = labels.length,
      D = 360 / N,
      A = (i) => i * D - (mode ? 0 : D),
      active = (x) => filtered.includes(x),
      subs = labels.map((_, i) => (mode ? pool : rows).filter((x) => match(x, i))),
      epochs = E.map((_, e) => base.filter((x) => x.e === e)),
      caption = [
        category < 0 ? "" : cats[category],
        E[era],
        ...sel.map((k) => labels[k]),
      ]
        .filter(Boolean)
        .join(" · ");
    $(".rv-read").innerHTML =
      (mode ? "" : '<div class="rv-types" role="group" aria-label="选择器类">'+atlases.map((a,t)=>btn("vessel:"+t,'<svg viewBox="-16 -16 32 32">'+kind(t)+'</svg>'+a.name,t===vessel)).join("")+'</div>')+
      "<small>" +
      (mode ? "02　纹样共现" : "01　"+atlas.name+"类样本") +
      "</small><h3>" +
      (caption || (mode ? "八纹共生" : atlas.title)) +
      "</h3><strong>" +
      filtered.length +
      " <small>/ " +
      rows.length +
      " 条</small></strong><p>" +
      (mode
        ? "移到下方实物，查看它的纹样。点金线可筛选两种纹样同时出现的器物。"
          : atlas.hint) +
      "</p>" +
      (mode || !sel.length ? "" : suggestNext(filtered,sel)) +
      btn("clear", "恢复全谱 ↺") +
      btn("zoom", zoom === 1 ? "放大 ⊕" : "适配 ⊖") +
      "<hr>" +
      (mode
        ? '<button data-f="view:1">一器两地 ↗</button><button data-f="view:2">实物对读 ↗</button>'
        : vessel?'<small>据照片及著录初标 · '+rows.length+' 件</small>':btn("legacy", "历代轮廓对读 ↗"));
    $(".rv-key").innerHTML =
      "<small>年代　" +
      "由内向外" +
      "</small>" +
      (mode ? '<div class="rv-mark-key">外圈每点代表一条记录，颜色表示年代。灰点未匹配当前选择，分行仅为排布。</div>' : "") +
      E.map((t, e) =>
        btn(
          "era:" + e,
          '<i style="background:' +
            C[e] +
            '"></i>' +
            t +
            "　" +
            epochs[e].length,
          e === era,
        ),
      ).join("") +
      "<hr>" +
      (mode
        ? btn("facet:type", "器类", facet === "type") +
          btn("facet:craft", "工艺", facet === "craft")
        : "") +
      (mode
        ? '<div class="rv-cats">' +
          cats
            .map((t, j) =>
              btn(
                "category:" + j,
                '<i style="background:' +
                  palette[j] +
                  '"></i>' +
                  t +
                  "　" +
                  rows.filter(
                    (x) =>
                      x[facet] === j &&
                      (era < 0 || x.e === era) &&
                      sel.every((i) => match(x, i)),
                  ).length,
                j === category,
              ),
            )
            .join("") +
          "</div>"
        : vessel ? '<div class="rv-coverage"><small>可辨样本 / '+rows.length+' 件</small>'+names.map((name,p)=>{const count=rows.filter(x=>x.k[p]!=null).length;return '<div>'+name+'<span><b style="width:'+count/rows.length*100+'%"></b></span>'+count+'</div>'}).join('')+'<small>未辨处不连线。彩弧按该期可辨样本计算。</small></div>' : "<p>外圈看局部形状与总数，弧线看各时期占比。点实物可比较同类局部。</p>");
    let svg =
      defs +
      (mode ? dot(0, 0, 508, "none", "#ae9569") : "") +
      dot(0, 0, 209, B, "#c59d58", 3) +
      dot(0, 0, 155, "#0d2f43", G) +
      dot(0, 0, 135, "none", "#40606a") +
      dot(0, 0, 85, "none", "#40606a") +
      (mode ? dot(0, 0, 45, "none", "#40606a") : flower(10, 37));
    let links = "";
    if (!mode) {
      let counts = {};
      for (let x of pool) {
        for (let j = 0; j < names.length-1; j++) {
          if(x.k[j]==null||x.k[j+1]==null) continue;
          let k = x.k[j] + "," + x.k[j + 1];
          counts[k] ??= [];
          counts[k].push(x);
        }
      }
      // Scale dense groups within their own atlas so smaller links stay visible.
      const lineWidth = n => vessel ? 1 + Math.sqrt(n)*2.3 : n*1.25;
      for (let [key, items] of Object.entries(counts)) {
        let [i, j] = key.split(",").map(Number),
          n = items.filter(active).length;
        let d =
          "M" +
          pt(148, A(i)) +
          " C" +
          pt(63, A(i) + 9) +
          " " +
          pt(63, A(j) - 9) +
          " " +
          pt(148, A(j));
        links +=
          '<g data-pair="' +
          key +
          '" data-tip="' +
          labels[i] +
          " × " +
          labels[j] +
          " · " +
          n +
          " / " +
          items.length +
          '">' +
          path(d, "transparent", 14) +
          path(d, "#73b5b1", lineWidth(items.length), "none", 'opacity=".32"') +
          (n
            ? path(
                d,
                sel.length
                  ? "#ffcc76"
                  : ["#e3ba75", "#89cdc1", "#ef9673", "#88b5df"][
                      Math.floor(i / 3)
                    ],
                lineWidth(n),
                "none",
                'opacity=".8"',
              )
            : "") +
          "</g>";
      }
    } else {
      for (let i = 0; i < 8; i++)
        for (let j = i + 1; j < 8; j++) {
          let items = subs[i].filter((x) => match(x, j)),
            n = items.length;
          if (!n) continue;
          let lit = items.some(active),
            d = "M" + pt(148, A(i)) + "Q0 0 " + pt(148, A(j));
          links +=
            '<g data-pair="' +
            i +
            "," +
            j +
            '" data-tip="' +
            T[i] +
            " × " +
            T[j] +
            " · " +
            n +
            ' 条">' +
            path(d, "transparent", 15) +
            path(
              d,
              lit ? G : "#365868",
              1.2 + Math.sqrt(n) * 1.65,
              "none",
              'opacity=".88"',
            ) +
            "</g>";
        }
    }
    svg += links;
    for (let i = 0; i < N; i++) {
      let a = A(i),
        hit = sel.includes(i),
        bucket = subs[i],
        n = bucket.filter(active).length,
        all = base.filter((x) => match(x, i)),
        partIndex = Math.floor(i / 3),
        col = hit ? R : !mode ? partColors[partIndex] : i % 2 ? "#32656c" : "#215065",
        lo = a - D / 2 + 1,
        hi = a + D / 2 - 1;
      svg +=
        '<g data-k="' +
        i +
        '" data-tip="' +
        (mode ? "" : names[partIndex]+" · ") + labels[i] + (mode?"":" · "+(vessel?atlas.notes[i]:explain(i))) +
        " · " +
        bucket.length +
        " 条，当前交集 " +
        n +
        ' 条">' +
        arc(352, lo, hi, hit ? "#f2dfc8" : !mode ? partWash[partIndex] : i % 2 ? "#e5ede7" : "#f1eddd", 291) +
        arc(181, lo, hi, col, 48) +
        arc(210, lo, hi, hit ? R : G, 2, 'class="edge"') +
        dot(...pt(148, a), 5 + Math.sqrt(n) * 0.68, n ? G : B, P, 1.3);
      svg += txt(181, a, labels[i], mode ? 26 : 19, P);
      for (let e = 0; e < 6; e++) {
        let total = mode ? epochs[e].length : epochs[e].filter(x=>x.k[Math.floor(i/3)]!=null).length,
          num = all.filter((x) => x.e === e).length,
          r = 224 + e * 13;
        svg +=
          '<g data-era="' + e + '" data-tip="' +
          E[e] +
          " · " +
          labels[i] +
          "　" +
          (total ? num+" / "+total+(vessel?" 件可辨":"") : "无可辨样本") +
          '">' +
          arc(r, lo, hi, "#e0ded0", total?8:2) +
          (num
            ? arc(
                r,
                lo,
                lo + ((hi - lo) * num) / total,
                era === -1 || era === e ? C[e] : "#abae9e",
                8,
              )
            : "") +
          dot(...pt(r, lo), 3.7, num ? C[e] : P, total?C[e]:"#ded9c8") +
          "</g>";
      }

      if (mode) {
      const counts = cats.map((_, j) => bucket.filter(x=>x[facet]===j).length);
      svg +=
        arc(303, lo, hi, "#c6b38f") +
        seq(cats.length, (j) => {
          const theta = lo + ((hi - lo) * (j + 0.5)) / cats.length;
          const n = counts[j],
            h = bucket.length ? (49 * n) / bucket.length : 0;
          const tip =
            labels[i] + " · " + cats[j] + "　" + n + " / " + bucket.length;
          return (
            '<g data-tip="' +
            tip +
            '" ' +
            'data-cell="' + i + "," + j + '"' +
            ">" +
            group(
              "rotate(" + theta + ")",
              path("M0-306v-82", "transparent", 40) +
                path("M0-310v-49", "#d5d5c6", 22) +
                (n ? path("M0-310v-" + h, palette[j], 22) : "") +
                (facet === "type"
                  ? group("translate(0 -374) rotate(" + -theta + ")", kind(j))
                  : txt(372, 0, "", 15)),
            ) +
            (facet !== "type" ? txt(373, theta, n, 16) : "") +
            "</g>"
          );
        });
        svg += group(tr(446, a), seal(i, hit));
        const pics = examples[i]
          .map((id) => bucket.find((x) => x.id === id))
          .filter(Boolean);
        for (const x of bucket) {
          if (pics.length >= 2) break;
          if (!pics.includes(x)) pics.push(x);
        }
        svg += pics.map((x, j) => photo(x, 432, a + (j ? 14 : -14))).join("");
        let list = bucket.slice().sort((x, y) => x.e - y.e);
        svg += list
          .map((x, j) =>
            '<g data-mark="'+x.id+'" data-tip="'+labels[i]+' · '+E[x.e]+' · '+types[x.type]+' '+x.id+(active(x)?'':' · 未匹配')+'">'+dot(
              ...pt(
                512 + Math.floor(j / 48) * 6,
                lo +
                  ((hi - lo) * ((j % 48) + 0.5)) /
                    Math.min(48, list.length - Math.floor(j / 48) * 48),
              ),
              2.5,
              active(x) ? C[x.e] : "#d7cbb9",
            )+'</g>',
          )
          .join("");
        svg += txt(552, a, bucket.length, 20, hit ? R : B);
      } else {
        svg += group(tr(415,a),glyph(i,hit));
        svg += txt(328,a,bucket.length+" 件",22,hit?R:B);
      }
      svg += "</g>";
    }
    if(!mode) svg += partBands(names, labels, sel);
    draw(svg);
    finish();
  }
  function draw(svg) {
    $(".rv-wheel").innerHTML =
      '<svg viewBox="-570 -570 1140 1140" text-anchor="middle" stroke-linejoin="round" aria-label="陶瓷形谱">' +
      svg +
      "</svg>";
    $(".rv-wheel")
      .querySelectorAll(
        "[data-id],[data-k],[data-pair],[data-cell]",
      )
      .forEach((g) => {
        g.setAttribute("role", "button");
        g.setAttribute("tabindex", 0);
        g.setAttribute("aria-label", g.dataset.tip);
      });
  }
  function finish() {
    $(".rv-strip").innerHTML = filtered.length
      ? filtered
          .map(
            (x, idx) =>
              '<button data-id="' +
              x.id +
              '"><img loading="'+(idx<16?"eager":"lazy")+'" src="' +
              esc(x.t) +
              '">' +
              x.id +
              "</button>",
          )
          .join("")
      : "未找到这个组合，试试取消一项条件。";
    $(".rv-strip").scrollLeft = 0;
  }
  function show(id, part) {
    const x = rows.find((x) => x.id === id),
      dlg = $(".rv-dialog"),
      datum = x.x;
    dlg.innerHTML =
      '<form method="dialog"><button aria-label="关闭">关闭 ×</button></form><div class="rv-detail"><img src="' +
      esc(x.img) +
      '"><div><small>' +
      esc(datum.museum) +
      "</small><h3>" +
      esc(datum.title) +
      "</h3><p>" +
      esc(datum.dateLabel) +
      "<br>" +
      esc(datum.place) +
      "<br>" +
      esc(data[id][0]) +
      " · " +
      esc(datum.technique) +
      "</p><p>" +
      (x.h ? "高 " + x.h + " cm　" : "") +
      (x.d ? "直径 " + x.d + " cm" : "") +
      '</p><div class="rv-icons">' +
      (!mode
        ? x.k.map(
            (k,p) => '<button data-rv="part:'+p+'" aria-pressed="false">'+(k==null?'<span class="rv-missing">'+names[p]+'</span>未辨':'<svg viewBox="-55 -55 110 110">'+glyph(k,true)+'</svg>'+labels[k])+'</button>',
          )
        : x.k.map(
            (k) =>
              '<div><svg viewBox="-55 -55 110 110">' +
              seal(k, false) +
              "</svg>" +
              T[k] +
              "</div>",
          )
      ).join("") +
      '</div>'+(!mode?'<div class="rv-part-panel"></div>':'')+'<a href="' +
      esc(x.img) +
      '" target="_blank" rel="noopener">查看原图 ↗</a>　' +
      (x.w ? btn("read:" + id, "测量轮廓 ↗") : "") +
      "</div></div>";
    if(!mode){
      dlg.dataset.current=id;
      selectPart(part ?? (sel.length?Math.floor(sel.at(-1)/3):vessel?x.k.findIndex(k=>k!=null):1));
    }
    if(!dlg.open)dlg.showModal();
  }
  function selectPart(p){
    const x=rows.find(x=>x.id===+$(".rv-dialog").dataset.current);
    const k=x.k[p], panel=$(".rv-part-panel");
    if(!vessel) panel.innerHTML=partPanel(x,p,F);
    else if(k==null) panel.textContent=names[p]+" · 照片与著录不足以判断，该件未计入此部位。";
    else {
      const peers=rows.filter(y=>y.id!==x.id&&y.k[p]===k)
        .sort((a,b)=>Math.abs(a.e-x.e)-Math.abs(b.e-x.e));
      panel.innerHTML='<strong>'+names[p]+' · '+labels[k]+'</strong><div>'+atlas.notes[k]+'</div><small>同类特征共 '+(peers.length+1)+' 件</small><div class="rv-peers">'+peers.slice(0,3).map(y=>'<button data-id="'+y.id+'"><img src="'+esc(y.t)+'">'+y.id+'</button>').join('')+'</div>';
    }
    root.querySelectorAll(".rv-icons button").forEach((b,i)=>b.setAttribute("aria-pressed",i===p));
  }
  const wheel = $(".rv-wheel"), strip = $(".rv-strip");
  function clearTrace() {
    wheel.classList.remove("tracing");
    wheel.querySelectorAll(".traced").forEach(g=>g.classList.remove("traced"));
  }
  function trace(e) {
    const button = e.target.closest(".rv-strip button");
    if (!button || (e.type==="pointerover" && button.contains(e.relatedTarget))) return;
    const x = filtered.find(row=>row.id===Number(button.dataset.id));
    clearTrace();
    if (!x) return;
    wheel.classList.add("tracing");
    for (const k of x.k) {
      if(k==null)continue;
      const sector = wheel.querySelector('[data-k="'+k+'"]');
      sector.classList.add("traced");
      sector.querySelectorAll('[data-era="'+x.e+'"],[data-cell="'+k+','+x[facet]+'"],[data-id="'+x.id+'"],[data-mark="'+x.id+'"]').forEach(g=>g.classList.add("traced"));
    }
    wheel.querySelectorAll("[data-pair]").forEach(g=>{
      if (g.dataset.pair.split(",").every(k=>x.k.includes(Number(k)))) g.classList.add("traced");
    });
  }
  strip.onpointerover = strip.onfocusin = trace;
  strip.onpointerout = strip.onfocusout = e=>{
    const button = e.target.closest(".rv-strip button");
    if (button && !button.contains(e.relatedTarget)) clearTrace();
  };
  strip.onpointerleave = clearTrace;

  root.onclick = (e) => {
    const g = e.target.closest(
      "[data-mark],[data-id],[data-cell],[data-pair],[data-k],[data-rv]",
    );
    if (!g) return;
    const d = g.dataset;
    if(d.mark) return show(+d.mark);
    if (d.id) return show(+d.id,g.closest(".rv-peers")?+$(".rv-icons [aria-pressed=true]").dataset.rv.split(":")[1]:undefined);
    if (d.k) return pick(+d.k);
    if (d.pair) {
      const pair = d.pair.split(",").map(Number);
      sel = mode ? pair : [...sel.filter(k => !pair.some(i=>Math.floor(i/3)===Math.floor(k/3))), ...pair];
    }
    if (d.cell) {
      const [i, j] = d.cell.split(",").map(Number);
      sel = [i];
      category = j;
    }
    const [cmd, val] = (d.rv || "").split(":");
    if(cmd==="vessel"){
      if(vessel===+val)return;
      vessel=+val;
      sel=[];category=era=-1;zoom=1;
      wheel.style.width="100%";
    }
    if (cmd === "part")return selectPart(+val);
    if (cmd === "clear") {
      sel = [];
      era = category = -1;
    }
    if (cmd === "era") era = era === +val ? -1 : +val;
    if (cmd === "category") category = category === +val ? -1 : +val;
    if (cmd === "facet") {
      facet = val;
      category = -1;
    }
    if (cmd === "read" || cmd === "legacy") {
      study.classic = true;
      if (val) study.act("a", val);
      else study.render();
      return;
    }
    if (cmd === "zoom") {
      zoom = zoom === 1 ? (innerWidth < 640 ? 2.6 : 1.75) : 1;
      const s = $(".rv-scroll");
      $(".rv-wheel").style.width = zoom * 100 + "%";
      s.scrollLeft = (s.scrollWidth - s.clientWidth) / 2;
      s.scrollTop = (s.scrollHeight - s.clientHeight) / 2;
    }
    render();
  };
  root.onkeydown = (e) => {
    if (
      e.target.matches('g[role="button"]') &&
      ["Enter", " "].includes(e.key)
    ) {
      e.preventDefault();
      e.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }
  };
  const tip = $(".rv-tip");
  root.onpointermove = (e) => {
    const target = e.target.closest("[data-tip]");
    tip.hidden = !target || e.pointerType === "touch";
    if (tip.hidden) return;
    tip.textContent = target.dataset.tip;
    tip.style.left =
      Math.min(innerWidth - tip.offsetWidth - 5, e.clientX + 15) + "px";
    tip.style.top = Math.min(innerHeight - 50, e.clientY + 13) + "px";
  };
  root.onpointerleave = () => (tip.hidden = true);
  render();
}
const palette = ["#216375", "#ba5836", "#ac853f", "#558f7b", "#84788b"];
