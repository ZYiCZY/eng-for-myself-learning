"""Convert public-domain mysteries (Standard Ebooks sources on GitHub, edits dedicated CC0) into ECU library packs.

Usage: python3 -I scripts/build-mystery-novels.py <folder holding the github.com/standardebooks/<repo> checkouts>
A book is only listed here when it is public domain in the United States and its author died more than
70 years ago. The build stops if the source file no longer carries the public-domain and CC0 statement.
"""
import base64, io, json, pathlib, re, sys
import xml.etree.ElementTree as ET
from PIL import Image
SRC = pathlib.Path(sys.argv[1]); OUT = pathlib.Path('books/novels')
X = '{http://www.w3.org/1999/xhtml}'; T = '{http://www.idpf.org/2007/ops}type'
DC = '{http://purl.org/dc/elements/1.1/}'; OPF = '{http://www.idpf.org/2007/opf}'
POE = ['the-murders-in-the-rue-morgue', 'the-mystery-of-marie-roget', 'the-purloined-letter', 'thou-art-the-man', 'the-gold-bug', 'the-telltale-heart', 'the-black-cat', 'the-cask-of-amontillado', 'the-pit-and-the-pendulum', 'the-fall-of-the-house-of-usher']
BOOKS = [  # repo, slug, display title, first published, author's death, accent, kind, Chinese description, chosen files
 ('arthur-conan-doyle_the-adventures-of-sherlock-holmes', 'adventures-of-sherlock-holmes', '', '1892', 1930, '英式', '短篇推理', '十二個獨立案件，一次讀一篇就好。第一次讀古典推理，從這本開始。', None),
 ('arthur-conan-doyle_the-hound-of-the-baskervilles', 'hound-of-the-baskervilles', '', '1902', 1930, '英式', '長篇推理', '荒原、家族詛咒和一隻發光的獵犬。福爾摩斯最有名的長篇。', None),
 ('edgar-allan-poe_short-fiction', 'poe-tales-of-mystery', 'Tales of Mystery and Suspense', '1839–1846', 1849, '美式', '推理與心理懸疑', '十篇精選：第一位名偵探 Dupin 的三件案子，加上〈告密的心〉〈黑貓〉等心理驚悚。句子較難。', POE),
 ('g-k-chesterton_the-innocence-of-father-brown', 'innocence-of-father-brown', '', '1911', 1936, '英式', '短篇推理', '不起眼的小個子神父，靠理解人心破案。十二篇，詭計很巧。', None),
 ('robert-louis-stevenson_the-strange-case-of-dr-jekyll-and-mr-hyde', 'jekyll-and-hyde', '', '1886', 1894, '英式', '心理懸疑', '《化身博士》。篇幅短，跟著律師一步步追查 Hyde 是誰。', None),
 ('john-buchan_the-thirty-nine-steps', 'thirty-nine-steps', '', '1915', 1940, '英式', '間諜驚悚', '公寓裡多了一具屍體，主角只好一路逃亡。節奏最快的一本。', None),
 ('wilkie-collins_the-moonstone', 'moonstone', '', '1868', 1889, '英式', '長篇推理', '生日宴後寶石失蹤，由不同證人輪流敘述。很長，適合慢慢讀。', None),
 ('anna-katharine-green_the-leavenworth-case', 'leavenworth-case', '', '1878', 1935, '美式', '長篇推理', '紐約富翁死在自家書房，兩位姪女都有嫌疑。美國早期偵探小說代表作。', None),
 ('washington-irving_the-sketch-book-of-geoffrey-crayon-gent', 'legend-of-sleepy-hollow', 'The Legend of Sleepy Hollow', '1820', 1859, '美式', '鄉野懸疑', '《沉睡谷傳說》，無頭騎士的故事。只有一篇，但句子長、生字多。', ['the-legend-of-sleepy-hollow']),
 ('nathaniel-hawthorne_the-house-of-the-seven-gables', 'house-of-the-seven-gables', '', '1851', 1864, '美式', '哥德懸疑', '老宅、舊仇和一張失蹤的地契。氣氛濃、節奏慢，適合想挑戰的時候。', None),
]
SKIP = {'titlepage', 'imprint', 'colophon', 'uncopyright', 'halftitlepage', 'endnotes', 'loi', 'dedication'}
ROMAN = re.compile(r'^[IVXLC]+$')

