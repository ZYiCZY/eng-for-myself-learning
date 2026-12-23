// ECU library packs: one JSON file holding several ready-to-read books with real chapters.
// Used for the open textbooks in books/open/, the mysteries in books/novels/ and private packs chosen from the device
// (private packs are only parsed in this browser; nothing here uploads anything).
const text=v=>String(v??'').replace(/\s+/g,' ').trim();
export const safeSource=v=>{try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}};
const webLink=v=>{try{const u=new URL(v);return /^https?:$/.test(u.protocol)&&!u.username&&!u.password?u.href:'';}catch{return '';}};
// [paragraph, end offset, address] for links the original text had; anything malformed is dropped.
const storyLinks=v=>(Array.isArray(v)?v:[]).filter(l=>Array.isArray(l)&&Number.isInteger(l[0])&&l[0]>=0&&Number.isInteger(l[1])&&l[1]>0&&webLink(l[2])).map(l=>[l[0],l[1],webLink(l[2])]);
export function packBooks(data,now=new Date().toISOString()){
 if(!data||data.format!=='ecu-library-pack'||data.version!==1||!Array.isArray(data.books)||!data.books.length)throw Error('這不是 ECU 書籍包（ecu-library-pack）。');
 const seen=new Set();
 return data.books.map(b=>{
  const id=text(b?.id),title=text(b?.title);
  if(!/^[a-z0-9][a-z0-9-]{2,120}$/.test(id)||seen.has(id)||!title)throw Error('書籍包內有編號或書名不完整的書。');
  seen.add(id);
  const chapters=(Array.isArray(b.chapters)?b.chapters:[]).filter(c=>typeof c?.text==='string'&&c.text.trim()).map((c,i)=>{const links=storyLinks(c.links);return {title:text(c.title)||'Section '+(i+1),text:c.text,...(links.length?{links}:{})};});
  if(!chapters.length)throw Error('「'+title+'」沒有可閱讀的內容。');
  const author=text(b.author),source=safeSource(b.sourceUrl),licenceUrl=safeSource(b.licenceUrl);
  const first=chapters.findIndex(c=>!/^copyright\b/i.test(c.title));
  const book={id,title,author,sourceTitle:title,sourceAuthor:author,sourceFileName:text(b.sourceFileName)||id+'.json',format:'txt',chapters,currentChapter:Math.max(0,first),fontSize:18,addedAt:now};
  // Pack titles are deliberate; without this a chapter named like its book is shown as 閱讀區段 N.
  book.chapterNames=Object.fromEntries(chapters.map((c,i)=>[i,c.title]));
  if(typeof b.cover==='string'&&b.cover.length<400000&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.cover))book.coverData=b.cover;
  if(source)book.sourceUrl=source;if(text(b.licence))book.licence=text(b.licence);if(licenceUrl)book.licenceUrl=licenceUrl;
  return {book,category:text(b.category)};
 });
}
export function articlePack(name,source,item){
 const slug=v=>text(v).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 let h=0;for(const c of item.url)h=(h*31+c.charCodeAt(0))>>>0;
 return {format:'ecu-library-pack',version:1,books:[{id:'article-'+(slug(item.title).slice(0,60).replace(/-$/,'')||'item')+'-'+h.toString(36),title:item.title,author:(item.author?item.author+' · ':'')+name,category:'press',sourceUrl:item.url,licence:source.licence,licenceUrl:source.licenceUrl,chapters:[{title:item.title,text:item.text,links:item.links}]}]};
}
// Same id or same text = already on the shelf; the existing copy, progress and notes are kept untouched.
export function planPack(existing,entries,sameText){
 const added=[],duplicates=[],books=[...existing];
 for(const e of entries){const old=books.find(b=>b.id===e.book.id)||sameText(books,e.book);if(old)duplicates.push(old);else{added.push(e);books.push(e.book);}}
 return {added,duplicates};
}
