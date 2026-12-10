// Regional anchors are deliberately approximate, not workshops or transport stops.
const countries=[
 ['cn','中国',104,35,'china|chine'],['jp','日本',138,37,'japan'],['kr','韩国',128,36,'korea'],['vn','越南',106,16,'vietnam'],['my','马来西亚',103,4,'malaysia'],['ph','菲律宾',122,12,'philippines'],['id','印度尼西亚',118,-3,'indonesia'],
 ['in','印度',79,22,'india'],['bd','孟加拉国',90,24,'bangladesh'],['pk','巴基斯坦',69,30,'pakistan'],['ir','伊朗',54,32,'iran|persia'],['iq','伊拉克',44,33,'iraq'],['tr','土耳其',35,39,'turkey|turquie'],['sy','叙利亚',38,35,'syria|syrie'],['eg','埃及',30,27,'egypt'],
 ['gb','英国',-3,54,'great britain|britain|england|uk|united kingdom|angleterre|scotland'],['fr','法国',2,47,'france'],['nl','荷兰',5,52,'netherlands'],['de','德国',10,51,'germany|allemagne'],['it','意大利',12,43,'italy|italie'],['es','西班牙',-4,40,'spain|espagne'],['be','比利时',4.5,50.5,'belgium|belgique'],
 ['se','瑞典',15,62,'sweden'],['dk','丹麦',10,56,'denmark'],['ch','瑞士',8,47,'switzerland'],['ie','爱尔兰',-8,53,'eire|ireland'],['hu','匈牙利',19,47,'hungary'],['ru','俄罗斯',90,60,'russia'],['gr','希腊',23,39,'greece'],['pl','波兰',19,52,'poland'],['ua','乌克兰',32,49,'ukraine'],
 ['us','美国',-99,39,'united states|united states of america|usa'],['br','巴西',-52,-12,'brazil'],['mx','墨西哥',-102,24,'mexico'],['ar','阿根廷',-64,-35,'argentina'],['au','澳大利亚',134,-25,'australia'],['nz','新西兰',173,-41,'new zealand'],['za','南非',25,-29,'south africa'],
 ['africa','非洲（区域）',20,3,'africa'],['europe','欧洲（区域）',17,52,'europe'],['central-asia','中亚（区域）',67,42,'central asia|asie centrale']
];
export const REGION_ANCHORS=Object.fromEntries(countries.map(([id,label,lon,lat,aliases])=>[id,{id,label,lon,lat,precision:['africa','europe','central-asia'].includes(id)?'region':'country',aliases:aliases.split('|')} ]));
const cities=[
 ['jingdezhen','景德镇','cn',117.2,29.3,'jingdezhen'],['delft','代尔夫特','nl',4.36,52.01,'delft'],['iznik','伊兹尼克','tr',29.72,40.43,'iznik'],['beijing','北京','cn',116.4,39.9,'beijing'],['shanghai','上海','cn',121.5,31.2,'shanghai'],['guangzhou','广州','cn',113.3,23.1,'guangzhou|canton'],['shenzhen','深圳','cn',114.1,22.5,'shenzhen'],['hong-kong','香港','cn',114.2,22.3,'hong kong'],
 ['zhejiang','浙江','cn',120,29,'zhejiang'],['fujian','福建','cn',118,26,'fujian'],['dehua','德化','cn',118.2,25.5,'dehua'],['zhangzhou','漳州','cn',117.6,24.5,'zhangzhou'],['hebei','河北','cn',115,38,'hebei'],['henan','河南','cn',113.5,34,'henan'],['handan','邯郸','cn',114.5,36.6,'handan'],['changsha','长沙','cn',113,28.2,'changsha'],['guangdong','广东','cn',113.3,23,'guangdong'],
 ['xinjiang','新疆','cn',86,42,'xinjiang'],['gansu','甘肃','cn',103,37,'gansu'],['dunhuang','敦煌','cn',94.7,40.1,'dunhuang'],['london','伦敦','gb',-.12,51.5,'london'],['paris','巴黎','fr',2.35,48.86,'paris'],['new-york','纽约','us',-74,40.7,'new york|long island'],['california','加利福尼亚','us',-120,37,'california'],['seattle','西雅图','us',-122.3,47.6,'seattle'],['boston','波士顿','us',-71.1,42.4,'boston'],['san-francisco','旧金山','us',-122.4,37.8,'san francisco'],
 ['staffordshire','斯塔福德郡','gb',-2,52.8,'staffordshire|stoke-on-trent|etruria|shelton|fenton|longton'],['derby','德比','gb',-1.5,52.9,'derby'],['essex','埃塞克斯','gb',.6,51.8,'essex'],['berkshire','伯克郡','gb',-1,51.4,'berkshire'],['birmingham','伯明翰','gb',-1.9,52.5,'birmingham'],['edinburgh','爱丁堡','gb',-3.2,55.95,'edinburgh'],['manchester','曼彻斯特','gb',-2.2,53.5,'manchester'],['coalport','科尔波特','gb',-2.45,52.62,'coalport'],['rugby','拉格比','gb',-1.26,52.37,'rugby'],['campden','奇平坎普登','gb',-1.78,52.05,'chipping campden'],['swinton','斯温顿','gb',-1.3,53.5,'swinton'],
 ['nantes','南特','fr',-1.55,47.2,'nantes'],['angers','昂热','fr',-.55,47.5,'angers'],['rouen','鲁昂','fr',1.1,49.4,'rouen'],['orleans','奥尔良','fr',1.9,47.9,'orléans|orleans'],['lyon','里昂','fr',4.8,45.75,'lyon'],['sevres','塞夫勒','fr',2.2,48.8,'sèvres|sevres|manufacture de sèvres'],['vincennes','万塞讷','fr',2.44,48.85,'vincennes'],['beauvais','博韦','fr',2.1,49.4,'beauvais'],['alsace','阿尔萨斯','fr',7.5,48,'alsace'],['ile-france','法兰西岛','fr',2.5,48.6,'ile-de-france = ile de france'],
 ['meissen','迈森','de',13.5,51.2,'meissen'],['augsburg','奥格斯堡','de',10.9,48.4,'augsburg'],['nuremberg','纽伦堡','de',11.1,49.45,'nuremberg'],['lucca','卢卡','it',10.5,43.8,'lucques = lucca'],['florence','佛罗伦萨','it',11.25,43.77,'florence = firenze'],['sicily','西西里','it',14,37.5,'sicile'],['liege','列日','be',5.6,50.6,'liege'],['courtrai','科特赖克','be',3.3,50.8,'courtrai'],['athens','雅典','gr',23.7,38,'athènes'],['byzantium','拜占庭','tr',29,41,'byzance'],['antioch','安条克','tr',36.2,36.2,'antioche'],
 ['cairo','开罗','eg',31.2,30,'old cairo'],['karatsu','唐津','jp',129.97,33.45,'karatsu'],['cirebon','井里汶','id',108.6,-6.7,'cirebon'],['delhi','新德里','in',77.2,28.6,'new delhi'],['aarhus','奥胡斯','dk',10.2,56.2,'aarhus'],['wellington','惠灵顿','nz',174.8,-41.3,'wellington'],['dublin','都柏林','ie',-6.3,53.35,'dublin'],['korzec','科雷茨','ua',27.2,50.6,'korzec'],['wroclaw','弗罗茨瓦夫','pl',17,51.1,'wroclaw'],['kronstadt','喀琅施塔得','ru',29.8,60,'kronstadt']
];
const aliases=new Map();
for(const x of Object.values(REGION_ANCHORS))for(const alias of [x.label,...x.aliases])aliases.set(alias.toLowerCase(),{...x,country:x.id});
for(const [id,label,country,lon,lat,names] of cities)for(const name of names.split('|'))aliases.set(name,{id,label,country,lon,lat,precision:'locality'});
export const PLACE_ANCHORS=Object.fromEntries([...aliases.values()].map(place=>[place.id,place]));
export const ROLE_LABELS={design:'设计',production:'制作',decoration:'装饰加工',found:'发现/出土',origin:'地点原文',photograph:'摄影',collection:'收藏'};
export const RELATION_LABELS={design:'设计与制作',decoration:'制作与装饰',found:'制作与发现'};
export const MUSEUM_REGIONS={'the V&A':'gb','卢浮宫博物馆':'fr','北京故宫博物院（故宫专题）':'cn','大都会艺术博物馆':'us','京都国立博物馆':'jp','台北故宫博物馆':'cn','澳大利亚国家博物馆':'au','正仓院':'jp'};
const clean=s=>s.toLowerCase().trim().replace(/\s+/g,' ');
export function resolvePlace(name){
  name=clean(name).replace(/^[;,\s]+|[;,\s]+$/g,'');return aliases.get(name)||null;
}
function rolesFor(text){
  const t=text.toLowerCase(),roles=[];
  if(/\bdesigned\b/.test(t))roles.push('design');
  if(/\bmade\b|manufactured|produced|assembled|carved|woven|weaving|\bprinted\b/.test(t))roles.push('production');
  if(/decorated|painted|mounted|mount,|embroidered|embroidering|hand sewing/.test(t))roles.push('decoration');
  if(/\bfound\b|excavat|discovered/.test(t))roles.push('found');
  if(/photographed/.test(t))roles.push('photograph');
  return roles.length?roles:['origin'];
}
export function parsePlaces(raw){
  if(!raw||raw==='未标注')return [];
  const text=raw.replaceAll('_x000D_',' ').replace(/\((?:city|Massachusetts)\)/gi,'').replace(/\s+/g,' '),refs=[];
  for(const match of text.matchAll(/([^()]+)\(([^()]*)\)/g)){
    let name=match[1].trim(),place=resolvePlace(name);
    if(!place&&name==='manufacture')place=resolvePlace(match[2].split('->').at(-1));
    if(!place)continue;
    for(const role of rolesFor(match[2]))refs.push({...place,role,raw:match[0].trim(),uncertain:/\?|probably|possibly/i.test(text)});
  }
  if(!refs.length){
    const normalized=text.replace(/\([^)]*\)/g,'').trim();
    let place=resolvePlace(normalized),role='origin';
    if(/^made in /i.test(normalized)){place=resolvePlace(normalized.replace(/^made in /i,''));role='production';}
    if(!place&&/^probably made in canton/i.test(text))place=resolvePlace('canton');
    if(!place&&/^yunnan province/i.test(text))place=resolvePlace('china');
    if(place)refs.push({...place,role,raw:text,uncertain:/\?|probably|possibly/i.test(text)});
  }
  return [...new Map(refs.map(r=>[`${r.id}:${r.role}`,r])).values()];
}
export function recordRelations(refs){
  const certain=refs.filter(r=>!r.uncertain),made=[...new Set(certain.filter(r=>r.role==='production').map(r=>r.country))];
  // Different production countries can be alternative attributions; no implied itinerary.
  if(made.length!==1)return [];
  const links=[];
  for(const type of ['design','decoration','found']){
    for(const r of certain.filter(r=>r.role===type)){
      const from=type==='design'?r.country:made[0],to=type==='design'?made[0]:r.country;
      if(from!==to)links.push({key:`${type}|${from}|${to}`,type,from,to});
    }
  }
  return [...new Map(links.map(x=>[x.key,x])).values()];
}
export function buildGeoIndex(items){
  const byId=new Map(),links=new Map();
  for(const x of items){const refs=parsePlaces(x.region),relations=recordRelations(refs);byId.set(x.id,{refs,relations});for(const r of relations){if(!links.has(r.key))links.set(r.key,{...r,ids:[]});links.get(r.key).ids.push(x.id);}}
  return {byId,links};
}
export function aggregateRelations(items,index,type='design'){
  const selected=new Set(items.map(x=>x.id));return [...index.links.values()].filter(x=>x.type===type).map(x=>({...x,ids:x.ids.filter(id=>selected.has(id))})).filter(x=>x.ids.length).map(x=>({...x,count:x.ids.length})).sort((a,b)=>b.count-a.count||a.key.localeCompare(b.key));
}
export function aggregatePlaces(items,index,role='all',includeUncertain=true,precision='country'){
  const counts=new Map();
  for(const x of items){const refs=index.byId.get(x.id)?.refs||[];const ids=role==='collection'?[MUSEUM_REGIONS[x.museum]].filter(Boolean):[...new Set(refs.filter(r=>(role==='all'||r.role===role)&&(includeUncertain||!r.uncertain)).map(r=>precision==='locality'?r.id:r.country))];for(const id of ids){if(!counts.has(id))counts.set(id,{...PLACE_ANCHORS[id],ids:[]});counts.get(id).ids.push(x.id);}}
  return [...counts.values()].map(x=>({...x,count:x.ids.length})).sort((a,b)=>b.count-a.count);
}
export const projectWorld=(lon,lat,width=1000,height=480)=>({x:(lon+180)/360*width,y:(82-Math.max(-60,Math.min(82,lat)))/142*height});
export function landPath(geo,width=1000,height=480){
  const polygon=rings=>rings.map(ring=>ring.map((point,i)=>{const p=projectWorld(point[0],point[1],width,height);return `${i?'L':'M'}${p.x.toFixed(2)},${p.y.toFixed(2)}`;}).join('')+'Z').join('');
  return geo.features.map(f=>f.geometry.type==='Polygon'?polygon(f.geometry.coordinates):f.geometry.type==='MultiPolygon'?f.geometry.coordinates.map(polygon).join(''):'').join('');
}
