# 工艺解码 · 因器施艺

替换陶瓷形谱的第三个专题“一船同纹”。前两个专题的布局和状态保持独立。

## 阅读与交互

工具插画 → 工艺特性 → 适用表达。主图为 SVG，多条等宽曲线表示工艺原理关系，不承担数量或时序编码。点击工艺、特性、适用方向或连线可筛选；特性与适用方向取相关工艺的并集，不自动判断每件实物的纹样。悬浮临时追踪路径，移出恢复当前选择；键盘 Enter/空格可操作所有节点。

右侧 4 × 4 矩阵以记录集合交集计数。对角线为本工艺数量；交叉格筛选同时记载两种工艺的器物。颜色按 log(1+n) 映射，同格数字给出精确值，零值显示圆点。矩阵保持当前时间范围内的所有工艺作为比较基准，不随工艺选择改变分母。

年代图使用原始 start/end 中点；每点一条工艺记载，同一器物可出现在不同工艺轨道。缺失年代保留为独立筛选。支持指针捕获下的拖动框选、起止年输入、清除时间、空交集与重置。相同日期的点通过固定垂直错位减轻重叠，不改变横向年代。

底部每页 12 条原始馆藏照片，页码明确、可横向浏览。点击打开本页依据弹窗，呈现原始技法、原始地点、年代、馆藏摘要与来源，也可进入原有完整藏品档案。点击工艺说明可看生成插画、工艺特性、适用方向与条件。

## 数据口径

在 1,211 条陶瓷记录内按 ID 去重，仅检索 originalTechnique 中竖线前的英文明确词项：

| 分类 | 词项 | 当前记录数 |
| --- | --- | ---: |
| 彩绘 | painted / painting | 289 |
| 刻划 | incised / incising | 63 |
| 模制 | moulded / molded / moulding / molding | 64 |
| 镶嵌 | inlaid / inlay | 4 |

并集为 404 条，多艺共现 16 条。彩绘与刻划 6 条、彩绘与模制 4 条、刻划与模制 6 条。未归类记录不等于没有工艺。carved 不混入 incised；moulded 不自动当作印花；painted 不自动指定为釉上或釉下。馆藏分布不代表工艺的发明年代或历史普及率。

## 图片

使用用户提供的本地 PNG 副本，原图不修改。主图四张：paint.png、incise.png、mould.png、inlay.png；原理详情使用 paint-scene.png、incise-scene.png、mould-scene.png，镶嵌继续使用 inlay.png。throwing-scene.png 一并保存为补充素材，暂不当作四类工艺的证据。均位于 assets/crafts/。

## 原理来源

- https://www.vam.ac.uk/articles/a-z-of-ceramics
- https://islamicceramics.ashmolean.org/Technology/decoration.htm

代码位置：craft-model.js 维护分类与关系，craft-study.js 维护 SVG、筛选与弹窗，craft-study.css 控制适配。桌面复用当前 42px 页头与 42px 专题导航，第三专题余下区域按视口分配；手机主关系图在内部横向滚动，侧栏纵向排列。
