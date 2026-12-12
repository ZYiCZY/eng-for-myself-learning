"""Build a bundled, Traditional Chinese dictionary from upstream ECDICT.
The supplied ZIP is an independently filtered export; this build is not byte-identical.
"""
import csv, json, re, shutil, urllib.request
from pathlib import Path
from collections import defaultdict
from opencc import OpenCC

root = Path('dict/generated')
if root.exists(): shutil.rmtree(root)
root.mkdir(parents=True)
url = 'https://raw.githubusercontent.com/skywind3000/ECDICT/master/ecdict.csv'
urllib.request.urlretrieve(url, '/tmp/ecu-ecdict.csv')
urllib.request.urlretrieve('https://raw.githubusercontent.com/skywind3000/ECDICT/master/LICENSE', str(root/'LICENSE-ECDICT.txt'))
cc = OpenCC('s2twp')
groups = defaultdict(dict)
rows = 0
with open('/tmp/ecu-ecdict.csv', encoding='utf-8-sig', newline='') as f:
    for r in csv.DictReader(f):
        word = ' '.join((r.get('word') or '').strip().lower().split())
        zh = (r.get('translation') or '').strip().replace('\\n', '\n')
        if not word or not zh: continue
        prefix = word[:2]
        shard = prefix if re.fullmatch('[a-z]{1,2}',prefix) else '_other'
        en = (r.get('definition') or '').strip().replace('\\n','\n')
        value = [cc.convert(zh), en, r.get('pos') or '', r.get('phonetic') or '']
        previous = groups[shard].get(word)
        if previous:
            if value[0] not in previous[0].split('\n\n'):
                previous[0] += '\n\n' + value[0]
            for i in range(1,4):
                if not previous[i]: previous[i] = value[i]
        else: groups[shard][word] = value
        rows += 1
for shard, entries in groups.items():
    (root / (shard+'.json')).write_text(json.dumps(entries,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
(root/'manifest.json').write_text(json.dumps({'version':1,'wordCount':sum(map(len,groups.values())),'sourceRows':rows,'source':url,'language':'zh-Hant-TW','shards':sorted(groups)},ensure_ascii=False),encoding='utf-8')
print('Generated', rows, 'rows and', sum(map(len,groups.values())), 'unique entries')
