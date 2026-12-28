// Device backups contain private data, never uploaded. Existing records win conflicts.
const TYPE='ecu-device-backup', VERSION=1;
import {asGiven} from '../town/js/shared.js?v=20261228-town32';
import {safeSource} from './library-pack.js?v=20261223-mystery1';
const NEWS={newsRead:'ecu-news-read-v1',newsSaved:'ecu-news-saved-v1',newsNotes:'ecu-news-notes-v1'};
const KEYS={...NEWS,curriculum:'ecu_curriculum_v2',progress:'ecu_progress_v2',game:'ecu_game_v1',missions:'ecu_story_missions_v1',journey:'ecu_daily_journey_v1',skills:'ecu_skill_practice_v1',studio:'ecu_studio_v1'};
import {FILM_KEY as FILMS,mergeFilms} from './film-log.js';
import {normalizeLesson} from './schema.js?v=20261215-audio1';
const TOWN='ecu_town_v1'; // the walking island: a game save, kept apart from the study keys that guard a restore
// Opening the home page starts an island by itself. One that nobody has played yet gives way to the one in a backup.
export function townStarted(t){
 if(!t||typeof t!=='object')return false;const any=x=>!!x&&typeof x==='object'&&Object.keys(x).length>0;
 return !asGiven(t)||!!t.mission||(t.outfits||[]).length>2||['bond','done','album','talked','school','cooked','caught','diary','bucket'].some(k=>any(t[k]))||Object.values(t.inbox||{}).some(l=>Array.isArray(l)&&l.some(m=>m.me));
}
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const safeKey=k=>typeof k==='string'&&k.length>0&&!['__proto__','constructor','prototype'].includes(k);
const copy=x=>JSON.parse(JSON.stringify(x));
const date=x=>Date.parse(x)||0;
const same=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
function read(storage,key){const s=storage.getItem(key);return s===null?null:JSON.parse(s);}
function union(local=[],incoming=[],key=x=>x.id){
 const out=[...local], seen=new Set(local.map(key));
 for(const x of incoming){const k=key(x);if(!seen.has(k)){out.push(x);seen.add(k);}}
 return out;
}
function recordMerge(local={},incoming={},preferIncoming=()=>false){
 const out={...local};for(const [k,v] of Object.entries(incoming)){if(!safeKey(k))continue;if(!Object.hasOwn(out,k)||preferIncoming(out[k],v))out[k]=v;}return out;
}
function validLesson(l){return obj(l)&&safeKey(l.id)&&typeof l.title==='string'&&typeof l.article==='string'&&['words','quiz','grammar','phrases','summary','tracks'].every(k=>Array.isArray(l[k]))&&l.words.every(w=>obj(w)&&typeof w.word==='string')&&l.quiz.every(q=>obj(q)&&safeKey(q.id)&&Array.isArray(q.options)&&q.options.length===4&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);}
function validProgress(p){return obj(p)&&obj(p.wordStates)&&obj(p.reading)&&Array.isArray(p.attempts)&&Object.values(p.wordStates).every(w=>obj(w)&&Number.isInteger(w.level)&&w.level>=0&&w.level<=3)&&Object.values(p.reading).every(r=>obj(r))&&p.attempts.every(a=>obj(a)&&typeof a.lessonId==='string'&&typeof a.questionId==='string'&&typeof a.correct==='boolean')&&['novelWords','novelGrammar','unverifiedNotes'].every(k=>p[k]===undefined||Array.isArray(p[k])&&p[k].every(obj));}
function validBook(b){return obj(b)&&safeKey(b.id)&&typeof b.title==='string'&&['txt','epub','pdf'].includes(b.format)&&Array.isArray(b.chapters)&&b.chapters.length>0&&b.chapters.every(c=>obj(c)&&typeof c.title==='string'&&typeof c.text==='string')&&Number.isInteger(b.currentChapter)&&b.currentChapter>=0&&b.currentChapter<b.chapters.length&&(!b.bookmarks||obj(b.bookmarks)&&Object.entries(b.bookmarks).every(([k,v])=>/^\d+$/.test(k)&&Number(k)<b.chapters.length&&Number.isInteger(v)&&v>=0));}
function validGame(g){return g===null||obj(g)&&['xp','gold','defeatedCount','bestCombo'].every(k=>Number.isFinite(g[k])&&g[k]>=0)&&Array.isArray(g.recentBattles)&&(!g.relics||Array.isArray(g.relics));}
function validRecordMap(x){return x===null||obj(x)&&Object.values(x).every(obj);}
// Optional fields keep version 1 exports readable. Never prune local items on restore.
function validateNews(b){
 const url=v=>typeof v==='string'&&!!safeSource(v);
 const {newsRead:r,newsSaved:s,newsNotes:n}=b;
 if(r!=null&&(!Array.isArray(r)||!r.every(url)) ||
    s!=null&&(!Array.isArray(s)||!s.every(x=>obj(x)&&url(x.url)&&typeof x.title==='string'&&
       [x.source,x.date].every(v=>v==null||typeof v==='string'))) ||
    n!=null&&(!obj(n)||!Object.entries(n).every(([k,v])=>url(k)&&typeof v==='string'&&v.length<=4000)))
   throw Error('新聞已讀、收藏或筆記格式不正確，請檢查備份。');
}
function mergeNews(local,b){
 validateNews(local);
 const newsRead=union(local.newsRead??[],b.newsRead??[],x=>x);
 const newsSaved=union(local.newsSaved??[],b.newsSaved??[],x=>x.url);
 const newsNotes=recordMerge(local.newsNotes??{},b.newsNotes??{});
 const values={},summary={};
 for(const [k,v] of Object.entries({newsRead,newsSaved,newsNotes})){
   summary[k]=Object.keys(v).length-Object.keys(local[k]??{}).length;
   if(summary[k])values[k]=v;
 }
 summary.newsConflicts=Object.entries(b.newsNotes??{}).filter(([url,note])=>
   Object.hasOwn(local.newsNotes??{},url)&&local.newsNotes[url]!==note).length;
 return {values,summary};
}
export async function makeDeviceBackup(store,storage,listBooks){
 if(!store.isStorageOK)throw Error('主要資料儲存異常，請勿還原；可先個別匯出資料。');
 return copy({exportType:TYPE,backupVersion:VERSION,exportedAt:new Date().toISOString(),curriculum:store.getCurriculum(),progress:store.getProgress(),game:read(storage,KEYS.game),missions:read(storage,KEYS.missions),journey:read(storage,KEYS.journey),skills:read(storage,KEYS.skills),studio:read(storage,KEYS.studio),town:read(storage,TOWN),films:read(storage,FILMS),...Object.fromEntries(Object.entries(NEWS).map(([k,key])=>[k,read(storage,key)])),books:await listBooks()});
}
export function parseDeviceBackup(raw){
 const b=typeof raw==='string'?JSON.parse(raw):raw;
 if(!obj(b)||b.exportType!==TYPE||b.backupVersion!==VERSION)throw Error('不支援此裝置備份版本。');
 if(!obj(b.curriculum)||!Array.isArray(b.curriculum.lessons)||!b.curriculum.lessons.length||!b.curriculum.lessons.every(validLesson)||new Set(b.curriculum.lessons.map(l=>l.id)).size!==b.curriculum.lessons.length||!validProgress(b.progress))throw Error('教材或學習紀錄格式不完整。');
 if(!Array.isArray(b.books)||!b.books.every(validBook)||new Set(b.books.map(x=>x.id)).size!==b.books.length||!validGame(b.game)||!validRecordMap(b.missions)||!validRecordMap(b.journey)||!validRecordMap(b.skills??null)||!validRecordMap(b.studio??null)||b.town!=null&&(!obj(b.town)||!obj(b.town.need)||!Number.isFinite(b.town.money)))throw Error('書庫、RPG 或附加紀錄格式不完整。');
 validateNews(b);
 return b;
}
// The older exports held only the lessons, only the study record, or both. In the shape of a device backup they can be merged like one, instead of replacing what is here.
export function fromOldBackup(old,store){
 if(!obj(old)||!['ecu-progress','ecu-curriculum','ecu-full-backup'].includes(old.exportType))return null;
 const lessons=old.exportType==='ecu-progress'?store.getCurriculum():old.curriculum,progress=old.exportType==='ecu-curriculum'?{wordStates:{},reading:{},attempts:[]}:old.progress;
 try{return parseDeviceBackup({exportType:TYPE,backupVersion:VERSION,exportedAt:old.exportedAt||null,curriculum:{...copy(lessons),lessons:copy(lessons).lessons.map(normalizeLesson)},progress:copy(progress),game:null,missions:null,journey:null,skills:null,studio:null,town:null,films:null,books:[]});}catch{return null;}
}
// Compare actual values, not counts. Keep the revision in memory only.
export function backupRevision(snapshot){
 const {exportedAt,...values}=snapshot;
 return JSON.stringify(values);
}
export function deviceStorageStamp(storage){
 return JSON.stringify(Object.values(KEYS).map(key=>[key,storage.getItem(key)]));
}
export function isDeviceBackupKey(key){
 return key===null||Object.values(KEYS).includes(key);
}
export function planDeviceMerge(local,incoming){
 const b=parseDeviceBackup(incoming), p=local.progress, q=b.progress;
 const existingLesson=new Map(local.curriculum.lessons.map(l=>[l.id,l]));
 const incomingLesson=new Map(b.curriculum.lessons.map(l=>[l.id,l]));
 let addedMaterial=0;
 const lessons=local.curriculum.lessons.map(l=>{
   const other=incomingLesson.get(l.id);if(!other)return l;
   const merged={...l};
   for(const [field,key] of [['words',w=>String(w.word).trim().toLowerCase()],['quiz',q=>q.id],['grammar',g=>g.id||g.title],['phrases',p=>p.id||p.phrase||p[0]]]){
     const old=l[field]||[],next=union(old,other[field]||[],key);addedMaterial+=next.length-old.length;merged[field]=next;
   }
   return merged;
 }).concat(b.curriculum.lessons.filter(l=>!existingLesson.has(l.id)));
 const lessonConflicts=b.curriculum.lessons.filter(l=>existingLesson.has(l.id)&&JSON.stringify(existingLesson.get(l.id))!==JSON.stringify(l)).length;
 // Keep existing rated words and notes; only the untouched initial placeholder may be replaced.
 const wordStates=recordMerge(p.wordStates,q.wordStates);
 const reading=recordMerge(p.reading,q.reading,(a,z)=>!a.updatedAt&&!!z.updatedAt);
 const attempts=union(p.attempts,q.attempts,a=>a.attemptId||JSON.stringify(a)).sort((a,z)=>date(a.timestamp)-date(z.timestamp));
 const wordKey=a=>String(a.word||'').toLowerCase().trim();
 const otherWords=new Map((q.novelWords||[]).map(w=>[wordKey(w),w]));
 const novelWords=union((p.novelWords||[]).map(w=>{const z=otherWords.get(wordKey(w));if(!z)return w;return {...w,bookTitles:[...new Set([...(w.bookTitles||[]),w.bookTitle,...(z.bookTitles||[]),z.bookTitle].filter(Boolean))],categories:[...new Set([...(w.categories||[]),...(z.categories||[])])]};}),q.novelWords||[],wordKey);
 const novelGrammar=union(p.novelGrammar||[],q.novelGrammar||[],a=>a.id||JSON.stringify(a));
 const unverifiedNotes=union(p.unverifiedNotes||[],q.unverifiedNotes||[],a=>a.id||JSON.stringify(a)).map(n=>attempts.some(a=>a.lessonId===n.lessonId&&a.questionId===n.questionId)?{...n,status:'superseded_by_verified_attempt'}:n);
 const progress={...p,wordStates,reading,attempts,novelWords,novelGrammar,unverifiedNotes};
 const bookMap=new Map(local.books.map(x=>[x.id,x])),newBooks=[];let skippedBooks=0;
 for(const book of b.books){
   const old=bookMap.get(book.id)||local.books.find(x=>x.title===book.title&&x.format===book.format&&x.chapters.length===book.chapters.length&&x.chapters.every((c,i)=>c.text===book.chapters[i].text));
   if(!old){newBooks.push(book);bookMap.set(book.id,book);}else skippedBooks++;
 }
 const gameConflict=local.game!==null&&b.game!==null&&JSON.stringify(local.game)!==JSON.stringify(b.game);
 const townKept=townStarted(local.town),islandSave=!b.town?'none':!townKept?'imported':same(local.town,b.town)?'same':'kept';
 const news=mergeNews(local,b);
 return {islandBefore:{...Object.fromEntries(Object.entries(NEWS).map(([k,key])=>[key,local[k]??null])),[TOWN]:local.town??null,[FILMS]:local.films??null},values:{...news.values,curriculum:{...local.curriculum,lessons},progress,game:local.game??b.game,missions:recordMerge(local.missions||{},b.missions||{}),journey:recordMerge(local.journey||{},b.journey||{}),skills:recordMerge(local.skills||{},b.skills||{}),studio:recordMerge(local.studio||{},b.studio||{}),town:townKept?local.town:b.town??local.town??null,films:local.films||b.films?mergeFilms(local.films,b.films):null},books:newBooks,summary:{...news.summary,town:islandSave,studioEntries:Object.keys(recordMerge(local.studio||{},b.studio||{})).length-Object.keys(local.studio||{}).length,skillAttempts:Object.keys(recordMerge(local.skills||{},b.skills||{})).length-Object.keys(local.skills||{}).length,lessons:lessons.length-local.curriculum.lessons.length,lessonConflicts,addedMaterial,words:Object.keys(wordStates).length-Object.keys(p.wordStates).length,attempts:attempts.length-p.attempts.length,reading:Object.keys(reading).length-Object.keys(p.reading).length,books:newBooks.length,skippedBooks,gameConflict,gameImported:local.game===null&&b.game!==null,missionDays:Object.keys(recordMerge(local.missions||{},b.missions||{})).length-Object.keys(local.missions||{}).length,journeyDays:Object.keys(recordMerge(local.journey||{},b.journey||{})).length-Object.keys(local.journey||{}).length}};
}
export async function applyDeviceMerge(storage,plan,addBooks){
 const jobs=[],written=[];
 for(const [k,v] of Object.entries(plan.values)){
  const key=k==='town'?TOWN:k==='films'?FILMS:KEYS[k];if(v===null||!key)continue;
  const raw=storage.getItem(key);
  // The island and the films save from their own pages and are not part of the preview's check: leave them alone when nothing is added, and stop if they moved on.
  if(plan.islandBefore&&Object.hasOwn(plan.islandBefore,key)){
   if(same(v,plan.islandBefore[key]))continue;
   if(!same(read(storage,key),plan.islandBefore[key]))throw Error(Object.values(NEWS).includes(key)?'新聞紀錄已變動，請重新預覽。':'小島或電影紀錄剛剛有變動，請重新預覽再合併。');
  }
  jobs.push({key,raw,next:JSON.stringify(v)});
 }
 try{
  for(const j of jobs){storage.setItem(j.key,j.next);written.push(j);}
  await addBooks(plan.books);
 }catch(e){
  // Put back only what this merge wrote; anything saved since by another page stays.
  let rollback=true;for(const j of written.reverse()){try{if(storage.getItem(j.key)!==j.next){rollback=false;continue;}if(j.raw===null)storage.removeItem(j.key);else storage.setItem(j.key,j.raw);}catch{rollback=false;}}
  throw Error((rollback?'合併未完成；主要本機資料已回復。':'合併失敗且部分資料可能已寫入，請保留備份。')+' '+e.message);
 }
}
