// The person's own shelves (我的分類), beside the fixed categories. A book can be on any number of them, or on none.
// One record a shelf in the studio record, `shelf:<id>` = {kind,name,books:{<bookId>:title}}: the account sync and the device backup already carry it.
// The title is kept so that a book that is not on this device can still be named. Books themselves are never copied, changed or removed here.
const STUDIO_KEY='ecu_studio_v1',PREFIX='shelf:';
export const SHELF_NAME_MAX=30,SHELF_MAX=60;
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const safe=k=>typeof k==='string'&&k.length>0&&!['__proto__','constructor','prototype'].includes(k);
export const shelfName=v=>String(v??'').replace(/\s+/g,' ').trim();
const alike=(a,b)=>shelfName(a).toLowerCase()===shelfName(b).toLowerCase();
const isShelf=(k,v)=>k.startsWith(PREFIX)&&obj(v)&&v.kind==='shelf'&&!!shelfName(v.name);
export function ownShelves(log={}){
 return Object.entries(log).filter(([k,v])=>isShelf(k,v)).map(([k,v])=>({id:k.slice(PREFIX.length),name:shelfName(v.name),books:obj(v.books)?v.books:{},at:String(v.createdAt||'')})).sort((a,b)=>a.at.localeCompare(b.at)||a.name.localeCompare(b.name));
}
export const ownShelf=(id,log={})=>ownShelves(log).find(s=>s.id===id)||null;
export const onShelf=(shelf,bookId)=>Object.hasOwn(shelf.books,bookId);
// Everything goes through one write. A record that cannot be read is left alone instead of being replaced.
function write(change,storage){
 const raw=storage.getItem(STUDIO_KEY),log=raw?JSON.parse(raw):{};
 if(!obj(log))throw Error('學習紀錄格式異常，未變更分類。');
 const out=change(log);storage.setItem(STUDIO_KEY,JSON.stringify(log));return out;
}
const need=(log,id)=>{const s=log[PREFIX+id];if(!isShelf(PREFIX+id,s))throw Error('找不到這個分類，可能已在別台裝置刪除。');return s;};
function named(log,name,but){
 const n=shelfName(name);
 if(!n)throw Error('請先幫分類取個名字。');
 if(n.length>SHELF_NAME_MAX)throw Error('名字最多 '+SHELF_NAME_MAX+' 個字。');
 if(ownShelves(log).some(s=>s.id!==but&&alike(s.name,n)))throw Error('已經有「'+n+'」了。');
 return n;
}
// The id comes from the name, so a shelf made under the same name on two devices becomes one when they meet.
function newId(log,name){
 let h=0;for(const c of name.toLowerCase())h=(h*31+c.codePointAt(0))>>>0;
 const id='s'+h.toString(36);let out=id;for(let n=2;Object.hasOwn(log,PREFIX+out);n++)out=id+'-'+n;return out;
}
export const createShelf=(name,storage=localStorage)=>write(log=>{
 const n=named(log,name);if(ownShelves(log).length>=SHELF_MAX)throw Error('最多 '+SHELF_MAX+' 個分類。');
 const id=newId(log,n),now=new Date().toISOString();log[PREFIX+id]={kind:'shelf',name:n,books:{},createdAt:now,updatedAt:now};return id;
},storage);
export const renameShelf=(id,name,storage=localStorage)=>write(log=>{const s=need(log,id);log[PREFIX+id]={...s,name:named(log,name,id),updatedAt:new Date().toISOString()};},storage);
export const deleteShelf=(id,storage=localStorage)=>write(log=>{need(log,id);delete log[PREFIX+id];},storage);
// books: [{id,title}]. Returns how many really changed.
export const addToShelf=(id,books,storage=localStorage)=>write(log=>{
 const s=need(log,id),next={...s.books};let n=0;
 for(const b of books)if(safe(b.id)){if(!Object.hasOwn(next,b.id))n++;next[b.id]=shelfName(b.title).slice(0,200);}
 log[PREFIX+id]={...s,books:next,updatedAt:new Date().toISOString()};return n;
},storage);
export const removeFromShelf=(id,bookIds,storage=localStorage)=>write(log=>{
 const s=need(log,id),next={...s.books};let n=0;
 for(const b of bookIds)if(Object.hasOwn(next,b)){delete next[b];n++;}
 log[PREFIX+id]={...s,books:next,updatedAt:new Date().toISOString()};return n;
},storage);
// A device backup adds the books it has on a shelf that is here too; nothing comes off, and the name here stays.
export function joinShelves(local={},incoming={}){
 const out={};
 for(const [k,v] of Object.entries(incoming))if(isShelf(k,v)&&isShelf(k,local[k])&&obj(v.books)){
  const mine=obj(local[k].books)?local[k].books:{},more=Object.entries(v.books).filter(([b])=>safe(b)&&!Object.hasOwn(mine,b));
  if(more.length)out[k]={...local[k],books:{...mine,...Object.fromEntries(more)}};
 }
 return out;
}
