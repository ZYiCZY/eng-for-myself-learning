// What was kept while playing on the island joins the word reviews and grammar notes; academy mistakes can be answered again here.
import {kept,mend} from '../town/js/shared.js?v=20261224-town12';
import {lessonOf} from '../town/js/lessons.js?v=20261224-town12';
import {studioLog,saveStudio} from './studios.js?v=20261218-speaking2';
import {esc} from './ui-shared.js?v=20261215-audio1';
import {mediaWords} from './media-words.js';
import {normalizeWordKey} from './schema.js?v=20261215-audio1';
const TAKEN='town:taken',FROM='小島對話';
// Each word and sentence is brought over once, so one deleted here does not come back.
export function takeTown(store){
 const {words:talked,slips}=kept(),words=[...talked,...mediaWords().map(w=>({...w,heard:true}))];if(!words.length&&!slips.length)return 0;
 const taken=new Set(studioLog()[TAKEN]?.list||[]),fresh=[];
 for(const w of words){const key=normalizeWordKey(w.w),id='w:'+key;if(!key||taken.has(id))continue;
  if(!store.getMasterVocabulary().some(x=>x.key===key)&&!store.addNovelWord({word:w.w,pos:w.pos,en:w.en,zh:w.zh,example:w.ex,bookTitle:w.heard?w.from||'電臺':FROM,categories:[w.heard?'電臺單字':'小島單字']}).ok)continue;
  store.markWordSeen(key);fresh.push(id);}
 for(const x of slips){const id='s:'+x.d;if(taken.has(id)||!x.fix)continue;
  if(store.addNovelGrammar({title:x.fix,rule:(x.why||[]).map(y=>y.join(' ')).join('\n'),example:x.fix,note:'原本寫：'+x.t,bookTitle:FROM}).ok)fresh.push(id);}
 if(fresh.length&&store.isStorageOK)saveStudio(TAKEN,{list:[...taken,...fresh].slice(-2000)});
 return fresh.length;
}
const find=key=>{const [id,n]=key.split(':'),l=lessonOf(id),q=l?.qs[+n];return q?{key,l,q}:null;};
const open=()=>kept().miss.map(find).filter(Boolean);
const body=()=>{const l=open();return '<h2>小島學院的錯題（'+l.length+'）</h2><p class="small muted">答對就會從這裡和小島一起移除，不會算進正式成績。</p>'+l.map(({key,l,q})=>'<div class="list-row" data-town-miss="'+esc(key)+'"><span class="tag neutral">'+esc(l.title)+' · '+esc(l.zh)+'</span><p style="margin:6px 0 4px;font-weight:600">'+esc(q.s)+'</p><div class="row">'+[0,1,2].map(i=>(i+key.length)%3).map(i=>'<button type="button" class="btn sm" data-town-answer="'+i+'">'+esc(q.a[i])+'</button>').join('')+'</div><div class="small mt-sm" role="status"></div></div>').join('');};
export const renderTownMisses=()=>open().length?'<section class="card" id="townMisses">'+body()+'</section>':'';
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-town-answer]');if(!b)return;
 const row=b.closest('[data-town-miss]'),x=find(row.dataset.townMiss),note=row.querySelector('[role=status]');if(!x)return;
 const right=+b.dataset.townAnswer===x.q.ok;b.disabled=true;
 if(!right){note.textContent='還不是這個，再想想。';return;}
 if(!mend(x.key)){b.disabled=false;note.textContent='瀏覽器空間不足，這題還沒移除。';return;}
 row.querySelectorAll('button').forEach(k=>k.disabled=true);b.classList.add('primary');note.textContent='答對了。'+x.q.why+' '+x.q.whyZh;
 const h=row.closest('section').querySelector('h2');h.textContent='小島學院的錯題（'+open().length+'）';
});
