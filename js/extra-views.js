import {battleScene} from './battle-scene.js?v=20261228-stars1';
import {chapterLabels,readingProgress} from './novel-chapters.js?v=20261215-audio1';
import {ENGRAVING_NOTE,engravingFor,exportMenu,paperDate,storyBands} from './newspaper.js?v=20261224-read2';
import {renderChapterStudy,readStats,chapterRecord} from './novel-study.js?v=20261215-audio1';
import {bookIdentity} from './book-identity.js?v=20261215-audio1';
import {shelfRows} from './library-shelf.js?v=20261230-shelves1';
import {ownShelves,ownShelf,onShelf,SHELF_NAME_MAX} from './library-shelves.js?v=20261230-shelves1';
import {LIBRARY_CATEGORIES,categoryCounts,categoryLabel} from './library-categories.js?v=20261223-b1';
import {safeSource} from './library-pack.js?v=20261223-mystery1';
import {ereaderDoor,renderEreaderBook} from './ereader.js?v=20261230-shelves1';
import {SAMPLE_BOOK} from './reading-support.js?v=20261225-shelf1';
import {creatureArt} from './creature-art.js?v=20261215-audio1';
import {castConfig,portrait} from './academy-cast.js?v=20261215-audio1';
import { novelResume, novelNote, chapterSearch, studioLog } from './studios.js?v=20261215-audio1';
import { esc, getPosterForSeries } from './ui-shared.js?v=20261215-audio1';
import { DUNGEONS, MONSTERS, WORLDS, RELICS, HERO_PATHS, HERO_PETS, campaignProgress, getLevelInfo, loadGameProfile } from './game.js?v=20261229-words1';
import { NOVEL_EXTRA_CATEGORIES } from './novels.js?v=20261224-dict1';

export { getPosterForSeries };

