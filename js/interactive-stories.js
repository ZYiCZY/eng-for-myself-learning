// V4.0 / V4.1 — original interactive stories, stored in the existing studio/skill logs.
import { studioLog, saveStudio } from './studios.js?v=20261212-studios2';
import { savePractice } from './skill-lab.js?v=20261212-studios2';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const b=(attr,label,cls='')=>'<button type="button" class="btn '+cls+'" '+attr+'>'+esc(label)+'</button>';
const Q=(stem,options,answer,why,skill)=>({stem,options,answer,why,skill});
const E=(id,label,speaker,line,zh,clue,word)=>({id,label,speaker,line,zh,clue,word});
export const CASES=[
{id:'midnight',arc:'academy',title:'The Midnight Incident',zh:'午夜鐘塔事件',place:'鐘塔',art:'grammar-lab',topic:'過去完成式 · 時間線',intro:'午夜前，鐘塔的時鐘突然全部停止。Theo 說他早已離開，但他的說詞似乎有問題。你可以自由選擇先調查誰。',evidence:[
 E('theo','詢問 Theo','Theo','I had left the tower before the bell rang. I heard it from inside the tower, though.','鐘響前我就離開了鐘塔。不過我是在鐘塔裡聽見鐘聲的。','兩句說詞描述的位置互相矛盾。'),
 E('iris','詢問 Iris','Iris','I had already returned to the common room when the bell rang.','鐘響時，我早已回到公共休息室。','Iris 的返回先於鐘響。'),
 E('log','檢查出入紀錄','Gate ledger','Theo left at 11:30 p.m. and returned at 11:45 p.m. The bell rang at 11:50 p.m.','Theo 11:30 離開，11:45 返回，11:50 鐘響。','紀錄證實 Theo 返回過鐘塔。'),
 E('rowan','向教授請教','Professor Rowan','Had left tells us what happened earlier. It does not tell us whether somebody came back.','had left 說明哪件事情先發生，並不表示那個人沒有回來。','過去完成式：had + p.p.，標示較早事件。')
],qs:[
 Q('Which event happened first, according to the ledger?',['The bell rang.','Theo returned.','Theo left.','Iris heard the bell.'],2,'11:30 先於 11:45 與 11:50。Iris 聽見鐘聲的時間未單獨記錄。','time'),
 Q('Theo ____ the tower before he returned at 11:45.',['has left','had left','leaves','will leave'],1,'在另一件過去事件（returned）以前離開，用 had left。','time'),
 Q('Which conclusion is supported by all the evidence?',['Theo caused the clocks to stop.','Theo never returned to the tower.','Theo returned before the bell rang.','Iris stopped the clocks.'],2,'紀錄只證明 Theo 返回，不能證明他造成時鐘停止。','time')
],ending:'Iris: “So he left, returned, and somehow forgot the second half of his story.” Theo: “A minor editorial decision.” Rowan: “A rather important one.” 你已重建時間線，但時鐘停止的原因仍待調查。'},
{id:'missingpage',arc:'academy',title:'The Missing Page',zh:'消失的紀錄頁',place:'古籍院圖書館',art:'everyday-stories',topic:'間接問句 · 被動語態 · 推測',intro:'鐘塔調查後，Mira 發現維修紀錄缺少一頁。Theo 急著指控別人；Vale 教授要求先收集證據。',evidence:[
 E('mira','向 Mira 借原始紀錄','Mira','Could you tell me where the original ledger is?','你能告訴我原始紀錄在哪裡嗎？','間接問句使用 where + 主詞 + 動詞。'),
 E('page','檢查裝訂線','Archive note','The page was removed before the book was returned.','這頁是在書被歸還前移除的。','被動語態指出事件，沒有指出執行者。'),
 E('theo','追問 Theo 的猜測','Theo','The librarian might have removed it. I have no proof, obviously.','圖書館員可能移除了它。顯然我沒有證據。','might have + p.p. 是可能推測，不是事實。'),
 E('vale','核對教授的備份','Professor Vale','The page was removed for conservation; the signed receipt is right here.','這頁為了保存修護而被移除，簽收單就在這裡。','簽收單提供一個可核對的解釋。')
],qs:[
 Q('Could you tell me ____?',['where is the ledger','where the ledger is','where does the ledger be','where the ledger'],1,'間接問句用直述語序。','voice'),
 Q('The page ____ for conservation.',['was removed','removed by was','has removing','was remove'],0,'be + p.p. 形成被動語態。','voice'),
 Q('What does “might have removed” express?',['An established fact','A future promise','A possibility about the past','A present command'],2,'might have + p.p. 表示對過去的可能推測。','portrait')
],ending:'Vale 將簽收單交給你。Iris: “A perfectly ordinary explanation. How terribly disappointing.” Theo: “I was preparing a very impressive accusation.” 案件結束，你保留了原始證據。'},
{id:'freddyinvoice',arc:'lex',title:'Freddy’s Missing Millions',zh:'Freddy 消失的百萬帳款',place:'Freddy 的辦公室',art:'royal-delusion',topic:'discrepancy · liable · fabricate · breach',intro:'Freddy 的公司帳目突然少了一筆款項。他堅稱這只是「創意會計」。你受邀檢查發票、合約和證人說詞。',evidence:[
 E('invoice','比較兩張發票','Accountant','There is a discrepancy between the invoice and the bank statement.','發票與銀行對帳單之間存在差異。','discrepancy = a difference between things that should agree.','discrepancy'),
 E('contract','檢查合約','Solicitor','The company may be liable for the loss if it fails to comply with the agreement.','若公司未遵守協議，可能須對損失負法律責任。','liable for = legally responsible for something.','liable'),
 E('witness','詢問 Freddy','Freddy','I would never fabricate a receipt. I have a very creative printer.','我絕不會偽造收據。我只是有一台很有創意的印表機。','fabricate = invent false information; 說詞本身不是證據。','fabricate'),
 E('clause','查閱保密條款','Solicitor','Sharing the confidential figures would be a breach of the agreement.','分享機密數字將構成違反協議。','breach = an act of breaking an agreement or rule.','breach')
],qs:[
 Q('The amounts on two records do not match. There is a ____.',['beneficiary','discrepancy','revenue','incentive'],1,'discrepancy 表示本應相符的資料出現差異。','discrepancy'),
 Q('The firm is legally responsible for the damage. It is ____ for the damage.',['liable','confidential','substantial','exempt'],0,'liable for = legally responsible for。','liable'),
 Q('Making up a false receipt is to ____ a receipt.',['allocate','verify','fabricate','comply'],2,'fabricate = invent false information。','fabricate'),
 Q('A violation of a contract is a ____.',['deficit','clause','beneficiary','breach'],3,'breach of contract = violation of a contract。','breach')
],ending:'Freddy: “In my defence, the printer has always been rather ambitious.” The solicitor: “The printer is not a party to the contract, Frederick.” 你辨識了帳目差異與合約義務，但還不能只憑 Freddy 的玩笑認定他偽造文件。'},
{id:'freddymeeting',arc:'lex',title:'The Emergency Board Meeting',zh:'董事會緊急會議',place:'公司會議室',art:'royal-delusion',topic:'allocate · expenditure · revenue · deficit',intro:'上一個案件後，董事會要求 Freddy 解釋下季預算。Freddy 竟然提議買一座城堡。你必須從財務紀錄辨識收入與支出。',evidence:[
 E('budget','打開預算表','Accountant','We need to allocate more funds to essential services.','我們需要分配更多資金給必要服務。','allocate = assign resources for a particular purpose.','allocate'),
 E('cost','核對城堡支出','Freddy','Our expenditure on decorative fountains was entirely necessary.','我們花在裝飾噴泉上的支出絕對必要。','expenditure = money spent.','expenditure'),
 E('sales','檢視銷售數字','Director','Revenue from subscriptions has declined this quarter.','本季訂閱收入下降。','revenue = income generated by business activity.','revenue'),
 E('balance','計算預算差額','Accountant','Projected spending exceeds projected income, leaving a deficit.','預計支出超過預計收入，造成赤字。','deficit = the amount by which expenditure exceeds income, in this context.','deficit')
],qs:[
 Q('To assign funds for training is to ____ funds.',['revoke','allocate','fabricate','breach'],1,'allocate funds = 分配資金。','allocate'),
 Q('Money spent by a business is its ____.',['revenue','beneficiary','expenditure','clause'],2,'expenditure 是支出。','expenditure'),
 Q('Income generated from sales is ____.',['revenue','deficit','evidence','liability'],0,'revenue 是營收。','revenue'),
 Q('Spending exceeds income by £20,000. The budget has a ____.',['surplus','deficit','beneficiary','discount'],1,'deficit = 赤字；與 surplus（盈餘）相對。','deficit')
],ending:'董事會否決了城堡計畫。Freddy: “A castle would have boosted morale.” Accountant: “It would certainly have boosted expenditure.” 你幫公司釐清了四個財務概念。'}
];
// New academy cases use evidence citation before a conclusion can be submitted.
CASES.push(
{id:'moonlit',arc:'academy',title:'The Moonlit Experiment',zh:'月光魔藥實驗',place:'魔藥教室',art:'grammar-lab',topic:'條件句 · 反事實推論',intro:'鐘塔故障留下的銀色粉末出現在魔藥教室。Moss 教授要求克洛伊區分真正發生的事與假設。',evidence:[
 E('moss','查問 Moss 教授','Professor Moss','If the vial had been sealed, the powder would not have escaped.','如果瓶子當時封好了，粉末就不會漏出來。','第三類條件句談論過去反事實；單憑條件句不能證明是誰打開瓶子。'),
 E('seal','檢查封條','Hermione','The seal was intact at nine, but it was broken at ten.','九點時封條完整，十點時已破損。','封條在九點至十點之間破損。'),
 E('note','閱讀實驗筆記','Cassian','If the powder touches water, it turns silver.','如果粉末接觸水，它會變銀色。','零條件句描述一般規律。'),
 E('window','查看窗邊','Draco','There is a damp cloth beside the vial. It could have been used to clean a spill.','瓶旁有濕布，可能曾用於清理溢出物。','could have 表可能性，不代表已證實。')
],qs:[
 Q('If the vial ____ sealed, the powder would not have escaped.',['was','had been','has been','will be'],1,'過去反事實：if + had + p.p.，would have + p.p.。','condition'),
 Q('Which statement describes a general rule?',['The seal broke after nine.','The cloth was definitely used.','If the powder touches water, it turns silver.','Moss opened the vial.'],2,'零條件句表達一般規律。','condition'),
 Q('What can we establish from the evidence?',['Draco broke the seal.','The seal broke between nine and ten.','The cloth proves who spilled it.','The vial remained sealed.'],1,'封條觀察紀錄能確定時間範圍，不能確定行為人。','cross')
],citations:['moss','note','seal'],ending:'Moss: “A hypothesis is not a confession.” Draco: “A pity. I was hoping for something rather more dramatic.” 銀色粉末的反應已被確認，但仍需追查誰動了封條。'},
{id:'sealed-letter',arc:'academy',title:'The Sealed Letter',zh:'未寄出的密信',place:'古籍院檔案室',art:'everyday-stories',topic:'情態動詞 · 間接轉述 · 推論',intro:'一封提及鐘塔維修的密信在檔案室出現。西奧多和卡西安對它的來源有不同猜測。',evidence:[
 E('theodore','詢問西奧多','Theodore','The letter must have been written before the inspection. The date is printed on the envelope.','信一定是在檢查之前寫的，日期印在信封上。','must have 表強烈推論；仍需驗證日期是否代表寫信日期。'),
 E('register','比對郵件登記簿','Mail register','The envelope was prepared on Tuesday. The letter was inserted on Thursday.','信封週二準備，信件週四放入。','信封日期不能直接證明寫信時間。'),
 E('cassian','追問卡西安','Cassian','I heard someone say that the inspection had been postponed.','我聽到有人說檢查已被延期。','轉述內容不是獨立確認的事實。'),
 E('notice','閱讀官方公告','Professor Vale','The inspection took place on Friday, as scheduled.','檢查如期於週五進行。','公告與延期傳聞矛盾。')
],qs:[
 Q('Which phrase expresses a strong deduction about the past?',['must have been written','will be written','is being written','might write'],0,'must have + p.p. 表示對過去的強烈推論。','advanced'),
 Q('Which record shows that the envelope and letter have different dates?',['The official notice','The mail register','Cassian’s account','Theodore’s assumption'],1,'登記簿清楚分列週二和週四。','cross'),
 Q('Which conclusion is supported by the notice?',['The inspection was cancelled.','The letter was written on Tuesday.','The inspection took place on Friday.','Cassian wrote the letter.'],2,'公告確認檢查如期於週五進行。','cross')
],citations:['theodore','register','notice'],ending:'Vale: “We shall keep the letter, but we will not invent its author.” 克洛伊把郵件紀錄與公告整理進案件檔案，下一條線索指向鐘塔的維修安排。'},
{id:'clock-repair',arc:'academy',title:'The Clockmaker’s Alibi',zh:'鐘錶匠的不在場證明',place:'鐘塔維修室',art:'grammar-lab',topic:'過去完成式 · 讓步連接詞 · 跨篇證據',intro:'鐘塔維修室的兩份紀錄看似衝突。克洛伊必須釐清時間、位置與陳述的限制，而不是隨便指控任何人。',evidence:[
 E('repair','閱讀維修工單','Repair order','The clockmaker had finished the inspection by 11:20.','鐘錶匠在十一點二十分以前已完成檢查。','by 表不晚於某時點。'),
 E('access','核對門禁','Gate ledger','The clockmaker exited at 11:25. No later entry was recorded.','鐘錶匠十一點二十五分離開，之後未記錄進入。','沒有進入紀錄並不絕對證明未返回。'),
 E('ron','詢問羅恩','Ron','Although I saw someone near the tower, I couldn’t recognise their face.','雖然我看見有人在鐘塔附近，但沒認出臉。','although 引導讓步；無法辨認身分。'),
 E('rowan','查看測試報告','Professor Rowan','The clock stopped at 11:50 because its emergency relay failed during a scheduled test.','鐘在十一點五十分停止，因排定測試期間緊急繼電器故障。','測試報告提供可核實的機械故障解釋。')
],qs:[
 Q('The inspection ____ by 11:20, before the clockmaker exited.',['had been completed','has been completed','will be completing','is completed'],0,'過去完成式被動：had been + p.p.。','time'),
 Q('Which word signals contrast or concession in Ron’s statement?',['because','although','therefore','unless'],1,'although 表讓步；看見人不等於認出人。','links'),
 Q('Which evidence best explains why the clock stopped?',['Ron’s unidentified sighting','The exit record alone','The scheduled-test report','The envelope date'],2,'測試報告直接說明緊急繼電器故障。','cross')
],citations:['repair','ron','rowan'],ending:'Rowan: “At last, a conclusion supported by evidence.” Ron: “So no criminal mastermind?” Draco: “Tragic.” 鐘塔事件暫告一段落，克洛伊的調查報告獲教授認可。'}
);
const houses=[
{id:'astral',name:'Astral House 星辰院',art:'royal-delusion',desc:'時間線與敘事 · Iris 的公共休息室',topic:'time'},
{id:'archives',name:'Archives House 古籍院',art:'everyday-stories',desc:'證據與閱讀 · Mira 的圖書館',topic:'voice'},
{id:'alchemy',name:'Alchemy House 魔藥院',art:'game-arena',desc:'推測與條件 · Moss 的地下教室',topic:'condition'}
];
const key=id=>'interactive-case:'+id;
const profileKey='academy:player';
const fromLog=(id,log)=>log[key(id)]||{};
export function getCaseState(id,log=studioLog()){
 const c=CASES.find(x=>x.id===id);if(!c)return null;
 const old=fromLog(id,log);
 const seen=Array.isArray(old.seen)?[...new Set(old.seen.filter(x=>c.evidence.some(y=>y.id===x)))]:[];
 const solved=Array.isArray(old.solved)?[...new Set(old.solved.filter(x=>Number.isInteger(x)&&x>=0&&x<c.qs.length))]:[];
 return {seen,solved,last:old.last||'',feedback:old.feedback||null,attempts:Number.isSafeInteger(old.attempts)&&old.attempts>=0?old.attempts:0,done:seen.length===c.evidence.length&&solved.length===c.qs.length,wordSaved:Array.isArray(old.wordSaved)?old.wordSaved:[],citations:old.citations&&typeof old.citations==='object'?old.citations:{}};
}
export function caseAvailable(c,log=studioLog()){
 const series=CASES.filter(x=>x.arc===c.arc),index=series.indexOf(c);
 return index===0||getCaseState(series[index-1].id,log)?.done===true;
}
function persist(id,s,save=saveStudio){return save(key(id),{kind:'interactive-case',...s});}
export function investigate(id,clueId,log=studioLog(),save=saveStudio){
 const c=CASES.find(x=>x.id===id),s=getCaseState(id,log);
 if(!c||!caseAvailable(c,log)||!c.evidence.some(x=>x.id===clueId))return false;
 if(!s.seen.includes(clueId))s.seen.push(clueId);s.last=clueId;
 return persist(id,s,save);
}
export function citeCaseEvidence(id,index,clueId,log=studioLog(),save=saveStudio){
 const c=CASES.find(x=>x.id===id),s=getCaseState(id,log);if(!c||!s||!c.citations||!caseAvailable(c,log)||s.done||s.seen.length!==c.evidence.length||index!==c.qs.findIndex((_,i)=>!s.solved.includes(i))||!s.seen.includes(clueId))return false;
 s.citations={...s.citations,[index]:clueId};return persist(id,s,save);
}
export function answerCase(id,index,choice,log=studioLog(),save=saveStudio,practice=savePractice){
 const c=CASES.find(x=>x.id===id),s=getCaseState(id,log);
 if(!c||!caseAvailable(c,log)||s.done||s.seen.length!==c.evidence.length||!Number.isInteger(index)||index!==c.qs.findIndex((_,i)=>!s.solved.includes(i)))return false;
 const q=c.qs[index];if(!q||!Number.isInteger(choice)||choice<0||choice>=q.options.length)return false;
 if(c.citations&&!s.citations[index])return false;const evidenceCorrect=!c.citations||s.citations[index]===c.citations[index];const correct=choice===q.answer&&evidenceCorrect;s.attempts++;s.feedback={index,choice,correct,evidenceCorrect};if(correct)s.solved.push(index);
 s.done=s.solved.length===c.qs.length;
 const record={id:'interactive:'+id+':'+index+':'+Date.now()+':'+Math.random().toString(36).slice(2,8),questionId:'interactive:'+id+':'+index,mode:c.arc==='academy'?'academy-rpg':'story-vocab',skill:q.skill,correct,hint:false,plays:0,at:new Date().toISOString()};
 if(!persist(id,s,save))return false;
 return practice(record)?true:'practice-failed';
}
export function savePlayer(name,house,save=saveStudio){
 if(!houses.some(x=>x.id===house))return false;
 name=String(name??'').trim().slice(0,40)||'Cleo';
 return save(profileKey,{kind:'academy-player',name,house});
}
const hero=(img,k,t,p)=>'<section class="hero-card hero-poster learning-hero" style="--hero-img:url(./assets/posters/'+img+'.webp)"><div class="eyebrow">'+esc(k)+'</div><h1>'+esc(t)+'</h1><p>'+esc(p)+'</p></section>';
const back=arc=>b(arc==='lex'?'data-lex-mode="home"':'data-academy-mode="home"','← 返回大廳');
const sceneBtn=(id,arc,label,cls='')=>b('data-story-open="'+esc(id)+'" data-story-arc="'+arc+'"',label,cls);
export function renderStoryHub(arc='academy',log=studioLog()){
 const academy=arc==='academy',cases=CASES.filter(x=>x.arc===arc);
 return hero(academy?'grammar-lab':'royal-delusion',academy?'ASTERWICK · FIELD INVESTIGATIONS':'FREDDY · FINANCIAL DISASTERS',academy?'夜間調查局':'Freddy 的財務災難',academy?'自由探索、收集證據，再用文法釐清真相。':'先讀懂角色對話，再解決財務危機。')+back(arc)+'<section class="card"><p>每個案件可自由選擇調查順序；集齊線索才能提交推論。離開網頁後可以接續進度。答錯可重試，已通關的案件仍可閱讀。</p></section><div class="academy-grid">'+cases.map(c=>{const s=getCaseState(c.id,log),open=caseAvailable(c,log);return '<article class="academy-tile"><div class="academy-art" style="--lex-art:url(./assets/posters/'+c.art+'.webp)"></div><div class="academy-copy"><div class="eyebrow">'+esc(c.place)+'</div><h3>'+esc(c.zh)+'</h3><p>'+esc(c.title)+'</p><small>'+esc(c.topic)+'</small><p>'+s.seen.length+'/'+c.evidence.length+' 線索 · '+s.solved.length+'/'+c.qs.length+' 推論</p>'+(open?sceneBtn(c.id,arc,s.done?'重讀案件':s.seen.length?'繼續調查 →':'開始調查 →','primary'):b('disabled','完成前一案後解鎖'))+'</div></article>';}).join('')+'</div>';
}
export function renderStory(id,arc,log=studioLog()){
 const c=CASES.find(x=>x.id===id&&x.arc===arc);if(!c||!caseAvailable(c,log))return renderStoryHub(arc,log);
 const s=getCaseState(id,log),last=c.evidence.find(x=>x.id===s.last),i=c.qs.findIndex((_,i)=>!s.solved.includes(i)),q=c.qs[i],all=s.seen.length===c.evidence.length,fb=s.feedback,prev=fb&&c.qs[fb.index];
 const hub=b(arc==='lex'?'data-lex-mode="stories"':'data-academy-mode="stories"','← 案件選單');
 return hub+hero(c.art,c.place+' · CASE FILE',c.zh,c.title)+'<section class="card story-case"><p>'+esc(c.intro)+'</p><div class="story-status"><span>線索 '+s.seen.length+'/'+c.evidence.length+'</span><span>推論 '+s.solved.length+'/'+c.qs.length+'</span><span>'+ (s.done?'已結案':'調查中')+'</span></div><div class="journey-bar"><div style="height:100%;background:var(--brand);width:'+Math.round(100*(s.seen.length+s.solved.length)/(c.evidence.length+c.qs.length))+'%"></div></div><h2>你想先調查什麼？</h2><div class="story-evidence">'+c.evidence.map(x=>b('data-story-clue="'+x.id+'" data-story-id="'+c.id+'" '+(x.id===s.last?'aria-pressed="true"':'aria-pressed="false"'),(s.seen.includes(x.id)?'✓ ':'')+x.label,x.id===s.last?'selected':'')).join('')+'</div>'+(last?'<div class="story-dialogue"><div class="eyebrow">'+esc(last.speaker)+'</div><p class="story-line">'+esc(last.line)+'</p>'+b('data-speak="'+esc(last.line)+'"','聽角色台詞')+(last.word?b('data-story-collect="'+esc(last.id)+'" data-story-id="'+c.id+'"',log['story-word:'+c.id+':'+last.id]?'已收藏 · 再查看':'收藏這個詞 →','primary'):'')+'<details class="academy-help"><summary>中文翻譯與語言線索</summary><p>'+esc(last.zh)+'</p><p>'+esc(last.clue)+'</p></details></div>':'<p class="muted">選擇任一調查行動即可展開對話。</p>')+'<details class="academy-help"><summary>已取得的證據（'+s.seen.length+'）</summary>'+c.evidence.filter(x=>s.seen.includes(x.id)).map(x=>'<p><strong>'+esc(x.speaker)+'</strong>：'+esc(x.line)+'<br>'+esc(x.clue)+'</p>').join('')+'</details></section>'+
 (all?'<section class="card story-verdict" id="storyVerdict"><div class="eyebrow">DEDUCTION ROOM</div><h2>'+ (s.done?'案件結案':'提交你的推論')+'</h2>'+(prev?'<div role="status" class="callout '+(fb.correct?'ok':'bad')+'"><strong>'+(fb.correct?'推論成立':'再核對線索')+'</strong><p>'+esc(fb.evidenceCorrect===false?'選擇的證據不足以支持這個推論。請比較其他線索，再選擇答案。':prev.why)+'</p></div>':'')+(s.done?'<p class="story-line">'+esc(c.ending)+'</p>'+hub:q?'<h3>'+esc(q.stem)+'</h3>'+(c.citations?'<h4>先選擇能支持此題推論的證據</h4><div class="stack">'+c.evidence.map(x=>b('data-story-cite="'+esc(x.id)+'" data-story-id="'+esc(id)+'" data-story-question="'+i+'" aria-pressed="'+(s.citations[i]===x.id)+'"',x.speaker+' · '+x.label,s.citations[i]===x.id?'primary':'')).join('')+'</div><p class="small muted">答案與證據皆正確才算推論成立。</p>':'')+'<div class="stack">'+q.options.map((o,n)=>b('data-story-answer="'+n+'" data-story-question="'+i+'" data-story-id="'+id+'" '+(c.citations&&!s.citations[i]?'disabled':''),o,'skill-option')).join('')+'</div>':'')+'</section>':'<section class="card"><h2>推論室尚未開放</h2><p>再找 '+(c.evidence.length-s.seen.length)+' 個線索就可以提交推論。</p></section>');
}
export function renderCampusMap(log=studioLog(),status=[]){
 const p=log[profileKey]||{},h=houses.find(x=>x.id===p.house)||houses[0],name='Chloe Windsor',passed=status.filter(x=>x.done).length;
 return hero('grammar-lab','ASTERWICK · CAMPUS MAP','探索魔法學院','選擇宿舍、查看角色資料、自由前往教室或調查局。')+back('academy')+'<section class="card"><div class="eyebrow">STUDENT ID</div><h2>'+esc(name)+' · '+esc(h.name)+'</h2><p>正式課程 '+passed+'/'+status.length+' 章 · 調查案件 '+CASES.filter(x=>x.arc==='academy'&&getCaseState(x.id,log).done).length+'/'+CASES.filter(x=>x.arc==='academy').length+'</p><div class="row"><label>玩家姓名 <input class="field" id="academyPlayerName" readonly maxlength="40" value="'+esc(name)+'"></label><label>宿舍 <select class="field" id="academyPlayerHouse">'+houses.map(x=>'<option value="'+x.id+'" '+(x.id===h.id?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></label>'+b('data-story-profile','儲存學生檔案','primary')+'</div><p class="small muted">宿舍不影響通關；可隨時更換。本機記錄包含於裝置完整備份。</p></section><div class="campus-map"><div class="campus-map-center"><div class="eyebrow">ASTERWICK</div><h2>中央大廳</h2><p>選擇下一個目的地</p>'+b('data-academy-mode="home"','課程大廳')+'</div>'+houses.map(x=>'<article class="campus-map-room" style="--room-art:url(./assets/posters/'+x.art+'.webp)"><h3>'+esc(x.name)+'</h3><p>'+esc(x.desc)+'</p>'+b('data-academy-study="'+x.topic+'"','進入教室','primary')+'</article>').join('')+'<article class="campus-map-room" style="--room-art:url(./assets/posters/grammar-lab.webp)"><h3>鐘塔 · 調查局</h3><p>可自由調查證據與角色對話。</p>'+b('data-academy-mode="stories"','前往調查局','primary')+'</article></div><section class="card"><h2>其他目的地</h2><div class="row">'+b('data-academy-mode="campus"','教授與同學')+b('data-academy-mode="journal"','課程案件筆記')+b('data-nav="british"','英式英文俱樂部')+b('data-nav="game"','冒險者公會')+'</div></section>';
}
