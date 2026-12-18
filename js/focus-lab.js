// Original micro-lessons and transfer questions; no external service or new storage key.
const DAY=86400000;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const q=(stem,options,answer,why)=>({stem,options,answer,why});
const word=(id,title,ipa,en,zh,forms,coll,contrast,example,qs)=>({id,kind:'vocab',title,ipa,en,zh,forms,coll,contrast,example,qs});
const grammar=(id,title,rule,example,contrast,qs)=>({id,kind:'grammar',title,rule,example,contrast,qs});
export const FOCUS_TOPICS=[
word('discrepancy','discrepancy','/dɪˈskrepənsi/','a difference between things that should agree','差異、不一致（尤指數據或紀錄應一致卻不一致）','discrepancy (n.) → discrepant (adj.); -ancy 為名詞字尾','discrepancy between A and B; identify / resolve a discrepancy','difference 是一般差異；discrepancy 暗示兩份應吻合的資料有落差。','The auditor found a discrepancy between the invoice and the payment record.',[
 q('Freddy checks the ledger: the bank statement shows £800, but the invoice shows £880. There is a _____.',['beneficiary','discrepancy','permission','deadline'],1,'兩份應相符的紀錄出現 80 英鎊落差，故用 discrepancy。'),
 q('The survey totals do not match. The research team needs to _____ the discrepancy.',['resolve','borrow','attend','recruit'],0,'resolve a discrepancy = 釐清或處理不一致。'),
 q('Which sentence describes a discrepancy?',['We chose a different paint colour.','The meeting began at noon.','The two official reports give conflicting figures.','Both records show the same balance.'],2,'同一件事的正式紀錄互相矛盾，才是典型 discrepancy。'),
 q('The auditor reported the numbers were _____.',['discrepancy','discrepancies','discrepantly','discrepant'],3,'were 為連綴動詞，接形容詞 discrepant（不一致的）。')
]),
word('confidential','confidential','/ˌkɒnfɪˈdenʃəl/','intended to be kept private','機密的、須保密的','confidential (adj.) → confidentiality (n.); -ial / -ity','confidential information; strictly confidential; maintain confidentiality','confident = 有信心的；confidential = 須保密的。','The witness gave a confidential statement to the investigator.',[
 q('Mira keeps interview notes in a locked folder because they contain _____ information.',['confident','confidential','convenient','competitive'],1,'受保護的受訪資訊是 confidential，不是 confident。'),
 q('Participants were promised that the researchers would maintain _____.',['confidently','confidence','confidentiality','confidential'],2,'maintain confidentiality = 維護保密性；需用名詞。'),
 q('“This document is strictly confidential.” What does that imply?',['Do not share it without authorisation.','Everyone may read it.','The document is inaccurate.','The writer lacks confidence.'],0,'strictly confidential 明確限制未獲授權的分享。'),
 q('She felt _____ about her presentation after rehearsing it three times.',['confidential','confidentiality','confidence','confident'],3,'對報告有信心用 confident；不是表示秘密的 confidential。')
]),
word('liable','liable','/ˈlaɪəbl/','legally responsible; likely to do or experience something (liable to)','負有法律責任的；可能（易於）發生某事','liable (adj.) → liability (n.); -ity 名詞字尾','liable for damage; liable to break; legal liability','liable for = 對某事負責；liable to + 動詞 = 可能／容易；reliable = 可靠的。','The company may be liable for the damage. The old mechanism is liable to fail.',[
 q('Under the rental agreement, the tenant is liable _____ damage caused by negligence.',['to','with','for','at'],2,'liable for + 名詞：對損害負責。'),
 q('The old clock is liable to stop in cold weather. Here, “liable” means _____.',['legally guilty','likely','secret','expensive'],1,'liable to + 動詞表示可能／容易發生。'),
 q('The insurer reviewed the company’s legal _____.',['liability','liable','reliably','reliable'],0,'legal liability 是法律責任的名詞搭配。'),
 q('We need a _____ source whose figures we can trust.',['liable','liability','legally','reliable'],3,'reliable = 可靠的；liable 不表示可信賴。')
]),
word('verify','verify','/ˈverɪfaɪ/','check that something is true or correct','查證、核實','verify (v.) → verification (n.) → verifiable (adj.); -fy 表使成為某狀態','verify the identity / accuracy / details; independent verification','confirm 偏確認結果；verify 強調透過檢查或證據證實準確性（兩者可有重疊）。','Please verify the figures against the original receipt.',[
 q('Before publishing the article, Iris must _____ the figures against the original report.',['assume','invent','verify','dismiss'],2,'用原始報告核對數字是 verify。'),
 q('The claim needs independent _____ before the council accepts it.',['verified','verification','verifiable','verify'],1,'independent 後需名詞 verification。'),
 q('Which action best verifies an appointment time?',['Check the original booking confirmation.','Guess from memory.','Repeat a rumour.','Ignore the calendar.'],0,'查原始確認紀錄可核實時間。'),
 q('A statement supported by accessible records is _____.',['verify','verification','verifying','verifiable'],3,'verifiable = 可以核實的。')
]),
word('beneficiary','beneficiary','/ˌbenɪˈfɪʃəri/','a person or organisation that receives a benefit','受益人、受惠者','benefit (n./v.) → beneficial (adj.) → beneficiary (n.); 詞族共同與 benefit 意義相關','named beneficiary; beneficiary of a trust / programme','benefactor = 提供援助的人；beneficiary = 接受好處的人。','A scholarship fund names local students as its beneficiaries.',[
 q('A trust will pay money to the person named as its _____.',['benefactor','beneficiary','auditor','creditor'],1,'收取信託利益的人是 beneficiary。'),
 q('The charity’s mentoring scheme is _____ to first-year students.',['beneficiary','benefit','beneficial','benefactor'],2,'be beneficial to = 對……有益。'),
 q('A donor funds a scholarship; a student receives it. Who is the beneficiary?',['The student.','The donor.','The printer.','The event organiser.'],0,'接受獎學金利益的是學生；donor 提供資源。'),
 q('The two students receiving the awards are the main _____.',['beneficial','benefit','benefactor','beneficiaries'],3,'兩名受益者須用 beneficiary 的複數 beneficiaries。')
]),
word('transparency','transparency','/trænsˈpærənsi/','openness that makes actions or decisions easy to understand; the quality of being see-through','透明度、公開透明；物理上的透光性','transparent (adj.) → transparency (n.); trans- 表跨越／穿過，-ency 名詞字尾','financial transparency; improve transparency; transparent process','transparent 可指透明材料或公開清楚；translucent 是可透光但看不清細節。','Publishing the budget improves financial transparency.',[
 q('The council publishes its decisions and spending records to improve _____.',['secrecy','confusion','transparency','hesitation'],2,'公開決策和支出可提高 transparency。'),
 q('The rules are clear and accessible. The process is _____.',['transparent','transparency','translucently','transmit'],0,'描述流程的形容詞為 transparent。'),
 q('Which material is transparent rather than translucent?',['Frosted glass that blurs objects.','Clear glass through which text is readable.','Opaque cardboard.','Solid metal.'],1,'透明的透明玻璃可看清文字；translucent 僅透光。'),
 q('In “greater transparency in procurement”, transparency refers to _____.',['faster vehicles','cheaper screens','hidden records','openness about purchasing decisions'],3,'此處是制度運作的公開透明，不是物理透光。')
]),
word('address-polysemy','address','/əˈdres/ (v.), /əˈdres/ (n., UK)','to deal with a problem; to speak to someone; a location (noun)','處理問題；向某人致詞；地址','address (n./v.) → addressed (past); addressee (n., 收件人)','address a concern / issue; address an audience; postal address','address a problem = deal with a problem；solve 強調已找到解法，address 不保證解決。','Hermione addressed the committee’s concerns before the vote.',[
 q('The library introduced a new booking system to address overcrowding. Which phrase is closest to “address”?',['Deal with','Give directions to','Ignore','Write a letter to'],0,'此處是處理擁擠問題，不是地址或致詞。'),
 q('The headteacher will _____ the students at tomorrow’s assembly.',['resolve','address','deliver to','locate'],1,'address an audience = 向聽眾致詞。'),
 q('The parcel was returned because the postal _____ was incomplete.',['concern','solution','address','audience'],2,'postal address = 郵寄地址。'),
 q('The report addresses the issue but does not solve it. What is implied?',['The issue is solved.','The issue was not mentioned.','The report lists a location.','The report deals with the issue, but it remains unresolved.'],3,'address 不必然等同 solve。')
]),
word('issue-polysemy','issue','/ˈɪʃuː/','a matter or problem; an edition of a publication; to officially provide something','議題、問題；期刊的一期；正式發出','issue (n./v.) → issued (past); issuer (n.)','raise an issue; latest issue; issue a statement / ticket','issue 作名詞可為問題或出版期數；作動詞常指正式發放。','The ECU Times issued a correction in its latest issue.',[
 q('The editor published the latest issue on Friday. What is an issue here?',['A dispute','An edition','A receipt','An order'],1,'刊物的 issue 指一期。'),
 q('The council will issue a statement after the meeting. “Issue” means _____.',['officially release','withdraw','discuss privately','collect'],0,'issue a statement = 正式發布聲明。'),
 q('The team raised an issue about the survey design. Which is closest?',['They distributed a survey.','They bought a newspaper.','They brought up a concern.','They finished the report.'],2,'raise an issue = 提出議題或問題。'),
 q('The tickets were _____ online yesterday.',['issue','issues','issuing','issued'],3,'被動語態 were issued 表示票券已發放。')
]),
word('conduct-polysemy','conduct','/kənˈdʌkt/ (v.), /ˈkɒndʌkt/ (n.)','to carry out an activity; behaviour (noun); to lead or transmit','進行；行為；指揮或傳導','conduct (n./v.) → conducted (past); conductor (n.); misconduct (n., mis- 表錯誤)','conduct research / an interview; professional conduct; conduct electricity','carry out 常可替換研究語境的 conduct；conduct 作名詞時重音在第一音節。','The researchers conducted a survey on professional conduct.',[
 q('The students will conduct interviews with local residents. Which phrase is closest?',['Cancel interviews','Carry out interviews','Read interviews','Avoid interviews'],1,'conduct interviews = 進行訪談。'),
 q('The company has a code of professional _____.',['conduct','conducted','conducting','conducts'],0,'code of conduct = 行為準則，conduct 是名詞。'),
 q('Which word describes inappropriate professional behaviour?',['Conductor','Conducted','Misconduct','Conductivity'],2,'misconduct = 不當行為；mis- 表錯誤。'),
 q('Which sentence uses conduct to mean transmit?',['They conduct a survey.','She conducts an orchestra.','His conduct was exemplary.','Copper conducts electricity.'],3,'conduct electricity = 傳導電流。')
]),
word('assess-family','assess','/əˈses/','to judge the quality, value or importance of something','評估、判斷','assess (v.) → assessment (n., -ment) → reassess (v., re- 再次)','assess the risk / impact; carry out an assessment; reassess a decision','assess = evaluate；estimate 通常強調估算數量或價值；access 是存取或進入。','Annabeth reassessed the plan after new evidence emerged.',[
 q('Before reopening the cinema, the manager must _____ the safety risks.',['access','assess','assign','assist'],1,'assess the risks = 評估風險。'),
 q('A detailed _____ of the training programme is required.',['assessment','assess','assessed','assessing'],0,'冠詞與形容詞後接名詞 assessment。'),
 q('New evidence led the team to reassess its conclusions. “Reassess” means _____.',['Publish them unchanged','Hide them','Evaluate them again','Access them online'],2,'re- 表再次；reassess = 重新評估。'),
 q('Students can _____ the online library with their accounts.',['assess','assessment','reassess','access'],3,'access the library = 進入或存取圖書館，不是評估。')
]),
grammar('uncountable-time','不可數名詞 · time / evidence / advice','time 表時間量、evidence、advice 通常不可數；times 表次數或時代。much/little + 不可數；many/few + 可數複數。','We have little time but a few useful clues.','a piece of advice / evidence 可數化；three times = 三次。',[
 q('The detective has very _____ time to review the report.',['few','many','little','a few'],2,'time 此處指時間量（不可數），用 little。'),
 q('The supervisor offered _____ advice before the meeting.',['some','an','many','a few'],0,'advice 不可數，some 可以修飾。'),
 q('The witness visited the library three _____.',['time','times','timing','timely'],1,'三次使用可數的 times。'),
 q('We still need more _____ before making a decision.',['evidences','evidence pieces of','an evidence','evidence'],3,'evidence 一般不可數，more evidence 正確。')
]),
grammar('word-form','形容詞與副詞 · 詞性定位','先找被修飾的字：形容詞修飾名詞或放在連綴動詞後，副詞修飾動詞、形容詞或副詞。','The careful assistant checked the figures carefully.','feel/seem/appear 作連綴動詞時接形容詞；不要看到動詞就一律選副詞。',[
 q('The team reviewed the document _____.',['thorough','thoroughly','thoroughness','thorougher'],1,'修飾 reviewed 的方式，使用副詞 thoroughly。'),
 q('The new instructions seem _____.',['clearly','clearness','clear','clarify'],2,'seem 作連綴動詞，接形容詞 clear。'),
 q('We need a _____ explanation of the new policy.',['detailed','detailly','details','detailingly'],0,'修飾名詞 explanation 的形容詞是 detailed。'),
 q('Prices have risen _____ since last winter.',['significant','significance','signify','significantly'],3,'修飾 risen 的程度，用副詞 significantly。')
]),
grammar('connectors','連接副詞 · therefore / nevertheless','therefore 表因果；nevertheless / however 表轉折；although 接完整子句；despite 接名詞或 V-ing。','The evidence was limited; therefore, the council postponed its decision.','先判斷兩句的邏輯，再看標點或後面是否完整子句。',[
 q('The delivery was delayed; _____, we extended the deadline.',['nevertheless','therefore','although','despite'],1,'因為延遲所以延期，因果 therefore。'),
 q('The room was small; _____, it met all our needs.',['therefore','despite','nevertheless','because'],2,'空間小但仍符合需求，轉折 nevertheless。'),
 q('_____ the rain, the market stayed open.',['Despite','Although','Nevertheless','Because'],0,'the rain 為名詞片語，despite 可以接名詞。'),
 q('_____ the initial cost was high, the equipment saved money later.',['Despite','Therefore','During','Although'],3,'後接完整子句 the initial cost was high，用 although。')
]),
grammar('determiners','限定詞 · none / neither / either / each','neither = 兩者皆不；either = 兩者任一；each = 逐一；none = 沒有任何（可用於兩個以上或不限定數量）。','Neither of the two routes is open. Each visitor has a ticket.','正式測驗常考 each + 單數名詞／單數動詞，以及 either/neither 的兩者語境。',[
 q('Of the two doors, _____ is open. Both are locked.',['either','neither','each','every'],1,'兩扇門都鎖上，兩者都不開用 neither。'),
 q('You can take _____ of the two routes; both lead to the station.',['neither','none','either','every'],2,'兩條路任一條可走，用 either。'),
 q('_____ participant receives an individual survey code.',['Each','Many','All','Both'],0,'each + 單數可數名詞，接單數動詞 receives。'),
 q('We contacted five suppliers, but _____ replied.',['each','either','neither','none'],3,'五家都沒回覆，none 表無人回覆。')
]),
grammar('choice-wh','選擇與關係結構 · whichever / whatever','whichever 表在有限或已知選項中無論哪個；whatever 表無論什麼；whoever 表無論誰。','Choose whichever of these two dates suits you.','注意後面是否有明確的選項集合；which 作直接問句或關係詞，不等同 whichever。',[
 q('Choose _____ of the two seats you prefer.',['whoever','whatever','whichever','wherever'],2,'two seats 指明有限選項，whichever。'),
 q('_____ arrives first should open the windows.',['Whoever','Whichever','Whatever','Wherever'],0,'指任何先抵達的人，用 whoever。'),
 q('Bring _____ equipment you need; there is no fixed list.',['whoever','whatever','wherever','whichever of the two'],1,'無限定清單，whatever equipment 最自然。'),
 q('You may select _____ of the three designs best fits the brief.',['whoever','wherever','whomever','whichever'],3,'三個明確設計選項，用 whichever。')
]),
grammar('comparison','比較級與少量 · fewer / less / scarcely any','fewer + 可數複數；less + 不可數；比較級 + than；scarcely any 表幾乎沒有。','There were fewer errors but less time for corrections.','scarcely any 可接可數複數或不可數；不可再用 no 形成雙重否定。',[
 q('The revised report contains _____ mistakes than the first draft.',['less','fewer','least','fewest'],1,'mistakes 可數複數，有 than 的比較級用 fewer。'),
 q('This method requires _____ energy than the old one.',['fewer','fewest','less','least'],2,'energy 不可數，使用 less。'),
 q('There was scarcely _____ evidence of a fault.',['any','no','many','a few'],0,'scarcely any = 幾乎沒有；evidence 不可數。'),
 q('The new route is significantly _____ than the original route.',['short','shortest','more short than','shorter'],3,'short 的比較級 shorter，句中已有 than。')
])
].map(t=>({...t,qs:t.qs.map((item,i)=>({...item,id:'focus:'+t.id+':'+(i+1),topic:t.id}))}));
const forKind=kind=>FOCUS_TOPICS.filter(t=>t.kind===kind);
const mode=kind=>'focus-'+kind';
// Only match explicitly collected or authored source vocabulary. Never read other chapters.
export function focusTopicsForWords(words=[]){
 const keys=new Set(words.map(w=>String(w?.key||w?.word||'').trim().toLowerCase()).filter(Boolean));
 return forKind('vocab').filter(t=>keys.has(t.title.toLowerCase())).map(t=>t.id);
}
export function focusPlan(kind,history={},now=Date.now()){
 const map=new Map();
 for(const t of forKind(kind)){
  const valid=new Set(t.qs.map(q=>q.id));
  const rows=Object.values(history||{}).filter(r=>r&&r.mode===mode(kind)&&r.skill===t.id&&valid.has(r.questionId)&&typeof r.correct==='boolean'&&Number.isFinite(Date.parse(r.at))&&Date.parse(r.at)<=now).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
  let active=false,stage=0,due=0,used=[],seen=[],right=0;
  for(const r of rows){
   const at=Date.parse(r.at);
   if(!seen.includes(r.questionId))seen.push(r.questionId);
   if(r.correct)right++;
   if(!r.correct){active=true;stage=0;due=at+DAY;used=[r.questionId];}
   else if(active&&at>=due&&!r.hint&&!used.includes(r.questionId)){
    used.push(r.questionId);stage++;
    if(stage===3){active=false;due=0;}
    else due=at+[1,3,7][stage]*DAY;
   }
  }
  map.set(t.id,{status:active?(now>=due?'due':'waiting'):!rows.length?'new':stage===3?'completed':'practised',stage,due,used,seen,attempts:rows.length,right});
 }
 return map;
}
export function startFocus(kind,selection,history={},now=Date.now(),sourceTopics=[]){
 const sourceSet=new Set(Array.isArray(sourceTopics)?sourceTopics:[]);
 const plan=focusPlan(kind,history,now);
 const rank={due:0,new:1,waiting:2,practised:3,completed:4};
 const items=forKind(kind).filter(t=>selection==='source'?(kind==='vocab'&&sourceSet.has(t.id)):selection==='all'||(selection==='due'?plan.get(t.id).status==='due':['due','new'].includes(plan.get(t.id).status))).sort((a,b)=>rank[plan.get(a.id).status]-rank[plan.get(b.id).status]||plan.get(a.id).due-plan.get(b.id).due).map(t=>{
  const p=plan.get(t.id);
  const available=t.qs.filter(q=>!p.used.includes(q.id));
  return available.find(q=>!p.seen.includes(q.id))||available[0]||t.qs[0];
 });
 return {kind,selection,items,index:0,result:null,results:[],uid:'focus-'+now+'-'+Math.random().toString(36).slice(2,10)};
}
export function gradeFocus(s,choice,now=Date.now()){
 const q=s?.items[s.index];if(!q||s.result||!Number.isInteger(choice)||choice<0||choice>=q.options.length)return null;
 const record={id:s.uid+'-'+s.index,questionId:q.id,mode:mode(s.kind),skill:q.topic,correct:choice===q.answer,choice,answer:q.answer,stem:q.stem,options:q.options,why:q.why,hint:false,plays:0,at:new Date(now).toISOString()};
 s.result=record;s.results.push(record);return record;
}
export function advanceFocus(s){if(!s?.result)return false;s.index++;s.result=null;return true;}
const button=(attr,label,cl='')=>'<button type="button" class="btn '+cl+'" '+attr+'>'+e(label)+'</button>';
const name={vocab:'情境詞彙研究室',grammar:'文法弱點訓練室'};
const statuses={new:'尚未練習',due:'今日到期',waiting:'等待重測',practised:'已練習（未安排錯題重測）',completed:'完成三階段重測'};
function lesson(t){
 return t.kind==='vocab'?'<p class="small muted">'+e(t.ipa)+'</p><p><strong>'+e(t.en)+'</strong><br>'+e(t.zh)+'</p><p>詞族：'+e(t.forms)+'</p><p>搭配：'+e(t.coll)+'</p><p>易混詞：'+e(t.contrast)+'</p><p class="skill-document">'+e(t.example)+'</p>':'<p>'+e(t.rule)+'</p><p>辨析：'+e(t.contrast)+'</p><p class="skill-document">'+e(t.example)+'</p>';
}
export function renderFocus(kind,s,history={},now=Date.now()){
 const back=button(kind==='vocab'?'data-lex-mode="home"':'data-academy-mode="home"','← 返回'+(kind==='vocab'?'詞彙探索':'文法學院'));
 const home=button('data-focus-open="'+kind+'"','← 研究室大廳');
 const sourceBack=s?.selection==='source'?button('data-reading-return','← 返回原閱讀來源'):'';
 const top='<section class="card"><h1>'+e(name[kind])+'</h1><p>一次一題；答錯後，隔 1、3、7 日使用不同題目重新驗證。提前練習不會跳過排程。</p>'+(sourceBack?'<p class="small muted">本次使用閱讀來源詞庫相符的既有原創變形題，並非原文理解題。</p>'+sourceBack:back)+'</section>';
 const plan=focusPlan(kind,history,now),topics=forKind(kind);
 if(s?.kind===kind){
  const q=s.items[s.index],r=s.result;
  if(!q)return top+'<section class="card"><h2>本輪完成</h2><p>'+s.results.filter(x=>x.correct).length+' / '+s.results.length+' 答對。'+(s.results.some(x=>!x.correct)?'錯題已安排隔日重測；實際保存狀態以本機紀錄為準。':'')+'</p>'+home+'</section>';
  const t=topics.find(t=>t.id===q.topic);
  return top+'<section class="card">'+home+'<p class="small muted">'+(s.index+1)+' / '+s.items.length+'</p><h2>'+e(q.stem)+'</h2><div class="stack">'+q.options.map((o,i)=>button('data-focus-answer="'+i+'" '+(r?'disabled':''),(r&&i===q.answer?'✓ ':r&&i===r.choice?'✕ ':'')+o,'skill-option '+(r&&i===q.answer?'skill-correct':r&&i===r.choice?'skill-wrong':''))).join('')+'</div>'+(r?'<div class="callout '+(r.correct?'ok':'bad')+' mt-md"><strong>'+e(r.correct?'答對了':'正解：'+q.options[q.answer])+'</strong><p>'+e(q.why)+'</p></div><details class="card"><summary>查看詞義、規則及例句</summary>'+lesson(t)+'</details>'+button('data-focus-next',s.index+1===s.items.length?'查看結果':'下一題 →','primary'):'')+'</section>';
 }
 const counts={due:0,new:0,waiting:0,completed:0,practised:0};
 for(const p of plan.values())counts[p.status]++;
 return top+'<section class="card"><h2>我的練習排程</h2><p>'+counts.due+' 到期 · '+counts.new+' 新觀念 · '+counts.waiting+' 等待 · '+counts.completed+' 完成三階段重測</p><div class="row">'+button('data-focus-start="daily" '+(!(counts.due+counts.new)?'disabled':''),'今日練習（到期優先）','primary')+button('data-focus-start="due" '+(!counts.due?'disabled':''),'只做今日重測')+button('data-focus-start="all"','自由練習全部觀念')+'</div></section><div class="academy-grid">'+topics.map(t=>{const p=plan.get(t.id);return '<article class="card"><h3>'+e(t.title)+'</h3><p class="small muted">'+statuses[p.status]+(p.due?' · 重測 '+(p.stage+1)+'/3 · '+new Date(p.due).toLocaleDateString('zh-TW'):'')+(p.attempts?' · '+p.right+'/'+p.attempts+' 答對':'')+'</p><details><summary>課程筆記與例句</summary>'+lesson(t)+'</details></article>';}).join('')+'</div>';
}
