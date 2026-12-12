// V4.5 — shared review signals, contextual transfer questions, and daily route.
// Uses existing studio/skill logs; no automatic promotion of vocabulary self-ratings.
import { studioLog,saveStudio } from './studios.js?v=20261212-studios2';
import { practiceHistory,savePractice } from './skill-lab.js?v=20261212-studios2';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const b=(a,t,k='')=>'<button type="button" class="btn '+k+'" '+a+'>'+e(t)+'</button>';
const DAY=86400000;
const groups=[
['time','時態與時間線',['time','時態','past perfect','mirror'],'grammar'],
['agreement','主動詞一致',['agreement','part5-agreement','主動詞一致','主詞動詞一致','不定代名詞'],'grammar'],
['wordform','詞性與句構',['parts','part5-wordform','詞性','詞性家族','詞性與搭配','word form'],'toeic'],
['quantifiers','限定詞與可數性',['nouns','part5-quantifiers','限定詞','可數不可數'],'grammar'],
['links','連接詞與段落銜接',['links','part5-connectors','part6-connectors','part6-coherence','連接詞','段落銜接','轉折','段落轉折','句子插入'],'toeic'],
['voice','被動語態與間接問句',['voice','被動語態','間接問句'],'grammar'],
['condition','假設語氣與推測',['condition','portrait','假設語氣','情態動詞','條件句'],'grammar'],
['verbals','動詞搭配與比較',['verbals','動名詞','不定詞','比較級'],'grammar'],
['advanced','進階句構',['advanced','exam','eastwing','倒裝','強調'],'grammar'],
['cross','跨篇閱讀與同義改寫',['part7-cross-document','part7-location','part7-paraphrase','跨篇','跨篇定位','跨篇數量','雙篇','同義改寫','日期辨析'],'toeic'],
['listening','聽力定位與聽寫',['listening-main','listening-detail','聽寫','聽音辨字'],'listening'],
['tfng','IELTS 原文證據與段落主旨',['ielts-tfng','true/false/not given','t/f/ng'],'ielts'],
['ielts-audio','IELTS 筆記填空',['ielts-listening-time','ielts-listening-number','ielts-listening-spelling'],'ielts'],
['british','英式語境與語氣',['sarcasm','understatement','polite-refusal','british-slang','register','indirect-request','pragmatics','polite-request'],'british'],
['finance','商業財務詞彙',['discrepancy','liable','fabricate','breach','allocate','expenditure','revenue','deficit'],'vocab'],
['academic-vocab','學術與外刊詞彙',['academic-vocab','substantial','assess','susceptible','confidential','comply','revoke','accountability'],'vocab']
];
const norm=x=>String(x??'').trim().toLowerCase();
function groupOf(r){const s=norm(r.skill);return groups.find(g=>g[0]===s||g[2].some(t=>s===norm(t)))?.[0]||({part7:'cross',listening:'listening',dictation:'listening',ieltsReading:'tfng',ieltsListening:'ielts-audio',british:'british','story-vocab':'finance'}[r.mode])||null;}
const Q=(id,group,context,stem,options,answer,why)=>({id,group,context,stem,options,answer,why});
export const TRANSFERS=[
Q('time-a','time','Asterwick 鐘塔','By the time Mira reached the library, the caretaker ____ the door.',['locks','had locked','will lock','has lock'],1,'較早的過去事件用 had + p.p.。'),
Q('time-b','time','Freddy 公司稽核','The director arrived at nine. The auditor had already checked the accounts. Which happened first?',['The director arrived.','The auditor checked the accounts.','Both happened at nine.','The time order is unknown.'],1,'had already checked 是較早完成的事件。'),
Q('agreement-a','agreement','商業公告','Each of the proposed changes ____ approval.',['require','requires','requiring','have required'],1,'Each of + 複數名詞，在正式句型中用單數動詞。'),
Q('wordform-a','wordform','Freddy 董事會','The revised figures were ____ inaccurate.',['surprise','surprising','surprisingly','surprised'],2,'副詞 surprisingly 修飾形容詞 inaccurate。'),
Q('wordform-b','wordform','研究助理','The committee questioned the ____ of the findings.',['reliable','reliably','reliability','rely'],2,'the ... of 的空格需名詞 reliability。'),
Q('quant-a','quantifiers','古籍院','There was very ____ evidence to support the accusation.',['few','little','many','several'],1,'evidence 一般不可數，little 表很少。'),
Q('links-a','links','學院公告','____ the heavy rain, the event went ahead.',['Although','Despite','However','Because'],1,'despite + 名詞片語；although 需完整子句。'),
Q('links-b','links','Freddy 客服信','The payment was delayed; ____, the supplier suspended the order.',['therefore','although','despite','unless'],0,'therefore 表結果，可放在分號之後。'),
Q('voice-a','voice','圖書館調查','Could you tell me ____?',['where did the key go','where the key went','where went the key','where does the key went'],1,'間接問句採直述語序。'),
Q('voice-b','voice','公司稽核','The receipts ____ before the auditor arrived.',['had been filed','had filing','were file','have been file'],0,'had been + p.p. 表較早完成的被動事件。'),
Q('condition-a','condition','Moss 教授的實驗室','If Theo had read the instructions, the potion ____ exploded.',['will not have','would not have','does not have','had not'],1,'過去反事實：if + had p.p., would have p.p.。'),
Q('verbals-a','verbals','Freddy 辦公室','The solicitor advised Freddy to avoid ____ confidential data.',['share','to share','sharing','shared'],2,'avoid + V-ing。'),
Q('advanced-a','advanced','學院紀錄','Not until the ledger arrived ____ the discrepancy.',['we noticed','did we notice','we did notice','noticed we'],1,'Not until 句首，主句助動詞倒裝。'),
Q('cross-a','cross','訂單：12 March，£180，滿 £150 免標準運費。客服信：改為 14 March，免費升級快遞。','What delivery fee should the customer pay?',['£0','£150','£180','Cannot determine'],0,'第一篇提供免運門檻，第二篇確認升級沒有額外費用。'),
Q('cross-b','cross','公告：報名截止 8 May。Email：因維修，研討會改為 16 May；其他安排不變。','When is the registration deadline?',['8 May','16 May','Both dates','Not stated'],0,'活動日期有變，報名截止日期沒有改。'),
Q('tfng-a','tfng','短文：A pilot involved 40 volunteers. Researchers measured performance after four weeks but did not report participants’ ages.','All participants were over 25.',['True','False','Not given'],2,'年齡沒有交代，不能判斷真或假。'),
Q('brit-a','british','Oliver 發現印表機又壞了，笑著說：“Oh, marvellous. Just what we needed.”','What is the likely intention in this context?',['Praise the printer.','Express frustration through irony.','Ask for a receipt.','Request a new job.'],1,'字面稱讚與情境相反；在這個語境中是反諷。'),
Q('finance-a','finance','Asterwick 學院採購','The invoice lists £900, but the receipt lists £600. There is a ____ between the records.',['deficit','discrepancy','revenue','beneficiary'],1,'discrepancy 是本應一致的資料之間出現差異。'),
Q('finance-b','finance','TOEIC 合約','The supplier may be ____ for damage caused by improper packaging.',['liable','exempting','confidential','substantial'],0,'liable for = legally responsible for。'),
Q('finance-c','finance','外刊財務報告','The firm’s expenditure exceeded its revenue, resulting in a ____.',['surplus','deficit','clause','breach'],1,'支出超過收入，形成赤字 deficit。'),
Q('finance-d','finance','學院研究倫理','The assistant was accused of trying to ____ experimental data.',['allocate','verify','fabricate','comply'],2,'fabricate = invent false information。'),
Q('finance-e','finance','Freddy 的律師信','Unauthorised disclosure may constitute a ____ of contract.',['breach','revenue','deficit','beneficiary'],0,'breach of contract = 違反合約。'),
Q('finance-f','finance','學院預算','The council agreed to ____ more funding to the library.',['revoke','allocate','fabricate','breach'],1,'allocate funds to = 分配資金給。'),
Q('finance-g','finance','研究機構財報','The report lists the money spent on equipment as capital ____.',['revenue','beneficiary','expenditure','clause'],2,'expenditure = money spent。'),
Q('finance-h','finance','Freddy 的公司','Income generated from subscription sales is classified as ____.',['deficit','revenue','liability','breach'],1,'revenue = income generated through business activities。'),
Q('academic-a','academic-vocab','研究倫理','The researchers must ____ the potential risks before recruiting volunteers.',['revoke','assess','fabricate','breach'],1,'assess = evaluate or judge。'),
Q('academic-b','academic-vocab','資料保護公告','All staff must ____ the new confidentiality policy.',['comply with','comply to','liable for','revoke with'],0,'comply with a policy = 遵守政策。'),
Q('academic-c','academic-vocab','外刊研究報告','Small samples may be more ____ to random variation.',['substantial','susceptible','confidential','exempt'],1,'susceptible to = 容易受……影響。')
];
const key='adaptive:session';
export function buildMemory(store,history=practiceHistory(),now=Date.now()){
 const records=Object.values(history).filter(r=>r&&typeof r.correct==='boolean'&&Number.isFinite(Date.parse(r.at)));
 const by=new Map(groups.map(g=>[g[0],[]]));
 for(const r of records){const g=r.mode==='adaptive'?r.skill:groupOf(r);if(by.has(g))by.get(g).push(r);}
 const skills=groups.map(([id,label,,view])=>{
  const all=by.get(id).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));const latest=new Map(all.map(r=>[r.questionId,r]));
  const distinct=[...latest.values()],last=all.at(-1),wrong=distinct.filter(r=>!r.correct||r.hint).length,correct=distinct.filter(r=>r.correct&&!r.hint).length;
  let streak=0;const streakIds=new Set();for(let i=all.length-1;i>=0&&all[i].correct&&!all[i].hint;i--){if(!streakIds.has(all[i].questionId)){streakIds.add(all[i].questionId);streak++;}}
  const interval=streak===0?0:streak===1?1:streak===2?3:7;
  const dueAt=last?Date.parse(last.at)+interval*DAY:null;
  return {id,label,view,total:distinct.length,attempts:all.length,wrong,correct,streak,dueAt,due:dueAt!==null&&dueAt<=now,rate:distinct.length?Math.round(100*correct/distinct.length):null};
 });
 const vocab=store.getMasterVocabulary(),due=vocab.filter(w=>w.state?.seen&&w.state.dueAt<=now),legacy=store.getLatestMistakes().length;
 return {skills,due,legacy,records:records.length};
}
export function recommend(memory,history=practiceHistory(),now=Date.now()){
 const latest=new Map(Object.values(history).filter(x=>x.mode==='adaptive').sort((a,b)=>String(a.at).localeCompare(String(b.at))).map(x=>[x.questionId,x]));
 const priority=s=>s.due?100+(s.wrong?20:0):s.total===0?15:s.wrong?8:0;
 const candidates=memory.skills.filter(s=>TRANSFERS.some(q=>q.group===s.id)&&(s.due||s.total===0)).sort((a,b)=>priority(b)-priority(a)||b.wrong-a.wrong);
 const pick=s=>TRANSFERS.filter(q=>q.group===s.id).sort((a,b)=>{const rank=q=>{const r=latest.get('transfer:'+q.id);return !r?0:!r.correct?1:2;};return rank(a)-rank(b)||(Date.parse(latest.get('transfer:'+a.id)?.at||'1970-01-01')-Date.parse(latest.get('transfer:'+b.id)?.at||'1970-01-01'));})[0];
 return candidates.slice(0,5).map(pick).filter(Boolean);
}
export function adaptiveState(log=studioLog()){
 const s=log[key]||{},ids=Array.isArray(s.ids)?s.ids.filter(id=>TRANSFERS.some(q=>q.id===id)):[];
 const answers=Array.isArray(s.answers)?s.answers.slice(0,ids.length):[];
 return {ids,answers,run:typeof s.run==='string'?s.run:'',done:ids.length>0&&answers.length===ids.length};
}
export function startAdaptive(memory,group='',history=practiceHistory(),save=saveStudio){
 const qs=group?TRANSFERS.filter(q=>q.group===group):recommend(memory,history);
 if(!qs.length)return false;
 return save(key,{kind:'adaptive',ids:qs.map(q=>q.id),answers:[],run:Date.now()+'-'+Math.random().toString(36).slice(2,8)});
}
export function gradeAdaptive(index,choice,log=studioLog(),save=saveStudio,practice=savePractice){
 const s=adaptiveState(log),q=TRANSFERS.find(x=>x.id===s.ids[index]);
 if(!q||index!==s.answers.length||!Number.isInteger(choice)||choice<0||choice>=q.options.length)return false;
 const correct=choice===q.answer;s.answers.push({choice,correct});
 if(!save(key,{kind:'adaptive',answers:s.answers}))return false;
 return practice({id:'adaptive:'+s.run+':'+index,questionId:'transfer:'+q.id,mode:'adaptive',skill:q.group,correct,hint:false,plays:0,at:new Date().toISOString()})?true:'practice-failed';
}
const dest=s=>s.view==='grammar'?'grammar':s.view;
export function renderStoryWords(store,log=studioLog()){const entries=Object.values(log).filter(x=>x?.kind==='story-word');if(!entries.length)return '';const words=new Set(store.getMasterVocabulary().map(w=>w.key));return '<section class="card"><div class="eyebrow">STORY WORD TRAIL</div><h2>劇情詞彙足跡</h2><p>收錄你主動收藏的故事例句。熟練度與測驗正確率分開。</p><div class="memory-grid">'+entries.map(x=>'<article class="scenario-tile"><h3>'+e(x.word)+'</h3><p>'+e(x.line)+'</p><small>'+e(x.source)+'</small><p>'+e(x.clue)+'</p>'+(words.has(norm(x.word))?b('data-open-word="'+e(x.word)+'"','開啟詞庫／評定熟練度'):b('data-nav="vocab"','回到詞彙世界'))+'</article>').join('')+'</div></section>';}
export function renderMemory(store,{compact=false}={}){
 const m=buildMemory(store),s=adaptiveState(),dueSkills=m.skills.filter(x=>x.due),sample=m.skills.filter(x=>x.total>0),fresh=recommend(m),pending=s.ids.length&&!s.done;
 const headline='<section class="card memory-hub"><div class="eyebrow">FIELDNOTES · ADAPTIVE MEMORY</div><h2>今日學習冒險</h2><p>根據實際作答、到期詞彙及跨情境重測推薦，不把讀過故事或自評當成測驗答對。</p><div class="memory-stats"><div><strong>'+m.due.length+'</strong><small>到期詞彙</small></div><div><strong>'+dueSkills.length+'</strong><small>到期技能</small></div><div><strong>'+m.legacy+'</strong><small>原題庫待訂正</small></div></div><div class="row">'+(pending?b('data-adaptive-open','接續跨域重測 →','primary'):fresh.length?b('data-adaptive-start','開始推薦重測 →','primary'):'<span class="muted">目前沒有推薦的到期或未測變化題。</span>')+b('data-nav="review"','詞彙與原題錯題本')+(compact?b('data-memory-map','完整弱點地圖'):'')+'</div></section>';
 if(compact)return headline;
 return headline+renderStoryWords(store)+'<section class="card"><div class="eyebrow">SKILL MAP</div><h2>個人弱點地圖</h2><p class="small muted">每個技能以不同題目的最新一次結果計算；提示後答對不算獨立答對。技能排程依連續無提示答對的不同題目數為立即、1、3、7 天，非正式考試能力換算。少於3個不同題目標示樣本不足。</p><div class="memory-grid">'+m.skills.map(x=>'<article class="scenario-tile"><h3>'+e(x.label)+'</h3><small>'+(!x.total?'尚未測量':x.total<3?'樣本不足 · '+x.total+' 題':x.correct+'/'+x.total+' 最近答對')+'</small>'+(x.total?'<div class="journey-bar"><div style="height:100%;background:var(--brand);width:'+x.rate+'%"></div></div><p>'+x.correct+'/'+x.total+' 題 · '+(x.due?'已到期':x.dueAt?'下次 '+new Date(x.dueAt).toLocaleDateString('zh-TW'):'')+'</p>':'<p>先做短任務，建立實際紀錄。</p>')+(TRANSFERS.some(q=>q.group===x.id)?b('data-adaptive-start data-adaptive-group="'+x.id+'"','跨情境變化題','primary'):b('data-nav="'+dest(x)+'"','進入專項練習','primary'))+'</article>').join('')+'</div><p class="small muted">未能精確歸類的舊作答仍保留在原分析頁，不強行猜測技能。</p></section>';
}
export function renderAdaptive(log=studioLog()){
 const s=adaptiveState(log),i=s.answers.length,q=TRANSFERS.find(x=>x.id===s.ids[i]),prev=TRANSFERS.find(x=>x.id===s.ids[i-1]),last=s.answers[i-1],back=b('data-adaptive-exit','← 返回弱點地圖');
 if(!s.ids.length)return '<section class="card"><h2>尚無重測任務</h2>'+back+'</section>';
 return back+'<section class="card" id="adaptiveQuestion"><div class="eyebrow">TRANSFER LAB · '+Math.min(i+1,s.ids.length)+' / '+s.ids.length+'</div><h2>跨情境重測</h2>'+(last&&prev?'<div class="callout '+(last.correct?'ok':'bad')+'" role="status"><strong>'+(last.correct?'答對':'再理解一次')+'</strong><p>'+e(prev.why)+'</p></div>':'')+(q?'<p class="small muted">'+e(q.context)+'</p><h3>'+e(q.stem)+'</h3><div class="stack">'+q.options.map((o,n)=>b('data-adaptive-answer="'+n+'" data-adaptive-index="'+i+'"',o,'skill-option')).join('')+'</div>':'<h3>本輪 '+s.answers.filter(a=>a.correct).length+'/'+s.ids.length+' 答對</h3><p>答錯與正確作答都已納入技能排程；單字熟練度仍由你自行評定。</p>'+s.ids.map((id,n)=>{const t=TRANSFERS.find(x=>x.id===id);return '<details class="academy-help"><summary>'+(s.answers[n].correct?'✓ ':'✗ ')+e(t.stem)+'</summary><p>'+e(t.options[t.answer])+'</p><p>'+e(t.why)+'</p></details>';}).join('')+back)+'</section>';
}
