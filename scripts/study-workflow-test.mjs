import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const code=await readFile(new URL('../js/journey.js',import.meta.url),'utf8');
const {dailyStudyEvidence,scheduledSpeaking,dualTasks,dayKey}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const now=new Date('2026-12-17T10:00:00+08:00'),past='2026-12-15T02:00:00Z',at=now.toISOString();
const store={getMasterVocabulary:()=>[{state:{seen:true,seenAt:at,lastReviewedAt:at}},{state:{seen:true,seenAt:past,lastReviewedAt:at}},{state:{seen:false}}],getProgress:()=>({settings:{dailyNewWordGoal:20}}),getDueWords:()=>[{}]};
const history={a:{questionId:'p5-1',mode:'part5',correct:false,at:new Date(now-1000).toISOString()},b:{questionId:'p5-1',mode:'part5',correct:true,at},c:{questionId:'p7-1',mode:'part7',correct:false,at},d:{questionId:'p5-old',mode:'part5',correct:true,at:past}};
const r=dailyStudyEvidence(store,history,now);
assert.equal(r.words.learned,1);assert.equal(r.reviewed,1);assert.deepEqual(r.part5,{distinct:1,correct:1,attempts:2});assert.deepEqual(r.part7,{distinct:1,correct:0,attempts:1});
assert.deepEqual(dualTasks(store,30).map(t=>t.id),['dual:vocab','dual:p5','dual:p7']);
assert.deepEqual(['2026-12-14','2026-12-16','2026-12-19'].map(x=>scheduledSpeaking(new Date(x+'T08:00:00+08:00')).part),[1,2,3]);
console.log('Daily evidence, distinct attempts, dual task routing and IELTS schedule: PASS');

// Taiwan midnight is independent of the CI machine or device time zone.
assert.equal(dayKey(new Date('2026-12-16T16:00:00Z')),'2026-12-17');
assert.equal(dayKey(new Date('2026-12-16T15:59:59Z')),'2026-12-16');
const log={
 'thread-stats:today:one':{day:'2026-12-17',seconds:90,lookups:2},
 'thread-stats:today:two':{day:'2026-12-17',seconds:30,lookups:1},
 'thread-stats:old':{day:'2026-12-16',seconds:800,lookups:10},
 'unknown:2026-12-17':{completed:true},
 'npc-knowledge:a':{shared:true,text:'Explicitly shared',due:past,history:[{at},{at:past}]},
 'npc-knowledge:b':{shared:true,revoked:true,text:'Withdrawn',due:past,history:[{at}]},
 'knowledge-card:a':{due:past},'knowledge-card:b':{due:past,deleted:true}
};
const extended={...store,getProgress:()=>({settings:{dailyNewWordGoal:20},attempts:[{timestamp:at,correct:true},{timestamp:past,correct:false}]})};
const x=dailyStudyEvidence(extended,history,now,log);
assert.deepEqual(x.evidence,{readingSeconds:120,lookups:3,unknown:1,npcDiscussions:1,npcDue:1,cardsDue:1});
assert.deepEqual(x.practice,{attempts:3,correct:1});
assert.deepEqual(x.curriculum,{attempts:1,correct:1});
console.log('Taipei day boundary, reading aggregation, revoked memory exclusion and independent practice counts: PASS');

