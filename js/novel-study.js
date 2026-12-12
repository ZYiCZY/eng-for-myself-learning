import {chapterKind,readingProgress} from './novel-chapters.js?v=20261212-library4';
// Explicit reading completion, chapter-bound quizzes and local progress.
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=(id,ch)=>'novel-study:'+id+':'+ch;
export function chapterRecord(b,ch,log){return log[key(b.id,ch)]||{};}
export function readStats(b,log){return readingProgress(b,0,0,log);}
export function markRead(b,ch,log,save){if(!b.chapters[ch]||chapterKind(b,ch)!=='body')return false;const r=chapterRecord(b,ch,log);return save(key(b.id,ch),{kind:'novel-study',completed:!r.completed});}
export function addQuestion(b,ch,log,save,q){if(!b.chapters[ch]||!q.prompt.trim()||q.options.some(x=>!x.trim())||new Set(q.options.map(x=>x.trim().toLowerCase())).size!==4||!Number.isInteger(q.answer)||q.answer<0||q.answer>3)return false;const r=chapterRecord(b,ch,log);return save(key(b.id,ch),{kind:'novel-study',questions:[...(r.questions||[]),{...q,id:'q-'+Date.now()+'-'+Math.random().toString(36).slice(2,8)}]});}
export function makeCloze(b,ch,log){
 if(chapterKind(b,ch)!=='body'||!chapterRecord(b,ch,log).completed)return [];
 const text=b.chapters[ch]?.text||'',words=text.match(/\b[A-Za-z][A-Za-z'-]{5,}\b/g)||[];
 const pool=[...new Set(words.map(x=>x.toLowerCase()))].filter(x=>!['chapter','before','because','something','everything','through','without','around','really','little','people','another','though','thought','should','couldn','wouldn','didn','almost','always','perhaps'].includes(x));
 if(pool.length<4)return [];
 const out=[],used=new Set();
 for(const sentence of text.split(/(?<=[.!?])\s+|\n+/).filter(s=>s.length>=35&&s.length<=320)){
  const m=[...sentence.matchAll(/\b[A-Za-z][A-Za-z'-]{5,}\b/g)].find(m=>pool.includes(m[0].toLowerCase())&&!used.has(m[0].toLowerCase()));
  if(!m)continue;const answer=m[0],alts=pool.filter(x=>x!==answer.toLowerCase()&&!sentence.toLowerCase().includes(x)).sort((a,b)=>Math.abs(a.length-answer.length)-Math.abs(b.length-answer.length)).slice(0,3);if(alts.length!==3)continue;
  const correct=out.length%4,options=[...alts];options.splice(correct,0,answer);
  out.push({id:'cloze-'+ch+'-'+out.length,prompt:sentence.slice(0,m.index)+'_____'+sentence.slice(m.index+answer.length),options,answer:correct,explanation:'原句：'+sentence,type:'原句填空'});used.add(answer.toLowerCase());if(out.length===5)break;
 }
 return out;
}
export function eligibleQuestions(b,ch,log){if(!chapterRecord(b,ch,log).completed)return [];return [...(chapterRecord(b,ch,log).questions||[]),...makeCloze(b,ch,log)];}
export function renderChapterStudy(b,ch,log){
 const r=chapterRecord(b,ch,log),s=readStats(b,log),qs=r.completed?eligibleQuestions(b,ch,log):[],attempts=r.attempts||[];
 return '<section class="card"><div class="eyebrow">READING JOURNAL · 無劇透</div><h2>閱讀進度與本章練習</h2><p>已明確標記 '+s.completed+' / '+s.total+' 個正文章節完成（按已讀正文字數計 '+s.pct+'%）。切換章節或滾動不會自動算作讀完。</p><div class="reading-progress"><span style="width:'+s.pct+'%"></span></div><div class="row mt-sm"><button class="btn '+(r.completed?'':'primary')+'" data-act="markNovelRead">'+(r.completed?'取消本章已讀':'標記本章已讀')+'</button><button class="btn" data-act="addNovelQuestion">新增本章閱讀題</button>'+(r.completed&&qs.length?'<button class="btn primary" data-act="startNovelStudy">練習本章 '+qs.length+' 題</button>':'')+'</div><p class="small muted">'+(r.completed?'只從本章已讀原文及你新增的題目出題；原句填空不是 AI 閱讀理解。':'本章尚未標記已讀，練習鎖定，避免提前顯示題目與答案。')+' 已作答 '+attempts.length+' 次。</p></section>';
}
export function renderQuestionEditor(){return '<div class="row between"><h2>新增本章閱讀題</h2><button class="modal-close" data-act="closeNovelModal">×</button></div><p class="small muted">只綁定目前章節。未標記已讀前不會出現在練習中。</p><div class="stack"><label>題型<select id="nsType" class="field"><option>主旨理解</option><option>細節理解</option><option>推論</option><option>字詞語境</option><option>人物動機與情緒</option></select></label><label>難度<select id="nsDifficulty" class="field"><option value="1">1</option><option value="2" selected>2</option><option value="3">3</option></select></label><textarea id="nsPrompt" class="field" placeholder="題目"></textarea>'+[0,1,2,3].map(i=>'<input id="nsOption'+i+'" class="field" placeholder="選項 '+String.fromCharCode(65+i)+'">').join('')+'<label>正解<select id="nsAnswer" class="field">'+[0,1,2,3].map(i=>'<option value="'+i+'">'+String.fromCharCode(65+i)+'</option>').join('')+'</select></label><textarea id="nsExplanation" class="field" placeholder="繁體中文解析（選填）"></textarea><textarea id="nsEvidence" class="field" placeholder="英文原文線索（選填）"></textarea><button class="btn primary" data-act="saveNovelQuestion">儲存題目</button></div>';}
export function renderStudyQuiz(session){const q=session.questions[session.index];if(!q)return '<h2>本章練習完成</h2><p>答對 '+session.correct+' / '+session.questions.length+' 題。</p><button class="btn primary" data-act="closeNovelModal">返回閱讀</button>';const graded=session.pick!==null;return '<div class="row between"><span class="tag">已讀章節 · '+(session.index+1)+' / '+session.questions.length+'</span><button class="modal-close" data-act="closeNovelModal">×</button></div><h3>'+e(q.type||'自訂閱讀題')+'</h3><p>'+e(q.prompt)+'</p><div class="stack">'+q.options.map((o,i)=>'<button class="btn '+(graded&&i===q.answer?'primary':'')+'" data-study-pick="'+i+'" '+(graded?'disabled':'')+'>'+String.fromCharCode(65+i)+'. '+e(o)+'</button>').join('')+'</div>'+(graded?'<div class="callout mt-sm">'+(session.pick===q.answer?'答對！':'正解：'+e(q.options[q.answer]))+'<p>'+e(q.explanation||'')+'</p>'+(q.evidence?'<p>原文線索：'+e(q.evidence)+'</p>':'')+'</div><button class="btn primary" data-act="nextNovelStudy">下一題</button>':'');}
export function recordStudy(b,ch,log,save,q,pick){const r=chapterRecord(b,ch,log);if(!r.completed)return false;return save(key(b.id,ch),{kind:'novel-study',attempts:[...(r.attempts||[]),{questionId:q.id,correct:pick===q.answer,at:new Date().toISOString()}].slice(-500)});}
