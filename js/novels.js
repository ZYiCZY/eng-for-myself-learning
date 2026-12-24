import {resolveEpubPath} from './novel-chapters.js?v=20261215-audio1';
import { lookupBilingual, traditional, dictionaryReachable } from './dictionary.js?v=20261224-dict1';
import {savePictures,dropPictures} from './book-pictures.js?v=20261223-book1';
const DB_NAME = 'ecu_novels_db_v1';
const DB_VERSION = 1;
const STORE_BOOKS = 'books';
const STORE_DICT = 'dictCache';

export const NOVEL_EXTRA_CATEGORIES = ['小說單字', '日常口語', 'TOEIC', 'IELTS', 'TOEFL', '文學表達'];

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('此瀏覽器不支援 IndexedDB 本機書庫儲存。'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_BOOKS)) {
        db.createObjectStore(STORE_BOOKS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_DICT)) {
        db.createObjectStore(STORE_DICT, { keyPath: 'word' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('開啟本機書庫失敗'));
  });
}

function txRun(storeName, mode, fn) {
  return openDB().then(
    db =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const st = tx.objectStore(storeName);
        const req = fn(st);
        let result;
        req.onsuccess = () => { result=req.result; };
        req.onerror = () => reject(req.error);
        tx.oncomplete = () => { db.close(); resolve(result); };
        tx.onabort = () => { db.close(); reject(tx.error||new Error('本機儲存中斷')); };
        tx.onerror = () => { db.close(); reject(tx.error||new Error('本機儲存失敗')); };
      })
  );
}

// Unlike the display-only listBooks fallback, backup reads must report failures.
export async function listBooksStrict() {
  return (await txRun(STORE_BOOKS,'readonly',st=>st.getAll()))||[];
}
export async function addBackupBooks(books) {
  if(!books.length)return;
  const db=await openDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE_BOOKS,'readwrite'),st=tx.objectStore(STORE_BOOKS);
    tx.oncomplete=()=>{db.close();resolve();};
    tx.onabort=()=>{db.close();reject(tx.error||new Error('書庫合併中斷'));};
    tx.onerror=()=>{ /* transaction abort handler reports failure */ };
    try{for(const b of books)st.add(b);}catch(err){try{tx.abort();}catch{}}
  });
}
export async function listBooks() {
  try {
    const all = await txRun(STORE_BOOKS, 'readonly', st => st.getAll());
    return (all || []).sort((a, b) => String(b.addedAt || '').localeCompare(String(a.addedAt || '')));
  } catch {
    return [];
  }
}

export async function saveBook(book) {
  const {pictures,...text}=book;
  await txRun(STORE_BOOKS, 'readwrite', st => st.put(text));
  // A full device may still have room for the text when the pictures do not fit.
  if(pictures)await savePictures(book.id,pictures).catch(err=>console.warn('Book pictures not kept',err));
  return text;
}

export async function deleteBook(id) {
  await txRun(STORE_BOOKS, 'readwrite', st => st.delete(id));
  await dropPictures(id).catch(()=>{});
}

export async function getDictCacheCount() {
  try {
    return (await txRun(STORE_DICT, 'readonly', st => st.count())) || 0;
  } catch {
    return 0;
  }
}

export async function getCachedDictWord(word) {
  const key = String(word || '').trim().toLowerCase();
  if (!key) return null;
  try {
    return (await txRun(STORE_DICT, 'readonly', st => st.get(key))) || null;
  } catch {
    return null;
  }
}

export async function putCachedDictWord(entry) {
  const key = String(entry?.word || '').trim().toLowerCase();
  if (!key) return;
  try {
    await txRun(STORE_DICT, 'readwrite', st =>
      st.put({ ...entry, word: key, cachedAt: new Date().toISOString() })
    );
  } catch {
    // ignore cache write failure
  }
}

