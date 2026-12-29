"""Ceramic subject tags. Keep short verbatim hits, never infer from AAT or location."""
from collections import Counter
import json
from pathlib import Path
import re

DATA = Path(__file__).resolve().parents[1] / 'data'
RULE = '陶瓷按名称、Metadata 和馆藏描述识别题材，排除泛论与歧义词。其他材料沿用名称和 Metadata。'
# English terms are whole words. Chinese metadata can be traditional Chinese.
TERMS = {
    '莲花': ('lotus(?:es)?', r'[蓮莲]|荷花|荷葉|荷叶'),
    '花卉': (r'floral|flower(?:s|ing|heads?)?|blossoms?|peon(?:y|ies)|chrysanthemums?|tulips?|prunus|magnolias?|rosettes?|hibiscus|camellias?|bouquets?|daisies|carnations?|peach blossom', r'花卉|花[鳥鸟瓣朵叢丛束枝]|[團团折]花|牡丹|菊|[鬱郁]金香|梅花|芙蓉|玉蘭|(?:^|;)\s*花(?=;|$)'),
    '鸟禽': (r'birds?|songbirds?|waterfowl|ducks?|cranes?|pheasants?|parrots?|peacocks?|geese|goose|swallows|cocks?|roosters?|hens?|sparrows?|owls?|magpies?|herons?|egrets?|quails?|kingfishers?',r'(?<!雷)[鸟鳥]|鴛|鸳|鹤|鶴|孔雀|[鸡雞鴨鸭雉鷺鵲]|鸚鵡|鹦鹉'),
    '葡萄': (r'grapes?|grape[ -]?vines?',r'葡萄'),
    '人物': (r'figures?|figurines?|portraits?|humans?|ladies|woman|women|men|man|boys?|girls?|children|dancers?|riders?|warriors?|hunters?|servants?|officials|soldiers?|immortals?|buddhas?|guanyin|bodhisattvas?|archers?|musicians?|scholars?|farmers?|equestrians?',r'人物|人像|肖像|仙人|仙真|侍[女從卫衛]|仕女|男子|女子|[男女]人|男孩|女童|兒童|武士|騎士|[俑佛]|觀音|观音|官員|羅漢|人體姿勢|人身'),
    '龙凤': (r'dragons?|phoenix(?:es)?',r'龍(?!眼|泉)|龙(?!眼|泉)|凤(?!梨)|鳳(?!梨)'),
    '海浪': (r'waves?|wave-pattern',r'海浪|波浪|波涛|波濤|海水紋'),
    '几何': (r'geometric(?:al)?|geometry|diaper(?:-work)?|zig[ -]?zags?|chevrons?|frets?|key[ -]?fret|trellis pattern|scale pattern|cross-hatching|spirals?|lozenges?',r'幾何|几何|[回弦菱雷]紋|回纹|圓渦紋|萬字紋|折帶紋|螺旋[纹紋]'),
    '山水': (r'landscapes?|riverscapes?|bridges?|pagodas?|pavilions?|mountain scenes?|boats?|river scenes?|garden scenes?|fountain of european style|hills',r'山水|仙山|山景|風景|樓閣|庭院|城池|舟楫|遠山|[橋桥]|[樓楼]台'),
    '草木': (r'foliage|foliation|leaves|leafy|bamboo|pine trees?|willow trees?|trees?|palmettes?|branches|plants?|vines?|plantain|fern[s]?|bamboos?',r'植物 \(紋飾\)|[葉叶]|卷草|折枝|松樹|松針|芭蕉|竹[紋纹]|[樹树]'),
    '兽类': (r'horses?|lions?|deer|monkeys?|rabbits?|hares?|dogs?|hounds?|tigers?|camels?|elephants?|oxen|ox|buffalo(?:es)?|bears|sheep|goats?|leopards?|foxes|qilin|boars?|cattle|cats?',r'馬|马|獅|狮|駱駝|骆驼|[鹿犬羊虎兔猴豬]|麒麟|白象|獸首|獵犬|靈獸|獸面|獬豸|辟邪|神獸|瑞獸|mythological beasts|\bfeline\b'),
    '虫蝶': (r'butterfl(?:y|ies)|insects?|beetles?|dragonfl(?:y|ies)|cicadas?|grasshoppers?|crickets?|moths?|bees?',r'[蝶蜻蟬蝉]|昆[虫蟲]'),
    '纹章': (r'armorial(?:s)?|coats? of arms|arms of|heraldic|escutcheons?',r'紋章|纹章|徽章|盾徽|家徽'),
    '水族': (r'fish(?:es)?|carps?|goldfish|crabs?|shrimps?|prawns?|turtles?|tortoises?',r'[魚鱼蟹蝦虾]|海龜'),
    '云纹': (r'clouds?|cloud[ -]scrolls?',r'祥雲|雲紋|云纹|云朵|雲氣|(?:^|;)雲(?=;|$)'),
}
EXTRA = {
    '花卉':r'petals?|flowerheads?|flowering stems|hawthorn|hydrangeas?|poppies',
    '鸟禽':r'peacoks?|kingfishers?|martlets?|waterbirds?|pigeons?|doves?|egrets?',
    '人物':r'sage|attendant|monks?|court scenes?|fishermen|horsemen|shepherd|empress wu zetain',
    '几何':r'spiralling|diapered|dotted ground|zigzagging|lattice patterns?|凸线纹',
    '云纹':r'云龙纹',
    '草木':r'leaf|foliate scrolls?|grasses|foliage scrolls?',
    '兽类':r'gazelles?|squirrels?|ram|rhinoceros|hounds?|stags?|donkey|leopards?',
    '虫蝶':r'dragon[ -]fl(?:y|ies)',
}
PATTERNS = {k: re.compile(rf'\b(?:{en}|{EXTRA.get(k,"(?!)")})\b|(?:{zh})', re.I)
            for k,(en,zh) in TERMS.items()}

