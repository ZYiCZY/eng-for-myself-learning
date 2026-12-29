import {isStarted,DAILY_NEW_WORDS} from './store.js?v=20261229-words1';
// Daily plan is optional and private. Completion is explicitly self-reported.
const KEY='ecu_daily_journey_v1';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const taipeiDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'});
export function dayKey(now=new Date()){const d=new Date(now);return Number.isFinite(d.getTime())?taipeiDate.format(d):'';}
export function getJourney(storage=localStorage,day=dayKey()){try{const all=JSON.parse(storage.getItem(KEY)||'{}');const d=all[day]||{};return {mode:[15,30,60].includes(d.mode)?d.mode:30,route:['DUAL','TOEIC','IELTS','TOEFL','BRITISH'].includes(d.route)?d.route:'DUAL',done:d.done&&typeof d.done==='object'?d.done:{}};}catch{return {mode:30,route:'DUAL',done:{}};}}
export function saveJourney(change,storage=localStorage,day=dayKey()){try{const all=JSON.parse(storage.getItem(KEY)||'{}');const current=getJourney(storage,day);all[day]={...current,...change,done:{...current.done,...(change.done||{})}};storage.setItem(KEY,JSON.stringify(all));return true;}catch{return false;}}
// The existing daily planner owns task completion; shortcuts share existing practice sessions.
export function scheduledSpeaking(now=new Date()){
 const day=new Intl.DateTimeFormat('en-US',{weekday:'short',timeZone:'Asia/Taipei'}).format(now);
 return {Mon:{part:1,id:'speak1',day:'週一'},Wed:{part:2,id:'speak2',day:'週三'},Sat:{part:3,id:'speak3',day:'週六'}}[day]||null;
}
export function dailyWordStatus(store,now=new Date()){
 const all=store.getMasterVocabulary(),goal=Math.max(1,Math.min(50,Number(store.getProgress().settings.dailyNewWordGoal)||DAILY_NEW_WORDS));
 // A word saved while reading is not learned yet; it counts on the day it is first practised.
 const learned=all.filter(w=>isStarted(w.state)&&dayKey(new Date(w.state.firstAt||w.state.seenAt))===dayKey(now)).length;
 return {goal,learned,saved:all.filter(w=>w.state?.seen&&!isStarted(w.state)).length,remaining:Math.min(Math.max(0,goal-learned),all.filter(w=>!isStarted(w.state)).length),due:store.getDueWords(now.getTime()).length};
}
// Derive today's evidence from existing records, without copying or inventing attempts.
export function dailyStudyEvidence(store,history={},now=new Date(),log={}){
 const today=dayKey(now),sameDay=value=>{if(!value)return false;const d=new Date(value);return Number.isFinite(d.getTime())&&dayKey(d)===today;};
 const words=dailyWordStatus(store,now);
 const reviewed=store.getMasterVocabulary().filter(w=>w.state?.seen&&sameDay(w.state.lastReviewedAt)&&!sameDay(w.state.seenAt)).length;
 const records=Object.values(history||{}).filter(r=>r&&sameDay(r.at)&&typeof r.correct==='boolean'&&typeof r.questionId==='string');
 const stats=mode=>{const rows=records.filter(r=>r.mode===mode),latest=new Map();for(const r of rows.sort((a,b)=>String(a.at).localeCompare(String(b.at))))latest.set(r.questionId,r);const items=[...latest.values()];return {distinct:items.length,correct:items.filter(x=>x.correct).length,attempts:rows.length};};
 const practice={attempts:records.length,correct:records.filter(r=>r.correct).length};
 const curriculum=(store.getProgress().attempts||[]).filter(r=>r&&sameDay(r.timestamp)&&typeof r.correct==='boolean');
 const evidence={readingSeconds:0,lookups:0,unknown:0,npcDiscussions:0,npcDue:0,cardsDue:0};
 const n=v=>Number.isFinite(v)&&v>=0?v:0;
 for(const [id,v] of Object.entries(log||{})){
  if(!v||typeof v!=='object')continue;
  if(id.startsWith('thread-stats:')&&v.day===today){evidence.readingSeconds+=n(v.seconds);evidence.lookups+=n(v.lookups);}
  if(id==='unknown:'+today&&v.completed===true)evidence.unknown++;
  if(id.startsWith('npc-knowledge:')&&v.shared===true&&!v.revoked&&typeof v.text==='string'&&v.text.trim()){
   if(Number.isFinite(Date.parse(v.due))&&Date.parse(v.due)<=now.getTime())evidence.npcDue++;
   for(const h of Array.isArray(v.history)?v.history:[])if(sameDay(h?.at))evidence.npcDiscussions++;
  }
  if(id.startsWith('knowledge-card:')&&!v.deleted&&Number.isFinite(Date.parse(v.due))&&Date.parse(v.due)<=now.getTime())evidence.cardsDue++;
 }
 return {words,reviewed,part5:stats('part5'),part7:stats('part7'),practice,curriculum:{attempts:curriculum.length,correct:curriculum.filter(r=>r.correct).length},evidence};
}
// Rolling seven Taipei calendar days, with independently counted first and latest
// attempts per question. No scaled score estimates or invented attempts.
const EXAM_TRACKS=[['part5','TOEIC Part 5'],['part6','TOEIC Part 6'],['part7','TOEIC Part 7'],['ieltsReading','IELTS Reading'],['ieltsListening','IELTS Listening']];
export function weeklyExamEvidence(history={},now=new Date()){
 const today=dayKey(now),days=Array.from({length:7},(_,i)=>dayKey(new Date(now.getTime()-(6-i)*86400000))),valid=new Set(days),modeIds=new Set(EXAM_TRACKS.map(x=>x[0]));
 const rows=Object.values(history||{}).filter(v=>v&&modeIds.has(v.mode)&&typeof v.questionId==='string'&&v.questionId.trim()&&typeof v.correct==='boolean'&&Number.isFinite(Date.parse(v.at))&&Date.parse(v.at)<=now.getTime()&&valid.has(dayKey(new Date(v.at)))).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)||String(a.id||'').localeCompare(String(b.id||'')));
 const tracks=EXAM_TRACKS.map(([mode,label])=>{
  const attempts=rows.filter(v=>v.mode===mode),first=new Map(),latest=new Map();
  for(const v of attempts){if(!first.has(v.questionId))first.set(v.questionId,v);latest.set(v.questionId,v)}
  const unique=[...latest.values()],skills=new Map();
  for(const v of unique){const skill=typeof v.skill==='string'&&v.skill.trim()?v.skill.trim():'未分類';const item=skills.get(skill)||{skill,total:0,wrong:0};item.total++;if(!v.correct)item.wrong++;skills.set(skill,item)}
  return {mode,label,attempts:attempts.length,distinct:unique.length,firstCorrect:[...first.values()].filter(v=>v.correct).length,latestCorrect:unique.filter(v=>v.correct).length,hinted:attempts.filter(v=>v.hint===true).length,weaknesses:[...skills.values()].filter(v=>v.wrong>0).sort((a,b)=>b.wrong-a.wrong||a.skill.localeCompare(b.skill))};
 });
 return {today,days:days.map(day=>({day,attempts:rows.filter(v=>dayKey(new Date(v.at))===day).length})),tracks};
}
function renderWeeklyExam(history){
 const report=weeklyExamEvidence(history);
 const result=(correct,count)=>count?correct+'/'+count+'（'+Math.round(correct/count*100)+'%）':'尚無作答';
 return '<details id="weeklyExamEvidence" class="card"><summary>雙考備戰 · 近七日實際作答與弱點</summary><p class="small muted">TOEIC 870／IELTS 6.5 為個人目標；以下只統計本站專項客觀題，不換算正式分數。日期：'+e(report.days[0].day)+' 至 '+e(report.today)+'（台灣時間）。</p><div class="hub-grid">'+report.tracks.map(t=>'<article class="card"><h3>'+e(t.label)+'</h3><p class="small">不同題目 '+t.distinct+' 題 · 作答 '+t.attempts+' 次</p><p class="small">期間首次作答：'+result(t.firstCorrect,t.distinct)+'<br>期間最近作答：'+result(t.latestCorrect,t.distinct)+'</p><p class="small muted">使用提示 '+t.hinted+' 次</p>'+(t.weaknesses.length?'<p class="small">最近仍錯：'+t.weaknesses.slice(0,4).map(w=>e(w.skill)+' '+w.wrong+'/'+w.total).join(' · ')+'</p>':'<p class="small muted">'+(t.distinct?'本期最近作答無錯題':'待累積實際紀錄')+'</p>')+'<button type="button" class="btn sm" data-skill-start="'+t.mode+'">開始專項練習 →</button></article>').join('')+'</div><details><summary>每日作答次數</summary><div class="hub-grid">'+report.days.map(d=>'<div class="card"><small>'+e(d.day.slice(5))+'</small><strong>'+d.attempts+' 次</strong></div>').join('')+'</div></details><p class="small muted">同一模式的同一道題在七日內只計一題，但保留所有作答次數。首次僅指這個期間內首次，不等於從未見過；提示作答另列，口說／寫作自評與正式測驗不混入。</p></details>';
}
function renderDailyEvidence(store,history,log){
 const r=dailyStudyEvidence(store,history,new Date(),log);
 return '<div id="dailyStudyEvidence" class="card mt-sm"><h3>今天的實際學習紀錄</h3><p class="small muted">從現有詞彙與已儲存作答即時統計，與自行勾選完成分開。</p><div class="hub-grid">'+[
 ['新詞',r.words.learned+'/'+r.words.goal,'今日首次接觸；尚可學 '+r.words.remaining+' 詞'],
 ['舊詞複習',String(r.reviewed),'今日複習舊詞；目前 '+r.words.due+' 詞到期'],
 ['TOEIC Part 5',String(r.part5.distinct)+' 題','最近一次正確 '+r.part5.correct+' · 作答 '+r.part5.attempts+' 次'],
 ['TOEIC Part 7',String(r.part7.distinct)+' 題','最近一次正確 '+r.part7.correct+' · 作答 '+r.part7.attempts+' 次']
 ].map(([title,value,description])=>'<article class="card"><small>'+e(title)+'</small><h3>'+e(value)+'</h3><p class="small muted">'+e(description)+'</p></article>').join('')+'</div><details class="study-evidence-more"><summary>閱讀、研究與其他學習紀錄</summary><p class="small muted">各類紀錄分開計算，不與自評勾選或正式考試分數混合。</p><div class="hub-grid">'+[
 ['Threads 閱讀停留',Math.floor(r.evidence.readingSeconds/60)+' 分 '+Math.floor(r.evidence.readingSeconds%60)+' 秒','成功查字 '+r.evidence.lookups+' 次','threads'],
 ['全部專項練習',r.practice.attempts+' 次','正確 '+r.practice.correct+' 次；含上方 P5 / P7，不另相加','analytics'],
 ['教材題庫',r.curriculum.attempts+' 次','正確 '+r.curriculum.correct+' 次；與專項練習分開','exam'],
 ['Unknown 挑戰',r.evidence.unknown+' 次','今日完成的挑戰紀錄','unknown'],
 ['角色知識交流',r.evidence.npcDiscussions+' 次','目前 '+r.evidence.npcDue+' 則到期；已撤回不計','universe'],
 ['知識卡片',r.evidence.cardsDue+' 張到期','目前待複習，不代表今日已完成','universe']
 ].map(([title,value,description,dest])=>'<article class="card"><small>'+e(title)+'</small><h3>'+e(value)+'</h3><p class="small muted">'+e(description)+'</p><button type="button" class="btn sm" data-entry="'+dest+'">開啟 →</button></article>').join('')+'</div></details><p class="small muted">重做同一題只計為一題，仍保留作答次數；正確數採當日該題最近一次作答，不是正式考試分數。日期採台灣時間。</p></div>';
}
export function dualTasks(store,mode){
 const w=dailyWordStatus(store),mins=mode===15?[5,5,5]:mode===60?[15,10,15]:[10,8,12];
 const tasks=[{id:'dual:vocab',name:'今天的單字',desc:'新詞目標 '+w.learned+'/'+w.goal+' · 尚可學 '+w.remaining+' 詞 · 到期 '+w.due+' 詞；依個人節奏分批完成。',min:mins[0],deck:true},
 {id:'dual:p5',name:'TOEIC Part 5 文法',desc:'逐題作答後解析；優先複習錯題。',min:mins[1],skill:'part5'},
 {id:'dual:p7',name:'TOEIC Part 7 閱讀定位',desc:'跨篇比對、定位與同義改寫；逐題作答。',min:mins[2],skill:'part7'}];
 if(mode===60)tasks.push({id:'dual:reading',name:'Thread 式英文閱讀',desc:'使用原有 EPUB／PDF／TXT 閱讀器與筆記。',min:20,nav:'threads'});
 return tasks;
}
export function renderDailyShortcut(store,history={}){
 const s=dailyWordStatus(store),r=dailyStudyEvidence(store,history),state=getJourney(),tasks=journeyTasks(store,state.mode,state.route),done=tasks.filter(t=>state.done[t.id]).length;
 return '<section class="card" id="dailyStudyShortcut"><div class="eyebrow">TODAY’S STUDY · '+e(dayKey())+'</div><div class="row between" style="flex-wrap:wrap"><div><h2>今日任務</h2><p class="small muted">新詞 '+s.learned+'/'+s.goal+(s.saved?' · 收藏待學 '+s.saved:'')+' · 到期 '+s.due+' · P5 '+r.part5.distinct+' 題 · P7 '+r.part7.distinct+' 題 · 計畫自評 '+done+'/'+tasks.length+'</p></div><button type="button" class="btn primary" data-entry="learn">開啟今日學習 →</button></div><div class="row" style="flex-wrap:wrap"><button class="btn sm" data-daily-deck>混合詞卡</button><button class="btn sm" data-skill-start="part5">Part 5</button><button class="btn sm" data-skill-start="part7">Part 7</button></div></section>';
}