export async function importOfflineDictionaryFile(file) {
  const text = await file.text();
  const entries = [];
  if (file.name.toLowerCase().endsWith('.json')) {
    const data = JSON.parse(text);
    const list = Array.isArray(data) ? data : Object.values(data || {});
    for (const item of list) {
      const w = String(item.word || '').trim().toLowerCase();
      if (!w) continue;
      entries.push({
        word: w,
        pos: String(item.pos || '').trim(),
        en: String(item.en || item.definition || '').trim(),
        zh: String(item.zh || item.translation || item.meaning || '').trim(),
        example: String(item.example || '').trim(),
        source: '離線字典檔'
      });
    }
  } else {
    // CSV / TSV: word,pos,zh,en (or word,zh)
    const lines = text.split(/\r?\n/).filter(l => l.trim());
    for (let i = 0; i < lines.length; i++) {
      const cols = parseSimpleCsvLine(lines[i]);
      if (cols.length < 2) continue;
      const w = cols[0].trim().toLowerCase();
      if (!w || w === 'word' || w === '單字') continue;
      const isThreePlus = cols.length >= 3;
      entries.push({
        word: w,
        pos: isThreePlus ? cols[1].trim() : '',
        zh: isThreePlus ? cols[2].trim() : cols[1].trim(),
        en: cols[3] ? cols[3].trim() : '',
        example: cols[4] ? cols[4].trim() : '',
        source: '離線字典檔'
      });
    }
  }

  if (!entries.length) {
    throw new Error('找不到可匯入的字典詞條（支援 CSV: 單字,詞性,中文,英英 或 JSON）。');
  }

  const db = await openDB();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_DICT, 'readwrite');
    const st = tx.objectStore(STORE_DICT);
    const now = new Date().toISOString();
    for (const e of entries) {
      st.put({ ...e, cachedAt: now });
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  return entries.length;
}

