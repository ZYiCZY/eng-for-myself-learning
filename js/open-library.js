// Open textbooks (3F and the shelf) and licensed full-text articles plus varied headlines (1F).
import {safeSource} from './library-pack.js?v=20261223-mystery1';
import {chips,newsRow,mix,loadNews,loadArticles,articleRow} from './knowledge-ui.js?v=20261223-mystery1';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const link=(url,label)=>{const a=el('a',label);a.href=safeSource(url);a.target='_blank';a.rel='noopener noreferrer';return a;};
const get=async path=>{const r=await fetch(path,{cache:'no-cache'});if(!r.ok)throw Error('HTTP '+r.status);return r.json();};
export function mountOpenTextbooks(root){
 const box=el('div','載入教科書清單…','open-library');root.append(box);
 return get('./books/open/index.json').then(({books})=>{
  if(!box.isConnected)return;box.replaceChildren();
  box.append(el('p','OpenStax（Rice University）免費教科書，文字全文可直接在站內閱讀、點字查詞。圖表與習題請看官方版。','small muted'));
  const grid=el('div',null,'open-library-grid');
  for(const b of books){
   const card=el('article',null,'open-library-card');card.append(el('span',b.subject,'tag'),el('strong',b.title),el('p',b.description,'small'),el('p',b.sections+' 節 · 約 '+Math.round(b.words/1000)+'K 字','small muted'));
   const read=el('button','加入書架並閱讀','btn primary sm');read.type='button';read.dataset.openPack=b.slug;
   const foot=el('p',null,'small open-library-source');foot.append(link(b.sourceUrl,'官方原書 ↗'),' · ',link(b.licenceUrl,b.licence));
   card.append(read,foot);grid.append(card);
  }
  box.append(grid);
 }).catch(()=>{box.textContent='教科書清單載入失敗，請重新整理。';});
}
// 1F: today's news and full-text articles sit on the floor itself, not behind a link.
export function mountReadingRoom(root){
 if(!root||root.querySelector('[data-lobby-news]'))return;
 const block=(key,title,href,label)=>{const s=el('section',null,'reading-room-block'),h=el('div',null,'row between'),a=el('a',label);s.dataset[key]='';a.href='./open-knowledge.html#'+href;h.append(el('h3',title),a);const c=el('div',null,'ok-chips'),list=el('div','載入中…');s.append(h,c,list);root.append(s);return [c,list];};
 const [nc,nl]=block('lobbyNews','今日新聞','daily-news','全部新聞 →'),[ac,al]=block('lobbyArticles','站內全文 · 點開就讀','articles','全部文章 →');
 loadNews().then(({items})=>{const draw=t=>nl.replaceChildren(...mix(items.filter(i=>t==='全部'||i.topic===t)).slice(0,5).map(i=>newsRow(i)));chips(nc,['全部',...new Set(items.map(i=>i.topic))],'全部',draw);draw('全部');}).catch(()=>{nl.textContent='新聞暫時無法載入。';});
 loadArticles().then(items=>{const draw=t=>al.replaceChildren(...mix(items.filter(i=>t==='全部'||i.topic===t)).slice(0,5).map(articleRow));chips(ac,['全部',...new Set(items.map(i=>i.topic))],'全部',draw);draw('全部');}).catch(()=>{al.textContent='文章暫時無法載入。';});
}
export function mountOpenLibrary(){
 const section=(host,key,title,mount,first)=>{if(!host||host.querySelector('[data-open-library="'+key+'"]'))return;const s=el('section',null,'card');s.dataset.openLibrary=key;s.append(el('h3',title));if(first)host.prepend(s);else host.append(s);mount(s);};
 section(document.querySelector('[data-astral-floor-panel="1"]'),'textbooks','免費教科書 · 站內全文',mountOpenTextbooks);

}
