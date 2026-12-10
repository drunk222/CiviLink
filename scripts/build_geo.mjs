import fs from 'node:fs';
import {buildGeoIndex} from '../geo-model.js';
const items=JSON.parse(fs.readFileSync(new URL('../data/official-collection.json',import.meta.url),'utf8')),index=buildGeoIndex(items);
const resolved=items.filter(x=>index.byId.get(x.id).refs.length).length;
const audit={records:items.length,recordsWithResolvedPlaces:resolved,unresolvedRecords:items.length-resolved,method:'Explicit place-role parsing and alias dictionary; country/region anchors are schematic; uncertain and alternative production attributions do not generate relation edges.',relationGroups:index.links.size,relationMemberships:[...index.links.values()].reduce((n,l)=>n+l.ids.length,0),groups:[...index.links.values()].map(l=>({key:l.key,count:l.ids.length})).sort((a,b)=>b.count-a.count)};
fs.writeFileSync(new URL('../data/geo-audit.json',import.meta.url),JSON.stringify(audit,null,2)+'\n');console.log(JSON.stringify(audit));
