// 資管所考試線：八科中文重點、名詞對照與間隔複習練習。網址 #/university/exam 與 #/university/exam/<科目>。
import {SUBJECTS} from './exam-line-data.js?v=20261224-safe1';
import {WRITTEN} from './exam-written-data.js?v=20261224-safe1';
export const BOX_DAYS=[1,3,7,16,35];
const pad=n=>String(n).padStart(2,'0'),day=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export const today=()=>day(new Date());
export const plusDays=(date,n)=>{const [y,m,d]=date.split('-').map(Number);return day(new Date(y,m-1,d+n));};
export const isDue=(state,date)=>!!state?.due&&state.due<=date;
// box 0: missed, comes back tomorrow. Each right answer on or after its date waits longer: 3, 7, 16, then 35 days.
export function answered(state,right,date){
 const seen=(state?.seen||0)+1,correct=(state?.correct||0)+(right?1:0),last=right?'right':'wrong',first=state?.seen?firstTry(state):last;
 const count={seen,correct,last,...(first?{first}:{})};
 if(!right)return {box:0,due:plusDays(date,BOX_DAYS[0]),...count};
 if(state?.due&&state.due>date)return {box:state.box,due:state.due,...count};
 const box=Math.min((state?.box||0)+1,BOX_DAYS.length-1);
 return {box,due:plusDays(date,BOX_DAYS[box]),...count};
}
// How the first try went. Records from before this was kept only tell us when every try went the same way; otherwise it stays unknown.
export const firstTry=s=>s?.first||(!s?.seen?'':s.correct===s.seen?'right':!s.correct?'wrong':'');
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=(id,n)=>'press-exam:'+id+':'+n;
// n is the question's own number, never its place in the list, so records stay with their question when the bank is reordered.
export const questionItems=(subjects=SUBJECTS)=>subjects.flatMap(s=>s.questions.map(q=>({s,n:q[4],q})));
export const writtenItems=(subjects=SUBJECTS,bank=WRITTEN)=>subjects.flatMap(s=>bank[s.id].map(w=>({s,n:w.id,w})));
const all=questionItems();
const writtenKey=(id,n)=>'press-written:'+id+':'+n;
const written=writtenItems();
export const PASS=8;
export const scoreOf=(w,ticks)=>w.marks.reduce((sum,[,points],i)=>sum+(ticks?.[i]?points:0),0);
export const writtenState=(log,x)=>{const v=log[writtenKey(x.s.id,x.n)];return {text:typeof v?.text==='string'?v.text:'',previous:typeof v?.previous==='string'?v.previous:'',ticks:Array.isArray(v?.ticks)?v.ticks:[],review:v&&typeof v.due==='string'?v:null};};
function writtenNote(log,items,date){
 const states=items.map(x=>writtenState(log,x).review),due=states.filter(v=>isDue(v,date)).length;
 return '手寫題寫過 '+states.filter(Boolean).length+'／'+items.length+' 題'+(due?'，今天要再寫 '+due+' 題':'');
}
export const stateOf=(log,x)=>{const v=log[key(x.s.id,x.n)];return v&&typeof v.due==='string'?v:null;};
function tally(log,items,date){
 const states=items.map(x=>stateOf(log,x));
 return {total:items.length,seen:states.filter(Boolean).length,due:states.filter(s=>isDue(s,date)).length};
}
const shuffle=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
// A round is what is due first, then questions not seen yet.
export function pickRound(log,items,date,size=10){
 const due=items.filter(x=>isDue(stateOf(log,x),date)),fresh=items.filter(x=>!stateOf(log,x));
 return [...shuffle(due),...shuffle(fresh)].slice(0,size);
}
// First tries and latest answers, counted apart; first tries nobody wrote down are left out.
export function accuracy(log,items){
 const states=items.map(x=>stateOf(log,x)).filter(Boolean),firsts=states.map(firstTry).filter(Boolean);
 return {first:firsts.filter(v=>v==='right').length,firsts:firsts.length,latest:states.filter(v=>v.last==='right').length,seen:states.length};
}
const accuracyNote=(log,items)=>{const a=accuracy(log,items);return a.seen?'<p class="small muted" data-exam-accuracy>'+(a.firsts?'第一次就答對 '+a.first+'／'+a.firsts+' 題，':'')+'最近一次答對 '+a.latest+'／'+a.seen+' 題</p>':'';};
const count=t=>'做過 '+t.seen+'／'+t.total+' 題'+(t.due?'，今天要複習 '+t.due+' 題':'');
export function examCard(log){
 const t=tally(log,all,today());
 return '<section class="card"><h2>資管所考試線</h2><p>八科中文重點、中英名詞、選擇題和手寫題，全部自編。答錯的題目隔天再考，答對的會隔越來越久。</p><p class="small muted">'+count(t)+'。'+writtenNote(log,written,today())+'。</p><a class="btn primary" href="#/university/exam">開始複習</a></section>';
}
export const subjectFor=slug=>SUBJECTS.find(s=>s.books[0]===slug);
function overview(log){
 const date=today(),t=tally(log,all,date);
 return '<a class="btn" href="#/university">← 全部教材</a><section class="card up-head up-exam-head"><div class="eyebrow">EXAM LINE</div><h1>資管所考試線</h1><p>先讀中文重點，再做題。想用英文讀同一科，點進科目可以打開 ECU 教材。</p><p class="small muted" data-exam-total>'+count(t)+'。'+writtenNote(log,written,date)+'。</p>'+accuracyNote(log,all)
  +(t.due||t.seen<t.total?'<button type="button" class="btn primary" data-exam-start>'+(t.due?'複習今天到期的題目':'八科混合練習')+'</button>':'<p>今天沒有到期的題目。可以進任一科自由練習。</p>')+'</section>'
  +'<ul class="up-exam-list">'+SUBJECTS.map(s=>{const p=tally(log,all.filter(x=>x.s===s),date);return '<li><a class="card" href="#/university/exam/'+s.id+'" data-exam-subject="'+s.id+'"><strong>'+e(s.zh)+'</strong><small>'+count(p)+'</small><small>'+writtenNote(log,written.filter(x=>x.s===s),date)+'</small></a></li>';}).join('')+'</ul>'
  +'<p class="small muted">題目與重點由 AI 協助自編，不是學校的考古題，也未經老師審訂。各校範圍以當年簡章為準。</p>';
}
function subject(s,log,volumes){
 const items=all.filter(x=>x.s===s),t=tally(log,items,today());
 return '<a class="btn" href="#/university/exam">← 八科</a><article class="card up-exam"><header><h1>'+e(s.zh)+'</h1><p class="small muted">'+count(t)+'</p>'+accuracyNote(log,items)+'<button type="button" class="btn primary" data-exam-start>'+(t.due?'複習今天到期的題目':t.seen<t.total?'開始練習':'再練一次')+'</button></header>'
  +'<h2>手寫題</h2><p class="small muted">先自己寫，再對照步驟，依給分重點幫自己打分數。</p><ul class="up-written-list">'+written.filter(x=>x.s===s).map(x=>{const v=writtenState(log,x),r=v.review;return '<li><button type="button" class="up-option" data-exam-written="'+x.n+'"><strong>'+e(x.w.title)+'</strong><small>'+(r?(isDue(r,today())?'今天要再寫，上次 ':'上次 ')+scoreOf(x.w,v.ticks)+'／10 分':v.text?'寫到一半':'約 '+x.w.minutes+' 分鐘')+'</small></button></li>';}).join('')+'</ul>'
  +'<h2>重點</h2>'+s.notes.map(([h,l])=>'<h3>'+e(h)+'</h3><ul>'+l.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>').join('')
  +'<h2>名詞</h2><dl class="up-exam-terms">'+s.terms.map(([en,zh])=>'<div><dt lang="en">'+e(en)+'</dt><dd>'+e(zh)+'</dd></div>').join('')+'</dl>'
  +'<h2>英文教材</h2><p class="row">'+s.books.map(b=>{const v=volumes.find(x=>x.slug===b);return '<a class="btn" href="#/university/'+b+'">'+e(v.title)+'（'+e(v.subject)+'）</a>';}).join('')+'</p></article>';
}
export function mountExam(root,parts,{log,save,notify,volumes}){
 const s=SUBJECTS.find(x=>x.id===parts[0]),items=s?all.filter(x=>x.s===s):all;
 const home=()=>{root.innerHTML=s?subject(s,log(),volumes):overview(log());root.onclick=event=>{
  const w=event.target.closest('[data-exam-written]');
  if(w)write(written.find(x=>x.s===s&&x.n===Number(w.dataset.examWritten)));else if(event.target.closest('[data-exam-start]'))start();
 };};
 const lines=(list,tag)=>list.map(x=>x.pre?'<pre tabindex="0">'+e(x.pre)+'</pre>':'<'+tag+'>'+e(x)+'</'+tag+'>').join('');
 // A written question: draft, then the worked answer, then the reader marks it point by point.
 const write=x=>{
  const k=writtenKey(x.s.id,x.n),store=data=>{const ok=save(k,{kind:'press-written',...data});if(!ok)notify('沒有存成功，請確認瀏覽器的儲存空間');return ok;};
  const show=focus=>{
   const v=writtenState(log(),x);
   root.innerHTML='<section class="card up-exam up-written"><p class="small muted">'+e(x.s.zh)+' · 手寫題 · 10 分 · 約 '+x.w.minutes+' 分鐘</p><h1 tabindex="-1">'+e(x.w.title)+'</h1>'+lines(x.w.q,'p')
    +'<label for="examWriting">你的答案（也可以寫在紙上，再回來對照）</label><textarea id="examWriting" class="field" data-exam-writing rows="8" maxlength="6000">'+e(v.text)+'</textarea><p class="small muted" data-exam-saved role="status">'+(v.text?'已存在這台裝置':'會自動存在這台裝置')+'</p>'
    +(v.previous?'<details class="up-model"><summary>看上一次寫的</summary><p class="up-previous">'+e(v.previous)+'</p></details>':'')
    +'<div data-exam-answer hidden><h2>參考步驟</h2><div class="up-steps">'+lines(x.w.steps,'p')+'</div><fieldset class="up-marks"><legend>有寫到的打勾</legend>'+x.w.marks.map(([t,points],i)=>'<label><input type="checkbox" data-exam-mark="'+i+'"><span>'+e(t)+'</span><b>'+points+' 分</b></label>').join('')+'</fieldset><p><strong data-exam-score role="status">0／10 分</strong></p><p class="small muted">這是自編的參考給分，不是學校的標準。寫法不同但道理對，也可以給自己分數。</p></div>'
    +'<p class="row"><button type="button" class="btn primary" data-exam-reveal>寫好了，對答案</button><button type="button" class="btn primary" data-exam-record hidden>記下分數</button>'+(v.text?'<button type="button" class="btn" data-exam-again>清空重寫</button>':'')+'<button type="button" class="btn" data-exam-home>回重點</button></p></section>';
   if(focus){root.querySelector('h1').focus({preventScroll:true});window.scrollTo(0,0);}
   const box=root.querySelector('[data-exam-writing]');box.oninput=()=>{root.querySelector('[data-exam-saved]').textContent=store({text:box.value})?'已存在這台裝置':'沒有存成功';};
   const ticks=()=>[...root.querySelectorAll('[data-exam-mark]')].map(b=>b.checked);
   root.querySelector('.up-marks').onchange=()=>{root.querySelector('[data-exam-score]').textContent=scoreOf(x.w,ticks())+'／10 分';};
   root.onclick=event=>{
    const d=event.target.closest('button')?.dataset;if(!d)return;
    if(d.examHome!==undefined){home();window.scrollTo(0,0);return;}
    if(d.examAgain!==undefined){if(!box.value||store({text:'',previous:box.value}))show(true);return;}
    if(d.examReveal!==undefined){
     root.querySelector('[data-exam-answer]').hidden=false;root.querySelector('[data-exam-reveal]').hidden=true;root.querySelector('[data-exam-record]').hidden=false;
     const h=root.querySelector('[data-exam-answer] h2');h.tabIndex=-1;h.focus({preventScroll:true});h.scrollIntoView({block:'start'});return;
    }
    if(d.examRecord!==undefined){
     const done=ticks(),score=scoreOf(x.w,done),next=answered(writtenState(log(),x).review,score>=PASS,today());
     if(!store({...next,ticks:done}))return;
     home();window.scrollTo(0,0);notify(score+'／10 分，已記下。'+(score>=PASS?next.due+' 再寫一次。':'明天再寫一次。'));
    }
   };
  };
  show(true);
 };
 const start=()=>{
  let round=pickRound(log(),items,today());if(!round.length)round=shuffle(items).slice(0,10);
  let at=0,right=0;const missed=[];
  const show=()=>{
   if(at>=round.length){
    root.innerHTML='<section class="card up-exam"><h1 tabindex="-1">這一輪做完了</h1><p>答對 '+right+'／'+round.length+' 題。'+(missed.length?'答錯的明天會再出現。':'')+'</p>'+(missed.length?'<h2>回頭看這些</h2><ul>'+missed.map(x=>'<li><b>'+e(x.s.zh)+'</b> '+e(x.q[0])+'<br>正解：'+e(x.q[1])+'</li>').join('')+'</ul>':'')+'<p class="row"><button type="button" class="btn primary" data-exam-start>再做一輪</button><button type="button" class="btn" data-exam-home>'+(s?'回重點':'回八科')+'</button></p></section>';
    root.querySelector('h1').focus({preventScroll:true});window.scrollTo(0,0);return;
   }
   const x=round[at],[prompt,answer,wrong]=x.q,options=shuffle([answer,...wrong]);
   root.innerHTML='<section class="card up-exam"><p class="small muted"><span data-exam-at>第 '+(at+1)+'／'+round.length+' 題</span> · '+e(x.s.zh)+'</p><fieldset class="up-question"><legend tabindex="-1">'+e(prompt)+'</legend>'+options.map(o=>'<button type="button" class="up-option" data-exam-pick="'+e(o)+'">'+e(o)+'</button>').join('')+'<div role="status"></div></fieldset><p class="row"><button type="button" class="btn primary" data-exam-next hidden>'+(at+1<round.length?'下一題':'看結果')+'</button><button type="button" class="btn" data-exam-home>先停在這裡</button></p></section>';
   root.querySelector('legend').focus({preventScroll:true});window.scrollTo(0,0);
  };
  root.onclick=event=>{
   const b=event.target.closest('button');if(!b)return;const d=b.dataset;
   if(d.examHome!==undefined)return home();
   if(d.examStart!==undefined)return start();
   if(d.examNext!==undefined){at++;return show();}
   if(d.examPick===undefined)return;
   const x=round[at],ok=d.examPick===x.q[1],k=key(x.s.id,x.n),next=answered(stateOf(log(),x),ok,today());
   if(!save(k,{kind:'press-exam',...next}))notify('沒有存成功，請確認瀏覽器的儲存空間');
   if(ok)right++;else missed.push(x);
   root.querySelectorAll('[data-exam-pick]').forEach(o=>{o.disabled=true;if(o.dataset.examPick===x.q[1]){o.classList.add('is-right');o.insertAdjacentHTML('beforeend',' <b>✓ 正解</b>');}else if(o===b){o.classList.add('is-wrong');o.insertAdjacentHTML('beforeend',' <b>你的答案</b>');}});
   root.querySelector('[role=status]').innerHTML='<p class="up-why"><b>'+(ok?'答對了。':'答錯了。')+'</b>'+e(x.q[3])+'</p>';
   const go=root.querySelector('[data-exam-next]');go.hidden=false;go.focus({preventScroll:true});
  };
  show();
 };
 home();
}