const chapterRecordLabel=(b,ch,log)=>chapterRecord(b,ch,log).completed?"本章已讀（取消）":"讀完本章 · 標記已讀";
const articleCredit=a=>{const at=a.lastIndexOf(' · ');return at<0?['',a]:[a.slice(0,at),a.slice(at+3)];};
const renderSource=(b,name)=>{if(b.licence==='ECU 自編內容')return '<p class="small muted reader-source">ECU 自編文章，AI 協助編寫，不是新聞報導。查證用的資料列在文末。</p>';const url=safeSource(b.sourceUrl);if(!url)return '';const lic=safeSource(b.licenceUrl);return `<p class="small muted reader-source">來源：<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${name?`看 ${esc(name)} 原文 ↗`:esc(url)}</a>${b.licence?' · 授權：'+(lic?`<a href="${esc(lic)}" target="_blank" rel="noopener noreferrer">${esc(b.licence)}</a>`:esc(b.licence)):''}</p>`;};
// Licensed articles keep the links of the original: a small ↗ (drawn in CSS, so the text itself is unchanged) follows the linked words.
export function linkedParagraph(para,links=[]){
  let out='',last=0;
  for(const [,end,url] of [...links].sort((a,b)=>a[1]-b[1])){if(end<last||end>para.length||!/^https?:\/\//.test(url))continue;out+=tokenizeNovelParagraph(para.slice(last,end))+`<a class="reader-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="原文連結：${esc(url.replace(/^https?:\/\//,'').split('/')[0])}"></a>`;last=end;}
  return out+tokenizeNovelParagraph(para.slice(last));
}
function tokenizeNovelParagraph(para) {
  const re = /([A-Za-z][A-Za-z'-]*)/g;
  let out = '';
  let last = 0;
  for (const m of para.matchAll(re)) {
    out += esc(para.slice(last, m.index));
    const word = m[1];
    out += `<span class="reader-token" data-reader-word="${esc(word)}">${esc(word)}</span>`;
    last = m.index + word.length;
  }
  return out + esc(para.slice(last));
}

export function renderNovels(store, uiState) {
  const allBooks = uiState.novelBooks || [];
  const books = allBooks.filter(b=>b.id!==SAMPLE_BOOK.id);
  const shelf=uiState.shelfOptions||{},log=studioLog(),listing=shelfRows(books,log,shelf),counts=categoryCounts(books,log),picked=new Set(uiState.shelfPicked||[]);
  const mine=ownShelves(log),current=mine.find(s=>s.id===shelf.own)||null,here=new Set(allBooks.map(b=>b.id)),away=current?Object.entries(current.books).filter(([id])=>!here.has(id)):[];
  const batchTo=uiState.shelfBatchCategory||(mine.length?'own:'+mine[0].id:'fiction');
  const putLabel=id=>{const on=mine.filter(s=>onShelf(s,id)).map(s=>s.name);return on.length?'我的分類：'+esc(on.join('、')):'放進我的分類';};
  const options=(values,current)=>values.map(([v,t])=>'<option value="'+esc(v)+'" '+(current===v?'selected':'')+'>'+esc(t)+'</option>').join('');
  const activeBook = allBooks.find(b => b.id === uiState.activeBookId) || null;
  const displayTitle=b=>bookIdentity(b).title;
  const displayAuthor=b=>bookIdentity(b).author;
  const novelWords = store.getNovelWords();
  const novelGrammar = store.getNovelGrammar();
  const dictCount = uiState.dictCacheCount || 0;
  // Phones start with the panels folded so the text is on the first screen.
  const panel=(key)=>(uiState.readerPanels?.[key]??!matchMedia("(max-width:700px)").matches)?"open":"";

  if (activeBook) {
    const chIdx = Math.max(0, Math.min(activeBook.chapters.length - 1, activeBook.currentChapter || 0));
    const chapter = activeBook.chapters[chIdx] || { title: 'Chapter 1', text: '' };
    const fontSize = activeBook.fontSize || 18;
    const paras = chapter.text.split(/\n+/).map(p => p.trim()).filter(Boolean);
    // Licensed news articles (library-pack.js articlePack ids) get the newspaper look; the drop cap skips credit lines.
    const isArticle=/^article-/.test(activeBook.id),firstPara=isArticle?paras.findIndex(p=>p.length>140&&/^[A-Za-z]/.test(p)&&!/originally published|was produced by|creative commons/i.test(p)):-1;
    const bookmark = activeBook.bookmarks?.[chIdx];const log=studioLog(),resume=novelResume(activeBook.id,chIdx,log),hits=chapterSearch(activeBook,uiState.novelSearch);

    const labels=chapterLabels(activeBook),label=labels[chIdx],progress=readingProgress(activeBook,chIdx,resume??bookmark??0,log);
    // Articles open as a newspaper page with the tools after the story; the e-reader (Paper 7) keeps the book layout.
    const news=isArticle&&!uiState.novelFocus&&labels.length===1;
    const newsPanel=key=>news?(uiState.readerPanels?.[key]?"open":""):panel(key);
    const [credit,outlet]=isArticle?articleCredit(displayAuthor(activeBook)):[],wordCount=isArticle?chapter.text.split(/\s+/).filter(Boolean).length:0;
    const paragraph=(p,i)=>`<div class="novel-paragraph reader-paragraph${i===firstPara?' news-first':news&&i>firstPara&&p.length<70&&/^[A-Z]/.test(p)&&!/[.!?:,;”"'’)]$/.test(p)?' news-subhead':''}" id="novel-p-${i}" data-reader-index="${i}"><p>${linkedParagraph(p,(chapter.links||[]).filter(l=>l[0]===i))}</p>${bookmark===i?'<span class="reader-mark">書籤</span>':""}${novelNote(activeBook.id,chIdx,i,log)?`<button class="reader-note-link" data-novel-note="${i}">已存筆記</button>`:""}</div>`;
    const [leadBand,...moreBands]=news?storyBands(paras):[];
    const band=list=>`<div class="news-band">${list.map(i=>paragraph(paras[i],i)).join("")}</div>`;
    const newsStory=news&&leadBand.length?`<div class="news-lead"><figure class="news-figure"><img src="${esc(engravingFor(outlet,label.label))}" alt="" width="960" height="640" decoding="async"><figcaption>${ENGRAVING_NOTE}</figcaption></figure>${band(leadBand)}</div>${moreBands.map(band).join("")}`:"";
    const newsTop=`<header class="reader-top news-top" id="readerTop"><div class="reader-top-row">${uiState.readerFrom?'<button class="btn sm" data-act="readerBack">← 上一頁</button>':''}<button class="btn sm" data-act="closeBook">書庫</button>${exportMenu()}<button class="btn sm" data-novel-focus>電子閱讀器</button></div></header>`;
    const newsNav=`<nav class="reader-bottom" aria-label="閱讀導覽"><span id="novelLocalProgress" data-label="已讀到">已讀到 ${progress.local}%</span><button class="btn sm" data-act="saveNovelPosition">記住位置</button><button class="btn sm" data-act="resumeManualNovel">回到續讀</button><button class="btn sm" data-reader-jump-panel="settings">字級設定</button></nav>`;
    const newsRail=`<aside class="news-rail"><section><h3>來源與授權</h3>${renderSource(activeBook,outlet)}</section><section><h3>邊讀邊查</h3><p>${activeBook.tapLookup!==false?'點文章裡的任何一個英文字，就能查意思。':'點字查詢目前關閉，可在下方「閱讀設定」打開。'}</p></section></aside>`;
    const settingsBody=`<div class="row"><button class="btn sm" data-act="novelFontDown">A−</button><button class="btn sm" data-act="novelFontUp">A+</button><span class="small muted">${fontSize}px</span><label>行距 <select class="field" id="novelLineHeight">${[1.5,1.8,2,2.2].map(v=>`<option value="${v}" ${(activeBook.lineHeight||1.8)===v?"selected":""}>${v}</option>`).join("")}</select></label><label>紙張 <select class="field" id="novelPaper">${[["auto","跟隨網站"],["paper","米白"],["white","白色"],["night","夜間"]].map(([v,t])=>`<option value="${v}" ${(activeBook.readerPaper||"auto")===v?"selected":""}>${t}</option>`).join("")}</select></label><label><input type="checkbox" id="novelTapLookup" ${activeBook.tapLookup!==false?"checked":""}> 點字查詢</label></div><div class="row"><label>本章分類 <select class="field" id="novelKind"><option value="auto" ${!activeBook.chapterKinds?.[chIdx]?"selected":""}>自動</option>${[["body","正文"],["front","前置頁"],["part","分部"],["back","附錄"]].map(([v,t])=>`<option value="${v}" ${activeBook.chapterKinds?.[chIdx]===v?"selected":""}>${t}</option>`).join("")}</select></label><button class="btn sm" data-act="setNovelBodyStart">${activeBook.bodyStart===chIdx?"取消正文起點":"設為正文起點"}</button><button class="btn sm" data-act="renameNovelChapter">修改章節名稱</button></div><p class="small muted">原始章名：${esc(label.original||"未提供")} · 原文閱讀不顯示逐段中文。</p>`;
    const toolsBody=`<div class="row"><input type="search" id="novelSearchInput" class="field" value="${esc(uiState.novelSearch||"")}" placeholder="搜尋本章單字／片語"><button class="btn sm" data-novel-search>搜尋本章</button></div>${uiState.novelSearch?`<div class="row">${hits.map(h=>`<button class="btn sm" data-novel-jump="${h.i}">第 ${h.i+1} 段</button>`).join("")||"沒有符合段落"}</div>`:""}<div class="row"><button class="btn sm" data-act="lookupNovelSelection">查選取片語</button><button class="btn sm" data-act="openNovelGrammarModal">記錄小說句型</button><button class="btn sm" data-act="openPronunciation" data-novel-record="true">跟讀錄音</button><button class="btn sm" data-act="startBookQuest">本書單字冒險</button></div><p class="small muted">點字查詢；長按選取片語或整句，閱讀下方工具列會出現。段落筆記及既有翻譯資料仍保留，但翻譯不再顯示。</p>`;
    const fold=(key,name,body)=>`<details class="reader-panel" data-reader-panel="${key}" ${newsPanel(key)}><summary>${name}</summary><div class="reader-panel-content">${body}</div></details>`;
    const settingsPanel=fold('settings','閱讀設定',settingsBody),toolsPanel=fold('tools','查字、句型與本章工具',toolsBody);
    const tocBody=`<div class="row"><select id="novelChapterSelect" class="field" aria-label="選擇章節" style="flex:1;min-width:0">${labels.map((c,idx)=>`<option value="${idx}" ${idx===chIdx?"selected":""}>［${esc(c.tag)}］${esc(c.label)}</option>`).join("")}</select></div><div class="reader-toc">${labels.map((c,idx)=>`<button class="reader-toc-item ${idx===chIdx?"selected":""}" data-novel-goto="${idx}" ${idx===chIdx?'aria-current="page"':""}><span>${esc(c.tag)}</span><strong>${esc(c.label)}</strong>${chapterRecord(activeBook,idx,log).completed&&c.kind==="body"?" ✓":""}</button>`).join("")}</div>`;
    const selection=`<div class="reader-selection" id="readerSelection" hidden><div class="row between"><strong id="readerSelectedText"></strong><button class="btn sm" data-act="clearReaderSelection" aria-label="關閉">×</button></div><div id="readerSelectionMeaning" class="lookup-out" role="status"></div><div class="row"><button class="btn primary sm" data-act="lookupNovelSelection">查字／加入單字</button><button class="btn sm" data-act="openNovelGrammarModal">加入句型／文法</button><button class="btn sm" data-act="noteReaderSelection">段落筆記</button><button class="btn sm" data-act="bookmarkReaderSelection">書籤</button></div></div>`;
    const textStyle=`font-size:${Math.min(28,Math.max(14,Number(fontSize)||18))}px;line-height:${[1.5,1.8,2,2.2].includes(Number(activeBook.lineHeight))?Number(activeBook.lineHeight):1.8}`,paper=esc(["auto","paper","white","night"].includes(activeBook.readerPaper)?activeBook.readerPaper:"auto");
    const text=paras.map(paragraph).join("")||'<p class="muted">本章無文字內容。</p>';
    const chapterEnd=`<button class="btn" data-act="novelPrevCh" ${chIdx===0?"disabled":""}>← 上一章</button>${label.kind==="body"?`<button class="btn sm" data-act="markNovelRead">${chapterRecordLabel(activeBook,chIdx,log)}</button>`:""}<button class="btn primary" data-act="novelNextCh" ${chIdx>=labels.length-1?"disabled":""}>下一章 →</button>`;
    if(uiState.novelFocus)return renderEreaderBook(uiState,{title:displayTitle(activeBook),author:displayAuthor(activeBook),tag:label.tag,label:label.label,paper,tap:activeBook.tapLookup!==false,style:textStyle,text,source:renderSource(activeBook),end:chapterEnd,local:progress.local,position:progress.position,selection,panels:{toc:tocBody,settings:settingsBody,tools:toolsBody,study:label.kind==="body"?renderChapterStudy(activeBook,chIdx,log):""}});
    return `
      <div class="reader-library reading-container ${isArticle?'news-article ':''}${news?'news-page ':''}">
        ${news?newsTop:`<header class="reader-top" id="readerTop"><div class="reader-top-row">${uiState.readerFrom?'<button class="btn sm" data-act="readerBack">← 上一頁</button>':''}<button class="btn sm" data-act="closeBook">書庫</button><div class="reader-book-name"><strong>${esc(displayTitle(activeBook))}</strong><small>${esc(displayAuthor(activeBook))}</small></div><button class="btn sm" data-novel-focus>電子閱讀器</button></div><div class="reader-top-row"><span class="reader-current">${esc(label.tag)} · ${esc(label.label)}</span><span id="novelGlobalProgress">全書 ${progress.position}%</span><span id="novelLocalProgress">本章 ${progress.local}%</span></div><div class="reader-top-row"><button class="btn sm" data-act="saveNovelPosition">記住目前位置</button><button class="btn sm" data-act="resumeManualNovel">回到續讀位置</button><span class="small muted">已讀正文 ${progress.completed}/${progress.total} · ${progress.pct}%</span></div></header>`}
        ${news?"":`<details class="reader-panel" data-reader-panel="toc" ${panel("toc")}><summary>章節目錄 <span class="small muted">${chIdx+1}/${labels.length}</span></summary><div class="reader-panel-content">${tocBody}</div></details>${settingsPanel}${toolsPanel}`}
        <section class="reader-page" data-paper="${paper}">${news?`<a class="news-name" href="./open-knowledge.html" title="回到報紙頭版">The Island Courier</a><p class="news-date" lang="en">${paperDate()} · <span class="news-outlet">${esc(outlet)}</span></p>`:`<div class="reader-chapter-label">${esc(label.tag)}</div>`}<h2 id="readerChapterTitle">${esc(label.label)}</h2>${news?`<p class="news-byline">${credit?`By ${esc(credit)} · `:""}${wordCount} 字，約 ${Math.max(1,Math.round(wordCount/200))} 分鐘</p><div class="news-cols">`:renderSource(activeBook)}<article id="novelReaderText" class="article-body novel-body" data-tap="${activeBook.tapLookup!==false}" style="${textStyle}">${news&&paras.length?newsStory:text}</article>${news?`${newsRail}</div><div class="row between reader-page-end">${label.kind==="body"?`<button class="btn sm" data-act="markNovelRead">${chapterRecordLabel(activeBook,chIdx,log).replace('本章','本篇')}</button>`:""}<a class="np-go" href="./open-knowledge.html">回到報紙頭版 →</a></div>`:`<div class="row between reader-page-end">${chapterEnd}</div>`}</section>
        ${news?settingsPanel+toolsPanel:""}
        ${label.kind==="body"?`<details class="reader-panel" data-reader-panel="study" ${newsPanel("study")}><summary>閱讀進度與本章練習</summary><div class="reader-panel-content">${renderChapterStudy(activeBook,chIdx,log)}</div></details>`:""}
        ${selection}
        ${news?newsNav:`<nav class="reader-bottom" aria-label="閱讀導覽"><button class="btn sm" data-act="novelPrevCh" ${chIdx===0?"disabled":""}>上一章</button><button class="btn sm" data-reader-jump-panel="toc">章節目錄</button><button class="btn sm" data-act="novelNextCh" ${chIdx>=labels.length-1?"disabled":""}>下一章</button><button class="btn sm" data-reader-jump-panel="settings">閱讀設定</button></nav>`}
      </div>`;
  }

  return `
    <section class="hero-card hero-poster" style="--hero-img:url('./assets/posters/everyday-stories.webp')">
      <div class="eyebrow">NOVEL LIBRARY & DICTIONARY READER</div>
      <h1>The Grand Library · 英文原著圖書館</h1>
      <p>匯入無 DRM 的 <strong>EPUB、PDF 或 TXT</strong> 英文小說，點任意單字即查解釋與劍橋雙解，一鍵收錄進「小說單字」與「小說文法」，自動連動詞庫、間隔複習與打怪副本！</p>
      <div class="row">
        <span class="tag ok">已收錄小說單字：${novelWords.length} 詞</span>
        <span class="tag neutral">已收錄小說文法：${novelGrammar.length} 筆</span>
        <span class="tag neutral">內建字典：${uiState.bundleCount?uiState.bundleCount.toLocaleString()+" 詞":"確認中"}</span><span class="tag neutral">本機字典：${(uiState.bilingualCount||0).toLocaleString()} 詞</span>
      </div>
    </section>

    ${ereaderDoor()}

    <details class="card" data-reader-panel="import" ${allBooks.length?panel("import"):"open"}><summary>匯入電子書</summary><div class="grid-2 mt-sm">
      <section>
        <h3>1. 匯入英文小說（EPUB / PDF / TXT）</h3>
        <p class="small muted">檔案僅在你的瀏覽器本機解析並存入 IndexedDB；登入「帳號備份」後會放進你自己的帳號，不會公開。EPUB/PDF 初次解析需網路下載解析套件；掃描 PDF、DRM 檔案不支援。線上查字時會傳送查詢單字。</p>
        <div class="stack mt-sm">
          <input type="file" id="novelFileInput" class="field" multiple accept=".epub,.pdf,.txt,.json,application/json,application/epub+zip,application/pdf,text/plain" ${uiState.novelLoading||uiState.novelLibraryLoading||uiState.novelLibraryError?'disabled':''}>
          <p class="small muted">可同時選取多本書；重複內容會保留原有進度，不建立第二本。單本失敗不影響其他書籍。也可選 ECU 書籍包（.json），一次匯入整批書並自動分類。</p>
          ${uiState.novelImportSummary?'<p role="status" class="small">'+esc(uiState.novelImportSummary)+'</p>':''}
          ${uiState.novelLoading ? `<div class="callout info mb-0">正在解析電子書章節，請稍候...</div>` : ''}
          ${uiState.novelError ? `<div class="callout bad mb-0">${esc(uiState.novelError)}</div>` : ''}
        </div>
      </section>

      <details data-reader-panel="dictionary" ${panel("dictionary")}><summary>字典設定與離線下載</summary>
        <div class="dict-install-panel"><div class="eyebrow">ECDICT · OFFLINE DICTIONARY</div><h3>內建繁體英漢字典</h3><p class="small">${uiState.bundleCount?`內建字典共 ${uiState.bundleCount.toLocaleString()} 個單字與片語。`:"正在確認內建字典資料。"} 本機已有 ${(uiState.bilingualCount||0).toLocaleString()} 個詞條。查詢會自動載入繁體資料，不必自行上傳。</p>
        <button type="button" class="btn primary" data-act="installBilingual" ${uiState.dictInstalling?'disabled':''}>${uiState.dictInstalling?'正在安裝…':'備用：下載完整字典'}</button>
        <button type="button" class="btn" data-act="installFullOffline" ${uiState.dictInstalling?"disabled":""}>下載完整繁體離線字典（選用）</button><p class="small muted">首次完整下載需要網路、足夠儲存空間與較長時間；一般查詢不必下載。</p><p class="small muted" id="dictInstallStatus" data-dict-status role="status">${esc(uiState.dictInstallStatus||'自動載入，無需匯入')}</p>
        <label class="small" for="ecdictFileInput">選用：匯入其他自備字典 ZIP / CSV（非必要）：</label><input type="file" id="ecdictFileInput" class="field" accept=".csv,.zip" ${uiState.dictInstalling?'disabled':''}>
        <p class="small muted"><a href="https://github.com/skywind3000/ECDICT" target="_blank" rel="noopener">ECDICT 來源及 MIT 授權</a> · <a href="https://raw.githubusercontent.com/skywind3000/ECDICT/master/ecdict.csv" target="_blank" rel="noopener">原始 CSV</a> · <a href="https://github.com/nk2028/opencc-js" target="_blank" rel="noopener">OpenCC</a></p></div>
        <div class="row mt-sm"><input id="libraryDictQuery" type="search" class="field" style="flex:1;min-width:120px" placeholder="輸入英文單字或片語"><button type="button" class="btn primary" data-act="libraryDictionarySearch">查詢字典</button></div><p class="small muted">查字順序：<strong>① ECU ${store.getMasterVocabulary().length} 去重累計詞庫</strong> → <strong>② 內建 ECDICT 與本機快取</strong> → <strong>③ 線上英英字典（查過自動存本機離線）＋ 劍橋英漢雙解連結</strong>。</p>
        <label class="small" for="offlineDictInput"><strong>匯入自備離線字典（CSV / JSON）</strong></label>
        <div class="row mt-sm">
          <input type="file" id="offlineDictInput" class="field" accept=".csv,.txt,.json">
        </div>
        <p class="small muted mt-sm mb-0">CSV 欄位格式：<code>單字,詞性,中文解釋,英英解釋,例句</code>（自編詞表；原始 ECDICT CSV 使用上方專屬安裝）。</p>
      </details>
    </div></details>

    <details class="card" id="mysteryNovels"><summary>推理懸疑小說 · 站內全文（福爾摩斯、愛倫坡、原創新作…）</summary></details>
    <details class="card" id="openTextbooks"><summary>免費教科書 · 站內全文（心理、歷史、哲學、天文、行銷…）</summary></details>

    <section class="card">
      <div class="row between">
        <h2>我的原著藏書（${books.length} 本）</h2>
        <div class="row">
          <button type="button" class="btn sm" data-act="openNovelGrammarModal">＋ 手動新增小說文法</button>
          <button type="button" class="btn sm" data-nav="vocab">查看小說單字 →</button>
        </div>
      </div>
      ${uiState.novelLibraryLoading?'<p role="status">正在讀取本機書庫…</p>':uiState.novelLibraryError?'<p class="callout bad" role="alert">本機書庫讀取失敗，不能確認藏書數量。請重試，原書籍未被刪除。</p><button class="btn" data-shelf-retry>重新讀取</button>':`
      <div class="own-shelves mt-sm" id="ownShelves">
        <h3>我的分類</h3>
        <div class="row shelf-categories" role="group" aria-label="我的分類">${mine.length?`<button type="button" class="btn sm ${current?'':'primary'}" data-shelf-own="" aria-pressed="${!current}">全部的書 ${books.length}</button>`:''}${mine.map(s=>`<button type="button" class="btn sm ${s===current?'primary':''}" data-shelf-own="${esc(s.id)}" aria-pressed="${s===current}">${esc(s.name)} ${books.filter(b=>onShelf(s,b.id)).length}</button>`).join('')}<button type="button" class="btn sm" data-shelf-new>＋ 新增分類</button></div>
        ${mine.length||uiState.shelfNaming?'':'<p class="small muted mb-0">可以自己建分類，例如「我喜歡看的書」。一本書可以放進好幾個分類，自己匯入的書和在站內打開過的書都能放。</p>'}
        ${uiState.shelfNaming?`<form class="own-shelf-form" data-shelf-form><label for="ownShelfName">${uiState.shelfNaming==='new'?'新分類的名字':'把「'+esc(ownShelf(uiState.shelfNaming,log)?.name||'')+'」改成'}</label><div class="row"><input id="ownShelfName" class="field" maxlength="${SHELF_NAME_MAX}" autocomplete="off" enterkeyhint="done" placeholder="例如：我喜歡看的書" value="${esc(uiState.shelfNaming==='new'?'':ownShelf(uiState.shelfNaming,log)?.name||'')}"><button type="submit" class="btn primary">${uiState.shelfNaming==='new'?'建立':'儲存'}</button><button type="button" class="btn" data-shelf-naming-cancel>取消</button></div></form>`:''}
        ${current?`<div class="row"><button type="button" class="btn primary sm" data-shelf-fill="${esc(current.id)}">挑書放進「${esc(current.name)}」</button><button type="button" class="btn sm" data-shelf-rename="${esc(current.id)}">改名</button><button type="button" class="btn danger sm" data-shelf-delete="${esc(current.id)}">刪除分類</button></div>${away.length?`<div class="callout info mb-0"><p class="mb-0">這個分類還有 ${away.length} 本不在這台裝置：${away.slice(0,5).map(([,t])=>esc(t||'沒有書名')).join('、')}${away.length>5?'…':''}</p><button type="button" class="btn sm" data-shelf-forget="${esc(current.id)}">從分類拿掉這 ${away.length} 本</button></div>`:''}`:''}
      </div>
      <div class="stack mt-sm">
        <label for="shelfQuery">搜尋書名、作者或檔名</label><div class="row"><input id="shelfQuery" class="field" type="search" maxlength="150" style="flex:1;min-width:0" value="${esc(shelf.query||'')}" placeholder="Search your library"><button class="btn" data-shelf-apply>搜尋</button><button class="btn" data-shelf-clear>清除篩選</button></div>
        <div class="row"><label>格式 <select class="field" id="shelfFormat">${options([['all','全部'],['epub','EPUB'],['pdf','PDF'],['txt','TXT']],shelf.format||'all')}</select></label><label>狀態 <select class="field" id="shelfStatus">${options([['all','全部'],['unread','未讀'],['reading','閱讀中'],['finished','已讀完'],['favourites','我的最愛']],shelf.status||'all')}</select></label><label>排序 <select class="field" id="shelfSort">${options([['recent','最近閱讀／匯入'],['title','書名'],['progress','完成進度']],shelf.sort||'recent')}</select></label></div>
        <div class="row shelf-categories" role="group" aria-label="藏書分類">${[{id:'all',label:'全部'},...LIBRARY_CATEGORIES].map(c=>`<button type="button" class="btn sm ${(shelf.category||'all')===c.id?'primary':''}" data-shelf-category="${c.id}" aria-pressed="${(shelf.category||'all')===c.id}">${esc(c.label)} ${c.id==='all'?books.length:counts[c.id]}</button>`).join('')}</div>
        <div class="row"><button type="button" class="btn sm" data-shelf-batch aria-pressed="${!!uiState.shelfBatch}">${uiState.shelfBatch?'結束批次分類':'一次選很多本來分類'}</button>${counts.suggested?`<button type="button" class="btn sm" data-shelf-accept>採用 ${counts.suggested} 本的建議分類</button>`:''}</div>
        ${uiState.shelfBatch?`<div class="callout info mb-0"><div class="row"><button type="button" class="btn sm" data-shelf-pick-all>全選目前顯示的 ${listing.rows.length} 本</button><button type="button" class="btn sm" data-shelf-pick-none>取消全選</button><label>放到 <select class="field" id="shelfBatchCategory">${mine.length?`<optgroup label="放進我的分類">${options(mine.map(s=>['own:'+s.id,s.name]),batchTo)}</optgroup>`:''}<optgroup label="改書的類型">${options(LIBRARY_CATEGORIES.map(c=>[c.id,c.label]),batchTo)}</optgroup></select></label><button type="button" class="btn primary sm" data-shelf-batch-apply ${picked.size?'':'disabled'}>套用到 ${picked.size} 本</button>${current?`<button type="button" class="btn sm" data-shelf-take ${picked.size?'':'disabled'}>從「${esc(current.name)}」拿掉</button>`:''}</div></div>`:''}
        <p class="small muted" id="shelfCount">顯示 ${listing.rows.length} / ${listing.total} 本 · 最愛 ${listing.favourites} · 已讀完 ${listing.finished}</p>
      </div>`}
      ${!uiState.novelLibraryLoading&&!uiState.novelLibraryError&&listing.rows.length ? `
        <div class="grid-2 mt-sm">
          ${listing.rows.map(({book:b,progress,state,favourite,category}) => `
            <div class="book-shelf-card illustrated-book">
              ${/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.coverData||'')?`<div class="book-jacket imported-cover"><img src="${esc(b.coverData)}" alt="${esc(displayTitle(b))}" loading="lazy"></div>`:`<div class="book-jacket" aria-hidden="true"><span class="book-jacket-mark">ECU LIBRARY</span><strong>${esc(displayTitle(b))}</strong><small>${esc(displayAuthor(b)||'PRIVATE COLLECTION')}</small><span class="book-jacket-ornament">✧</span></div>`}
              <div>
                <div class="row between">
                  <span class="tag">${esc(b.format.toUpperCase())}</span><span class="tag neutral">${({unread:'未讀',reading:'閱讀中',finished:'已讀完'})[state]}</span>
                  <span class="small muted">${b.chapters.length} 區段 · ${esc(chapterLabels(b)[b.currentChapter||0]?.label||"尚未閱讀")}</span>
                </div>
                <h3 class="mt-sm">${esc(displayTitle(b))}</h3>
                <p class="small muted mb-0">作者：${esc(displayAuthor(b))}</p><p class="small muted">全書位置約 ${progress.position}%</p><div class="reading-progress mt-sm"><span style="width:${progress.pct}%"></span></div><p class="small muted">已讀正文 ${progress.completed} / ${progress.total} 章</p>
                <details class="shelf-put" data-shelf-put="${esc(b.id)}" ${uiState.shelfPutOpen===b.id?'open':''}><summary>${putLabel(b.id)}</summary><div>${mine.map(s=>`<label class="shelf-pick"><input type="checkbox" data-shelf-toggle="${esc(s.id)}" data-book="${esc(b.id)}" ${onShelf(s,b.id)?'checked':''}> ${esc(s.name)}</label>`).join('')}<button type="button" class="btn sm" data-shelf-new="${esc(b.id)}">＋ 新增分類</button></div></details>
                <label class="small">類型 <select class="field" data-book-category="${esc(b.id)}">${options(LIBRARY_CATEGORIES.map(c=>[c.id,c.id==='uncategorized'&&category.suggested?'未分類（建議：'+categoryLabel(category.suggested)+'）':c.label]),category.saved||'uncategorized')}</select></label>
                ${uiState.shelfBatch?`<label class="small shelf-pick"><input type="checkbox" data-shelf-pick="${esc(b.id)}" ${picked.has(b.id)?'checked':''}> 選取這本</label>`:''}
              </div>
              <div class="row between mt-md">
                <button type="button" class="btn primary sm" data-open-book="${esc(b.id)}">${state==='unread'?'開始閱讀':'繼續閱讀'} →</button><button type="button" class="btn sm" data-open-book="${esc(b.id)}" data-reader-device>用電子閱讀器看</button><button type="button" class="btn sm" data-shelf-favourite="${esc(b.id)}" aria-pressed="${favourite}">${favourite?'取消最愛':'加入最愛'}</button>
                <button type="button" class="btn sm" data-edit-book="${esc(b.id)}">編輯書籍</button><button type="button" class="btn danger sm" data-delete-book="${esc(b.id)}">移除</button>
                <details class="paper-export shelf-export"><summary>匯出這本書</summary><div><button type="button" class="btn sm" data-book-export="epub" data-book="${esc(b.id)}">下載電子書（EPUB）</button><button type="button" class="btn sm" data-book-export="pdf" data-book="${esc(b.id)}">列印或存成 PDF</button><p class="small muted" role="status"></p></div></details>
              </div>
            </div>
          `).join('')}
        </div>
        ${uiState.shelfBatch?`<div class="shelf-pick-bar"><button type="button" class="btn primary" data-shelf-batch-apply ${picked.size?'':'disabled'}>套用到 ${picked.size} 本</button><button type="button" class="btn" data-shelf-batch>不選了</button></div>`:''}
      ` : uiState.novelLibraryLoading||uiState.novelLibraryError?'':books.length?`<div class="empty-box">${current&&!books.some(b=>onShelf(current,b.id))?`「${esc(current.name)}」還沒有書。按上面的「挑書放進」就能選書。`:'沒有符合搜尋條件的書籍，請清除篩選。'}</div>`:`
        <div class="empty-box">
          書架還是空的！從上方選擇一本 <code>.epub</code>、<code>.pdf</code> 或 <code>.txt</code> 英文小說即可開始閱讀並點字收集單字與文法。
        </div>
      `}
    </section>

    <section class="card"><div class="eyebrow">ECU ORIGINAL · 原創試讀</div><div class="row between"><div><h3>The Letter at Number Seven</h3><p class="small muted">原創練習故事，與私人原著藏書分開。</p></div><button type="button" class="btn sm" data-open-book="${esc(SAMPLE_BOOK.id)}">開啟試讀 →</button></div></section>
    <div class="grid-2">
      <section class="card">
        <div class="row between">
          <h2>最近收錄的小說單字（${novelWords.length}）</h2>
          <button type="button" class="btn sm" data-nav="vocab">前往詞庫</button>
        </div>
        ${novelWords.slice(0, 6).map(w => `
          <div class="list-row row between">
            <div>
              <strong>${esc(w.word)}</strong> <span class="small muted">${esc(w.pos)}</span>
              ${(w.categories || []).map(c => `<span class="tag neutral" style="margin-left:4px">${esc(c)}</span>`).join('')}
              <div class="small muted mt-sm">${esc(w.zh || w.en)}</div>
            </div>
            <button type="button" class="btn sm" data-speak="${esc(w.word)}">🔊</button>
          </div>
        `).join('') || '<p class="small muted">尚未收錄小說單字。在閱讀小說時點選任何單字即可加入！</p>'}
      </section>

      <section class="card">
        <div class="row between">
          <h2>最近收錄的小說文法（${novelGrammar.length}）</h2>
          <button type="button" class="btn sm" data-nav="grammar">前往 Grammar Lab</button>
        </div>
        ${novelGrammar.slice(0, 5).map(g => `
          <div class="list-row">
            <div class="row between">
              <strong>${esc(g.title)}</strong>
              <span class="tag neutral">${esc(g.bookTitle || '小說文法')}</span>
            </div>
            <div class="small muted mt-sm">${esc(g.rule)}</div>
            <div class="word-example mt-sm">${esc(g.example)}</div>
          </div>
        `).join('') || '<p class="small muted">尚未收錄小說文法。閱讀小說時點「＋ 記錄小說文法」即可存入並連動至 Grammar Lab！</p>'}
      </section>
    </div>
  `;
}

export function renderNovelLookupModal(data, contextSentence, bookTitle, standalone=false) {
  return `
    <div class="row between">
      <div class="row">
        <span class="tag">${esc(data.pos || '單字查詢')}</span>
        <span class="tag neutral">${esc(data.source || '')}</span>
      </div>
      <button type="button" class="modal-close" data-act="closeNovelModal" aria-label="關閉">×</button>
    </div>

    <div class="row between mt-sm">
      <div>
        <h2 style="font-family:var(--font-serif);font-size:30px;margin:0">${esc(data.word)}</h2>
        ${data.phonetic ? `<div class="small muted">${esc(data.phonetic)}</div>` : ''}
      </div>
      <div class="row" style="gap:6px">
        <button type="button" class="btn sm primary" data-speak="${esc(data.word)}" data-speak-accent="en-GB">🇬🇧 英式</button>
        <button type="button" class="btn sm primary" data-speak="${esc(data.word)}" data-speak-accent="en-US">🇺🇸 美式</button>
        <a class="btn sm" href="${esc(data.cambridgeUrl)}" target="_blank" rel="noopener noreferrer">劍橋 ↗</a>
      </div>
    </div>

    ${data.en ? `<p class="word-en mt-sm" style="margin-bottom:4px">${esc(data.en)}</p>` : ''}
    ${data.zh ? `<p class="word-zh" style="margin-bottom:8px;white-space:pre-wrap">${esc(data.zh)}</p>` : data.unreachable?'<p>現在連不上字典，這台裝置也沒有這個字的離線資料。連上網路後再查一次；想在沒網路時也能查，請先下載離線字典。</p><button type="button" class="btn sm" data-act="openGlobalDictionary">離線字典</button>':'<p class="small muted">此字暫無中文釋義，可使用上方劍橋繁中連結。</p>'}

    ${data.matchedAs?`<p class="small muted">原形匹配：${esc(data.matchedAs)}</p>`:""}
    ${standalone?`<button type="button" class="btn" data-act="closeNovelModal">關閉</button>`:`<hr style="border:0;border-top:1px solid var(--line);margin:14px 0">
    <h3 style="margin-bottom:8px">加入「小說單字」與其他分類</h3>
    <div class="stack">
      <div class="row">
        <input id="nwPos" class="field" placeholder="詞性 (如 v., adj.)" value="${esc(data.pos || '')}" style="width:120px">
        <input id="nwZh" class="field" placeholder="繁體中文解釋（可參考劍橋填入）" value="${esc(data.zh || '')}" style="flex:1;min-width:160px">
      </div>
      <input id="nwEn" class="field" placeholder="英英解釋" value="${esc(data.en || '')}">
      <input id="nwColl" class="field" placeholder="常見搭配詞（選填）" value="${esc(data.coll || '')}">
      <textarea id="nwExample" class="field" style="min-height:68px" placeholder="小說原句例句">${esc(contextSentence || data.example || '')}</textarea>
      <div>
        <div class="small muted" style="margin-bottom:6px">同時加入分類標籤（小說單字必選，可複選其他類別）：</div>
        <div class="row" style="gap:8px">
          ${NOVEL_EXTRA_CATEGORIES.map(cat => `
            <label class="small" style="display:inline-flex;align-items:center;gap:4px">
              <input type="checkbox" name="nwCat" value="${esc(cat)}" ${cat === '小說單字' ? 'checked disabled' : ''}>
              ${esc(cat)}
            </label>
          `).join('')}
        </div>
      </div>
      <div class="row between mt-sm">
        <button type="button" class="btn primary" data-act="saveNovelWord" data-word="${esc(data.word)}" data-book-title="${esc(bookTitle || '')}">＋ 儲存至詞庫（小說單字）</button>
        <button type="button" class="btn" data-act="closeNovelModal">關閉</button>
      </div>
    </div>`}
  `;
}

export function renderNovelGrammarModal(selectedSentence, bookTitle) {
  return `
    <div class="row between">
      <div>
        <div class="eyebrow">NOVEL GRAMMAR NOTE</div>
        <h2 style="margin-bottom:0">新增小說文法筆記</h2>
      </div>
      <button type="button" class="modal-close" data-act="closeNovelModal" aria-label="關閉">×</button>
    </div>
    <p class="small muted mt-sm">儲存後將同步顯示於 <strong>Grammar Lab（小說文法分類）</strong>，方便複習與搜尋。</p>
    <div class="stack mt-sm">
      <input id="ngTitle" class="field" placeholder="文法主題（例如：倒裝句、分詞構句、假設語氣）">
      <input id="ngRule" class="field" placeholder="核心規則簡述（例如：否定副詞置句首須倒裝）">
      <textarea id="ngExample" class="field" placeholder="貼上小說裡的英文原句...">${esc(selectedSentence || '')}</textarea>
      <input id="ngNote" class="field" placeholder="補充心得或中文翻譯（選填）">
      <div class="row between mt-sm">
        <button type="button" class="btn primary" data-act="saveNovelGrammar" data-book-title="${esc(bookTitle || '')}">儲存至 Grammar Lab</button>
        <button type="button" class="btn" data-act="closeNovelModal">取消</button>
      </div>
    </div>
  `;
}

const monsterArt = m => creatureArt(m.id);
const monsterLore = {
  slime: {rank:'I · INITIATE', detail:'在迷霧中辨認詞義，適合快速熱身。',place:'迷霧古林'},
  gargoyle: {rank:'II · ADEPT', detail:'穿越石門守衛的考驗，進行中等長度的試煉。',place:'誓約石殿'},
  dragon: {rank:'III · LEGEND', detail:'面對最長的戰鬥，在連續挑戰中維持專注。',place:'星穹龍塔'}
};
function classicBeat(battle){if(!battle.graded||battle.shownBeat===battle.index)return null;battle.shownBeat=battle.index;const n=Number(/造成 (\d+) 點/.exec(battle.lastEvent)?.[1])||0,ok=battle.lastHitType!=='hurt';return {ok,dealt:ok?n:0,taken:ok?0:n};}
export function renderGameArena(store, uiState) {
  const profile = loadGameProfile();
  const lvl = getLevelInfo(profile.xp);
  const battle = uiState.battleSession;
  const novelWordCount = store.getNovelWords().length;

  if (battle) {
    if (battle.finished) {
      return `
        <div class="quiz-box">
          <section class="hero-card hero-poster" style="--hero-img:url('./assets/posters/game-arena.webp')">
            <div class="eyebrow">${battle.won ? 'VICTORY · 討伐成功' : 'DEFEAT · 暫時撤退'}</div>
            <h1>${battle.won ? `🏆 擊敗了 ${esc(battle.monster.name)}！` : `🛡️ ${esc(battle.monster.name)} 逃走了，再接再厲！`}</h1>
            <p>本場答對 <strong>${battle.correctCount} / ${battle.answeredCount}</strong> 題 · 最高連擊 <strong>${battle.maxCombo}x</strong> · 獲得 <strong>+${battle.earnedXp} XP</strong> 與 <strong>+${battle.earnedGold} 金幣</strong>！ · 使用提示 ${battle.hintsUsed} 次</p>
            ${battle.wrongWords.length ? `<div class="callout">本場答錯的單字（${esc([...new Set(battle.wrongWords)].join(', '))}）已自動標記「不熟」並加入 Review 間隔複習清單！</div>` : ''}
            <div class="row mt-md">
              <button type="button" class="btn primary" data-act="rematchBattle">再戰一場 →</button>
              <button type="button" class="btn ghost" data-act="exitBattle">返回冒險大廳</button>
              <button type="button" class="btn ghost" data-nav="review">前往複習錯詞</button>
            </div>
          </section>
        </div>
      `;
    }

    const q = battle.questions[battle.index];
    const hearts = '❤️'.repeat(battle.playerHp) + '🖤'.repeat(Math.max(0, battle.playerMaxHp - battle.playerHp));
    const isCorrect = battle.graded && battle.selected === q.answer;

    return `
      <div class="quiz-box">
        <section class="battle-stage ${battle.lastHitType}" style="--hero-img:url('./assets/posters/game-arena.webp')">
          <div class="row between">
            <span class="tag ok">Chloe Lv.${lvl.level} · ${hearts}</span>
            <div class="row">
              ${battle.combo >= 2 ? `<span class="tag warn">🔥 ${battle.combo}x COMBO</span>` : ''}
              <span class="tag neutral">第 ${battle.index + 1} / ${battle.questions.length} 回合</span>
            </div>
          </div>

          ${battleScene({art:({hogwarts:'forest',camp:'coast',frontier:'labyrinth'})[battle.monster.region]||'forest',foe:battle.monster.id,name:battle.monster.name,hp:battle.monsterHp,max:battle.monster.maxHp,party:castConfig(),beat:classicBeat(battle),fallen:battle.monsterHp<=0,combo:battle.combo})}
          <div class="monster-hud mt-md">
            <div style="flex:1;min-width:180px">
              <div class="row between">
                <strong style="font-size:18px;color:#fff">${esc(battle.monster.name)} <span style="font-weight:400;opacity:.8;font-size:13px">${esc(battle.monster.enName)}</span></strong>
                <span style="color:#f5d89a;font-weight:700">HP ${battle.monsterHp} / ${battle.monster.maxHp}</span>
              </div>
              <div class="battle-log mt-sm">${esc(battle.lastEvent)}</div>${battle.monster.detail?`<small class="muted">${esc(battle.monster.detail)}</small>`:''}
            </div>
          </div>
        </section>

        ${battle.notice ? `<div class="callout info">${esc(battle.notice)}</div>` : ''}

        <section class="card">
          <div class="row between">
            <span class="tag">${esc(q.type || '挑戰')}</span>
            ${q.sourceLabel ? `<span class="tag neutral">${esc(q.sourceLabel)}</span>` : ''}
          </div>
          ${q.passage ? `<details class="quest-passage" open><summary>任務閱讀資料（點擊展開／收合）</summary><div style="white-space:pre-wrap">${esc(q.passage)}</div></details>` : ''}
          <p class="quiz-question">${esc(q.q)}</p>

          <div role="radiogroup" aria-label="戰鬥作答選項">
            ${q.options.map((opt, idx) => {
              let cls = '';
              const isChosen = !battle.graded && idx === battle.selected;
              if (battle.graded) {
                if (idx === q.answer) cls = 'good';
                else if (idx === battle.selected) cls = 'bad';
              } else if (isChosen) {
                cls = 'chosen';
              }
              return `<button type="button" role="radio" aria-checked="${idx === battle.selected ? 'true' : 'false'}" class="quiz-option ${cls}" data-battle-option="${idx}" ${battle.graded || battle.eliminated.includes(idx) ? 'disabled' : ''}>
                <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                <span>${battle.eliminated.includes(idx) ? "— 已排除 —" : esc(opt)}</span>
                ${isChosen ? '<span class="quiz-option-check">✓ 鎖定</span>' : ''}
              </button>`;
            }).join('')}
          </div>

          ${battle.graded ? `
            <div class="callout ${isCorrect ? 'ok' : 'bad'} mt-md">
              <strong>${isCorrect ? '⚔️ 攻擊命中！' : `🛡️ 格擋失敗（正解：${String.fromCharCode(65 + q.answer)}）`}</strong>
              <p class="mt-sm mb-0" style="white-space:pre-line">${esc(q.explain)}</p>
            </div>
            <div class="row between mt-md">
              <button type="button" class="btn primary" data-act="battleNext">${battle.monsterHp <= 0 || battle.playerHp <= 0 || battle.index + 1 >= battle.questions.length ? '結算戰利品 →' : '下一回合 →'}</button>
              <button type="button" class="btn" data-act="exitBattle">撤退</button>
            </div>
          ` : `
            <div class="row between mt-md">
              <button type="button" class="btn sm" data-act="battleHint" ${(!battle.freeHint&&profile.gold<15)||battle.eliminated.length?'disabled':''}>神諭提示 · ${battle.freeHint?'本場首次免費':'15 金幣'}</button>
              <button type="button" class="btn primary" data-act="battleAttack" ${battle.selected === null ? 'disabled' : ''}>⚔️ 發動攻擊！</button>
              <button type="button" class="btn" data-act="exitBattle">離開副本</button>
            </div>
          `}
        </section>
      </div>
    `;
  }

  return `
    <section class="hero-card hero-poster adventure-hero" style="--hero-img:url('./assets/posters/game-arena.webp')">
      <div class="eyebrow">CLASSIC QUESTS · 原主線</div>
      <h1>自由打怪與原主線</h1>
      <p>直接連動你現有的 <strong>${store.getCurriculum().lessons.length} 篇教材、${store.getMasterVocabulary().length} 個詞彙（含小說單字）</strong>！答對發動連擊與暴擊討伐怪物，答錯自動送進 Review 複習清單，邊玩邊把英文刻進腦裡。</p>
      <div class="row">
        <span class="tag ok">勇者 Lv.${lvl.level}</span>
        <span class="tag warn">XP ${profile.xp} / ${lvl.nextLevelXp}</span>
        <span class="tag neutral">🪙 ${profile.gold} 金幣</span>
        <span class="tag neutral">🏆 討伐 ${profile.defeatedCount} 隻 · 最高連擊 ${profile.bestCombo}x</span>
      </div>
      <div class="reading-progress mt-sm" style="max-width:340px;background:rgba(255,255,255,0.2)"><span style="width:${lvl.pct}%;background:#e8c77b"></span></div>
    </section>

    <section class="card"><div class="eyebrow">ASTERWICK · ACADEMY GATE</div><h2>魔法學院的銀色鑰匙</h2><p>在文法學院完成課程與案件，補強錯誤主題，再返回公會挑戰原有怪物。學院紀錄獨立保存，不會重設冒險者等級。</p><div class="row"><button class="btn primary" data-nav="grammar">進入文法學院 →</button><button class="btn" data-nav="vocab">探索詞彙世界 →</button></div></section>
    <section class="card hero-builder"><div class="eyebrow">THE HERO'S IDENTITY</div><h2>Chloe Windsor · 冒險者</h2><div class="party-strip">${castConfig().map(n=>`<div>${portrait(n)}<strong>${esc(n)}</strong></div>`).join('')}</div><button class="btn" data-party-config>更換同行隊友</button><p class="small muted">玩家固定為 Chloe；在此設定舊主線的陣營與寵物。組隊支援在公會的 Boss 遠征配置。</p><div class="hero-form"><label>角色名稱<input class="field" id="heroName" readonly maxlength="30" value="Chloe Windsor"></label><label>學院／神祇<select class="field" id="heroAffiliation">${Object.entries(HERO_PATHS).map(([world,paths])=>`<optgroup label="${world==='academy'?'魔法學院':'半神營地'}">${paths.map(path=>`<option value="${esc(world+'|'+path)}" ${profile.hero?.path===path?'selected':''}>${esc(path)}</option>`).join('')}</optgroup>`).join('')}</select></label><label>冒險夥伴<select class="field" id="heroPet">${HERO_PETS.map(p=>`<option ${p===profile.hero?.pet?'selected':''}>${esc(p)}</option>`).join('')}</select></label></div><button class="btn primary mt-sm" data-hero-save>保存角色</button><h3 class="mt-md">原主線通關徽章</h3><div class="hero-skills">${[['weak','Lexicon 記憶魔法'],['grammar','Syntax 句型施術'],['toeic','Hermes 信使閱讀'],['mixed','Oracle 綜合神諭']].map(([id,label])=>`<div class="hero-skill"><strong>${label}</strong><span>${profile.clearedQuests?.[id]||0} 次通關</span><small>${profile.clearedQuests?.[id]?'已解鎖徽章':'完成對應試煉解鎖'}</small></div>`).join('')}</div></section>
    <section class="card"><div class="eyebrow">THE LOST PAGE · CAMPAIGN I</div><h2>主線故事：失落的書頁</h2><p class="small muted">四章依序解鎖；普通自由打怪仍可隨時玩。成功挑戰主線指定怪物才會推進劇情。</p><div class="campaign-grid">${campaignProgress(profile).map(ch=>`<article class="campaign-card ${ch.available?'':'locked'}"><span class="tag">${ch.done?'已通關':ch.available?'可探索':'尚未解鎖'}</span><h3>${esc(ch.title)}</h3>${ch.available?`<p>${esc(ch.npc)}</p><small>${esc(ch.zh)}</small><button class="btn primary" data-campaign="${ch.id}">${ch.done?'重玩章節':'接受主線任務'} →</button>`:'<p class="small muted">先完成上一章才能閱讀新線索。</p>'}</article>`).join('')}</div></section>
    <section class="card guild-relics"><div class="eyebrow">THE GUILD · RELIC COLLECTION</div><div class="row between"><h2>冒險者的收藏與商店</h2><span class="tag">金幣 ${profile.gold}</span></div>
      <p class="small muted">永久收藏，可切換一件裝備。裝備不會改變答錯的紀錄，答錯仍會進入複習。</p><div class="relic-grid">${RELICS.map(item=>{const owned=(profile.relics||[]).includes(item.id),equipped=profile.equippedRelic===item.id;return `<div class="relic-card ${equipped?'equipped':''}"><div class="relic-icon">${item.symbol}</div><strong>${esc(item.zh)}</strong><small>${esc(item.name)}</small><p>${esc(item.desc)}</p><button type="button" class="btn sm" data-relic="${item.id}" ${!owned&&profile.gold<item.cost?'disabled':''}>${equipped?'卸下裝備':owned?'裝備收藏':item.cost+' 金幣 · 購買並裝備'}</button></div>`}).join('')}</div>
      <div class="row mt-md"><span class="tag neutral">收藏 ${(profile.relics||[]).length}/${RELICS.length}</span><span class="tag neutral">通關路線 ${Object.keys(profile.clearedQuests||{}).filter(k=>profile.clearedQuests[k]>0).length}/9</span><span class="tag neutral">${profile.defeatedCount>=1?'已解鎖：初次勝利':'待解鎖：初次勝利'}</span><span class="tag neutral">${profile.bestCombo>=3?'已解鎖：三連擊':'待解鎖：三連擊'}</span></div>
    </section>
    <div class="adventure-section-head route-heading"><div class="eyebrow">CHAPTER I · CHOOSE YOUR PATH</div><h2>選擇你的冒險路線</h2></div>
    <div class="quest-worlds">
    ${WORLDS.map(w=>`<section class="quest-world ${w.id}">
      <div class="eyebrow">ADVENTURE ROUTE</div><h2>${esc(w.title)}</h2><p>${esc(w.desc)}</p>
      <div class="quest-path">${w.quests.map(q=>`<button type="button" class="quest-node ${uiState.gameDungeon===q.id?'selected':''}" data-quest="${esc(q.id)}" data-quest-monster="${esc(q.monster)}">
        <span class="quest-icon">${q.icon}</span><span><strong>${esc(q.name)}</strong><small>${esc(q.desc)}</small><small>${profile.clearedQuests?.[q.id]?'已通關 '+profile.clearedQuests[q.id]+' 次':'尚未通關'}</small></span></button>`).join('')}</div>
    </section>`).join('')}
    </div>
    <section class="card mt-md adventure-prep">
      <div class="adventure-section-head"><div class="eyebrow">CHAPTER II · BESTIARY</div><h2>出發前的準備</h2><p class="small muted">共 ${MONSTERS.length} 種普通怪物，依戰鬥規模選擇對手。</p></div>
      <div class="adventure-mission" id="campaignSelection"><span>${uiState.campaignId?'主線任務已選':'目前任務'}</span><strong>${esc(DUNGEONS.find(d=>d.id===uiState.gameDungeon)?.label||'自由練習')}</strong></div>
      <div class="row mt-sm"><button class="btn" data-guild-tab="map">世界地圖與地區遭遇</button></div><div class="monster-grid" role="group" aria-label="選擇怪物">
      ${MONSTERS.map(m=>`<button type="button" class="monster-card monster-${esc(m.id)} ${uiState.gameMonster===m.id?'selected':''}" data-select-monster="${esc(m.id)}" aria-pressed="${uiState.gameMonster===m.id}">
        <span class="monster-art"><img src="${monsterArt(m)}" alt="" width="640" height="420" loading="lazy" decoding="async"><span class="monster-rank">${(monsterLore[m.id]?.rank||['','I · INITIATE','II · ADEPT','III · LEGEND'][m.level])}</span><span class="monster-place">${(monsterLore[m.id]?.place||m.place)}</span></span>
        <span class="monster-copy">
          <span class="monster-name">${esc(m.name)}</span>
          <span class="monster-english">${esc(m.enName)}</span>
          <span class="monster-stars" aria-label="戰鬥規模 ${m.level} / 3">${'✦'.repeat(m.level)}${'✧'.repeat(3-m.level)} <span>戰鬥規模</span></span>
          <span class="monster-lore">${(monsterLore[m.id]?.detail||m.detail)}</span>
          <span class="monster-stats"><span><small>回合上限</small><b>${m.questions}</b></span><span><small>怪物 HP</small><b>${m.maxHp}</b></span></span>
          <span class="monster-reward"><small>勝利基礎獎勵</small><span><b>+${m.xpReward} XP</b><b>+${m.goldReward} 金幣</b></span></span>
          <span class="monster-select-label">${uiState.gameMonster===m.id?'✓ 已選擇':'選擇對手 →'}</span>
        </span></button>`).join('')}
      </div>
      <p class="small muted mt-sm">對手決定戰鬥規模與基礎獎勵；實際題型由上方任務決定。題庫不足時回合可能減少。</p>
      ${uiState.gameDungeon==='novel'? `<label class="small">小說來源<select class="field" id="gameBookSelect"><option value="">全部已收錄小說字</option>${[...new Set(store.getNovelWords().flatMap(w=>[...(w.bookTitles||[]),w.bookTitle]).filter(Boolean))].map(t=>`<option value="${esc(t)}" ${uiState.gameBookTitle===t?'selected':''}>${esc(t)}</option>`).join('')}</select></label>` : ''}
      <p class="small muted mt-sm">答錯收錄至複習；教材題同步正式作答紀錄。神諭提示可花 15 金幣排除兩個錯誤選項。</p>
      <div class="adventure-actions">
        <button type="button" class="btn adventure-start" data-act="startBattle">⚔ 接受任務 · 開始冒險 →</button>
        <button type="button" class="btn" data-select-dungeon="vocab">詞彙自由練習</button>
      </div>
      <p class="small muted mt-sm">魔法學院與希臘神話靈感的原創冒險，非官方作品。</p>
    </section>

    ${profile.recentBattles.length ? `
      <section class="card">
        <h2>近期討伐戰績</h2>
        ${profile.recentBattles.map(b => `
          <div class="list-row row between small">
            <div>
              <span class="tag ${b.won ? 'ok' : 'bad'}">${b.won ? '🏆 勝利' : '🛡️ 撤退'}</span>
              <strong style="margin-left:6px">${esc(b.monster)}</strong>
              <span class="muted">· 答對 ${esc(b.score)} · +${b.xp} XP</span>
            </div>
            <span class="muted">${esc(b.date)}</span>
          </div>
        `).join('')}
      </section>
    ` : ''}
  `;
}