export function journeyTasks(store,mode,route='DUAL'){
 if(route==='DUAL')return dualTasks(store,mode);
 const due=store.getDueWords().length,mistakes=store.getLatestMistakes().length;
 const all=store.getCurriculum().lessons, p=store.getProgress(),active=store.getActiveLesson();
 const reading=!p.reading[active.id]?.done?active:all.find(l=>!p.reading[l.id]?.done)||active;
 const press=reading.kind==='press'||/^LAB-/i.test(reading.episode||'')||/^press-lab-/i.test(reading.id||'');
 const tasks=[
 {id:'review',name:'記憶寶庫',desc:due?due+' 詞到期，先複習其中一小批。':'回想已學過的詞，或挑選新的單字。',min:mode===15?5:mode===30?8:12,nav:due?'review':'recall'},
 {id:'toeic',name:'TOEIC 文法救援',desc:'10 道自編 Part 5 文法與詞彙題；不是正式模擬考。'+(mistakes?' 全站另有 '+mistakes+' 道待訂正題。':''),min:mode===15?5:mode===30?8:12,exam:'文法'},
 {id:'reading',name:'今天的閱讀篇章',desc:reading.title,min:mode===15?5:mode===30?8:15,lesson:reading.id,view:press?'press':'cinema'},
 {id:'output',name:'用英文說出來',desc:'進入劇情任務，練習情境對話或英文重述。',min:mode===30?6:10,nav:'missions'},
 {id:'readingExam',name:'TOEIC 閱讀定位',desc:'6 道自編雙篇／三篇閱讀題，練習跨篇定位。',min:11,exam:'閱讀'}
 ];
 if(route!=='TOEIC'){
   const wanted=route==='BRITISH'?'BRITISH ENGLISH':route;
   const chosen=all.find(l=>l.tracks?.includes(wanted)&&!p.reading[l.id]?.done)||all.find(l=>l.tracks?.includes(wanted))||reading;
   const dest=chosen.kind==='press'||/^LAB-/i.test(chosen.episode||'')?'press':'cinema';
   const setting={IELTS:['ieltsReading','雅思閱讀定位','ieltsListening','雅思聽力填空','ielts'],TOEFL:['toeflReading','托福閱讀 2026','toeflListening','托福聽力 2026','toefl'],BRITISH:['british','英式語境挑戰','listenWord','聽音辨字','british']}[route];
   if(setting){tasks[1]={id:route+':practice',name:setting[1],desc:'專項原創練習，不代表正式考試分數。',min:tasks[1].min,skill:setting[0]};
    tasks[2]={...tasks[2],id:route+':reading',desc:chosen.title,lesson:chosen.id,view:dest};
    tasks[3]={...tasks[3],id:route+':output',desc:'口說／寫作或角色對話練習。',nav:setting[4]};
    tasks[4]={id:route+':listening',name:setting[3],desc:'先聽再答，重播依需要。',min:11,skill:setting[2]};}
 }
 return tasks.slice(0,mode===15?3:mode===30?4:5);
}
export function renderJourney(store,history={},log={}){
 const state=getJourney(),tasks=journeyTasks(store,state.mode,state.route),done=tasks.filter(t=>state.done[t.id]).length;
 return '<section class="card journey-panel"><div class="journey-heading"><div><div class="eyebrow">TODAY’S JOURNEY · '+e(dayKey())+'</div><h2>今天的英文旅程</h2><p class="small muted">依現有待複習詞與閱讀進度安排；可自由調整，不必補打卡。</p></div><div class="journey-count"><strong>'+done+'/'+tasks.length+'</strong><small>自行勾選完成</small></div></div><div class="row journey-routes">'+[['DUAL','雙考日常'],['TOEIC','多益備考'],['IELTS','雅思'],['TOEFL','托福'],['BRITISH','英式俱樂部']].map(([id,t])=>'<button class="btn sm '+(state.route===id?'selected':'')+'" data-journey-route="'+id+'" aria-pressed="'+(state.route===id)+'">'+t+'</button>').join('')+'</div><div class="row journey-modes">'+[15,30,60].map(n=>'<button type="button" class="btn sm '+(state.mode===n?'selected':'')+'" data-journey-mode="'+n+'" aria-pressed="'+(state.mode===n)+'">'+n+' 分鐘</button>').join('')+'</div><div class="journey-bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+tasks.length+'" aria-valuenow="'+done+'"><span style="width:'+Math.round(done/tasks.length*100)+'%"></span></div><div class="journey-list">'+tasks.map(t=>'<div class="journey-task"><button type="button" class="journey-check '+(state.done[t.id]?'checked':'')+'" data-journey-toggle="'+t.id+'" aria-pressed="'+Boolean(state.done[t.id])+'" aria-label="'+e(t.name)+' 完成狀態">'+(state.done[t.id]?'✓':'○')+'</button><div class="journey-task-copy"><strong>'+e(t.name)+'</strong><small>'+e(t.desc)+'</small></div><span class="journey-time">'+t.min+' min</span><button type="button" class="btn sm" '+(t.deck?'data-daily-deck':t.skill?'data-skill-start="'+t.skill+'"':t.exam?'data-journey-exam="'+t.exam+'"':t.lesson?'data-open-lesson="'+e(t.lesson)+'" data-target-view="'+t.view+'" data-scroll-reading="true"':'data-nav="'+t.nav+'"')+'>開始 →</button></div>').join('')+'</div><p class="small muted">完成標記為自評，與正式答題及單字熟練度分開。各路線與時間模式保留同一天已勾選的任務；未開始不會自動算完成。所列時間為建議分配，不限制完成速度。</p></section>'+renderDailyEvidence(store,history,log)+renderWeeklyExam(history)+renderStudyConnections(store,state);
}

