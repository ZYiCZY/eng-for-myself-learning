// The e-reader: a device drawn around the shelf (its home screen) and around a book. Page turning, preferences and
// positions stay in app.js (Paper 7); this file is the body, the menu and the home screen.
import {esc} from './ui-shared.js?v=20261215-audio1';
import {shelfRows} from './library-shelf.js?v=20261230-shelves1';
import {onShelf,ownShelves} from './library-shelves.js?v=20261230-shelves1';
import {SAMPLE_BOOK} from './reading-support.js?v=20261225-shelf1';
import {studioLog} from './studios.js?v=20261215-audio1';

// The e-reader is for books. News and magazine articles (library-pack.js articlePack ids) are read as a newspaper page.
export const isNews=id=>/^article-/.test(id||'');
const clock=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');};
const btn=(attrs,label,cls='')=>`<button type="button" class="er-btn ${cls}" ${attrs}>${label}</button>`;
const key=(attrs,sign,label,cls='')=>`<button type="button" class="er-key ${cls}" ${attrs}><i aria-hidden="true">${sign}</i><span>${label}</span></button>`;
const device=(cls,screen,keys)=>`<div class="ereader ${cls}"><div class="er-body"><div class="er-brand" aria-hidden="true">ECU Reader</div><div class="er-screen">${screen}</div><div class="er-keys">${keys}</div></div>`;

// The way in, shown at the top of the library and of the shelf.
export function ereaderDoor(){
  return `<section class="card er-door"><img src="./assets/ereader/device.webp" alt="" width="300" height="408" decoding="async"><div><h2>電子閱讀器</h2><p>像拿著一台真的閱讀器看書：一頁一頁翻，點字就能查。</p><button type="button" class="btn primary" data-entry="ereader">打開電子閱讀器</button></div></section>`;
}

const cover=(b,title,author)=>/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.coverData||'')
  ?`<img src="${esc(b.coverData)}" alt="" loading="lazy">`
  :`<span class="er-jacket" aria-hidden="true"><b>${esc(title)}</b><small>${esc(author)}</small></span>`;

export function renderEreaderHome(ui){
  const log=studioLog(),all=ui.novelBooks||[],own=shelfRows(all.filter(b=>b.id!==SAMPLE_BOOK.id&&!isNews(b.id)),log,{sort:'recent'}).rows;
  const last=own.find(r=>r.state==='reading'),shelves=ownShelves(log).map(s=>({name:s.name,rows:own.filter(r=>onShelf(s,r.book.id))})).filter(s=>s.rows.length);
  // The person's own shelves first, then whatever is on none of them.
  const rest=own.filter(r=>r!==last&&!shelves.some(s=>s.rows.includes(r)));
  const note={unread:'還沒讀',finished:'讀完了'};
  const status=r=>note[r.state]||'讀到 '+r.progress.position+'%';
  const item=r=>`<button type="button" class="er-book" data-open-book="${esc(r.book.id)}" data-reader-device>${cover(r.book,r.identity.title,r.identity.author)}<strong>${esc(r.identity.title)}</strong><small>${status(r)}</small></button>`;
  const books=ui.novelLibraryLoading?'<p role="status">正在讀取書庫…</p>'
    :ui.novelLibraryError?'<p role="alert">書庫沒有讀取成功，你的書沒有被刪除。</p>'+btn('data-shelf-retry','重新讀取')
    :(last?`<button type="button" class="er-now" data-open-book="${esc(last.book.id)}" data-reader-device>${cover(last.book,last.identity.title,last.identity.author)}<span><small>接著讀</small><strong>${esc(last.identity.title)}</strong><em>${esc(last.identity.author)}</em><small>${status(last)}</small></span></button>`:'')
     +shelves.map(s=>`<h2>${esc(s.name)}</h2><div class="er-grid">${s.rows.map(item).join('')}</div>`).join('')
     +(rest.length?`<h2>${shelves.length?'其他的書':'我的書'}</h2><div class="er-grid">${rest.map(item).join('')}</div>`:'')
     +(own.length?'':`<p>你的書架還沒有書。可以先讀下面的小說，或把自己的 EPUB、PDF、TXT 放進來。</p>`);
  return device('er-home',`<div class="er-status"><span>${own.length?own.length+' 本書':'電子閱讀器'}</span><span class="er-clock">${clock()}</span></div>
    <div class="er-shelf" tabindex="0" aria-label="閱讀器書架"><h1 class="er-title">電子閱讀器</h1>${books}
      <h2>站內小說</h2><div class="er-grid" id="ereaderNovels"><button type="button" class="er-book" data-open-book="${esc(SAMPLE_BOOK.id)}" data-reader-device>${cover({},SAMPLE_BOOK.title,'ECU 原創試讀')}<strong>${esc(SAMPLE_BOOK.title)}</strong><small>短篇試讀</small></button></div>
      <div class="er-row">${btn('data-entry="novels"','匯入書、整理書架')}</div></div>`,
    key('data-er-scroll="-1"','‹','往上')+key('data-entry="reading"','○','離開')+key('data-er-scroll="1"','›','往下'))+'</div>';
}

