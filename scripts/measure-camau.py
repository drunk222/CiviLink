"""Photo-space measurements of matched cup and saucer views, reproducible with Pillow and NumPy."""
import json
from pathlib import Path
from PIL import Image
import numpy as np

root = Path(__file__).resolve().parents[1]
records = json.loads((root/'data/official-collection.json').read_text('utf8'))
raw = json.loads((root/'data/official-records.json').read_text('utf8'))
result = {}
for x in records:
    r = raw[x['rawIndex']]
    if 'ca mau' not in r['描述_EN'].lower():
        continue
    assert str(r['Main_ID']) == x['mainId'] and r['尺寸']=='Diameter 6.5 cm'
    assert r['Metadata_EN']=='figures;boat;bridge' and r['分类_EN']=='teabowl;ceramics'
    im = np.asarray(Image.open(root/x['image']).convert('RGB').resize((400,300)),float)
    gray = im.mean(axis=2)
    # Locate the circular rim using the luminance change on the upper and side arcs.
    theta = np.linspace(-3.22, .08, 80)
    cx,cy,rad = np.mgrid[245:267:2,148:174:2,78:99:2].reshape(3,-1,1)
    def arc(delta):
        return gray[np.rint(cy+(rad+delta)*np.sin(theta)).astype(int),
                    np.rint(cx+(rad+delta)*np.cos(theta)).astype(int)]
    score = np.clip(arc(-4)-arc(4),-40,130).mean(axis=1)
    j = score.argmax()
    u,v,radius = [int(p[j,0]) for p in (cx,cy,rad)]
    y,z = np.ogrid[:300,:400]
    angle = (np.arctan2(z-u,v-y)%(2*np.pi)*12/np.pi).astype(int)
    region = (z-u)**2+(y-v)**2 < (radius*.85)**2
    red,green,blue = im.transpose(2,0,1)
    ink = (blue-red>32)&(blue-green>14)
    per = lambda mask: round(100*ink[mask].mean(),1)
    # Central patch on the cup wall, away from rim, foot and background.
    rgb = np.median(im[203:223,86:108],axis=(0,1)).astype(int)
    result[x['mainId']] = [u,v,radius,per(region),[per(region&(angle==i)) for i in range(24)],rgb.tolist()]
assert len(result)==85
(root/'camau-data.js').write_text('// scripts/measure-camau.py\nexport default '+json.dumps(result,separators=(',',':'))+';\n',encoding='utf8')
print(len(result),min(x[3] for x in result.values()),max(x[3] for x in result.values()))

