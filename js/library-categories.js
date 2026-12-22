// One shared category per book, stored in the existing studio record `book-meta:<bookId>`
// (the same record Research Lab / Threads Library already read and write, and which device
// backups already carry). Books themselves are never copied or rewritten here.
import {bookIdentity} from './book-identity.js?v=20261215-audio1';
const STUDIO_KEY='ecu_studio_v1';
export const LIBRARY_CATEGORIES=[
 {id:'fiction',label:'文學小說',floor:'2F'},
 {id:'study',label:'專業教材',floor:'3F'},
 {id:'academic',label:'研究論文',floor:'3F'},
 {id:'press',label:'雜誌外刊',floor:'1F'},
 {id:'personal',label:'私人文件',floor:'2F'},
 {id:'uncategorized',label:'未分類',floor:'2F'}
];
const ids=new Set(LIBRARY_CATEGORIES.map(c=>c.id));
export const isCategory=id=>ids.has(id);
export const categoryLabel=id=>LIBRARY_CATEGORIES.find(c=>c.id===id)?.label||'未分類';

// Conservative guess from title, file name and the opening text. Returns '' when unsure:
// an unknown file stays 未分類 instead of being filed somewhere misleading.
export function suggestCategory(book={}){
 const name=[book.displayTitle,book.title,book.sourceFileName].filter(Boolean).join(' ').replace(/[_]+/g,' ');
 let opening='';for(const c of (book.chapters||[]).slice(0,2)){opening+=' '+String(c?.text||'').slice(0,6000);if(opening.length>6000)break;}
 if(/\b(magazine|the economist|new yorker|national geographic|time magazine|newsweek|the atlantic|reader'?s digest|scientific american|new scientist|bloomberg businessweek|harvard business review)\b/i.test(name)||/\bissue\s*(?:no\.?\s*)?\d+/i.test(name))return 'press';
 if(/\babstract\b/i.test(opening)&&(/\bdoi\b|doi\.org\/|\barxiv\b/i.test(opening)||/\b(?:keywords|index terms)\b/i.test(opening)))return 'academic';
 if(/\b(textbook|workbook|course ?book|student'?s book|toeic|ielts|toefl|grammar in use|introduction to|fundamentals of|principles of|handbook of|lecture notes)\b/i.test(name))return 'study';
 const identity=bookIdentity(book),known=bookIdentity({title:identity.title});
 if(known.author!=='作者未提供'||/\bpride and prejudice\b/i.test(name))return 'fiction';
 if(/\b(a novel|novels?|short stories)\b/i.test(name))return 'fiction';
 return '';
}
// saved: what the user (or an applied suggestion) stored. effective: where the book is shelved.
export function bookCategory(book,log={}){
 const raw=log['book-meta:'+book.id]?.category,saved=isCategory(raw)&&raw!=='uncategorized'?raw:'';
 const suggested=saved?'':suggestCategory(book);
 return {saved,suggested,effective:saved||suggested||'uncategorized'};
}
export function categoryCounts(books,log={}){
 const out=Object.fromEntries(LIBRARY_CATEGORIES.map(c=>[c.id,0]));out.suggested=0;
 for(const b of books){const c=bookCategory(b,log);out[c.effective]++;if(c.suggested)out.suggested++;}
 return out;
}
// Apply {bookId:category} in one write, so a batch either lands completely or not at all.
export function saveCategories(map,storage=localStorage){
 const entries=Object.entries(map).filter(([id,c])=>id&&isCategory(c));
 if(!entries.length)return 0;
 const raw=storage.getItem(STUDIO_KEY),log=raw?JSON.parse(raw):{};
 if(!log||typeof log!=='object'||Array.isArray(log))throw Error('學習紀錄格式異常，未變更分類。');
 const updatedAt=new Date().toISOString();
 for(const [id,category] of entries)log['book-meta:'+id]={...log['book-meta:'+id],kind:'book-meta',category,updatedAt};
 storage.setItem(STUDIO_KEY,JSON.stringify(log));
 return entries.length;
}
