// Open textbooks (3F and the shelf) and licensed full-text articles plus varied headlines (1F).
import {safeSource} from './library-pack.js?v=20261222-open1';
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
export function mountOpenArticles(root){
 const box=el('div','載入文章中…','open-library');root.append(box);
 return get('./data/open-articles.json').then(({sources})=>{
  if(!box.isConnected)return;box.replaceChildren();
  box.append(el('p','這些來源授權全文轉載，可直接在站內閱讀。文字取自原站，未附圖片。','small muted'));let n=0;
  for(const [name,s] of Object.entries(sources||{})){
   const items=(s.items||[]).filter(i=>safeSource(i.url)&&i.text);if(!items.length)continue;n+=items.length;
   const group=el('details',null,'open-library-group');group.append(el('summary',s.topic+' · '+name+'（'+items.length+' 篇）'));
   const lic=el('p','授權：','small muted');lic.append(link(s.licenceUrl,s.licence));if(s.error)lic.append(' · 今日更新失敗，顯示先前文章');group.append(lic);
   for(const i of items){const row=el('div',null,'open-library-row');const b=el('button',i.title,'open-library-title');b.type='button';b.dataset.openArticle=i.url;const d=new Date(i.date);
    const meta=el('small',(Number.isNaN(+d)?'':d.toLocaleDateString()+' · ')+i.words+' 字 · ');meta.append(link(i.url,'原文 ↗'));row.append(b,meta);group.append(row);}
   box.append(group);
  }
  if(!n)box.append(el('p','目前沒有文章。'));
 }).catch(()=>{box.textContent='文章暫時無法載入。';});
}
export function mountHeadlines(root){
 const box=el('div','載入新聞中…');root.append(box);
 return get('./data/open-news.json').then(({sources})=>{
  if(!box.isConnected)return;box.replaceChildren();const topics=new Map();
  for(const [name,s] of Object.entries(sources||{})){const t=s.topic||'其他';if(!topics.has(t))topics.set(t,[]);topics.get(t).push([name,s]);}
  for(const [topic,list] of topics){
   const group=el('details',null,'open-library-group');group.append(el('summary',topic+' · '+list.reduce((n,[,s])=>n+Math.min(5,(s.items||[]).length),0)+' 則'));
   for(const [name,s] of list){const items=(s.items||[]).filter(i=>safeSource(i.url)).slice(0,5);if(!items.length)continue;group.append(el('h4',name+(s.error?'（今日更新失敗，顯示先前標題）':'')));for(const i of items){const p=el('p');p.append(link(i.url,i.title));group.append(p);}}
   box.append(group);
  }
  const more=el('a','全部新聞、收藏與筆記');more.href='./open-knowledge.html#daily-news';box.append(more);
 }).catch(()=>{box.textContent='新聞暫時無法載入，請使用外刊入口。';});
}
export function mountOpenLibrary(){
 const section=(host,key,title,mount,first)=>{if(!host||host.querySelector('[data-open-library="'+key+'"]'))return;const s=el('section',null,'card');s.dataset.openLibrary=key;s.append(el('h3',title));if(first)host.prepend(s);else host.append(s);mount(s);};
 section(document.querySelector('[data-astral-floor-panel="1"]'),'textbooks','免費教科書 · 站內全文',mountOpenTextbooks);
 section(document.getElementById('astralFloorLobby'),'articles','今日全文 · 站內閱讀',mountOpenArticles);
}
