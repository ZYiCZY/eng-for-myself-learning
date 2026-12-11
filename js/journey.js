// Daily plan is optional and private. Completion is explicitly self-reported.
const KEY='ecu_daily_journey_v1';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function dayKey(now=new Date()){return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');}
export function getJourney(storage=localStorage,day=dayKey()){try{const all=JSON.parse(storage.getItem(KEY)||'{}');const d=all[day]||{};return {mode:[15,30,60].includes(d.mode)?d.mode:30,route:['TOEIC','IELTS','TOEFL','BRITISH'].includes(d.route)?d.route:'TOEIC',done:d.done&&typeof d.done==='object'?d.done:{}};}catch{return {mode:30,route:'TOEIC',done:{}};}}
export function saveJourney(change,storage=localStorage,day=dayKey()){try{const all=JSON.parse(storage.getItem(KEY)||'{}');const current=getJourney(storage,day);all[day]={...current,...change,done:{...current.done,...(change.done||{})}};storage.setItem(KEY,JSON.stringify(all));return true;}catch{return false;}}
export function journeyTasks(store,mode,route='TOEIC'){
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
export function renderJourney(store){
 const state=getJourney(),tasks=journeyTasks(store,state.mode,state.route),done=tasks.filter(t=>state.done[t.id]).length;
 return '<section class="card journey-panel"><div class="journey-heading"><div><div class="eyebrow">TODAY’S JOURNEY · '+e(dayKey())+'</div><h2>今天的英文旅程</h2><p class="small muted">依現有待複習詞與閱讀進度安排；可自由調整，不必補打卡。</p></div><div class="journey-count"><strong>'+done+'/'+tasks.length+'</strong><small>自行勾選完成</small></div></div><div class="row journey-routes">'+[['TOEIC','多益備考'],['IELTS','雅思'],['TOEFL','托福'],['BRITISH','英式俱樂部']].map(([id,t])=>'<button class="btn sm '+(state.route===id?'selected':'')+'" data-journey-route="'+id+'" aria-pressed="'+(state.route===id)+'">'+t+'</button>').join('')+'</div><div class="row journey-modes">'+[15,30,60].map(n=>'<button type="button" class="btn sm '+(state.mode===n?'selected':'')+'" data-journey-mode="'+n+'" aria-pressed="'+(state.mode===n)+'">'+n+' 分鐘</button>').join('')+'</div><div class="journey-bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+tasks.length+'" aria-valuenow="'+done+'"><span style="width:'+Math.round(done/tasks.length*100)+'%"></span></div><div class="journey-list">'+tasks.map(t=>'<div class="journey-task"><button type="button" class="journey-check '+(state.done[t.id]?'checked':'')+'" data-journey-toggle="'+t.id+'" aria-pressed="'+Boolean(state.done[t.id])+'" aria-label="'+e(t.name)+' 完成狀態">'+(state.done[t.id]?'✓':'○')+'</button><div class="journey-task-copy"><strong>'+e(t.name)+'</strong><small>'+e(t.desc)+'</small></div><span class="journey-time">'+t.min+' min</span><button type="button" class="btn sm" '+(t.skill?'data-skill-start="'+t.skill+'"':t.exam?'data-journey-exam="'+t.exam+'"':t.lesson?'data-open-lesson="'+e(t.lesson)+'" data-target-view="'+t.view+'" data-scroll-reading="true"':'data-nav="'+t.nav+'"')+'>開始 →</button></div>').join('')+'</div><p class="small muted">完成標記為自評，與正式答題及單字熟練度分開。各路線與時間模式保留同一天已勾選的任務；未開始不會自動算完成。</p></section>';
}
