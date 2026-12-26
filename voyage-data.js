// Curated, source-checked case file for the 陶瓷远行专题.
// Official ChinaVis records (cv-*) and The Met research objects (met-*) stay
// distinct in the interface. Lines on maps express documented relationships,
// not reconstructed shipping routes.

export const GROUPS=[
  {id:'route',index:'01',label:'流转路线',short:'看路线',question:'它怎样到过那里？',lead:'从窑口、港口、加彩工坊到博物馆，追踪器物去过哪里、哪里仍缺证据。',mapLabel:'外销与流转',color:'#ad553a'},
  {id:'form',index:'02',label:'器用之变',short:'看器型',question:'为什么做成这个样子？',lead:'比较器型怎样为异地用途、材质与订单而改变。',mapLabel:'器用之变',color:'#256d77'},
  {id:'motif',index:'03',label:'纹样新绘',short:'看纹样',question:'花纹怎样被重新画过？',lead:'看母题如何被选择、重排、组合，长成新的装饰语言。',mapLabel:'纹样借鉴',color:'#ab8845'}
];

// Each row describes the link, then the three moments shown in the reader.
// The map connects places, while the sequence can also include changes in use.
export const JOURNEYS={
  belitung:['船货','长沙窑罐','长沙窑烧造','广州出海','勿里洞沉船','9世纪的商船从广州出发，在勿里洞附近沉没。1998年发现的船货中有大批长沙窑瓷器。图中双耳罐为故宫所藏同窑作品。'],
  delft:['加彩','加彩瓷盘','中国烧瓷','运往荷兰','代尔夫特加彩','约1720—1730年，中国窑工烧成这只盘子。约1730—1740年，荷兰画工在盘上添彩。梅花、牡丹、雉鸡和蝴蝶同在一幅画里。'],
  verplanck:['收藏','家传餐盘','中国烧造','纽约家族收藏','1940年入馆','这只盘子烧成于1736—1795年间，后来成为纽约 Verplanck 家族传下来的餐具。1940年，家族成员将它赠给大都会艺术博物馆。'],
  kendi:['用法','青花肯迪','东南亚饮水器','景德镇烧造','伊朗水烟壶','肯迪在东南亚常用来饮水。景德镇为当地市场烧造的这类瓷器也销往中东，在伊朗有人用它盛水，装在水烟壶下方。'],
  barber:['器形','理发碗','欧洲金属或木碗','中国瓷胎','粉彩庭园','欧洲理发碗一侧的凹口，在这只中国瓷碗上仍然可见。碗底的庭园里，两个人正坐着对弈。'],
  mount:['改装','银座瓷瓶','中国青花瓶','瓶颈磨短','配土耳其银座','莲纹梨形瓶腹还在，瓶颈却留下了打磨的痕迹。向下看，托住瓶身的是一件19世纪的土耳其银座。'],
  grape:['纹样','葡萄纹盘','元代海浪','明代葡萄与花枝','伊兹尼克重绘','盘心的葡萄与盘壁的花枝可追溯到明代青花。目光移向盘沿，翻卷的海浪又能在更早的元代瓷器上找到。'],
  flowers:['纹样','花卉纹盘','花口与浪石','奥斯曼花卉','绿与紫的搭配','沿着花口还能看见熟悉的波浪与山石。盘内却开着郁金香和风信子，鼠尾草绿与锰紫点在花叶间。'],
  kaleido:['纹样','莲瓣纹盘','中国莲瓣纹','几何化的花瓣','放射状盘心','伊兹尼克的画工把莲瓣一层层套在一起，围绕盘心反复排列。从远处看，整只盘子像一朵向外展开的花。']
};

export const CLUES=[
  {id:'making',label:'制作',text:'窑口、胎釉、成型与烧成'},
  {id:'export',label:'外销',text:'订单、市场与跨海流通'},
  {id:'decoration',label:'装饰',text:'加彩、改绘与二次加工'},
  {id:'design',label:'设计借鉴',text:'器型、用途与图样的转译'},
  {id:'collection',label:'收藏流转',text:'使用、家族传承与入藏'}
];

