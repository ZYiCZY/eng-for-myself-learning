"""Build data/ecu-features.json from books/features/*.md: articles written by ECU (with AI help), never copied or reworded news.

Header lines (title, section, level, art, date), a blank line, then paragraphs. Short lines are subheadings.
[words](https://address) becomes a link in the reader. Every article must end with a "Sources" list.
"""
import json, pathlib, re
ROOT=pathlib.Path(__file__).resolve().parent.parent
SITE='https://zyiczy.github.io/eng-for-myself-learning/open-knowledge.html?feature='
NOTE='ECU 自編文章，AI 協助編寫，不是新聞報導。查證用的資料列在文末。'
LINK=re.compile(r'\[([^\]]+)\]\((https://[^)\s]+)\)')
width=lambda s:len(s.encode('utf-16-le'))//2  # JavaScript counts UTF-16 units
curly=lambda s:re.sub(r'(^|[\s(])"',r'\1“',s).replace('"','”').replace("'",'’')
def build(path):
    head,body=path.read_text(encoding='utf-8').strip().split('\n\n',1)
    meta=dict(x.split(': ',1) for x in head.splitlines()); paras=[]; links=[]
    for line in [NOTE]+[x.strip() for x in body.splitlines() if x.strip()]:
        out=''; at=0
        for m in LINK.finditer(line): out+=line[at:m.start()]+m[1]; at=m.end(); links.append([len(paras),width(out),m[2]])
        paras.append(curly(out+line[at:]))
    if 'Sources' not in paras or not links: raise SystemExit(f'{path.name}: no sources')
    if not (ROOT/'assets/engravings'/f"{meta['art']}.webp").exists(): raise SystemExit(f"{path.name}: no engraving {meta['art']}")
    words=len(' '.join(paras[1:paras.index('Sources')]).split())
    return dict(title=curly(meta['title']),url=SITE+path.stem,date=meta['date']+'T00:00:00Z',author='AI 協助編寫',section=meta['section'],level=meta['level'],art=meta['art'],words=words,text='\n\n'.join(paras),links=links)
items=[build(p) for p in sorted((ROOT/'books/features').glob('*.md'))]
out={'sources':{'ECU 自編':{'topic':'自編專題','licence':'ECU 自編內容','items':items}}}
(ROOT/'data/ecu-features.json').write_text(json.dumps(out,ensure_ascii=False,indent=1)+'\n',encoding='utf-8')
for i in items: print(i['level'],i['words'],i['section'],i['title'])