function parseSimpleCsvLine(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

// EPUB pages are XHTML, where <script src="x"/> or <title/> is a complete element. The HTML parser ignores that slash and
// swallows the rest of the page as script or title text, so write the closing tag out before parsing.
const VOID_TAGS=/^(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/i;
const closeEmptyTags=xhtml=>xhtml.replace(/<([a-z][\w:.-]*)((?:\s+[^\s=>\/"']+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*\/>/gi,(all,name,attrs)=>VOID_TAGS.test(name)?all:'<'+name+attrs+'></'+name+'>');

function cleanHtmlToParagraphs(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script, style, nav, svg').forEach(el => el.remove());
  const blocks = [...doc.querySelectorAll('h1, h2, h3, h4, p, li, blockquote')];
  const paras = blocks
    .map(el => (el.textContent || '').replace(/\s+/g, ' ').trim())
    .filter(t => t.length > 0);
  if (paras.length) return paras.join('\n\n');
  return (doc.body?.textContent || '').replace(/\s+\n/g, '\n').trim();
}

// Where each picture stands: after how many of the paragraphs that cleanHtmlToParagraphs keeps.
function pagePictures(html){
  const doc=new DOMParser().parseFromString(html,'text/html'),out=[];let before=0;
  doc.querySelectorAll('script, style, nav').forEach(el=>el.remove());
  for(const el of doc.querySelectorAll('h1, h2, h3, h4, p, li, blockquote, img, image')){
    if(!/^(img|image)$/i.test(el.tagName)){if(!el.closest('svg')&&el.textContent.trim())before++;continue;}
    const href=el.getAttribute('src')||el.getAttribute('xlink:href')||el.getAttribute('href');
    // A picture inside a paragraph of text stands after that paragraph, which has been counted already.
    if(href)out.push([before,href,(el.getAttribute('alt')||'').replace(/\s+/g,' ').trim().slice(0,300)]);
  }
  return out;
}

export async function parseNovelFile(file) {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const baseTitle = file.name.replace(/\.[^.]+$/, '');

  if (ext === 'txt') {
    const raw = await file.text();
    if(!raw.trim())throw new Error('TXT 檔案沒有可閱讀的文字。');
    const parts = raw.split(/\n{3,}|(?=^Chapter\s+\d+)/gim).map(s => s.trim()).filter(Boolean);
    const chapters = parts.length
      ? parts.map((text, idx) => ({ title: `Section ${idx + 1}`, text }))
      : [{ title: 'Full Text', text: raw.trim() }];
    return {
      id: `book_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: baseTitle,
      author: 'TXT 匯入',
      sourceFileName:file.name,
      format: 'txt',
      chapters,
      currentChapter: 0,
      fontSize: 18,
      addedAt: new Date().toISOString()
    };
  }

  if (ext === 'epub') {
    const { default: JSZip } = await import('https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm');
    const zip = await JSZip.loadAsync(await file.arrayBuffer());

    const containerFile = zip.file('META-INF/container.xml');
    if (!containerFile) throw new Error('無效的 EPUB 檔案（缺少 container.xml）。');
    const containerXml = new DOMParser().parseFromString(await containerFile.async('text'), 'application/xml');
    const opfPath = containerXml.getElementsByTagNameNS('*','rootfile')[0]?.getAttribute('full-path');
    if (!opfPath) throw new Error('無法讀取 EPUB 目錄（rootfile）。');

    const opfFile = zip.file(opfPath);
    if (!opfFile) throw new Error(`找不到 OPF 檔案：${opfPath}`);
    const opfDoc = new DOMParser().parseFromString(await opfFile.async('text'), 'application/xml');
    const baseDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';

    const metadata=opfDoc.getElementsByTagNameNS('*','metadata')[0]||opfDoc;
    const meta = name=>[...metadata.getElementsByTagNameNS('*',name)].find(n=>n.textContent?.trim())?.textContent?.trim()||'';
    const title = meta('title') || baseTitle;
    const author = meta('creator') || '未知作者';

    const manifest = new Map();
    const items=[...opfDoc.getElementsByTagNameNS('*','manifest')[0].getElementsByTagNameNS('*','item')];
    items.forEach(it=>manifest.set(it.getAttribute('id'),it));
    const tocLabels=new Map();
    const put=(file,href,label)=>{const path=resolveEpubPath(file,href),name=String(label||'').replace(/\s+/g,' ').trim();if(path&&name&&!tocLabels.has(path))tocLabels.set(path,name);};
    // EPUB3 navigation first, EPUB2 NCX as fallback. Relative paths use the TOC file's own directory.
    for(const item of items.filter(it=>/\bnav\b/.test(it.getAttribute('properties')||''))){
      const path=resolveEpubPath(opfPath,item.getAttribute('href')),entry=zip.file(path);if(!entry)continue;
      const nav=new DOMParser().parseFromString(closeEmptyTags(await entry.async('text')),'text/html');
      const nodes=[...nav.querySelectorAll('nav')];const toc=nodes.find(n=>/\btoc\b/.test(n.getAttribute('epub:type')||'')||n.getAttribute('role')==='doc-toc')||nodes[0];
      for(const a of toc?.querySelectorAll('a[href]')||[])put(path,a.getAttribute('href'),a.textContent);
    }
    for(const item of items.filter(it=>it.getAttribute('media-type')==='application/x-dtbncx+xml')){
      const path=resolveEpubPath(opfPath,item.getAttribute('href')),entry=zip.file(path);if(!entry)continue;
      const ncx=new DOMParser().parseFromString(await entry.async('text'),'application/xml');
      for(const np of ncx.getElementsByTagNameNS('*','navPoint')){
        const lab=np.getElementsByTagNameNS('*','navLabel')[0],content=np.getElementsByTagNameNS('*','content')[0];if(lab&&content)put(path,content.getAttribute('src'),lab.textContent);
      }
    }

    // EPUB cover is optional and only raster images are accepted (no active SVG).
    let coverData='',coverPath='';
    try{
      const coverId=opfDoc.querySelector('meta[name="cover"]')?.getAttribute('content');
      const coverItem=[...opfDoc.querySelectorAll('manifest > item')].find(it=>(it.getAttribute('properties')||'').split(/\s+/).includes('cover-image')||(coverId&&it.getAttribute('id')===coverId));
      const mime=coverItem?.getAttribute('media-type')||'';if(coverItem)coverPath=resolveEpubPath(opfPath,coverItem.getAttribute('href'));
      if(['image/jpeg','image/png','image/webp'].includes(mime)){
        const href=decodeURIComponent((coverItem.getAttribute('href')||'').split('#')[0]),entry=zip.file(baseDir+href)||zip.file(href);
        if(entry){const bytes=await entry.async('uint8array');if(bytes.length<=1500000){const data=await entry.async('base64');coverData='data:'+mime+';base64,'+data;}}
      }
    }catch{}
    const spineIds = [...opfDoc.getElementsByTagNameNS('*','itemref')].filter(el=>el.getAttribute('linear')!=='no').map(el=>el.getAttribute('idref')).filter(Boolean);

    // Pictures are kept as files beside the text (raster only, at most 20 MB a book) and used when the book is exported.
    const types=new Map(items.map(it=>[resolveEpubPath(opfPath,it.getAttribute('href')),it.getAttribute('media-type')])),pictures={};let pictureBytes=0,waiting=[];
    const keepPictures=async(html,from)=>{
      const out=[];
      for(const [at,href,alt] of pagePictures(html)){
        const path=resolveEpubPath(from,href),mime=types.get(path),entry=zip.file(path);
        if(!entry||path===coverPath||!['image/jpeg','image/png','image/gif','image/webp'].includes(mime))continue;
        if(!pictures[path]){const bytes=await entry.async('uint8array');if(pictureBytes+bytes.length>20e6)continue;pictureBytes+=bytes.length;pictures[path]=new Blob([bytes],{type:mime});}
        out.push([at,path,alt]);
      }
      return out;
    };
    // Fonts are often listed as encrypted in books that open normally; only encrypted chapters mean a locked book.
    const lockFile=zip.file('META-INF/encryption.xml'),locked=new Set(lockFile?[...new DOMParser().parseFromString(await lockFile.async('text'),'application/xml').getElementsByTagNameNS('*','CipherReference')].map(el=>resolveEpubPath('',el.getAttribute('URI'))):[]);
    if(spineIds.some(id=>manifest.has(id)&&locked.has(resolveEpubPath(opfPath,manifest.get(id).getAttribute('href')))))throw new Error('這本 EPUB 有 DRM 加密保護，章節內容被鎖住，網站無法讀取。');
    const chapters = [];let pages=0,missing=0,withPictures=0;
    for (let i = 0; i < spineIds.length; i++) {
      const item=manifest.get(spineIds[i]);const href=item?.getAttribute('href');
      if(!href||/\bnav\b/.test(item.getAttribute('properties')||''))continue;
      const fullPath=resolveEpubPath(opfPath,href);
      const entry=zip.file(fullPath);
      pages++;
      if (!entry) {missing++;continue;}
      const html = closeEmptyTags(await entry.async('text'));
      const text = cleanHtmlToParagraphs(html);
      let figures=[];try{figures=await keepPictures(html,fullPath);}catch{}
      // A page with only a picture goes in front of the next chapter.
      if (text.length < 30) {if(/<(?:img|image|svg)\b/i.test(html))withPictures++;waiting.push(...figures.map(f=>[0,f[1],f[2]]));continue;}
      figures=[...waiting,...figures];waiting=[];
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const heading=doc.body?.querySelector('h1,h2,h3,h4')?.textContent?.replace(/\s+/g,' ').trim();
      const tocTitle=tocLabels.get(fullPath)||'';
      chapters.push({id:spineIds[i],sourcePath:fullPath,tocTitle,headingTitle:heading&&heading.length<110?heading:'',title:tocTitle||(heading&&heading.length<110?heading:`Section ${chapters.length+1}`),text,...(figures.length?{figures}:{})});
    }

    if (!chapters.length) {
      throw new Error(!pages?'這本 EPUB 的目錄沒有列出任何章節，檔案可能不完整。'
        :missing===pages?`這本 EPUB 的目錄列了 ${pages} 個章節，但檔案裡都找不到，可能沒有下載完整。`
        :withPictures?`這本 EPUB 的 ${pages} 頁裡沒有文字，內容是圖片（例如漫畫或掃描書），目前只能匯入有文字的書。`
        :`已打開這本 EPUB 的 ${pages} 個章節檔，但裡面都沒有找到文字。檔案沒有加密，可能是內容空白或格式特殊。`);
    }

    return {
      id: `book_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title,
      author,
      sourceTitle:title,sourceAuthor:author,
      format: 'epub',
      sourceFileName:file.name,
      coverData,
      ...(Object.keys(pictures).length?{pictures}:{}),
      chapters,
      currentChapter: 0,
      fontSize: 18,
      addedAt: new Date().toISOString()
    };
  }

  if (ext === 'pdf') {
    const pdfjs = await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.worker.min.mjs';
    const data = new Uint8Array(await file.arrayBuffer());
    const pdf = await pdfjs.getDocument({ data }).promise;
    const totalPages = pdf.numPages;
    let info={};try{info=(await pdf.getMetadata())?.info||{};}catch{}
    const pdfTitle=String(info.Title||'').trim()||baseTitle;
    const pdfAuthor=String(info.Author||'').trim()||'未知作者';

    const pages = [];
    for (let p = 1; p <= totalPages; p++) {
      const page = await pdf.getPage(p);
      const tc = await page.getTextContent();
      const lines = tc.items.map(it => it.str || '').join(' ').replace(/\s+/g, ' ').trim();
      if (lines) pages.push({ page: p, text: lines });
    }

    if (!pages.length) {
      throw new Error('PDF 內沒有可擷取的文字（掃描圖片型 PDF 無法直接解析文字）。');
    }

    // Group every 5 pages into a readable section
    const chunkSize = totalPages > 12 ? 5 : 1;
    const chapters = [];
    for (let i = 0; i < pages.length; i += chunkSize) {
      const slice = pages.slice(i, i + chunkSize);
      const startP = slice[0].page;
      const endP = slice[slice.length - 1].page;
      chapters.push({
        title: startP === endP ? `Page ${startP}` : `Pages ${startP}–${endP}`,
        text: slice.map(x => x.text).join('\n\n')
      });
    }

    return {
      id: `book_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: pdfTitle,
      author: pdfAuthor,
      sourceTitle:pdfTitle,sourceAuthor:pdfAuthor,
      sourceFileName:file.name,
      totalPages,
      format: 'pdf',
      chapters,
      currentChapter: 0,
      fontSize: 18,
      addedAt: new Date().toISOString()
    };
  }

  throw new Error('目前支援 .epub、.pdf 與 .txt 檔案。');
}

export function getCambridgeUrl(word) {
  const clean = encodeURIComponent(String(word || '').trim().toLowerCase());
  return `https://dictionary.cambridge.org/dictionary/english-chinese-traditional/${clean}`;
}

export async function lookupNovelWord(rawWord, store) {
  const clean = String(rawWord || '').replace(/^[^a-zA-Z]+|[^a-zA-Z'-]+$/g, '').trim();
  const key = clean.toLowerCase().replace(/\s+/g,' ');
  if (!key) return null;

  // 1. Check ECU master vocabulary (709+ words + saved novel words)
  const existing = store.getMasterVocabulary().find(
    v => v.key === key || (v.forms || []).some(f => f.toLowerCase() === key)
  );
  if (existing) {
    const full=await lookupBilingual(key);
    return {
      word: existing.word,
      pos: existing.pos,
      phonetic: full?.phonetic||'',
      en: existing.en||full?.en||'',
      zh: full?.zh && full.zh!==existing.zh ? [existing.zh,full.zh].filter(Boolean).join('\n\n') : existing.zh||full?.zh||'',
      coll: existing.coll || '',
      example: existing.example || existing.examples?.[0]?.text || '',
      source: 'ECU 累計詞庫（本機離線）',
      alreadyInBank: true,
      cambridgeUrl: getCambridgeUrl(existing.word)
    };
  }

  // 2. Check IndexedDB offline dictionary cache
  const cached = await getCachedDictWord(key);
  const bilingual=await lookupBilingual(key);
  if(bilingual)return {...bilingual,alreadyInBank:false,cambridgeUrl:getCambridgeUrl(bilingual.word)};
  if (cached?.zh) {
    const converted=await traditional(cached.zh);
    return {
      ...cached,
      zh:converted.text,
      source: `${cached.source || '本機快取字典'}（離線；${converted.converted?'繁體轉換':'原始中文'}）`,
      alreadyInBank: false,
      cambridgeUrl: getCambridgeUrl(cached.word)
    };
  }

  if(cached)return {...cached,alreadyInBank:false,cambridgeUrl:getCambridgeUrl(cached.word)};
  // 3. Query Free Dictionary API (no API key required) & cache locally
  try {
    const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),5000);
    let resp;try{resp=await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(key)}`,{signal:controller.signal});}finally{clearTimeout(timeout);}
    if (resp.ok) {
      const json = await resp.json();
      const first = Array.isArray(json) ? json[0] : null;
      const meaning = first?.meanings?.[0];
      const def = meaning?.definitions?.[0];
      if (first && def) {
        const result = {
          word: first.word || clean,
          pos: meaning.partOfSpeech || '',
          phonetic: first.phonetic || first.phonetics?.find(p => p.text)?.text || '',
          en: def.definition || '',
          zh: '',
          coll: '',
          example: def.example || '',
          source: 'Free Dictionary API（已快取至本機）',
          alreadyInBank: false,
          cambridgeUrl: getCambridgeUrl(first.word || clean)
        };
        await putCachedDictWord(result);
        return result;
      }
    }
  } catch {
    // Offline or network error
  }

  const unreachable = !(await dictionaryReachable(key));
  return {
    word: clean,
    pos: '',
    phonetic: '',
    en: '',
    zh: '',
    coll: '',
    example: '',
    source: unreachable ? '連不上字典' : '尚未收錄（可點劍橋字典查詢並手動填入存檔）',
    unreachable,
    alreadyInBank: false,
    cambridgeUrl: getCambridgeUrl(clean)
  };
}
