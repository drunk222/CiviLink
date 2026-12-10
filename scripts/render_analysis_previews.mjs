// Exports the exact SVG chart functions used by the workbenches for review/report figures.
// These are chart exports, not browser screenshots.
import fs from 'node:fs';
import {Resvg} from '@resvg/resvg-js';
import {buildGeoIndex} from '../geo-model.js';
import {motifMatrix} from '../analysis-model.js';
import {worldMap,relationFlow,matrixSVG} from '../analysis-charts.js';
const root=new URL('../',import.meta.url),read=file=>fs.readFileSync(new URL(file,root),'utf8');
const items=JSON.parse(read('data/official-collection.json')),geo=buildGeoIndex(items),land=JSON.parse(read('assets/geo/land.geojson'));
const style=read('analysis.css');
const charts={geography:worldMap(items,geo,land,{geoLayer:'design'}),relationships:relationFlow(items,geo,'design'),motifs:matrixSVG(motifMatrix(items,'museum',geo),'museum','count')};
for(const [name,markup] of Object.entries(charts)){
  let svg=markup.match(/<svg[\s\S]*?<\/svg>/)[0];
  svg=svg.replace(/\s(data-[\w-]+)(?=[\s>])/g,' $1=""');
  svg=svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace(/(<svg[^>]*>)/,`$1<style><![CDATA[:root{--teal:#285f68;--ink:#24434b;--muted:#647a78}text{font-family:"Microsoft YaHei",sans-serif}${style}]]></style>`);
  fs.writeFileSync(new URL(`docs/chart-${name}.svg`,root),svg);
  const image=new Resvg(svg,{background:'#fbfcf8',fitTo:{mode:'width',value:name==='motifs'?1200:1400},font:{loadSystemFonts:true,defaultFontFamily:'Microsoft YaHei'}}).render().asPng();
  fs.writeFileSync(new URL(`docs/chart-${name}.png`,root),image);console.log(name,image.length);
}
