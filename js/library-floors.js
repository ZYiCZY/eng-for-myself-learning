// Shows the shared private shelf on each Astral Library floor. Same records everywhere, no copies.
import {listBooksStrict} from './novels.js?v=20261224-dict1';
import {studioLog} from './studios.js?v=20261215-audio1';
import {bookIdentity} from './book-identity.js?v=20261215-audio1';
import {shelfRows} from './library-shelf.js?v=20261230-shelves1';
import {ownShelves} from './library-shelves.js?v=20261230-shelves1';
import {LIBRARY_CATEGORIES} from './library-categories.js?v=20261223-b1';
const PANEL={'3F':'[data-astral-floor-panel="1"]','2F':'[data-astral-floor-panel="2"]','1F':'#astralFloorLobby'};
const LIMIT=6;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
export async function mountLibraryFloors(sampleId=''){
 const targets=Object.entries(PANEL).map(([floor,sel])=>[floor,document.querySelector(sel)]).filter(([,n])=>n);
 if(!targets.length)return;
 let books;
 try{books=(await listBooksStrict()).filter(b=>b.id!==sampleId);}
 catch{for(const [,n] of targets)if(n.isConnected)n.append(el('p','本機書庫讀取失敗，藏書未變更。請重新整理。','small muted'));return;}
 const log=studioLog();
 for(const [floor,panel] of targets){
  if(!panel.isConnected||panel.querySelector('[data-floor-books]'))continue;
  const box=el('section',null,'card library-floor-books');box.dataset.floorBooks=floor;
  // The person's own shelves stand first on 2F, where 我的書架 is.
  const own=floor==='2F'?ownShelves(log).map(s=>({id:s.id,label:s.name,own:true})):[];
  for(const c of [...own,...LIBRARY_CATEGORIES.filter(x=>x.floor===floor)]){
   const {rows}=shelfRows(books,log,c.own?{own:c.id}:{category:c.id});
   if(!rows.length&&c.own)continue;
   if(!rows.length&&['personal','uncategorized'].includes(c.id))continue;
   const head=el('div',null,'row between');head.append(el('h3',(c.own?'':'我的')+c.label+'（'+rows.length+'）'));
   if(rows.length){const all=el('button','全部與分類管理 →','btn sm');all.type='button';all.dataset[c.own?'shelfOwn':'shelfCategory']=c.id;head.append(all);}
   box.append(head);
   if(!rows.length){box.append(el('p','這一層還沒有書。到「我的書架」匯入，或把書改成「'+c.label+'」。','small muted'));continue;}
   const list=el('div',null,'library-floor-list');
   for(const r of rows.slice(0,LIMIT)){
    const id=bookIdentity(r.book),b=el('button',null,'library-floor-book');b.type='button';b.dataset.openBook=r.book.id;
    b.append(el('strong',id.title),el('small',id.author+' · '+r.book.format.toUpperCase()+' · '+(r.state==='unread'?'未讀':'已讀 '+r.progress.pct+'%')));list.append(b);
   }
   box.append(list);
  }
  panel.append(box);
 }
}