const acm='https://www.acm.nhb.gov.sg/galleries/maritime-trade/tang-shipwreck';
const smith='https://archive.asia.si.edu/press/2011/prShipwreckedBackgrounder.asp';

export const CASES=[
  {
    id:'belitung',group:'route',shortTitle:'黑石号与长沙窑',title:'一船长沙窑，驶向季风海路',
    periodLabel:'9世纪 · 唐',yearLabel:'9世纪',sortYear:826,timeLabel:'9世纪',
    from:'中国 · 长沙窑',to:'东南亚 · 勿里洞海域',impact:'中国 · 长沙窑',adaptation:'东南亚 · 勿里洞海域',
    clues:['外销','制作','装饰'],headline:'一船货物，留下海上贸易的切片',
    summary:'印度尼西亚勿里洞岛附近的黑石号沉船，保存了约6万件9世纪货物，其中长沙窑瓷器占大宗。它让“贸易”不再只是港口名称，而成为一整套可被观看的器物组合。',
    change:'大宗瓷器沿季风海路流动；沉船把生产、装船与海上运输放进同一个可读现场。',
    evidenceKind:'博物馆叙述',evidenceText:'亚洲文明博物馆：商船约1100年前自广州启航，在苏门答腊附近海域沉没；船货包括大宗长沙窑，以及越窑青瓷、邢窑与定窑白瓷。',
    objectId:'cv-131724',imageAlt:'长沙窑褐釉模印贴花双耳罐',
    imageNote:'同窑口参照器物 · 北京故宫博物院藏（非黑石号出水物）',
    steps:[
      {tag:'制作',text:'9世纪，长沙窑大量烧造器物；黑石号上另有越窑青瓷与北方白瓷，显示货源并不止一处。'},
      {tag:'外销',text:'博物馆记述，阿拉伯商船自广州启航，在勿里洞海域沉没；1998年，沉船被发现。'},
      {tag:'证据',text:'本页用一件长沙窑双耳罐帮助辨认窑口风格；它不是沉船出水器物，不承担“原件”角色。'}
    ],
    sources:[
      {label:'Asian Civilisations Museum · Tang Shipwreck',url:acm},
      {label:'Smithsonian · Shipwrecked: Tang Treasures and Monsoon Winds',url:smith},
      {label:'ChinaVis 官方记录 · Main_ID 131724（同窑口参照器物）',url:'data/records/cv-131724.json'}
    ],
    map:{from:[113,28.2],to:[107.5,-2.7],bend:62,fromName:'长沙',toName:'勿里洞',fromRole:'窑口',toRole:'沉船发现地'}
  },
  {
    id:'delft',group:'route',shortTitle:'中国烧成 · 代尔夫特加彩',title:'一盘两段：抵达之后，再画一遍',
    periodLabel:'1720—1740 · 清',yearLabel:'约1720—1740',sortYear:1720,timeLabel:'1720',
    from:'中国 · 烧成',to:'荷兰 · 代尔夫特加彩',impact:'中国 · 烧成',adaptation:'荷兰 · 代尔夫特',
    clues:['装饰','外销','设计借鉴'],headline:'同一只盘，留下两个地方的时间',
    summary:'一只瓷盘约1720—1730年在中国烧成，约1730—1740年在代尔夫特被加彩：梅花、牡丹、雉鸡与蝴蝶从此有了另一套色彩。产地和装饰地，是两个可以分别读取的地点。',
    change:'抵达不是终点：器物在目的地被二次装饰，进入当地的颜色与题材系统。',
    evidenceKind:'馆藏记录',evidenceText:'原始地点字段：China (made)；Delft (decorated)。原始年代字段：ca. 1720–1730 (made)；ca. 1730–1740 (decorated)。',
    objectId:'cv-175',imageAlt:'约1720—1740年，中国烧成、代尔夫特加彩的瓷盘',
    imageNote:'中国烧成、代尔夫特加彩 · the V&A 藏',
    steps:[
      {tag:'制作',text:'瓷盘约1720—1730年在中国烧成；馆藏原始地点字段只记 China (made)。'},
      {tag:'装饰',text:'约1730—1740年，盘在代尔夫特加彩，可见梅花、牡丹、雉鸡与蝴蝶。'},
      {tag:'边界',text:'两段年代和地点来自馆藏原始字段；两地之间怎样转运，记录没有交代。'}
    ],
    sources:[
      {label:'ChinaVis 官方记录 · Main_ID 175',url:'data/records/cv-175.json'},
      {label:'V&A · Bottle（中国瓷在代尔夫特后加彩的相关实例）',url:'https://collections.vam.ac.uk/item/O75774/'}
    ],
    map:{from:[104,35],to:[4.36,52.01],bend:-48,fromName:'中国',toName:'代尔夫特',fromRole:'烧成地',toRole:'加彩地'}
  },
  {
    id:'verplanck',group:'route',shortTitle:'从家族餐桌到博物馆',title:'从家族餐桌，到博物馆展柜',
    periodLabel:'1736—1940 · 清至民国',yearLabel:'1736—1940',sortYear:1736,timeLabel:'1940',
    from:'中国 · 烧成',to:'美国 · 纽约入藏',impact:'中国制作',adaptation:'纽约 · Verplanck 家族 → The Met',
    clues:['收藏流转','外销'],headline:'出窑之后，器物还有第二段生命',
    summary:'这件外销瓷盘约1736—1795年在中国烧成。馆方记载它属于纽约 Verplanck 家族传承的餐具组；1940年，Bayard Verplanck 将它赠予大都会艺术博物馆。',
    change:'从餐具到家族传承，再到公共收藏：使用场景与所有权变化，延续了器物生命史。',
    evidenceKind:'馆藏与收藏档案',evidenceText:'The Met：Made in China；Gift of Bayard Verplanck, 1940。Verplanck 家族传承的起始年与跨洋路线未载。',
    objectId:'met-3336',imageAlt:'中国外销瓷盘，约1736—1795年',
    imageNote:'中国外销瓷盘 · The Met 40.103.2',
    steps:[
      {tag:'制作',text:'一件中国外销瓷盘，馆方定年为1736—1795年。'},
      {tag:'收藏流转',text:'馆方记载它属于纽约 Verplanck 家族传承的餐具组；具体何时、经何路径到纽约未载。'},
      {tag:'入藏',text:'1940年，Bayard Verplanck 将其赠予大都会艺术博物馆。'}
    ],
    sources:[
      {label:'The Met · Dish · 40.103.2',url:'https://www.metmuseum.org/art/collection/search/3336'},
      {label:'项目历史档案 · 从家族传承到博物馆收藏',url:'data/history-archives.json'}
    ],
    map:{from:[104,35],to:[-74,40.7],bend:172,fromName:'中国',toName:'纽约',fromRole:'烧成地',toRole:'收藏地（1940入藏）'}
  },
  {
    id:'kendi',group:'form',shortTitle:'一只肯迪的多种用途',title:'肯迪：器形保留，用途改写',
    periodLabel:'1580—1630 · 明',yearLabel:'1580—1630',sortYear:1580,timeLabel:'约1580',
    from:'景德镇',to:'伊朗',impact:'中国 · 景德镇窑',adaptation:'东南亚饮水器 → 伊朗水烟底座',
    clues:['设计借鉴','外销','收藏流转'],headline:'为远方的饮水习惯而造',
    summary:'这只青花肯迪（kendi）产自景德镇，鼓腹、高颈、带一个短流口。馆方说明，肯迪是东南亚流行的饮水器；16世纪中国为东南亚市场烧造肯迪，它们随后也流向欧洲与中东，在伊朗被重新用作水烟壶的盛水底座。',
    change:'器形没有消失，使用方式却换了：同一类器物在不同地区进入不同的日常动作。',
    evidenceKind:'博物馆解读',evidenceText:'V&A：kendi 是流行于东南亚的带流饮水器；16世纪中国为东南亚市场制造的肯迪也出口欧洲和中东，在伊朗被用作水烟壶（kalian）的底座。',
    objectId:'cv-38369',imageAlt:'中国景德镇青花肯迪，约1580—1630年',
    imageNote:'青花肯迪 · the V&A O33603',
    steps:[
      {tag:'器形',text:'景德镇窑烧制，鼓腹、高颈、带短流口；器表青花绘写意奔马。'},
      {tag:'市场',text:'肯迪是东南亚流行的饮水器；中国为这一市场烧造，也流向欧洲与中东。'},
      {tag:'改写',text:'在伊朗，它成为水烟壶的盛水底座：盛水以冷却通过的水烟。用途改变，器形保留。'}
    ],
    hotspots:[
      {x:18,y:53,label:'短流口',text:'腹部伸出一截短嘴，倾斜器身时，水就从这里流出。'},
      {x:52,y:26,label:'高颈',text:'瓶口向外翻开，细颈下接圆腹。加水和倒水各有一个开口。'},
      {x:56,y:70,label:'鼓腹',text:'鼓起的腹部能装水。改作水烟壶底座时，仍用这里盛水。'}
    ],
    sources:[
      {label:'V&A · Kendi · O33603',url:'https://collections.vam.ac.uk/item/O33603/'},
      {label:'ChinaVis 官方记录 · Main_ID 38369',url:'data/records/cv-38369.json'}
    ],
    map:{from:[117.2,29.3],to:[54,32],bend:54,fromName:'景德镇',toName:'伊朗',fromRole:'烧成地',toRole:'同类器物的用途'}
  },
  {
    id:'barber',group:'form',shortTitle:'理发碗为何缺一角',title:'欧洲轮廓，中国瓷胎',
    periodLabel:'约1720—1740 · 清',yearLabel:'1720—1740',sortYear:1721,timeLabel:'1720',
    from:'欧洲理发碗',to:'中国粉彩瓷',impact:'欧洲 · 金属或木制器形',adaptation:'中国 · 景德镇型青花／粉彩瓷',
    clues:['设计借鉴','制作','装饰'],headline:'器形从欧洲来，画面仍是中国',
    summary:'这件瓷理发碗呈椭圆形，宽平沿向两侧翘起，一侧留有半圆形凹口。馆方指出它的器形与欧洲金属或木制样本相似，约1720—1740年在中国烧成；器表的粉彩人物、庭园与花卉，仍由中国画工完成。',
    change:'异地的器物轮廓被中国窑工用瓷的胎釉与粉彩重新实现，功能、材质与图像在器物上会合。',
    evidenceKind:'馆藏描述',evidenceText:'V&A：porcelain barber’s bowl with an oval shape similar to European models in metal or wood… a semi-circular indentation is in one of the long sides；通体绘粉彩人物、庭园与花卉。',
    objectId:'cv-233',imageAlt:'中国烧成的粉彩理发碗，约1720—1740年',
    imageNote:'粉彩理发碗 · the V&A 藏',
    steps:[
      {tag:'借用',text:'馆方将这件瓷理发碗的椭圆浅腹、宽平沿与半圆凹口，联系到欧洲金属或木制样本。'},
      {tag:'制作',text:'约1720—1740年在中国烧成，通体施粉彩；中心绘庭园中的人物对弈。'},
      {tag:'转译',text:'功能轮廓来自欧洲，瓷胎、成型与粉彩人物画由中国窑工完成：“借形”并不等于“照抄”。'}
    ],
    hotspots:[
      {x:49,y:83,label:'半圆凹口',text:'碗沿向内凹进一段弧线，理发时方便把碗贴近颈部。'},
      {x:77,y:40,label:'宽平沿 · 椭圆浅腹',text:'宽沿和浅腹沿用了欧洲金属碗、木碗的式样。'},
      {x:47,y:52,label:'粉彩人物画',text:'看碗心的棋局，旁边还画着卷轴和瓶花。'}
    ],
    sources:[
      {label:'ChinaVis 官方记录 · Main_ID 233',url:'data/records/cv-233.json'}
    ],
    map:{from:[10,50],to:[104,35],bend:75,fromName:'欧洲',toName:'中国',fromRole:'器形样本来源',toRole:'中国烧造'}
  },
  {
    id:'mount',group:'form',shortTitle:'磨短长颈的青花瓶',title:'青花瓶配上了土耳其银座',
    periodLabel:'17世纪—19世纪 · 明清',yearLabel:'17世纪—19世纪',sortYear:1600,timeLabel:'17世纪',
    from:'中国 · 青花瓶',to:'土耳其 · 银质装配',impact:'中国 · 青花瓶（明末清初）',adaptation:'土耳其 · 磨颈、银顶与银座',
    clues:['设计借鉴','装饰','收藏流转'],headline:'器形不是固定的：它会被截短、加装、重新组装',
    summary:'一件中国青花瓶，梨形腹上绘莲纹；馆方记录，它长长的颈部已经被磨平，并装上银色顶盖，底部另配19世纪土耳其银座。一次地方性的改装，重写了器物的轮廓与身份。',
    change:'不是烧成时决定的形，而是后来被改造的形：磨短、盖银、加座，让旧器物进入新的成套关系。',
    evidenceKind:'馆藏记录',evidenceText:'V&A：瓷瓶，梨形，釉下青花；长颈已经被磨平，并安装银色顶部；底座为19世纪土耳其银质底座。',
    objectId:'cv-240',imageAlt:'中国青花瓶，加装19世纪土耳其银顶与银座',
    imageNote:'青花瓶与土耳其银装配 · the V&A 藏',
    steps:[
      {tag:'原器',text:'明末清初中国青花瓶，梨形腹、长颈，釉下青花绘莲纹。'},
      {tag:'改造',text:'长颈被磨平，装上银色顶盖；底部加19世纪土耳其银座。原件长颈的精确形制未载。'},
      {tag:'新轮廓',text:'金属配件改变了器物的比例与使用方式，也留下“何时被谁改造”的物质证据。'}
    ],
    hotspots:[
      {x:50,y:15,label:'银色顶盖',text:'原来的长颈已经磨平，瓶口装上了银色顶盖。'},
      {x:50,y:91,label:'19世纪银座',text:'银座来自19世纪的土耳其，制作年代晚于上方的青花瓶。'},
      {x:50,y:60,label:'梨形青花瓶身',text:'沿着梨形的瓶腹，仍能看见明末清初烧成的青花莲纹。'}
    ],
    sources:[
      {label:'ChinaVis 官方记录 · Main_ID 240',url:'data/records/cv-240.json'}
    ],
    map:{from:[104,35],to:[35,39],bend:92,fromName:'中国',toName:'土耳其',fromRole:'青花瓷烧成地',toRole:'银座来源'}
  },
  {
    id:'kaleido',group:'motif',shortTitle:'莲瓣，成为放射的日轮',title:'莲瓣被几何化，成为一个日轮',
    periodLabel:'约1580—1585 · 奥斯曼',yearLabel:'约1580—1585',sortYear:1585,timeLabel:'约1585',
    from:'中国 · 莲瓣灵感',to:'土耳其 · 伊兹尼克',impact:'中国灵感的莲瓣',adaptation:'伊兹尼克 · 几何化的“万花筒”',
    clues:['设计借鉴','装饰'],headline:'从植物轮廓，到几何秩序',
    summary:'伊兹尼克窑烧造的这只钴蓝盘，以层层相套的莲瓣变体组成放射状“万花筒”。馆方把莲瓣的形态联系到中国灵感，同时强调：它已经通过几何化与放射构图，形成一种强有力的新设计。',
    change:'保留下来的，是莲瓣的可辨认轮廓；被改写的是比例、方向、重复方式与整体构图。',
    evidenceKind:'馆方解读',evidenceText:'The Met：stylized variations of lotus petals, ultimately of Chinese inspiration but geometrically patterned into a radiating sunburst of powerful Islamic design。',
    objectId:'met-453324',imageAlt:'伊兹尼克万花筒纹盘，约1580—1585年',
    imageNote:'万花筒纹盘 · The Met 1991.172',
    steps:[
      {tag:'母题',text:'馆方把放射状构图中的莲瓣变体，与中国灵感联系起来。'},
      {tag:'改写法',text:'莲瓣被简化为重复单元，沿同心圆层层排列，形成中心向外的放射节奏。'},
      {tag:'结果',text:'视觉重心从“画了什么植物”变成“如何组织图案”：同一母题成为新的几何语言。'}
    ],
    sources:[
      {label:'The Met · Dish with “Kaleidoscope” Design · 1991.172',url:'https://www.metmuseum.org/art/collection/search/453324'},
      {label:'The Met Collection API · object 453324',url:'https://collectionapi.metmuseum.org/public/collection/v1/objects/453324'}
    ],
    map:{from:[104,35],to:[29.72,40.43],bend:132,fromName:'中国',toName:'伊兹尼克',fromRole:'莲瓣纹',toRole:'烧造地'}
  },
  {
    id:'grape',group:'motif',shortTitle:'葡萄与海浪，同盘重组',title:'一只盘里的元代海浪与明代葡萄',
    periodLabel:'16世纪 · 奥斯曼',yearLabel:'16世纪',sortYear:1540,timeLabel:'16世纪',
    from:'中国 · 元明青花资源',to:'土耳其 · 伊兹尼克',impact:'元代海浪 · 明代葡萄与花枝',adaptation:'伊兹尼克 · 葡萄纹盘',
    clues:['设计借鉴','装饰'],headline:'不是复制一件器物，而是重新组织资源',
    summary:'这只伊兹尼克盘的盘心是葡萄藤，四周是花枝，盘沿是翻卷的海浪。馆方将葡萄与花枝联系到明代青花，将海浪联系到更早的元代设计资源：不同时代、不同来源的中国母题，在同一只盘里被重新组合。',
    change:'借鉴发生在“拆分”和“编排”之间：母题被移出原器，转译成伊兹尼克自己的构图。',
    evidenceKind:'馆方解读',evidenceText:'The Met：盘心葡萄与盘壁花枝联系到明代青花；盘沿海浪纹联系到更早的元代设计资源。',
    objectId:'met-451841',imageAlt:'伊兹尼克葡萄纹盘，16世纪第二个四分之一',
    imageNote:'葡萄纹盘 · The Met 66.4.10',
    steps:[
      {tag:'辨认',text:'葡萄、花枝、海浪在盘中同时出现，却不是来自同一件中国器物或同一个时代。'},
      {tag:'重组',text:'馆方将盘心葡萄和盘壁花枝联系到明代青花，将盘沿海浪联系到更早的元代资源。'},
      {tag:'变体',text:'相似母题在伊兹尼克被重新缩放、填充与组合，形成当地可用的装饰语汇。'}
    ],
    sources:[
      {label:'The Met · Dish · 66.4.10',url:'https://www.metmuseum.org/art/collection/search/451841'},
      {label:'项目纹样研究档案 · 不同来源，在一只盘中重组',url:'data/history-archives.json'},
      {label:'The Met Collection API · object 451841',url:'https://collectionapi.metmuseum.org/public/collection/v1/objects/451841'}
    ],
    map:{from:[104,35],to:[29.72,40.43],bend:151,fromName:'中国',toName:'伊兹尼克',fromRole:'元明青花纹样',toRole:'烧造地'}
  },
  {
    id:'flowers',group:'motif',shortTitle:'熟悉盘沿里的新花与新色',title:'盘沿续着来处，盘内开着郁金香',
    periodLabel:'约1545—1560 · 奥斯曼',yearLabel:'约1545—1560',sortYear:1545,timeLabel:'约1545',
    from:'中国 · 器形与盘沿线索',to:'土耳其 · 伊兹尼克',impact:'中国来源的器形与盘沿元素',adaptation:'伊兹尼克 · 大型叶饰、丰盛花枝与新配色',
    clues:['设计借鉴','装饰'],headline:'在同一只盘里，保留来处，也发明新貌',
    summary:'花卉纹多彩盘仍保留中国来源的器形与盘沿元素；盘心是大型棕榈叶饰，风信子、郁金香等奥斯曼花卉加入构图，鼠尾草绿与锰紫等新色让盘面出现不同层次。',
    change:'盘沿的来处与盘心的新花同时在场：借鉴不是替换，而是让熟悉的轮廓承载新的花卉与配色。',
    evidenceKind:'馆方解读',evidenceText:'The Met：器形与盘沿保留与中国器物的联系；盘心为复杂的大型棕榈叶饰，风信子与郁金香体现奥斯曼花卉风格，馆方特别指出鼠尾草绿与锰紫的组合。',
    objectId:'met-453599',imageAlt:'伊兹尼克花卉纹多彩盘，约1545—1560年',
    imageNote:'花卉纹多彩盘 · The Met 56.185.2',
    steps:[
      {tag:'保留',text:'花口轮廓、盘沿的波浪与山石，继续保留与中国器物相联系的线索。'},
      {tag:'生长',text:'盘心的大型棕榈叶饰由两侧花枝框起；郁金香与风信子加入，呈现奥斯曼花卉风格。'},
      {tag:'新色',text:'蓝、绿松石之外，鼠尾草绿与锰紫等新配色改变整只盘的气质：来处与在地选择同在。'}
    ],
    sources:[
      {label:'The Met · Dish with Floral Design · 56.185.2',url:'https://www.metmuseum.org/art/collection/search/453599'},
      {label:'The Met Collection API · object 453599',url:'https://collectionapi.metmuseum.org/public/collection/v1/objects/453599'},
      {label:'项目纹样研究档案 · 借用的元素与当地花卉风格',url:'data/history-archives.json'}
    ],
    map:{from:[104,35],to:[29.72,40.43],bend:166,fromName:'中国',toName:'伊兹尼克',fromRole:'花口与浪石纹',toRole:'烧造地'}
  }
];

export const RING_ORDER=['belitung','delft','verplanck','kendi','barber','mount','kaleido','grape','flowers'];

export const FORM_STRIP=[
  {id:'cv-38369',label:'肯迪',tag:'明 · 青花',caseId:'kendi'},
  {id:'cv-217',label:'肯迪酒杯',tag:'明 · 青花',caseId:'kendi'},
  {id:'cv-238',label:'长颈肯迪',tag:'明天启',caseId:'kendi'},
  {id:'cv-28447',label:'肯迪',tag:'明清',caseId:'kendi'},
  {id:'cv-28449',label:'肯迪',tag:'明',caseId:'kendi'},
  {id:'cv-233',label:'理发师碗',tag:'清 · 粉彩',caseId:'barber'},
  {id:'cv-244',label:'酱油船',tag:'清 · 青花',caseId:null},
  {id:'cv-240',label:'银装青花瓶',tag:'明清 · 银装配',caseId:'mount'}
];

export const CASE_BY_ID=Object.fromEntries(CASES.map(c=>[c.id,c]));
export const GROUP_BY_ID=Object.fromEntries(GROUPS.map(g=>[g.id,g]));
