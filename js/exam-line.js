// 資管所考試線：八科中文重點、名詞對照與間隔複習練習。網址 #/university/exam 與 #/university/exam/<科目>。
import {SUBJECTS} from './exam-line-data.js?v=20261224-exam3';
export const BOX_DAYS=[1,3,7,16,35];
const pad=n=>String(n).padStart(2,'0'),day=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export const today=()=>day(new Date());
export const plusDays=(date,n)=>{const [y,m,d]=date.split('-').map(Number);return day(new Date(y,m-1,d+n));};
export const isDue=(state,date)=>!!state?.due&&state.due<=date;
// box 0: missed, comes back tomorrow. Each right answer on or after its date waits longer: 3, 7, 16, then 35 days.
export function answered(state,right,date){
 const seen=(state?.seen||0)+1,correct=(state?.correct||0)+(right?1:0);
 if(!right)return {box:0,due:plusDays(date,BOX_DAYS[0]),seen,correct,last:'wrong'};
 if(state?.due&&state.due>date)return {box:state.box,due:state.due,seen,correct,last:'right'};
 const box=Math.min((state?.box||0)+1,BOX_DAYS.length-1);
 return {box,due:plusDays(date,BOX_DAYS[box]),seen,correct,last:'right'};
}
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=(id,n)=>'press-exam:'+id+':'+n;
const all=SUBJECTS.flatMap(s=>s.questions.map((q,n)=>({s,n,q})));
const stateOf=(log,x)=>{const v=log[key(x.s.id,x.n)];return v&&typeof v.due==='string'?v:null;};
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
const count=t=>'做過 '+t.seen+'／'+t.total+' 題'+(t.due?'，今天要複習 '+t.due+' 題':'');
export function examCard(log){
 const t=tally(log,all,today());
 return '<section class="card"><h2>資管所考試線</h2><p>八科中文重點、中英名詞和自編練習題。答錯的題目隔天再考，答對的會隔越來越久。</p><p class="small muted">'+count(t)+'</p><a class="btn primary" href="#/university/exam">開始複習</a></section>';
}
export const subjectFor=slug=>SUBJECTS.find(s=>s.books[0]===slug);
function overview(log){
 const date=today(),t=tally(log,all,date);
 return '<a class="btn" href="#/university">← 全部教材</a><section class="card up-head up-exam-head"><div class="eyebrow">EXAM LINE</div><h1>資管所考試線</h1><p>先讀中文重點，再做題。想用英文讀同一科，點進科目可以打開 ECU 教材。</p><p class="small muted" data-exam-total>'+count(t)+'</p>'
  +(t.due||t.seen<t.total?'<button type="button" class="btn primary" data-exam-start>'+(t.due?'複習今天到期的題目':'八科混合練習')+'</button>':'<p>今天沒有到期的題目。可以進任一科自由練習。</p>')+'</section>'
  +'<ul class="up-exam-list">'+SUBJECTS.map(s=>{const p=tally(log,all.filter(x=>x.s===s),date);return '<li><a class="card" href="#/university/exam/'+s.id+'" data-exam-subject="'+s.id+'"><strong>'+e(s.zh)+'</strong><small>'+count(p)+'</small></a></li>';}).join('')+'</ul>'
  +'<p class="small muted">題目與重點由 AI 協助自編，不是學校的考古題，也未經老師審訂。各校範圍以當年簡章為準。</p>';
}
function subject(s,log,volumes){
 const items=all.filter(x=>x.s===s),t=tally(log,items,today());
 return '<a class="btn" href="#/university/exam">← 八科</a><article class="card up-exam"><header><h1>'+e(s.zh)+'</h1><p class="small muted">'+count(t)+'</p><button type="button" class="btn primary" data-exam-start>'+(t.due?'複習今天到期的題目':t.seen<t.total?'開始練習':'再練一次')+'</button></header>'
  +'<h2>重點</h2>'+s.notes.map(([h,l])=>'<h3>'+e(h)+'</h3><ul>'+l.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>').join('')
  +'<h2>名詞</h2><dl class="up-exam-terms">'+s.terms.map(([en,zh])=>'<div><dt lang="en">'+e(en)+'</dt><dd>'+e(zh)+'</dd></div>').join('')+'</dl>'
  +'<h2>英文教材</h2><p class="row">'+s.books.map(b=>{const v=volumes.find(x=>x.slug===b);return '<a class="btn" href="#/university/'+b+'">'+e(v.title)+'（'+e(v.subject)+'）</a>';}).join('')+'</p></article>';
}
export function mountExam(root,parts,{log,save,notify,volumes}){
 const s=SUBJECTS.find(x=>x.id===parts[0]),items=s?all.filter(x=>x.s===s):all;
 const home=()=>{root.innerHTML=s?subject(s,log(),volumes):overview(log());root.onclick=event=>{if(event.target.closest('[data-exam-start]'))start();};};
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
