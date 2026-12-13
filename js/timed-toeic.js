// V5.3 original timed TOEIC-style practice; raw accuracy only, no score conversion.
import {studioLog,saveStudio} from './studios.js?v=20261213-stable1';
import {P5,savePractice} from './skill-lab.js?v=20261213-stable1';
import {UNITS} from './scenario-missions.js?v=20261213-stable1';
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
const reading=R.flatMap(r=>r.qs.map(x=>({...x,id:'p57-'+x.id,part:7,docs:r.docs})));
const part5=[...P5.map(x=>({...x,part:5})),...EXTRA,...(UNITS.find(x=>x.id==='contract')?.qs||[]).map((x,i)=>({...x,id:'scenario:contract:'+i,part:5}))];
const part6=(UNITS.find(x=>x.id==='notice')?.qs||[]).map((x,i)=>({...x,id:'scenario:notice:'+i,part:6,docs:UNITS.find(u=>u.id==='notice').docs}));
const part7=[...reading,...(UNITS.find(x=>x.id==='shipment')?.qs||[]).map((x,i)=>({...x,id:'scenario:shipment:'+i,part:7,docs:UNITS.find(u=>u.id==='shipment').docs}))];
export const BANK=[...part5,...part6,...part7];
const key='timed:toeic';
const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
export function timedState(log=studioLog()){const s=log[key];return s&&Array.isArray(s.ids)&&s.ids.length&&s.ids.every(id=>BANK.some(q=>q.id===id))?s:null;}
export function startTimed(mode,log=studioLog(),save=saveStudio,now=Date.now()){
 if(!['p5','reading'].includes(mode))return false;const list=mode==='p5'?shuffle(part5).slice(0,30):[...shuffle(part5).slice(0,15),...part6,...part7];
 return save(key,{kind:'timed-toeic',mode,ids:list.map(x=>x.id),answers:{},index:0,started:now,deadline:now+(mode==='p5'?15:30)*60000,done:false,run:now+'-'+Math.random().toString(36).slice(2,8)});
}
export function timedPick(index,choice,log=studioLog(),save=saveStudio,now=Date.now()){
 const s=timedState(log),q=BANK.find(q=>q.id===s?.ids[index]);if(!s||s.done||now>=s.deadline||index!==s.index||!q||!Number.isInteger(choice)||choice<0||choice>=q.options.length)return false;
 return save(key,{answers:{...s.answers,[index]:choice}});
}
export function timedMove(index,log=studioLog(),save=saveStudio,now=Date.now()){
 const s=timedState(log);return !!s&&!s.done&&now<s.deadline&&Number.isInteger(index)&&index>=0&&index<s.ids.length&&save(key,{index});
}
export function finishTimed(log=studioLog(),save=saveStudio,practice=savePractice,now=Date.now()){
 const s=timedState(log);if(!s||s.done)return false;
 let failed=0,correct=0;for(let i=0;i<s.ids.length;i++){const q=BANK.find(x=>x.id===s.ids[i]),answered=Object.hasOwn(s.answers,i),ok=answered&&s.answers[i]===q.answer;if(ok)correct++;if(answered&&!practice({id:'timed:'+s.run+':'+i,questionId:q.id,mode:'part'+q.part,skill:q.skill,correct:ok,hint:false,plays:0,at:new Date(now).toISOString()}))failed++;}
 return save(key,{done:true,correct,finished:now,recordFailures:failed})?(failed?'practice-failed':true):false;
}
const clock=t=>{t=Math.max(0,Math.ceil(t/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};
export function renderTimed(active=false,log=studioLog(),now=Date.now()){
 const s=timedState(log);
 if(!active||!s)return '<section class="card"><div class="eyebrow">TOEIC · TIMED READING LAB</div><h2>限時模擬訓練</h2><p>目前 '+BANK.length+' 道可抽取原創／既有題。這是縮短版閱讀訓練，非完整官方模考，不換算分數。</p><div class="row">'+(s?b('data-timed-resume',s.done?'查看上次結果':'接續限時作答','primary'):'')+b('data-timed-start="p5"','Part 5 · 30 題 / 15 分鐘','primary')+b('data-timed-start="reading"','Part 5–7 · 30 題 / 30 分鐘','primary')+'</div></section>';
 const q=BANK.find(x=>x.id===s.ids[s.index]),back=b('data-timed-exit','← 回多益中心');
 if(s.done)return back+'<section class="card"><h2>原始答對 '+s.correct+' / '+s.ids.length+'</h2><p>未答 '+(s.ids.length-Object.keys(s.answers).length)+' 題；不換算 TOEIC 分數。</p>'+s.ids.map((id,i)=>{const x=BANK.find(q=>q.id===id);return '<details class="academy-help"><summary>'+(s.answers[i]===x.answer?'✓':'✗')+' '+e(x.stem)+'</summary><p>你的答案：'+e(x.options[s.answers[i]]||'未作答')+'</p><p>正解：'+e(x.options[x.answer])+'</p><p>'+e(x.why)+'</p></details>';}).join('')+'</section>';
 return back+'<section class="card"><div class="row between"><h2>Part '+q.part+' · '+(s.index+1)+'/'+s.ids.length+'</h2><strong id="timedRemaining" aria-live="off">'+clock(s.deadline-now)+'</strong></div><p>已答 '+Object.keys(s.answers).length+' 題。倒數包含離開本頁的時間；交卷才顯示答案。</p>'+ (q.docs||[]).map(([n,t])=>'<article class="scenario-doc"><h3>'+e(n)+'</h3><p>'+e(t.replace(/\\n/g,'\n'))+'</p></article>').join('')+'<h3>'+e(q.stem)+'</h3><div class="stack">'+q.options.map((x,i)=>b('data-timed-pick="'+i+'" data-timed-index="'+s.index+'"',x,s.answers[s.index]===i?'selected':'skill-option')).join('')+'</div><div class="row mt-md">'+b('data-timed-move="'+(s.index-1)+'" '+(s.index===0?'disabled':''),'上一題')+b('data-timed-move="'+(s.index+1)+'" '+(s.index===s.ids.length-1?'disabled':''),'下一題')+b('data-timed-finish','交卷','primary')+'</div><div class="timed-grid">'+s.ids.map((_,i)=>b('data-timed-move="'+i+'"',String(i+1),i===s.index?'selected':Object.hasOwn(s.answers,i)?'answered':'')).join('')+'</div></section>';
}
