import {bookIdentity} from './book-identity.js?v=20261215-audio1';
import {bookCategory} from './library-categories.js?v=20261223-b1';
import {onShelf,ownShelf} from './library-shelves.js?v=20261230-shelves1';
import {readingProgress} from './novel-chapters.js?v=20261215-audio1';
export function shelfRows(books,log={},options={}){
 const query=String(options.query||'').trim().toLowerCase(),format=options.format||'all',status=options.status||'all',sort=options.sort||'recent',category=options.category||'all',own=options.own?ownShelf(options.own,log):null;
 const rows=books.map(b=>{
  const ch=b.currentChapter||0,manual=log['resume:'+b.id+':'+ch]?.paragraph,para=Number.isInteger(manual)?manual:b.bookmarks?.[ch]||0;
  const progress=readingProgress(b,ch,para,log);
  const started=ch>0||para>0||Object.keys(b.bookmarks||{}).length>0||progress.completed>0||Boolean(b.lastOpenedAt);
  const state=progress.total>0&&progress.completed===progress.total?'finished':started?'reading':'unread';
  return {book:b,identity:bookIdentity(b),progress,state,favourite:b.shelfFavourite===true,category:bookCategory(b,log)};
 });
 const filtered=rows.filter(r=>(!own||onShelf(own,r.book.id))&&(category==='all'||r.category.effective===category)&&(format==='all'||r.book.format===format)&&(status==='all'||status==='favourites'&&r.favourite||status===r.state)&&(!query||[r.identity.title,r.identity.author,r.book.title,r.book.sourceFileName].some(v=>String(v||'').toLowerCase().includes(query))));
 const recent=r=>String(r.book.lastOpenedAt||r.book.addedAt||'');
 filtered.sort((a,b)=>sort==='title'?a.identity.title.localeCompare(b.identity.title):sort==='progress'?b.progress.pct-a.progress.pct||recent(b).localeCompare(recent(a)):recent(b).localeCompare(recent(a)));
 return {rows:filtered,total:rows.length,favourites:rows.filter(r=>r.favourite).length,finished:rows.filter(r=>r.state==='finished').length};
}
export function identicalBook(books,book){return books.find(b=>b.format===book.format&&b.chapters.length===book.chapters.length&&b.chapters.every((c,i)=>c.text===book.chapters[i].text));}
export function mergeBookImport(existing,book){
 if(!existing)return book;
 const chapters=existing.chapters.map((c,i)=>({...c,tocTitle:book.chapters[i].tocTitle||c.tocTitle,headingTitle:book.chapters[i].headingTitle||c.headingTitle,sourcePath:book.chapters[i].sourcePath||c.sourcePath,...(book.chapters[i].figures?{figures:book.chapters[i].figures}:{})}));
 return {...existing,...(book.pictures?{pictures:book.pictures}:{}),chapters,sourceFileName:book.sourceFileName||existing.sourceFileName};
}