function renderStudyConnections(store,state){
 const speaking=scheduledSpeaking(),id=speaking?'speaking:'+speaking.part:null;
 return '<section class="card" id="dailyStudyConnections"><div class="eyebrow">CONTINUE LEARNING · 讀與說</div><h2>今日口說與閱讀</h2>'+(speaking?'<div class="row between" style="flex-wrap:wrap"><div><strong>IELTS Speaking Part '+speaking.part+' · '+speaking.day+'</strong><p class="small muted">加練 10–15 分鐘（不列入上方核心計畫時間）</p></div><button class="btn primary" data-journey-speaking="'+speaking.id+'">開始口說</button><button class="btn sm" data-journey-toggle="'+id+'" aria-pressed="'+Boolean(state.done[id])+'">'+(state.done[id]?'✓ 已完成':'○ 自評完成')+'</button></div>':'<p class="small muted">雅思口說固定週一 Part 1、週三 Part 2、週六 Part 3（台灣時間）。今天可以自由加練或專注閱讀。</p>')+'<div class="hub-grid">'+[['threads','Thread 式閱讀','EPUB／PDF／TXT、字典與筆記'],['novels','小說書架','接續原文與章節進度'],['research','Research Lab','論文方法、證據、限制與摘要'],['unknown','臨場反應','20 分閱讀 → 2 分大綱 → 5 分報告'],['review','錯題與記憶寶庫','到期複習與訂正'],['analytics','進度總覽','實際作答及學習紀錄']].map(([v,t,d])=>'<button class="hub-tile" data-entry="'+v+'"><span><strong>'+e(t)+'</strong><small>'+e(d)+'</small></span><span class="hub-chevron">›</span></button>').join('')+'</div></section>';
}
