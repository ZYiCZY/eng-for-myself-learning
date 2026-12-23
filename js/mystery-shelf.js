// Mystery shelf: ECU's own story plus public-domain classics from books/novels/. Opening one puts it on the private shelf.
import {safeSource} from './library-pack.js?v=20261223-mystery1';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const link=(url,label)=>{const a=el('a',label);a.href=safeSource(url);a.target='_blank';a.rel='noopener noreferrer';return a;};
const size=n=>n<10000?(n/1000).toFixed(1)+'K 字':Math.round(n/1000)+'K 字';
export function mountMysteryShelf(root){
 const box=el('div','載入書單…');root.append(box);
 return fetch('./books/novels/index.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).then(({books})=>{
  if(!box.isConnected)return;
  const grid=el('div',null,'mystery-shelf');
  for(const b of books){
   const card=el('article',null,'mystery-book'+(b.original?' is-original':'')),art=el('img'),body=el('div',null,'mystery-book-body');
   art.src='./books/novels/'+b.slug+'.webp';art.alt='';art.width=280;art.height=420;art.loading='lazy';art.onerror=()=>art.remove();
   const read=el('button','開始閱讀','btn primary sm');read.type='button';read.dataset.openNovel=b.slug;read.setAttribute('aria-label','開始閱讀 '+b.title);
   const foot=el('p',null,'small mystery-book-source');
   if(b.original)foot.append('ECU 原創，AI 協助編寫');else foot.append('公版 · ',link(b.sourceUrl,'原書來源 ↗'));
   body.append(el('small',b.kind+' · '+b.accent+'英語'),el('strong',b.title),el('span',b.original?'全新故事':b.author+' · '+b.year,'small muted'),el('p',b.description),el('span',b.sections+' '+(b.sections>1?'章':'篇')+' · '+size(b.words),'small muted'),read,foot);
   card.append(art,body);grid.append(card);
  }
  box.replaceChildren(el('p','全文直接在站內讀，可以點字查詞。經典作品是當年的原文，部分用語帶有那個年代的偏見。','small muted'),grid);
 }).catch(()=>{
  if(!box.isConnected)return;const again=el('button','再試一次','btn sm');again.type='button';again.onclick=()=>{box.remove();mountMysteryShelf(root);};
  box.replaceChildren(el('p','書單沒有載入成功。'),again);
 });
}
