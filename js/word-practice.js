// Today's words: answer first, then see the answer. The rules are in word-plan.js and the calendar is in store.js.
import {askWord,typed,checkTyped,hintFor,kindOf,later,GAP} from './word-plan.js?v=20261229-words1';
import {isStarted} from './store.js?v=20261229-words1';
import {esc} from './challenge.js?v=20261228-stars1';
const DAY=86400000;
export const ASK={mean:'這個字是什麼意思？',listen:'聽發音，選出意思。',cloze:'哪個字放得進這個句子？',fill:'把字寫進句子裡。',spell:'看中文，自己寫出這個英文字。'};
export const waitText=(due,now=Date.now())=>{const d=Math.round((due-now)/DAY);return d<1?'今天再考一次':d===1?'明天再考':d+' 天後再考';};
export const bold=x=>x?esc(x.gap).split(GAP).join('<mark>'+esc(x.form)+'</mark>'):'';
// The question itself, shared with the guild's rumble.
export function wordHtml(q,{done=false,pick=-1,text='',hint=false,shown=false}={}){
 const b=(k,html,cls,more='')=>'<button type="button" class="'+cls+'" data-w="'+k+'" '+more+'>'+html+'</button>',off=done?'disabled':'';
 let h='<p class="wp-ask">'+ASK[q.kind]+'</p>';
 if(q.kind==='mean')h+='<p class="wp-word" lang="en">'+esc(q.word)+' '+b('hear','🔊','wp-ear','aria-label="聽發音"')+'</p>';
 if(q.kind==='listen')h+='<div class="wp-listen">'+b('hear','▶ 播放','btn primary')+(done||shown?'<p class="wp-word" lang="en">'+esc(q.word)+'</p>':b('show','聽不到？看文字','ch-link'))+'</div>';
 if(q.kind==='cloze'||q.kind==='fill')h+='<blockquote class="wp-scene"><p lang="en">'+(done?bold(q.scene):esc(q.scene.gap))+'</p><footer>'+esc(q.scene.from)+'</footer></blockquote><p class="wp-zh">'+esc(q.zh)+(q.pos?' <small>'+esc(q.pos)+'</small>':'')+'</p>';
 if(q.kind==='spell'&&!done)h+='<p class="wp-zh is-big">'+esc(q.zh)+(q.pos?' <small>'+esc(q.pos)+'</small>':'')+'</p>'+(q.en?'<p class="wp-en" lang="en">'+esc(q.en)+'</p>':'');
 if(typed(q))h+='<form class="wp-form" data-w-form><label>你的答案<input class="field" name="word" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" value="'+esc(text)+'" '+off+'></label>'+(done?'':'<button class="btn primary">送出</button>')+'</form>'+(hint&&!done?'<p class="wp-hint">提示：<span lang="en">'+esc(hintFor(q))+'</span></p>':'');
 else h+='<div class="ch-opts">'+q.options.map((o,i)=>b('pick','<span'+(q.kind==='cloze'?' lang="en"':'')+'>'+esc(o)+'</span>','ch-opt'+(done&&i===q.answer?' is-right':'')+(done&&i===pick&&i!==q.answer?' is-wrong':''),'data-i="'+i+'" '+off)).join('')+'</div>';
 return '<div class="ch wp-q" data-kind="'+q.kind+'">'+h+'</div>';
}
export const factHtml=(w,scene)=>'<div class="wp-fact"><p class="wp-word" lang="en">'+esc(w.word)+' <button type="button" class="wp-ear" data-w="hear" aria-label="聽發音">🔊</button></p><p class="small muted">'+esc([w.pos,w.ipa].filter(Boolean).join(' · '))+'</p><p class="wp-zh is-big">'+esc(w.zh)+'</p>'+(w.en?'<p class="wp-en" lang="en">'+esc(w.en)+'</p>':'')+(scene?'<blockquote class="wp-scene"><p lang="en">'+bold(scene)+'</p><footer>'+esc(scene.from)+' <button type="button" class="ch-link" data-w="scene">🔊 聽這句</button></footer></blockquote>':'')+(w.coll?'<p class="small" lang="en">'+esc(w.coll)+'</p>':'')+'</div>';