const {shelfRows,identicalBook,mergeBookImport}=await import('../js/library-shelf.js');
const books=[{id:'a',title:'A novel',author:'Jane',format:'txt',chapters:[{title:'Chapter 1',text:'One. Two.'}],currentChapter:0,addedAt:'2026-12-10',shelfFavourite:true},{id:'b',title:'B novel',format:'pdf',chapters:[{title:'Page 1',text:'Text.'}],currentChapter:0,lastOpenedAt:'2026-12-18'}];
const shelfLog={'novel-study:a:0':{completed:true}};
assert.deepEqual(shelfRows(books,shelfLog).rows.map(r=>r.book.id),['b','a']);
assert.equal(shelfRows(books,shelfLog,{status:'finished'}).rows[0].book.id,'a');
assert.equal(shelfRows(books,shelfLog,{status:'favourites',query:'jane'}).rows.length,1);
assert.equal(shelfRows(books,shelfLog,{format:'epub'}).rows.length,0);
assert.equal(shelfRows(books,shelfLog,{status:'reading'}).rows[0].book.id,'b');
const duplicate={...books[0],id:'new',shelfFavourite:false,chapters:[{...books[0].chapters[0],tocTitle:'New title'}]};
assert.equal(identicalBook(books,duplicate).id,'a');
assert.equal(mergeBookImport(books[0],duplicate).shelfFavourite,true);
assert.equal(mergeBookImport(books[0],duplicate).chapters[0].tocTitle,'New title');
console.log('Private shelf filtering, explicit completion, favourites and duplicate preservation: PASS');

const {suggestCategory,bookCategory,categoryCounts,saveCategories}=await import('../js/library-categories.js');
const page=text=>[{title:'Page 1',text}];
assert.equal(suggestCategory({title:'Pride_and_Prejudice_Part_1',format:'pdf',chapters:page('It is a truth.')}),'fiction');
assert.equal(suggestCategory({title:'The Giver',format:'epub',chapters:page('Jonas.')}),'fiction');
assert.equal(suggestCategory({title:'Reading Weekly Issue 42',format:'pdf',chapters:page('Hello.')}),'press');
assert.equal(suggestCategory({title:'Untitled',format:'pdf',chapters:page('Abstract. We study. Keywords: sleep, memory.')}),'academic');
assert.equal(suggestCategory({title:'Principles of Economics',format:'pdf',chapters:page('Chapter 1.')}),'study');
assert.equal(suggestCategory({title:'scan 0012',format:'pdf',chapters:page('Some text about an abstract idea.')}),'');
const mem=(()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))};})();
mem.setItem('ecu_studio_v1',JSON.stringify({'book-meta:a':{kind:'book-meta',category:'academic',extra:1},'resume:a:0':{paragraph:3}}));
assert.equal(saveCategories({a:'fiction',b:'study',c:'nonsense'},mem),2);
const catLog=JSON.parse(mem.getItem('ecu_studio_v1'));
assert.equal(catLog['book-meta:a'].category,'fiction');assert.equal(catLog['book-meta:a'].extra,1);
assert.deepEqual(catLog['resume:a:0'],{paragraph:3});assert.equal(catLog['book-meta:c'],undefined);
assert.equal(bookCategory(books[0],catLog).effective,'fiction');
assert.deepEqual(shelfRows(books,catLog,{category:'study'}).rows.map(r=>r.book.id),['b']);
assert.deepEqual([categoryCounts(books,{}).fiction,categoryCounts(books,{}).suggested],[2,2]);
mem.setItem('ecu_studio_v1','[]');assert.throws(()=>saveCategories({a:'study'},mem));
console.log('Shared library categories: conservative suggestions, atomic batch save and floor filtering: PASS');