def tidy(s):
    s = re.sub('[\u2060\ufeff\u200b]', '', s).replace('\u2011', '-')
    return re.sub(r'\s+', ' ', s).strip()
def flat(el):
    s = el.text or ''
    for k in el:
        if 'noteref' in k.get(T, ''): pass
        elif k.tag == X+'br': s += '\n'
        elif k.tag == X+'img': s += '[Illustration: ' + k.get('alt', '') + ']'
        else: s += flat(k)
        s += k.tail or ''
    return s
def lines(el):
    """Paragraph text; a <br/> in verse or an address becomes a space so words never run together."""
    return tidy(flat(el))
def blocks(el, out):
    for k in el:
        t = k.tag
        if t in (X+'p', X+'h1', X+'h2', X+'h3', X+'h4', X+'h5', X+'h6', X+'li', X+'cite', X+'figure', X+'dt', X+'dd', X+'q'):
            if t == X+'li' and k.find(X+'p') is not None: blocks(k, out); continue
            s = lines(k)
            if s: out.append(s)
        elif t == X+'hgroup':
            s = ' · '.join(x for x in (lines(c) for c in k) if x)
            if s: out.append(s)
        elif t == X+'hr': out.append('* * *')
        elif t == X+'table':
            for r in k.iter(X+'tr'):
                s = ' '.join(x for x in (lines(c) for c in r) if x)
                if s: out.append(s)
        elif len(k) and k.tag in (X+'section', X+'article', X+'blockquote', X+'div', X+'header', X+'footer', X+'ol', X+'ul'):
            if tidy(k.text or ''): out.append(lines(k))
            else: blocks(k, out)
        else:
            s = lines(k)
            if s: out.append(s)
def contents(book):
    """file name -> [titles from the outermost entry inwards], from the book's own table of contents."""
    found = {}
    def walk(ol, above):
        for li in ol.findall(X+'li'):
            a = li.find(X+'a'); name = pathlib.Path(a.get('href')).name; title = lines(a); kids = li.find(X+'ol')
            if '#' not in name: found.setdefault(name.removesuffix('.xhtml'), above + [title])
            if kids is not None: walk(kids, above if name.startswith('halftitle') else above + [title])
    root = ET.parse(book/'src/epub/toc.xhtml').getroot()
    walk(next(n for n in root.iter(X+'nav') if n.get('id') == 'toc').find(X+'ol'), [])
    return found
