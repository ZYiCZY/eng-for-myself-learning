// The study record under two open tabs, a save that cannot be read, a full browser, and backups brought back more than once.
import assert from 'node:assert/strict';
import {createStore,PROGRESS_KEY,CURRICULUM_KEY,DAMAGED} from '../js/store.js';
import {makeDeviceBackup,planDeviceMerge,applyDeviceMerge,fromOldBackup} from '../js/device-backup.js';
const box=()=>{const m=new Map(),s={full:'',m,getItem:k=>m.get(k)??null,setItem:(k,v)=>{if(s.full==='all'||s.full&&k.endsWith(s.full))throw Error('QuotaExceededError');m.set(k,String(v));},removeItem:k=>m.delete(k)};return s;};
const saved=s=>JSON.parse(s.getItem(PROGRESS_KEY)),attempt=n=>({lessonId:'ep01',questionId:n,type:'x',selected:0,correct:true});
// Both tabs were opened before either saved. Each one's work is kept, whichever saves last.
{
 const s=box(),a=createStore(s),b=createStore(s),lesson=a.getCurriculum().lessons[3].id;
 a.rateWord('alpha',2);a.addNovelWord({word:'lantern',zh:'燈籠'});a.recordQuizAttempt(attempt('q1'));a.setActiveLesson(lesson);
 b.rateWord('beta',1);b.recordQuizAttempt(attempt('q2'));b.addNovelWord({word:'harbour',zh:'港口'});b.saveReadingFeedback('ep02',{understanding:70,notes:'B'});
 a.addNovelGrammar({title:'t',example:'e'});a.updateSettings({theme:'dark'});a.removeNovelWord('lantern');
 const p=saved(s);assert.deepEqual(Object.keys(p.wordStates).sort(),['alpha','beta','harbour','lantern']);assert.deepEqual(p.attempts.map(x=>x.questionId),['q1','q2']);
 assert.deepEqual(p.novelWords.map(w=>w.word),['harbour'],'a word deleted in one tab stays deleted');assert.equal(p.novelGrammar.length,1);assert.equal(p.reading.ep02.notes,'B');
 b.rateWord('beta',2);assert.equal(saved(s).settings.theme,'dark');assert.equal(saved(s).novelWords.length,1);
 assert.equal(b.getProgress().activeLessonId,'ep01','the lesson open in this tab stays open');assert.equal(a.getProgress().activeLessonId,lesson);
 // Undo still refuses when another tab has reviewed the word since.
 const before={...b.getWordState('alpha')};b.rateWord('alpha',3);const after={...b.getWordState('alpha')};a.rateWord('alpha',1);assert.equal(b.undoWordRating('alpha',before,after),false);assert.equal(saved(s).wordStates.alpha.level,1);
 // A reset in one tab is not undone by the other.
 a.resetProgressOnly();b.rateWord('gamma',1);assert.deepEqual(Object.keys(saved(s).wordStates),['gamma']);assert.equal(saved(s).attempts.length,0);
 // Lessons imported in one tab survive an import in the other.
 const press=id=>({id,kind:'press',title:id,article:'One short text for the check.',sourceName:'Fixture',sourceUrl:'https://example.org/'+id,publishedAt:'2026-12-01',tracks:['TOEIC'],summary:['x'],words:[{word:'fixture',pos:'n.',zh:'樣本',en:'a sample',example:'This is a fixture.'}],phrases:[],grammar:[],quiz:[]});
 const one=a.applyImport(press('two-tabs-a')),two=b.applyImport(press('two-tabs-b'));assert(one.ok&&two.ok,JSON.stringify([one.preview?.items,two.preview?.items]));
 const ids=JSON.parse(s.getItem(CURRICULUM_KEY)).lessons.map(l=>l.id);assert(ids.includes('two-tabs-a')&&ids.includes('two-tabs-b'));
}
// A save that cannot be read is put aside, not written over. With no room to put it aside, it is left where it is.
{
 const s=box(),bad='{"wordStates":{"kept":';createStore(s);s.setItem(PROGRESS_KEY,bad);const a=createStore(s);assert.equal(a.isStorageOK,false);assert.equal(s.getItem(PROGRESS_KEY+DAMAGED),bad);assert.equal(saved(s).attempts.length,0);assert.equal(createStore(s).isStorageOK,true);
 const t=box();createStore(t);t.setItem(PROGRESS_KEY,bad);t.full=DAMAGED;const b=createStore(t);b.rateWord('alpha',1);assert.equal(t.getItem(PROGRESS_KEY),bad);assert.equal(b.isStorageOK,false);
}
// No room: what was saved stays, the page keeps what it has, and it is written once there is room again.
{
 const s=box(),a=createStore(s);a.rateWord('alpha',2);const was=s.getItem(PROGRESS_KEY);s.full='all';a.rateWord('beta',2);assert.equal(s.getItem(PROGRESS_KEY),was);assert.equal(a.isStorageOK,false);s.full='';a.rateWord('gamma',2);assert.deepEqual(Object.keys(saved(s).wordStates).sort(),['alpha','beta','gamma']);
}
// The same backup twice adds nothing the second time, and never puts older work over newer.
{
 const s=box(),a=createStore(s),none=async()=>[];a.rateWord('alpha',1);a.recordQuizAttempt(attempt('q1'));a.addNovelWord({word:'lantern',zh:'燈籠'});
 s.setItem('ecu_studio_v1',JSON.stringify({'press-exam:cs:3':{box:1,due:'2027-01-01',seen:1,correct:1,last:'right'}}));s.setItem('ecu_town_v1',JSON.stringify({money:88,need:{food:1}}));
 const old=await makeDeviceBackup(a,s,none);a.rateWord('alpha',3);a.recordQuizAttempt(attempt('q2'));s.setItem('ecu_studio_v1',JSON.stringify({'press-exam:cs:3':{box:3,due:'2027-02-01',seen:3,correct:3,last:'right'}}));s.setItem('ecu_town_v1',JSON.stringify({money:12,need:{food:1}}));
 const keep=[...s.m.entries()].filter(([k])=>k!==PROGRESS_KEY&&k!==CURRICULUM_KEY);
 for(let i=0;i<2;i++){const tab=createStore(s),plan=planDeviceMerge(await makeDeviceBackup(tab,s,none),old);assert.deepEqual([plan.summary.words,plan.summary.attempts,plan.summary.studioEntries,plan.summary.lessons,plan.summary.town],[0,0,0,0,'kept']);await applyDeviceMerge(s,plan,async()=>{});}
 const p=saved(s);assert.equal(p.attempts.length,2);assert.equal(p.wordStates.alpha.level,3);assert.equal(p.novelWords.length,1);for(const [k,v] of keep)if(v)assert.deepEqual(JSON.parse(s.getItem(k)),JSON.parse(v),k);
 // The older exports are merged the same way instead of replacing everything.
 const older=fromOldBackup({exportType:'ecu-progress',progress:old.progress},createStore(s));const plan=planDeviceMerge(await makeDeviceBackup(createStore(s),s,none),older);assert.equal(plan.summary.attempts,0);await applyDeviceMerge(s,plan,async()=>{});assert.equal(saved(s).attempts.length,2);assert.equal(saved(s).wordStates.alpha.level,3);
 const n=box(),fresh=createStore(n);const whole=fromOldBackup(JSON.parse(JSON.stringify(a.exportFullBackup())),fresh);await applyDeviceMerge(n,planDeviceMerge(await makeDeviceBackup(fresh,n,none),whole),async()=>{});assert.equal(saved(n).attempts.length,2);assert.equal(saved(n).wordStates.alpha.level,3);
 assert.equal(fromOldBackup({exportType:'ecu-progress',progress:{}},fresh),null);assert.equal(fromOldBackup({exportType:'other'},fresh),null);assert(fromOldBackup(JSON.parse(JSON.stringify(a.exportCurriculum())),fresh));
}
// The island played on in another tab between the preview and the merge.
{
 const s=box(),a=createStore(s),none=async()=>[],island=m=>JSON.stringify({money:m,need:{}}),spare=JSON.parse(JSON.stringify(await makeDeviceBackup(a,s,none)));
 s.setItem('ecu_town_v1',island(20));let plan=planDeviceMerge(await makeDeviceBackup(a,s,none),{...spare,town:{money:5,need:{}}});s.setItem('ecu_town_v1',island(21));await applyDeviceMerge(s,plan,async()=>{});assert.equal(s.getItem('ecu_town_v1'),island(21),'kept, and not put back to the preview');
 s.setItem('ecu_town_v1',island(60));plan=planDeviceMerge(await makeDeviceBackup(a,s,none),{...spare,town:{money:5,need:{}}});assert.equal(plan.summary.town,'imported');s.setItem('ecu_town_v1',island(61));const was=s.getItem(PROGRESS_KEY);await assert.rejects(applyDeviceMerge(s,plan,async()=>{}),/重新預覽/);assert.equal(s.getItem('ecu_town_v1'),island(61));assert.equal(s.getItem(PROGRESS_KEY),was);
 // Undoing a failed merge leaves alone what another page has saved in the meantime.
 plan=planDeviceMerge(await makeDeviceBackup(a,s,none),spare);await assert.rejects(applyDeviceMerge(s,plan,async()=>{const p=saved(s);p.wordStates.later={level:1};s.setItem(PROGRESS_KEY,JSON.stringify(p));throw Error('stop');}),/部分資料/);assert.equal(saved(s).wordStates.later.level,1);
}
console.log('Study record: two tabs, unreadable and full storage, repeated and older backups, and an island played on during a merge passed.');