# Sections on kiln history, a maker's other subjects and similar objects are
# easy to confuse with the catalogue's description of the item itself.
EXCLUDE = {
    '10854':{'龙凤','莲花'}, '131724':set(TERMS), '134768':{'龙凤','海浪','莲花','草木'},
    '131791':{'山水'}, '25274':{'山水'}, '26101':{'山水','人物','鸟禽'},
    '135149':{'水族','花卉','莲花'}, '135095':{'花卉'}, '134848':{'花卉'},
    '13132':{'花卉'}, '11541':{'草木','花卉'}, '104574':{'草木'},
    '113723':{'人物'}, '38534':{'人物','草木'}, '104575':{'人物'},
    '136108':{'人物'}, '136109':{'人物'}, '5236':{'兽类'}, '158':{'兽类'},
    '2302':{'人物'}, '4978':{'人物'}, '9280':{'人物'}, '9725':{'人物'},
    '135671':{'兽类'}, '385683':{'兽类'}, '190':{'虫蝶'}, '165':{'几何'},
    '7840':{'兽类'}, '242':{'草木','兽类'}, '148':{'花卉'}, '4875':{'葡萄'},
}

def fields(row):
    for name in ('藏品名称_EN','藏品名称_ZN','Metadata_EN','Metadata_ZN','描述_EN','描述_ZN'):
        value = str(row.get(name) or '').strip()
        if value in ('','——','—','--'):
            continue
        # Translated prose sometimes adds objects absent from the catalogue.
        if name.endswith('_ZN') and '北京故宫' not in str(row['博物馆']) and row.get(name[:-2]+'EN') not in (None,'','——','—','--'):
            continue
        if '北京故宫' in str(row['博物馆']) and name.startswith('描述'):
            continue  # Mixed descriptions of neighbouring objects; use the titles.
        yield name,value

def extract(row):
    result = {}
    for field,text in fields(row):
        for tag,pattern in PATTERNS.items():
            for m in pattern.finditer(text):
                if skip(row,field,text,tag,m):
                    continue
                result.setdefault(tag,[]).append(dict(field=field,term=m[0],
                    text=text[max(0,m.start()-42):m.end()+52]))
                break
    return [{'motif':k,'hits':result[k]} for k in TERMS if k in result]

def skip(row,field,text,tag,m):
    word=m[0].lower().strip('; ')
    before=text[:m.start()].lower()
    after=text[m.end():].lower()
    if tag=='龙凤' and re.match(r'[- ]fl(?:y|ies)\b',after):
        return True
    if word in ('plant','plants') and before.endswith('lotus '):
        return True
    if word=='hen' and before.endswith('lou '):
        return True
    if word=='leaf' and re.search(r'(?:gold|dead|tea)[ -]$',before):
        return True
    if word in ('魚','鱼') and after.startswith(('缸','罐')):
        return True
    if not field.startswith('描述'):
        return False
    if tag in EXCLUDE.get(str(row['Main_ID']),()):
        return True
    if tag=='人物' and word.startswith('figur'):
        return bool(re.search(r'\b(animal|lion|bird|horse|dog|ox|camel|duck) $',before)
                    or re.match(r' (?:is )?of (?:a |an )?(?:ram|ox|camel|duck|dog|horse|rhino|mythical|lion|sheep|bird)',after)
                    or str(row['Main_ID']) in {'51125','2207','2324','2333','2334','3840','4968','5366','7441','7967'})
    if word in ('bears','scholar') and not after.startswith(' on carp'):
        return True
    return bool(re.match(r'(?:[ -](?:bowl|pot)| vase)',after) and word in ('flower','fish','prunus')
                or re.match(r'[\s-]+(?:fur|shell green)',after)
                or word=='lozenge' and 'mark:' in before[-12:])

def enrich(item,row):
    if item['material']=='陶瓷':
        assert item['mainId']==str(row['Main_ID']).strip()
        item['motifEvidence']=extract(row)
        item['motifs']=[e['motif'] for e in item['motifEvidence']]

def stats(items):
    return dict(materials=dict(Counter(x['material'] for x in items)),
                materialSupplemented=sum(bool(x['materialBasis']) for x in items),
                materialBasisTypes=dict(Counter(v['type'] for x in items for v in x['materialBasis'])),
                materialAllMulti=sum(len(x['materialAll'])>1 for x in items),
                motifTagged=sum(bool(x['motifs']) for x in items),
                motifCounts=dict(Counter(m for x in items for m in x['motifs'])),
                motifRule=RULE)

if __name__=='__main__':
    items=json.loads((DATA/'official-collection.json').read_text('utf8'))
    rows=json.loads((DATA/'official-records.json').read_text('utf8'))
    for x in items:
        enrich(x,rows[x['rawIndex']])
    audit=json.loads((DATA/'normalized-audit.json').read_text('utf8'))
    audit.update(stats(items))
    (DATA/'official-collection.json').write_text(json.dumps(items,ensure_ascii=False,separators=(',',':')),encoding='utf8')
    (DATA/'normalized-audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2),encoding='utf8')
    print(stats([x for x in items if x['material']=='陶瓷'])['motifCounts'])