const {packBooks,articlePack,planPack}=await import('../js/library-pack.js');
const {readFileSync}=await import('node:fs');
const pack={format:'ecu-library-pack',version:1,books:[{id:'my-book',title:'My Book',author:'A',category:'study',sourceUrl:'https://example.org/b',licence:'CC BY 4.0',licenceUrl:'javascript:alert(1)',chapters:[{title:'Copyright and source',text:'x'},{title:'One',text:'First.\n\nSecond.'}]}]};
const [entry]=packBooks(pack);
assert.equal(entry.book.format,'txt');assert.equal(entry.book.currentChapter,1);assert.equal(entry.book.sourceUrl,'https://example.org/b');assert.equal(entry.book.licenceUrl,undefined);
assert.throws(()=>packBooks({format:'other'}));assert.throws(()=>packBooks({...pack,books:[pack.books[0],pack.books[0]]}));assert.throws(()=>packBooks({...pack,books:[{...pack.books[0],chapters:[]}]}));
const owned={...entry.book,currentChapter:0,bookmarks:{1:1}},plan=planPack([owned],[entry],identicalBook);
assert.equal(plan.added.length,0);assert.equal(plan.duplicates[0],owned);
const openIndex=JSON.parse(readFileSync('books/open/index.json','utf8')).books;assert(openIndex.length>=10);
for(const b of openIndex){
 const raw=JSON.parse(readFileSync('books/open/'+b.slug+'.json','utf8')),[e]=packBooks(raw);
 assert.equal(e.category,'study');assert.match(e.book.sourceUrl,/^https:\/\/openstax\.org\/details\/books\//);assert.match(e.book.licenceUrl,/^https:\/\/creativecommons\.org\/licenses\//);
 assert.equal(e.book.chapters.length,b.sections+1);assert(e.book.chapters.length>40,b.slug);
 assert(!/<\/?(?:para|term|link|m:)|\uE000/.test(raw.books[0].chapters.map(c=>c.text).join(' ')),b.slug+' leaked markup');
}
const novelIndex=JSON.parse(readFileSync('books/novels/index.json','utf8')).books;assert(novelIndex.length>=11);
for(const b of novelIndex){
 const raw=JSON.parse(readFileSync('books/novels/'+b.slug+'.json','utf8')),[e]=packBooks(raw),all=e.book.chapters.map(c=>c.text).join(' ');
 assert.equal(e.category,'fiction');assert.match(e.book.coverData,/^data:image\/webp;base64,/,b.slug);assert(!/<\/?[a-z]+[ >]|\u2060/.test(all),b.slug+' leaked markup');
 if(b.original){assert.equal(e.book.chapters.length,b.sections);assert.equal(e.book.sourceUrl,undefined);continue;}
 assert(b.died+70<2026,b.slug+' author term');assert.match(e.book.sourceUrl,/^https:\/\/standardebooks\.org\/ebooks\//);assert.match(e.book.licenceUrl,/publicdomain\/zero/);
 assert.equal(e.book.chapters.length,b.sections+1);assert.equal(e.book.currentChapter,1);
}
assert.equal(packBooks({...pack,books:[{...pack.books[0],cover:'data:image/svg+xml;base64,AAAA'}]})[0].book.coverData,undefined);
const daily=JSON.parse(readFileSync('data/open-articles.json','utf8')).sources;
for(const [name,s] of Object.entries(daily)){assert(s.licence&&s.licenceUrl,name);for(const i of s.items){assert(i.text.length>500&&i.url.startsWith('https://'));packBooks(articlePack(name,s,i));}}
const linked=packBooks(articlePack('S',{licence:'CC BY 4.0',licenceUrl:'https://creativecommons.org/licenses/by/4.0/'},{title:'T',url:'https://example.org/t',text:'See <this> page now.\n\nEnd.',links:[[0,10,'https://example.org/x?a=1&b=2'],[0,4,'javascript:alert(1)'],[1,2,'https://user:pw@example.org/']]}))[0].book.chapters[0];
assert.deepEqual(linked.links,[[0,10,'https://example.org/x?a=1&b=2']]);
for(const s of Object.values(daily))for(const i of s.items){const paras=i.text.split('\n\n');for(const [p,end,url] of i.links||[]){assert(paras[p]&&end<=paras[p].length,i.url);assert.match(url,/^https?:\/\//);}}
const headlines=JSON.parse(readFileSync('data/open-news.json','utf8')).sources;
assert(new Set(Object.values(headlines).map(s=>s.topic)).size>=8);assert(Object.values(headlines).every(s=>s.items.every(i=>!i.text)));
console.log('Library packs, open textbook licences and sources, licensed articles, varied headline topics: PASS');
