"""Convert OpenStax CNXML sources (github.com/openstax/osbooks-*, CC BY-NC-SA 4.0) into ECU library packs.

Usage: python3 scripts/build-open-books.py <folder holding the osbooks-* checkouts>
Text only: figures, tables of data, exercises, answer keys and reference lists are left out, and each
pack says so. Licence is read from every collection file; anything that is not Creative Commons stops the build.
"""
import json, pathlib, re, sys
import xml.etree.ElementTree as ET
SRC = pathlib.Path(sys.argv[1])
OUT = pathlib.Path('books/open')
C = '{http://cnx.rice.edu/cnxml}'; COL = '{http://cnx.rice.edu/collxml}'; MD = '{http://cnx.rice.edu/mdml}'
BOOKS = [  # repo, slug, subject, Chinese description
 ('psychology', 'psychology-2e', '心理學', '睡眠、記憶、情緒、性格與人際關係'),
 ('introduction-sociology', 'introduction-sociology-3e', '社會學', '文化、家庭、媒體、性別與社會議題'),
 ('introduction-anthropology', 'introduction-anthropology', '人類學', '語言、飲食、儀式與世界各地的生活'),
 ('introduction-philosophy', 'introduction-philosophy-2e', '哲學', '東西方思想、倫理、美學與人生意義'),
 ('world-history', 'world-history-volume-1', '世界史（至 1500）', '古文明、帝國、宗教與絲路'),
 ('world-history', 'world-history-volume-2', '世界史（1400 起）', '大航海、革命、兩次大戰到當代'),
 ('astronomy', 'astronomy-2e', '天文學', '行星、恆星、黑洞與宇宙起源'),
 ('business-ethics', 'business-ethics', '商業倫理', '職場、企業責任與真實案例'),
 ('principles-marketing', 'principles-marketing', '行銷學', '品牌、消費者行為與廣告'),
 ('foundations-information-systems', 'foundations-information-systems', '資訊管理', '企業資訊系統、資料與資安'),
]
SKIP_CLASS = re.compile(r'learning-objectives|link-to-learning|review-questions|references|critical-thinking|delete-me|check-understanding|reflection-questions|knowledge-check|personal-application|short-answer|section-quiz|further-research|own-words|application-questions|assessment-questions|beyond-book|group-activities|thought-questions|figuring-for-yourself|media-video|discussion|multiple-choice|homework|works-cited|suggested-resources|essential-learning|further-reading|marketing-plan|closing-company|os-embed')
SKIP_TITLE = re.compile(r'^(references|bibliography|review questions|critical thinking|further (reading|research|exploration)|for further exploration|answer key|collaborative group activities|.*questions|works cited|websites|videos|articles|books)$', re.I)
SKIP_TAG = {C+t for t in ('exercise','figure','media','table','title','label','footnote','equation')}
SKIP_MODULE = re.compile(r'^(answer key|references|bibliography|index|preface)$', re.I)

def flat(el):
    """Inline text, dropping empty figure links, media and footnotes."""
    s = el.text or ''
    for k in el:
        if k.tag in (C+'footnote', C+'media', C+'figure', C+'list', C+'note', C+'table'): pass
        elif k.tag == C+'newline': s += ' '
        elif k.tag == C+'link' and not ''.join(k.itertext()).strip(): s += '\uE000'
        else: s += flat(k)
        s += k.tail or ''
    return s
def tidy(s):
    s = re.sub(r'\((?:see |shown in |refer to |as shown in |and |,|;|\s|\uE000)*\uE000(?:see |and |,|;|\s|\uE000)*\)', '', s, flags=re.I)
    s = s.replace('\uE000', 'the figure')
    s = re.sub(r'\s+', ' ', s).strip()
    return re.sub(r'\s+([,.;:!?])', r'\1', s)