// The site's own novels join the home screen once their list has loaded. One already on the shelf opens where it was left.
export function mountEreaderNovels(root){
  return fetch('./books/novels/index.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).then(({books})=>{
    if(!root.isConnected)return;
    root.insertAdjacentHTML('afterbegin',books.map(b=>`<button type="button" class="er-book" data-open-novel="${esc(b.slug)}" data-reader-device><img src="./books/novels/${esc(b.slug)}.webp" alt="" width="280" height="420" loading="lazy"><strong>${esc(b.title)}</strong><small>${esc(b.kind)}</small></button>`).join(''));
  }).catch(err=>{console.warn('站內小說書單未載入',err);if(root.isConnected)root.insertAdjacentHTML('beforeend','<p>其他站內小說沒有載入成功，重新整理可再試。</p>');});
}

const PANELS=[['toc','目錄'],['settings','字體與版面'],['tools','查字與搜尋'],['study','本章練習']];
export function renderEreaderBook(ui,p){
  const open=PANELS.some(([id])=>id===ui.readerPanel&&p.panels[id])?ui.readerPanel:'',menu=!!ui.readerMenu;
  return device('reader-library reader-immersive'+(menu?'':' paper-chrome-hidden'),
    `<section class="reader-page" data-paper="${p.paper}">
      <div class="er-status"><span class="er-status-title">${esc(p.title)}</span><span class="er-clock">${clock()}</span></div>
      <article id="novelReaderText" class="article-body novel-body" data-tap="${p.tap}" style="${p.style}"><header class="er-head"><div class="reader-chapter-label">${esc(p.tag)}</div><h2 id="readerChapterTitle">${esc(p.label)}</h2></header>${p.text}<footer class="er-end">${p.source}<div class="row reader-page-end">${p.end}</div></footer></article>
      <div class="er-foot"><span id="novelLocalProgress">本章 ${p.local}%</span><span class="er-count" aria-live="off"></span><span id="novelGlobalProgress">全書 ${p.position}%</span></div>
    </section>
    <button type="button" class="er-scrim" data-paper-chrome tabindex="-1" aria-label="關閉選單"></button>
    <div class="er-menu"><div class="er-menu-top">${ui.readerFrom?btn('data-act="readerBack"','‹ 返回'):''}${btn('data-act="closeBook"',ui.readerFrom?'書架':'‹ 書架')}<div class="reader-book-name"><strong>${esc(p.title)}</strong><small>${esc(p.author)}</small></div>${btn('data-novel-focus','離開閱讀器')}</div>
      <div class="er-tabs" role="group" aria-label="閱讀器選單">${PANELS.filter(([id])=>p.panels[id]).map(([id,name])=>btn(`data-er-panel="${id}" aria-expanded="${id===open}"`,name)).join('')}${btn('data-act="saveNovelPosition"','記住位置')}${btn('data-act="resumeManualNovel"','回到記住的位置')}${btn('data-mini-open aria-expanded="false"','音樂')}</div>
      ${PANELS.filter(([id])=>p.panels[id]).map(([id])=>`<div class="er-panel" data-er-body="${id}" ${id===open?'':'hidden'}>${p.panels[id]}</div>`).join('')}
      <div class="er-seek"></div></div>`,
    key('data-reader-step="-1"','‹','上一頁')+key(`data-paper-chrome aria-expanded="${menu}"`,'☰','選單')+key('data-reader-step="1"','›','下一頁'))+p.selection+'</div>';
}

// One panel of the menu at a time; it stays open while a setting redraws the page.
export function mountEreader(ui){
  setInterval(()=>{const now=clock();document.querySelectorAll('.er-clock').forEach(n=>{if(n.textContent!==now)n.textContent=now;});},5000);
  // Going somewhere closes the menu first, so the page is what comes back.
  const leave=event=>{
    const to=event.target.closest?.('.ereader :is([data-novel-goto],[data-novel-jump],[data-act="resumeManualNovel"],.reader-page-end [data-act="novelNextCh"],.reader-page-end [data-act="novelPrevCh"])')||(event.type==='change'&&event.target.closest?.('.ereader #novelChapterSelect'));
    if(!to)return;
    ui.readerMenu=false;ui.readerPanel='';to.closest('.ereader').classList.add('paper-chrome-hidden');
    if(/^novel(Next|Prev)Ch$/.test(to.dataset.act||'')&&!ui.readerEdge)ui.readerEdge='start';
  };
  document.addEventListener('click',leave,true);document.addEventListener('change',leave,true);
  document.addEventListener('click',event=>{
    const tab=event.target.closest?.('[data-er-panel]');
    if(tab){
      const root=tab.closest('.ereader'),id=ui.readerPanel===tab.dataset.erPanel?'':tab.dataset.erPanel;ui.readerPanel=id;
      root.querySelectorAll('[data-er-panel]').forEach(n=>n.setAttribute('aria-expanded',String(n.dataset.erPanel===id)));
      root.querySelectorAll('[data-er-body]').forEach(n=>{n.hidden=n.dataset.erBody!==id;});
      root.querySelector('.reader-toc-item.selected')?.scrollIntoView({block:'nearest'});return;
    }
    const turn=event.target.closest?.('[data-er-scroll]');
    if(turn){const shelf=turn.closest('.ereader').querySelector('.er-shelf');shelf.scrollBy({top:Number(turn.dataset.erScroll)*(shelf.clientHeight-60),behavior:'instant'});}
  });
}