// After a right answer the next question is one short reach away; after a miss the explanation comes first.
export const withNext=(ok,fact,button)=>ok?button+fact:fact+button;
// Just under whichever top bar the page is showing.
export const toTop=el=>{const bar=Math.max(0,...[...document.querySelectorAll('.topbar,.mobile-bar')].map(x=>x.getBoundingClientRect().height));window.scrollTo({top:Math.max(0,window.scrollY+el.getBoundingClientRect().top-bar-4),behavior:'instant'});};
// s: a sitting from word-plan.js. The page keeps it, so leaving and coming back carries on where it stopped.
export function mountWordPractice(root,{store,session:s,books=()=>new Map(),notify=()=>{},speak,stop=()=>{},next=()=>{},plan=()=>({})}={}){
 const vocab=()=>store.getMasterVocabulary(),wordOf=key=>vocab().find(w=>w.key===key);
 const act=(k,html,cls='btn',more='')=>'<button type="button" class="'+cls+'" data-w="'+k+'" '+more+'>'+html+'</button>';
 let ui={};
 const say=text=>Promise.resolve(speak?.(text)).then(r=>{if(r?.ok===false)notify(r.error||'現在播不出聲音，可以先看文字');}).catch(()=>notify('現在播不出聲音，可以先看文字'));
 function pull(){
  while(s.queue.length){
   const item=s.queue[0],w=wordOf(item.key);if(!w){s.queue.shift();s.total--;continue;}
   if(!s.q||s.q.key!==item.key||s.q.phase!==item.phase){const kind=kindOf(item,w.state);s.q={...askWord(w,vocab(),kind,books()),phase:item.phase};ui={};}
   return {item,w};
  }
  s.q=null;return null;
 }
 function finish(key){if(!s.finished.includes(key))s.finished.push(key);}
 function settle(ok,extra={}){
  const {item,w}=pull();stop();
  const before=store.getProgress().wordStates[w.key],was=before?{...before}:null,snap=JSON.stringify({...s,undo:null});
  s.queue.shift();s.answered++;if(ok)s.right++;
  let grade=null;
  // Choosing the meaning of a brand-new word is only practice. Writing it later is what counts.
  if(item.phase!=='first')grade=store.gradeWord(w.word,ok,{hinted:!!ui.hint,introduce:true});
  if(ok&&item.phase==='first')later(s,{key:w.key,phase:'learn'},4);
  else if(ok)finish(w.key);
  else{if(!s.missed.includes(w.key))s.missed.push(w.key);later(s,{key:w.key,phase:item.phase==='first'?'first':item.phase==='learn'?'learn':'again',from:s.q.kind},3);}
  if(grade&&!store.isStorageOK)notify('這題的結果沒有存成功，請檢查儲存空間');
  s.result={ok,key:w.key,phase:item.phase,due:grade?.moved&&ok?grade.dueAt:0,moved:!!grade?.moved,...extra};
  const now=store.getProgress().wordStates[w.key];
  s.undo=grade?.moved&&now?{word:w.word,before:was,after:{...now},snap}:null;
  draw();if(s.q.kind!=='mean')say(w.word);
 }
 function bar(){const n=s.finished.length,t=Math.max(s.total,1);return '<div class="wp-bar"><span>'+esc(s.label)+'</span><span role="img" aria-label="完成 '+n+'，共 '+t+'"><i style="width:'+100*n/t+'%"></i></span><b>'+n+'／'+s.total+'</b></div>';}
 function over(){
  const p=plan(),words=s.finished.map(wordOf).filter(Boolean),dates=new Map();for(const w of words)if(isStarted(w.state)){const t=waitText(w.state.dueAt);dates.set(t,(dates.get(t)||0)+1);}
  return '<section class="card wp-over"><h1>'+(s.finished.length?'這一輪練完了':'現在沒有要練的字')+'</h1>'+(s.finished.length?'<p>練了 '+s.finished.length+' 個字，作答 '+s.answered+' 次，答對 '+s.right+' 次。</p><ul class="wp-dates">'+[...dates].map(([t,n])=>'<li><b>'+n+'</b> 個字 '+t+'</li>').join('')+'</ul>':'')+(s.missed.length?'<h2>剛剛卡住的字</h2><ul class="wp-list">'+s.missed.map(wordOf).filter(Boolean).map(w=>'<li><b lang="en">'+esc(w.word)+'</b> '+esc(w.zh)+'</li>').join('')+'</ul>':'')+
  (p.paused?'<p>還有 '+p.dueTotal+' 個舊字到期，所以今天先不加新字。</p>':'')+'<div class="row">'+(p.due?.length||p.fresh?.length?act('again','再練一輪','btn primary'):'')+(p.paused&&p.waiting?act('more','還是想學新字'):'')+'<button type="button" class="btn" data-guild-tab="brawl">⚔ 用亂鬥練</button>'+act('home','回單字頁')+'</div></section>';
 }
 function draw(){
  if(s.result){
   const r=s.result,w=wordOf(r.key);if(!w){s.result=null;return draw();}
   root.innerHTML=bar()+'<section class="card wp-card">'+wordHtml(s.q,{done:true,pick:r.pick??-1,text:r.text||''})+'<div class="gd-result '+(r.ok?'is-good':'is-bad')+'" role="status"><strong>'+(r.ok?'答對了！':'還沒記住，等一下再考一次。')+'</strong><p>'+(r.due?waitText(r.due)+(r.hint?'（用了提示，所以間隔不加長）':''):r.ok&&r.phase==='first'?'等一下會請你自己寫出來。':r.ok&&!r.moved?'還沒到複習日，這次是加練，日期不變。':'')+'</p></div>'+withNext(r.ok,factHtml(w,s.q.scene),act('next',s.queue.length?'下一題 →':'看結果 →','btn primary gd-go'))+(s.undo?act('undo','↶ 按錯了，這題重來','ch-link'):'')+'</section>';
   return;
  }
  const at=pull();if(!at){root.innerHTML=over();return;}
  const {item,w}=at;
  if(item.phase==='meet')root.innerHTML=bar()+'<section class="card wp-card"><span class="tag">新字</span>'+factHtml(w,s.q.scene)+act('met','記住了，等一下考我 →','btn primary gd-go')+act('known','這個字我早就會了，直接考','ch-link')+'</section>';
  else{
   root.innerHTML=bar()+'<section class="card wp-card"><span class="tag">'+({first:'新字',learn:'新字，換你寫',due:'複習',again:'再試一次',extra:'加練'}[item.phase])+'</span>'+wordHtml(s.q,ui)+(ui.near?'<p class="wp-hint" role="status">差一個字母，再檢查一下拼字。</p>':'')+'<div class="wp-foot">'+(typed(s.q)&&!ui.hint?act('hint','給我提示'):'')+act('dunno','想不起來')+'</div></section>';
   const f=root.querySelector('[data-w-form]');
   if(f)f.onsubmit=e=>{e.preventDefault();const text=f.elements.word.value,res=checkTyped(s.q,text);if(res==='empty')return;if(res==='near'&&!ui.near){ui.near=true;ui.text=text;draw();root.querySelector('input')?.focus({preventScroll:true});return;}settle(res==='right',{text,hint:!!ui.hint});};
  }
 }
 root.onclick=ev=>{
  const el=ev.target.closest('[data-w]');if(!el||el.disabled||!root.contains(el))return;const k=el.dataset.w,w=wordOf(s.result?.key||s.queue[0]?.key);
  if(k==='hear')return void say(w.word);
  if(k==='scene')return void say(s.q.scene.text);
  if(k==='show'){ui.shown=true;draw();return;}
  if(k==='hint'){ui.hint=true;ui.text=root.querySelector('input')?.value||'';draw();root.querySelector('input')?.focus({preventScroll:true});return;}
  if(k==='pick'){if(s.result)return;const pick=Number(el.dataset.i);settle(pick===s.q.answer,{pick});return;}
  if(k==='dunno'){if(!s.result)settle(false);return;}
  if(k==='met'||k==='known'){stop();const item=s.queue.shift();later(s,{key:item.key,phase:k==='known'?'learn':'first'},k==='known'?0:2);s.q=null;}
  if(k==='next'){s.result=null;s.undo=null;s.q=null;stop();}
  if(k==='undo'){const u=s.undo;if(!u||!store.undoWordRating(u.word,u.before,u.after)){notify('這個字後來又改過，沒辦法重來');return;}Object.assign(s,JSON.parse(u.snap),{undo:null,result:null});ui={};stop();}
  if(k==='again'||k==='more'||k==='home'){next(k);return;}
  draw();toTop(root);
  if(s.q?.kind==='listen'&&!s.result&&s.queue[0]?.phase!=='meet')say(wordOf(s.queue[0].key).word);
 };
 draw();
}