def build(repo, slug, name, year, died, accent, kind, zh, chosen):
    folder = SRC/repo; opf = ET.parse(folder/'src/epub/content.opf').getroot(); md = opf.find(OPF+'metadata')
    rights = md.find(DC+'rights').text
    if 'United States public domain' not in rights or 'CC0 1.0 Universal' not in rights or died + 70 >= 2026: raise SystemExit(slug + ': rights not confirmed')
    title = name or md.find(DC+'title').text; author = md.find(DC+'creator').text
    source = md.find(DC+'identifier').text.replace('url:', ''); original = md.find(DC+'source').text
    names = contents(folder)
    files = chosen or [i.get('idref').removesuffix('.xhtml') for i in opf.find(OPF+'spine')]
    chapters = []
    for f in files:
        if f in SKIP: continue
        body = ET.parse(folder/'src/epub/text'/(f+'.xhtml')).getroot().find(X+'body'); out = []; blocks(body, out)
        path = names[f]; label = path[-1]
        if ROMAN.match(label): label = 'Chapter ' + label
        above = [p.split(':')[0] for p in path[:-1]] if not chosen else []
        # The heading is already the chapter title, so it is not repeated as the first paragraph.
        if out and re.sub(r'\W+', '', out[0]).lower() in (re.sub(r'\W+', '', path[-1]).lower(), re.sub(r'\W+', '', label).lower()): out.pop(0)
        if sum(len(x.split()) for x in out) < 40: continue   # a part's title page only
        chapters.append({'title': ' · '.join(above + [label]), 'text': '\n\n'.join(out)})
    words = sum(len(c['text'].split()) for c in chapters)
    about = '\n\n'.join([f'{title} — {author}. First published {year}.',
        f'Public domain: the author died in {died}, and the text is in the public domain in the United States and in countries that protect a work for up to 70 years after the author’s death. In a country with a longer term, please check your local law.',
        f'This text comes from the Standard Ebooks edition ({source}), whose editors dedicate their work to the public domain under CC0 1.0. Original transcription: {original}',
        (f'ECU chose {len(chosen)} {"tales" if len(chosen) > 1 else "tale"} from the complete collection. ' if chosen else '') + 'ECU changed the layout only: formatting, footnote links and picture files were removed. No sentence was rewritten.',
        'The story is a product of its time and may contain attitudes and words that are offensive today. They are kept as the author wrote them.'])
    chapters.insert(0, {'title': 'Copyright and source', 'text': about})
    art = io.BytesIO(); Image.open(folder/'images/cover.jpg').convert('RGB').resize((280, 420), Image.LANCZOS).save(art, 'WEBP', quality=72, method=6)
    (OUT/f'{slug}.webp').write_bytes(art.getvalue())
    book = {'id': 'mystery-'+slug, 'title': title, 'author': author, 'category': 'fiction', 'sourceUrl': source, 'licence': 'Public domain (CC0 1.0 edition)', 'licenceUrl': 'https://creativecommons.org/publicdomain/zero/1.0/',
            'cover': 'data:image/webp;base64,' + base64.b64encode(art.getvalue()).decode(), 'chapters': chapters}
    (OUT/f'{slug}.json').write_text(json.dumps({'format': 'ecu-library-pack', 'version': 1, 'name': title, 'books': [book]}, ensure_ascii=False)+'\n', encoding='utf-8')
    return {'slug': slug, 'title': title, 'author': author, 'year': year, 'died': died, 'accent': accent, 'kind': kind, 'description': zh, 'sections': len(chapters)-1, 'words': words, 'sourceUrl': source, 'originalUrl': original}
def original():
    """ECU's own story. The .txt file is the source: '# ' starts a chapter, blank lines separate paragraphs."""
    def quotes(s):   # typographic quotes, matching the other books
        s = re.sub(r'(^|[\s(—])"', r'\1“', s, flags=re.M).replace('"', '”')
        return re.sub(r"(^|[\s(—“])'", r'\1‘', s, flags=re.M).replace("'", '’')
    slug, title, author = 'the-seventh-cup', 'The Seventh Cup', 'ECU Original'
    parts = re.split(r'^# (.+)$', (OUT/f'{slug}.txt').read_text(encoding='utf-8'), flags=re.M)[1:]
    chapters = [{'title': t.strip(), 'text': quotes(body.strip().replace('*', ''))} for t, body in zip(parts[::2], parts[1::2])]
    cover = (OUT/f'{slug}.webp').read_bytes()
    book = {'id': 'mystery-'+slug, 'title': title, 'author': author, 'category': 'fiction', 'cover': 'data:image/webp;base64,' + base64.b64encode(cover).decode(), 'chapters': chapters}
    (OUT/f'{slug}.json').write_text(json.dumps({'format': 'ecu-library-pack', 'version': 1, 'name': title, 'books': [book]}, ensure_ascii=False)+'\n', encoding='utf-8')
    return {'slug': slug, 'title': title, 'author': author, 'original': True, 'accent': '英式', 'kind': '原創推理', 'description': '大雪封路的莊園，六個人，七個茶杯。線索全在英文裡，解答前會停下來讓你先猜。', 'sections': len(chapters), 'words': sum(len(c['text'].split()) for c in chapters)}
OUT.mkdir(parents=True, exist_ok=True)
index = [original()] + [build(*b) for b in BOOKS]
(OUT/'index.json').write_text(json.dumps({'books': index}, ensure_ascii=False, indent=1)+'\n', encoding='utf-8')
for b in index: print(b['slug'], b['sections'], b['words'])
