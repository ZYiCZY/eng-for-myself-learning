// Open textbooks (3F and the shelf) and licensed full-text articles plus varied headlines (1F).
import {chips,newsRow,mix,loadNews,loadArticles,articleRow,sections,newestFirst} from './knowledge-ui.js?v=20261224-read2';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const get=async path=>{const r=await fetch(path,{cache:'no-cache'});if(!r.ok)throw Error('HTTP '+r.status);return r.json();};
export function mountOpenTextbooks(root){
 const box=el('div','載入教科書清單…','open-library');root.append(box);
 return get('./books/open/index.json').then(({books})=>{
  if(!box.isConnected)return;box.replaceChildren();
  box.append(el('p','OpenStax（Rice University）免費教科書，文字全文可直接在站內閱讀、點字查詞。圖表與習題不收錄；原書來源和授權連結在書裡。','small muted'));
  const grid=el('div',null,'open-library-grid');
  for(const b of books){
   const card=el('article',null,'open-library-card');card.append(el('span',b.subject,'tag'),el('strong',b.title),el('p',b.description,'small'),el('p',b.sections+' 節 · 約 '+Math.round(b.words/1000)+'K 字','small muted'));
   const read=el('button','開始閱讀','btn primary sm');read.type='button';read.dataset.openPack=b.slug;
   card.append(read,el('p','授權 '+b.licence,'small muted open-library-source'));grid.append(card);
  }
  box.append(grid);
 }).catch(()=>{box.textContent='教科書清單載入失敗，請重新整理。';});
}
// 1F: today's full-text stories sit on the floor itself. Headlines that need another site stay folded below them.
export function mountReadingRoom(root){
 if(!root||root.querySelector('[data-lobby-articles]'))return;
 const block=(key,title,href,label)=>{const s=el('section',null,'reading-room-block'),h=el('div',null,'row between'),a=el('a',label);s.dataset[key]='';a.href='./open-knowledge.html#'+href;h.append(el('h3',title),a);const c=el('div',null,'ok-chips'),list=el('div','載入中…');s.append(h,c,list);root.append(s);return [c,list];};
 const [ac,al]=block('lobbyArticles','今天的報紙 · 點開就讀','daily-news','整份報紙 →');
 loadArticles().then(items=>{const draw=t=>al.replaceChildren(...newestFirst(items.filter(i=>t==='全部'||i.section===t)).slice(0,8).map(articleRow));chips(ac,['全部',...sections(items)],'全部',draw);draw('全部');}).catch(()=>{al.textContent='文章暫時無法載入。';});
 const fold=el('details',null,'ok-outside'),list=el('div','載入中…'),nc=el('div',null,'ok-chips');fold.dataset.lobbyNews='';fold.append(el('summary','其他報社的標題（要到原網站讀）'),nc,list);root.append(fold);
 fold.addEventListener('toggle',()=>{if(!fold.open||fold.dataset.loaded)return;fold.dataset.loaded='1';loadNews().then(({items})=>{const draw=t=>list.replaceChildren(...mix(items.filter(i=>t==='全部'||i.topic===t)).slice(0,5).map(i=>newsRow(i)));chips(nc,['全部',...new Set(items.map(i=>i.topic))],'全部',draw);draw('全部');}).catch(()=>{delete fold.dataset.loaded;list.textContent='標題暫時無法載入，收起再打開會重試。';});});
}
export function mountOpenLibrary(){
 const section=(host,key,title,mount,first)=>{if(!host||host.querySelector('[data-open-library="'+key+'"]'))return;const s=el('section',null,'card');s.dataset.openLibrary=key;s.append(el('h3',title));if(first)host.prepend(s);else host.append(s);mount(s);};
 section(document.querySelector('[data-astral-floor-panel="1"]'),'textbooks','免費教科書 · 站內全文',mountOpenTextbooks);

}
