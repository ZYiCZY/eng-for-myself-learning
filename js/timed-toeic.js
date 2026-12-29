// V5.3 original timed TOEIC-style practice; raw accuracy only, no score conversion.
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
import {P5,savePractice,practiceHistory} from './skill-lab.js?v=20261229-voice17';
import {UNITS} from './scenario-missions.js?v=20261229-voice17';
import {TR5,TR6,TR7,lastSeen,setSeen,leastSeen,pickPart5,fill} from './toeic-reading.js?v=20261224-toeic1';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const b=(a,t,k='')=>'<button type="button" class="btn '+k+'" '+a+'>'+e(t)+'</button>';
const q=(id,stem,options,answer,why,skill)=>({id,stem,options,answer,why,skill,part:5});
const EXTRA=[
q('01','The new access cards will be distributed ____ to all staff.',['automatic','automatically','automation','automate'],1,'副詞修飾 distributed。','part5-wordform'),
q('02','The board has not yet made a final ____ on the proposal.',['decide','decisive','decision','decisively'],2,'make a decision 是固定搭配。','part5-wordform'),
q('03','We received very ____ feedback about the new service.',['few','many','little','several'],2,'feedback 一般不可數。','part5-quantifiers'),
q('04','Neither of the two applicants ____ available on Monday.',['are','is','be','being'],1,'正式考試文法 neither of 通常用單數。','part5-agreement'),
q('05','The conference was postponed ____ the venue was unavailable.',['despite','because','during','because of'],1,'because + 完整子句。','part5-connectors'),
q('06','The venue was unavailable; ____, the conference was postponed.',['however','although','therefore','despite'],2,'therefore 表結果。','part5-connectors'),
q('07','____ the delay, the client agreed to extend the deadline.',['Despite','Although','Because','However'],0,'despite + 名詞片語。','part5-connectors'),
q('08','Please submit the form ____ you leave the building.',['during','before','despite','unless of'],1,'before + 子句表時間。','part5-connectors'),
q('09','The technician is responsible for ____ the equipment.',['inspect','inspects','inspecting','inspected'],2,'介系詞 for 後用動名詞。','動名詞'),
q('10','The marketing team decided ____ the launch.',['delay','delaying','delayed','to delay'],3,'decide to V。','動名詞'),
q('11','The revised estimate is considerably ____ than the original.',['low','lower','lowest','lowering'],1,'than 引導比較級。','比較級'),
q('12','The annual report contains ____ information on operating costs.',['detail','detailed','detailing','detailedly'],1,'detailed 修飾 information。','part5-wordform'),
q('13','Each of the invoices ____ a unique reference number.',['have','having','has','are having'],2,'Each 是單數主詞。','part5-agreement'),
q('14','The package ____ before the office opened.',['had arrived','arrives','will arrive','has arrive'],0,'較早過去事件用 had arrived。','time'),
q('15','All requests must ____ by the department manager.',['approve','be approved','be approving','approved'],1,'must be + p.p.。','voice'),
q('16','Could you tell me ____ the original receipt is?',['where','what','who','which'],0,'where + 主詞 + 動詞為間接問句。','voice'),
q('17','The firm may be ____ for damage caused by faulty packaging.',['liable','revenue','confidential','allocate'],0,'liable for = legally responsible for。','finance'),
q('18','The two financial statements show a significant ____.',['beneficiary','discrepancy','incentive','exemption'],1,'discrepancy 指應相符的資料不一致。','finance'),
q('19','The committee will ____ additional funds to training.',['fabricate','verify','allocate','revoke'],2,'allocate funds to = 分配資金。','finance'),
q('20','Employees are required to comply ____ the security policy.',['to','for','with','at'],2,'comply with = 遵守。','academic-vocab'),
q('21','The receptionist gave us a ____ copy of the timetable.',['compliment','complimentary','complimenting','complimented'],1,'complimentary 在此表示免費。','part5-wordform'),
q('22','If you have ____ questions, please contact our support team.',['any','much','every','little'],0,'any questions。','part5-quantifiers'),
q('23','The shipment is expected to arrive ____ three business days.',['among','within','against','since'],1,'within 三個工作日內。','介系詞'),
q('24','The application deadline has been extended ____ Friday.',['until','among','during','between'],0,'until + 截止時間。','介系詞'),
q('25','The results were ____ promising despite the small sample.',['remarkable','remarkably','remark','remarked'],1,'remarkably 修飾 promising。','part5-wordform'),
q('26','The new system allows users ____ their requests online.',['submit','submitting','to submit','submitted'],2,'allow someone to V。','動名詞'),
q('27','The manager asked ____ the updated figures were available.',['whether','during','despite','unless of'],0,'whether 引導名詞子句。','voice'),
q('28','The company is seeking a more ____ method of storing records.',['efficiency','efficiently','efficient','efficiencies'],2,'形容詞 efficient 修飾 method。','part5-wordform'),
q('29','Not until the audit was completed ____ the error.',['we discovered','did we discover','we did discover','discovered we'],1,'Not until 句首，主句倒裝。','advanced'),
q('30','If the supplier had confirmed the order, we ____ the shipment earlier.',['receive','will receive','would have received','had receive'],2,'過去反事實 would have + p.p.。','condition')
].map(x=>({...x,id:'p53-'+x.id}));
const R=[
{id:'conference',docs:[['EVENT NOTICE','The seminar starts at 9:00 on 18 June in Hall A. Registration closes on 14 June. The £20 fee includes lunch.'],['EMAIL UPDATE','Hall A is undergoing maintenance. The seminar will now take place in Hall C at 9:30. Registration closes on the original date. Registered attendees may request a vegetarian lunch by 16 June.']],qs:[
q('r1','Where will the seminar take place?',['Hall A','Hall C','The registration desk','The cafeteria'],1,'第二份文件更新地點。','part7-location'),q('r2','When does registration close?',['14 June','16 June','18 June','9:30'],0,'第一篇截止日不變。','part7-cross-document'),q('r3','What is included in the registration fee?',['Accommodation','A shuttle service','Lunch','A handbook'],2,'第一份明列 lunch。','part7-location'),q('r4','What should attendees do by 16 June if needed?',['Pay a second fee','Request a vegetarian lunch','Register again','Change venue'],1,'第二份信的特別餐點申請期限。','part7-paraphrase')]},
{id:'hotel',docs:[['RESERVATION','Booking B82: 2 nights, 6–8 July. Room £90 per night. Breakfast £12 per person per day. Airport shuttle £18.'],['HOTEL MESSAGE','Your booking has been upgraded at no extra room charge. Breakfast for one guest on both mornings is now complimentary. The airport shuttle remains an optional paid service.']],qs:[
q('r5','What is the room charge for the entire stay?',['£90','£180','£192','£198'],1,'£90 × 2，升等不增加房費。','part7-cross-document'),q('r6','What has become free for one guest?',['The shuttle','One night','Breakfast on both mornings','All hotel services'],2,'complimentary breakfast。','part7-paraphrase'),q('r7','How much does the optional shuttle cost?',['£0','£12','£18','£90'],2,'第一份 £18，第二份說仍付費。','part7-cross-document'),q('r8','Which detail was not changed?',['Room category','Breakfast charge for one guest','Shuttle charge','Nothing'],2,'shuttle remains an optional paid service。','part7-cross-document')]}
];
const part5=[...P5.map(x=>({...x,part:5})),...EXTRA,...(UNITS.find(x=>x.id==='contract')?.qs||[]).map((x,i)=>({...x,id:'scenario:contract:'+i,part:5})),...TR5.map(x=>({...x,part:5}))];
const unit=(id,part)=>{const u=UNITS.find(x=>x.id===id);return {id:'scenario:'+id,docs:u?.docs||[],items:(u?.qs||[]).map((x,i)=>({...x,id:'scenario:'+id+':'+i,part}))};};
const notice=unit('notice',6); // three questions only: no longer drawn, kept so a saved paper still opens
const own=(list,part)=>list.map(s=>({id:'tr:'+s.id,docs:s.docs,items:s.items.map(q=>({...q,part}))}));
const part6=own(TR6,6);
const part7=[...R.map(r=>({id:'old:'+r.id,docs:r.docs,items:r.qs.map(x=>({...x,id:'p57-'+x.id,part:7}))})),unit('shipment',7),...own(TR7,7)];
const flat=sets=>sets.flatMap(s=>s.items.map(q=>({...q,set:s.id,docs:s.docs})));
export const BANK=[...part5,...flat([notice,...part6,...part7])];
const byId=new Map(BANK.map(q=>[q.id,q]));
// Half of the real paper keeps its proportions: 30 / 16 / 54 becomes 15 / 8 / 27.
export const MODES={p5:{name:'Part 5',p5:30,p6:0,p7:0,multi:0,minutes:15},reading:{name:'Part 5–7 短版',p5:15,p6:1,p7:11,multi:1,minutes:25},half:{name:'Part 5–7 半份',p5:15,p6:2,p7:27,multi:2,minutes:38}};
const total=m=>m.p5+m.p6*4+m.p7;
const key='timed:toeic';
export function timedState(log=studioLog()){const s=log[key];return s&&Array.isArray(s.ids)&&s.ids.length&&s.ids.every(id=>byId.has(id))?s:null;}
const choose=(list,n)=>n===1?list.map(x=>[x]):list.flatMap((x,i)=>choose(list.slice(i+1),n-1).map(r=>[x,...r]));
export function buildPaper(mode,seen){
 const m=MODES[mode],q5=pickPart5(part5,m.p5,seen),q6=leastSeen(part6,seen).slice(0,m.p6);
 const old=x=>setSeen(x,seen)>0,several=leastSeen(part7.filter(x=>x.docs.length>1),seen),single=leastSeen(part7.filter(x=>x.docs.length===1),seen),fresh=single.filter(x=>!old(x));
 let best=null;
 // Try pairs of longer sets until the single passages can all be new ones; otherwise reuse as few as possible.
 for(const group of m.multi?choose(several,m.multi):[[]]){
  const left=m.p7-group.reduce((n,x)=>n+x.items.length,0),part=fill(fresh,left)||fill(single,left);if(!part)continue;
  const list=[...part,...group],repeats=list.filter(old).length;if(!best||repeats<best.repeats)best={list,repeats};if(!repeats)break;
 }
 return [...q5,...flat(q6),...flat(best.list.sort((a,b)=>a.docs.length-b.docs.length))];
}
export function startTimed(mode,log=studioLog(),save=saveStudio,now=Date.now(),history=practiceHistory()){
 if(!Object.hasOwn(MODES,mode))return false;
 const shown=log[key]?.shown||{},list=buildPaper(mode,lastSeen(history,shown));
 return save(key,{kind:'timed-toeic',mode,ids:list.map(x=>x.id),answers:{},index:0,started:now,deadline:now+MODES[mode].minutes*60000,done:false,run:now+'-'+Math.random().toString(36).slice(2,8),shown:{...shown,...Object.fromEntries(list.map(q=>[q.id,now]))}});
}
// Questions about the same passage share one screen, as they do on paper.
function groupAt(ids,index){
 const set=byId.get(ids[index]).set;let from=index,to=index;
 if(set){while(from>0&&byId.get(ids[from-1]).set===set)from--;while(to<ids.length-1&&byId.get(ids[to+1]).set===set)to++;}
 return {from,to,docs:byId.get(ids[index]).docs||[]};
}
export function timedPick(index,choice,log=studioLog(),save=saveStudio,now=Date.now()){
 const s=timedState(log),q=byId.get(s?.ids[index]);if(!s||s.done||now>=s.deadline||!q||!Number.isInteger(choice)||choice<0||choice>=q.options.length)return false;
 const g=groupAt(s.ids,s.index);if(index<g.from||index>g.to)return false;
 return save(key,{answers:{...s.answers,[index]:choice}});
}
export function timedMove(index,log=studioLog(),save=saveStudio,now=Date.now()){
 const s=timedState(log);return !!s&&!s.done&&now<s.deadline&&Number.isInteger(index)&&index>=0&&index<s.ids.length&&save(key,{index});
}
export function finishTimed(log=studioLog(),save=saveStudio,practice=savePractice,now=Date.now()){
 const s=timedState(log);if(!s||s.done)return false;
 let failed=0,correct=0;for(let i=0;i<s.ids.length;i++){const q=byId.get(s.ids[i]),answered=Object.hasOwn(s.answers,i),ok=answered&&s.answers[i]===q.answer;if(ok)correct++;if(answered&&!practice({id:'timed:'+s.run+':'+i,questionId:q.id,mode:'part'+q.part,skill:q.skill,correct:ok,hint:false,plays:0,at:new Date(now).toISOString()}))failed++;}
 return save(key,{done:true,correct,finished:now,recordFailures:failed})?(failed?'practice-failed':true):false;
}
const clock=t=>{t=Math.max(0,Math.ceil(t/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};
const papers=docs=>docs.map(([n,t])=>'<article class="scenario-doc"><h3>'+e(n)+'</h3><p>'+e(t.replace(/\\n/g,'\n'))+'</p></article>').join('');
function lobby(s,log){
 const seen=lastSeen(practiceHistory(),log[key]?.shown),fresh5=part5.filter(q=>!seen(q.id)).length,fresh=sets=>sets.filter(x=>!setSeen(x,seen)).length;
 return '<section class="card"><div class="eyebrow">TOEIC · TIMED READING</div><h2>多益限時閱讀</h2><p>每次重新抽題，沒看過的先出；都看過以後，從最久沒看的開始。文章和整組題目放在同一頁。</p><div class="row">'+(s?b('data-timed-resume',s.done?'查看上次結果':'接續限時作答',s.done?'':'primary'):'')+Object.entries(MODES).map(([id,m])=>b('data-timed-start="'+id+'"',m.name+' · '+total(m)+' 題 / '+m.minutes+' 分鐘',id==='reading'?'primary':'')).join('')+'</div>'
 +'<p class="small mt-md" id="timedFresh">還沒看過：Part 5 '+fresh5+' / '+part5.length+' 題 · Part 6 '+fresh(part6)+' / '+part6.length+' 篇 · Part 7 '+fresh(part7)+' / '+part7.length+' 組</p>'
 +'<p class="small muted">題目都是本站自編，不是官方考題，也不換算多益分數。半份依正式閱讀測驗的題數比例（15 / 8 / 27）和作答速度安排。</p></section>';
}
function result(s,back){
 const at=s.ids.map((id,i)=>({q:byId.get(id),i,ok:s.answers[i]===byId.get(id).answer})),tally=[5,6,7].map(p=>at.filter(x=>x.q.part===p)).filter(x=>x.length);
 const row=({q,i,ok})=>'<details class="academy-help"><summary>'+(ok?'✓':'✗')+' '+(i+1)+'. '+e(q.stem)+'</summary><p>你的答案：'+e(q.options[s.answers[i]]||'未作答')+'</p><p>正解：'+e(q.options[q.answer])+'</p><p>'+e(q.why)+'</p>'+(q.evidence||[]).map(x=>'<blockquote class="timed-proof">'+e(x[1])+'</blockquote>').join('')+'</details>';
 let body='';for(let i=0;i<at.length;){const g=groupAt(s.ids,i),rows=at.slice(g.from,g.to+1).map(row).join('');body+=g.docs.length?'<section class="timed-review"><details class="academy-help"><summary>Part '+at[i].q.part+' · 重看原文：'+e(g.docs.map(d=>d[0]).join(' ＋ '))+'</summary>'+papers(g.docs)+'</details>'+rows+'</section>':rows;i=g.to+1;}
 return back+'<section class="card"><h2>原始答對 '+s.correct+' / '+s.ids.length+'</h2><p>'+tally.map(x=>'Part '+x[0].q.part+'：'+x.filter(y=>y.ok).length+' / '+x.length).join(' · ')+'</p><p>未答 '+(s.ids.length-Object.keys(s.answers).length)+' 題；不換算 TOEIC 分數。點開題目看解析。</p>'+body+'</section>';
}
export function renderTimed(active=false,log=studioLog(),now=Date.now()){
 const s=timedState(log);
 if(!active||!s)return lobby(s,log);
 const back=b('data-timed-exit','← 回多益中心');
 if(s.done)return result(s,back);
 const g=groupAt(s.ids,s.index),last=g.to===s.ids.length-1,part=byId.get(s.ids[s.index]).part;
 const ask=i=>{const q=byId.get(s.ids[i]);return '<div class="timed-q" id="timedQ-'+i+'"><h3>'+(i+1)+'. '+e(q.stem)+'</h3><div class="stack" role="group" aria-label="第 '+(i+1)+' 題選項">'+q.options.map((x,n)=>b('data-timed-pick="'+n+'" data-timed-index="'+i+'" aria-pressed="'+(s.answers[i]===n)+'"',String.fromCharCode(65+n)+'. '+x,'skill-option'+(s.answers[i]===n?' selected':''))).join('')+'</div></div>';};
 const questions=Array.from({length:g.to-g.from+1},(_,n)=>ask(g.from+n)).join('');
 return back+'<section class="card" id="timedTop"><div class="row between"><h2>Part '+part+' · '+(g.from+1)+(g.to>g.from?'–'+(g.to+1):'')+' / '+s.ids.length+'</h2><strong id="timedRemaining" aria-live="off">'+clock(s.deadline-now)+'</strong></div><p class="small muted">已答 '+Object.keys(s.answers).length+' 題。倒數包含離開本頁的時間；交卷才顯示答案。</p>'
 +(g.docs.length?'<div class="timed-set"><div class="timed-docs">'+papers(g.docs)+'</div><div>'+questions+'</div></div>':questions)
 +'<div class="row mt-md">'+b('data-timed-move="'+(g.from-1)+'" '+(g.from===0?'disabled':''),'← 上一頁')+b('data-timed-move="'+(g.to+1)+'" '+(last?'disabled':''),'下一頁 →',last?'':'primary')+b('data-timed-finish','交卷',last?'primary':'')+'</div><div class="timed-grid">'+s.ids.map((_,i)=>b('data-timed-move="'+i+'" aria-label="第 '+(i+1)+' 題"',String(i+1),i>=g.from&&i<=g.to?'selected':Object.hasOwn(s.answers,i)?'answered':'')).join('')+'</div></section>';
}