def blocks(el, out):
    for k in el:
        if SKIP_CLASS.search(k.get('class', '')): continue
        t = k.tag
        if t in (C+'section', C+'note', C+'example', C+'quote'):
            title = k.find(C+'title'); name = tidy(flat(title)) if title is not None else ''
            if name and SKIP_TITLE.match(name): continue
            n = len(out)
            if t == C+'quote' and k.find(C+'para') is None: out.append(tidy(flat(k))); continue
            blocks(k, out)
            if name and len(out) > n: out.insert(n, name)
        elif t == C+'para':
            title = k.find(C+'title')
            if title is not None: out.append(tidy(flat(title))); k.remove(title)
            s = tidy(flat(k))
            if s: out.append(s)
            for x in k:
                if x.tag in (C+'list', C+'note'): blocks([x], out)
        elif t == C+'list':
            for it in k.findall(C+'item'):
                s = tidy(flat(it)) or ' '.join(tidy(flat(p)) for p in it.findall(C+'para'))
                if s: out.append('• ' + s)
        elif t in SKIP_TAG: continue
        else: blocks(k, out)
def module(repo, mid):
    root = ET.parse(SRC/f'osbooks-{repo}'/'modules'/mid/'index.cnxml').getroot()
    title = tidy(flat(root.find(C+'title')))
    if SKIP_MODULE.match(title): return title, ''
    out = []; blocks(root.find(C+'content'), out)
    g = root.find(C+'glossary')
    if g is not None:
        out.append('Key terms')
        for d in g.findall(C+'definition'):
            out.append('• ' + tidy(flat(d.find(C+'term'))) + ' — ' + ' '.join(tidy(flat(m)) for m in d.findall(C+'meaning')))
    return title, '\n\n'.join(x for x in out if x)
def build(repo, slug, subject, zh):
    root = ET.parse(SRC/f'osbooks-{repo}'/'collections'/f'{slug}.collection.xml').getroot()
    md = root.find(COL+'metadata'); title = md.find(MD+'title').text.strip(); lic = md.find(MD+'license')
    if 'creativecommons.org/licenses/' not in lic.get('url', ''): raise SystemExit(f'{slug}: licence not Creative Commons')
    licence, licence_url = lic.text.strip(), lic.get('url').replace('http:', 'https:')
    source = f'https://openstax.org/details/books/{slug}'
    chapters = []; num = 0
    def walk(node, prefix):
        nonlocal num
        i = 0
        for k in node.find(COL+'content'):
            if k.tag == COL+'subcollection':
                name = k.find(MD+'title').text.strip()
                if k.find(f'{COL}content/{COL}subcollection') is not None: walk(k, ''); continue
                num += 1; walk(k, f'{num}|{name}')
            else:
                t, text = module(repo, k.get('document'))
                if len(text.split()) < 60: continue
                if prefix:
                    n, name = prefix.split('|', 1)
                    t = f'{n} · {name}' if i == 0 and t.lower().startswith('introduction') else f'{n}.{i} {t}' if i else f'{n} · {t}'
                chapters.append({'title': t, 'text': text}); i += 1
    walk(root, '')
    about = '\n\n'.join([f'{title} — OpenStax, Rice University.', f'Read the complete official edition, with figures and exercises, free at {source}',
        f'Licence: {licence} ({licence_url})', 'This reading copy was adapted for ECU: text only. Figures, tables, exercises and reference lists were removed. It is shared under the same licence, for non-commercial study. OpenStax does not endorse this adaptation.'])
    chapters.insert(0, {'title': 'Copyright and source', 'text': about})
    words = sum(len(c['text'].split()) for c in chapters)
    book = {'id': 'openstax-'+slug, 'title': title, 'author': 'OpenStax', 'category': 'study', 'sourceUrl': source, 'licence': licence, 'licenceUrl': licence_url, 'chapters': chapters}
    (OUT/f'{slug}.json').write_text(json.dumps({'format': 'ecu-library-pack', 'version': 1, 'name': title, 'books': [book]}, ensure_ascii=False)+'\n', encoding='utf-8')
    return {'slug': slug, 'title': title, 'subject': subject, 'description': zh, 'sections': len(chapters)-1, 'words': words, 'sourceUrl': source, 'licence': 'CC BY-NC-SA 4.0' if 'by-nc-sa/4.0' in licence_url else licence, 'licenceUrl': licence_url}
OUT.mkdir(parents=True, exist_ok=True)
index = [build(*b) for b in BOOKS]
(OUT/'index.json').write_text(json.dumps({'books': index}, ensure_ascii=False, indent=1)+'\n', encoding='utf-8')
for b in index: print(b['slug'], b['sections'], b['words'])
