// Original Academy curriculum. All progress uses existing studio and practice logs.
import { studioLog, saveStudio } from './studios.js?v=20261213-stable1';
import { practiceHistory, savePractice } from './skill-lab.js?v=20261213-stable1';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
const Q=(stem,options,answer,why)=>({stem,options,answer,why});
export const CLASSES=[
{id:'parts',title:'The Letter with No Verb',zh:'沒有動詞的入學信',topic:'詞性與基本句型',teacher:'Professor Rowan',place:'星辰院宿舍',scene:'On your first night at Asterwick Academy, your roommate Iris finds a letter under her pillow. The letter is incomplete. Professor Rowan insists that every sentence needs a working verb.',rule:'先找主詞 S、動詞 V，再看受詞或補語。形容詞修飾名詞，副詞可修飾動詞。',example:'The quiet owl delivered the letter silently.',qs:[
 Q('The owl delivered the letter ____.',['silent','silently','silence','silencing'],1,'delivered 是動詞，需用副詞 silently 修飾動作方式。'),
 Q('Which word is the main verb in “The quiet owl delivered the letter”?',['quiet','owl','delivered','letter'],2,'quiet 是形容詞、owl 是主詞、letter 是受詞，delivered 才是主要動詞。'),
 Q('Iris felt ____ after reading the mysterious note.',['curious','curiously','curiosity','curiousness'],0,'felt 在此為連綴動詞（linking verb），後面應接形容詞 curious 當主詞補語。'),
 Q('The ____ of the envelope glowed in silver ink.',['seal','sealed','sealing','seals carefully'],0,'the ____ of 需要名詞當主詞，只有 seal（封蠟／印記）為名詞。')
],clue:'信上的署名是守夜人，但墨水帶著銀色光芒。'},
{id:'nouns',title:'The Inventory of Impossible Things',zh:'不可能的物品清單',topic:'冠詞、可數不可數與限定詞',teacher:'Professor Vale',place:'古籍院儲藏室',scene:'Theo opens the store cupboard. There are three keys, some dust and a suspicious amount of glitter. One key is missing from the inventory.',rule:'a/an 接單數可數名詞；many/few 接複數可數名詞；much/little 接不可數名詞。the 指特定已知物。',example:'There is little evidence, but there are a few clues.',qs:[
 Q('We found ____ evidence in the cupboard.',['a few','many','little','an'],2,'evidence 一般不可數，little evidence = 幾乎沒有證據。'),
 Q('Iris found ____ unusual key.',['a','an','many','much'],1,'unusual 以母音音素 /ʌ/ 開頭，故用 an。'),
 Q('Only ____ students have access to the archive room.',['much','a little','a few','an'],2,'students 為複數可數名詞，需搭配 a few。'),
 Q('Could you give me ____ advice about this inventory?',['an','many','some','a few'],2,'advice 是不可數名詞，不能用 an、many 或 a few，應用 some。')
],clue:'失物清單上有一枚藍色鑰匙，登記人是圖書館助理。'},
{id:'time',title:'The Clock That Lied',zh:'說謊的鐘',topic:'時態與過去完成式',teacher:'Professor Rowan',place:'鐘塔',scene:'The clock stopped at eight. Iris says, “When I arrived, Theo had left.” Theo says, “I left after Iris arrived.” The gate log confirms Iris is telling the truth. You must establish the order of events.',rule:'Past perfect: had + p.p. 表示比另一個過去時間點更早完成的事。不是所有過去事件都需要過去完成式。',example:'When Iris arrived, Theo had already left.',qs:[
 Q('Which event happened first in “When I arrived, Theo had left”?',['Iris arrived','Theo left','Both at the same instant','The sentence does not tell us'],1,'had left 表示比 arrived 更早完成的動作，所以 Theo 先離開。'),
 Q('By the time the bell rang, someone ____ the key.',['has taken','takes','had taken','will take'],2,'by the time + 過去式，表示在該過去時點前已先完成的事，用 had taken。'),
 Q('Theo ____ after Iris arrived, according to his own claim.',['left','had leave','leaving','has leave'],0,'after 已明確表達先後順序，直接用簡單過去式 left。'),
 Q('Iris realised she ____ her lantern in the dormitory.',['leaves','had left','is leaving','has leave'],1,'忘記提燈發生在 realised（過去）之前，故用過去完成式 had left。')
],clue:'Theo 的陳述與已核實的時間順序矛盾；還不能因此認定他偷了鑰匙。'},
{id:'agreement',title:'The Council of Owls',zh:'貓頭鷹議會',topic:'主動詞一致與助動詞',teacher:'Professor Vale',place:'魔藥院大廳',scene:'The council receives two contradictory reports. Each of the witnesses must sign a statement. Professor Vale suspects the wrong subject has been used in a forged report.',rule:'each of + 複數名詞，正式用法的動詞為單數；助動詞 does 後面用原形動詞。',example:'Each of the witnesses has a different account.',qs:[
 Q('Each of the reports ____ a signature.',['have','has','having','are'],1,'each 為單數主詞，即使後面有 of the reports，動詞仍用單數 has。'),
 Q('Does Theo ____ the key?',['has','having','have','had'],2,'助動詞 does 後面一律接原形動詞 have。'),
 Q('The box of old keys ____ locked in the tower.',['were','are','was','have'],2,'真正的主詞是單數 The box，而非介系詞片語裡的 keys，故用 was。'),
 Q('Neither of the two statements ____ completely accurate.',['are','seem','is','were'],2,'正式文法中 neither of + 複數名詞搭配單數動詞 is。')
],clue:'偽造報告沒有真正的簽名。'},
{id:'verbals',title:'The Potion Nobody Meant to Drink',zh:'沒人想喝的魔藥',topic:'動名詞、不定詞、比較級',teacher:'Professor Moss',place:'魔藥教室',scene:'Moss warns students to avoid touching a glowing bottle. Theo remembers locking the cupboard but forgets to return the spare key. Iris claims the new potion is safer than the old one.',rule:'avoid + V-ing；decide + to V；remember doing 是記得做過，remember to do 是記得要做。比較級 + than。',example:'Theo remembered locking the cupboard.',qs:[
 Q('Avoid ____ the glowing bottle.',['touch','to touch','touching','touched'],2,'avoid 後面固定接動名詞 V-ing。'),
 Q('“I forgot to return the key” means ____.',['I returned it and forgot the event','I failed to return it','I never had a key','I returned two keys'],1,'forget to do = 忘了要做某事（最後沒做到）。'),
 Q('This potion is ____ than the old one.',['safe','safest','more safe than','safer'],3,'單音節形容詞 safe 的比較級為 safer，句中已有 than。'),
 Q('Iris decided ____ the label before opening the jar.',['checking','check','to check','checked'],2,'decide 後面固定接不定詞 to + V。')
],clue:'Theo 承認沒歸還備用鑰匙，卻不代表他使用了它。'},
{id:'links',title:'A Banquet Despite Everything',zh:'不顧一切的宴會',topic:'介系詞、連接詞與關係子句',teacher:'Professor Rowan',place:'學院餐廳',scene:'Despite the missing key, the headmaster insists on holding a banquet. Iris receives a note from a student who works in the library.',rule:'despite + 名詞/V-ing；although + 子句；however 是連接副詞。who 指人；which 指物。',example:'Although the key was missing, the banquet continued.',qs:[
 Q('____ losing the key, the librarian remained calm.',['Although','Despite','However','Because'],1,'losing 是動名詞片語而非完整子句，需用介系詞 Despite。'),
 Q('The student ____ found the note lives in Archives House.',['which','who','where','when'],1,'先行詞 student 是人且在關係子句中當主詞，用 who。'),
 Q('____ the hall was crowded, Iris noticed a figure near the door.',['Despite','Although','However','During'],1,'the hall was crowded 是完整子句，應選連接詞 Although。'),
 Q('The corridor ____ the lantern hung was unusually dark.',['who','which','where','whose'],2,'先行詞 corridor 表地點且子句完整，需用關係副詞 where。')
],clue:'圖書館學生 Mira 看見一個身披灰袍的人。'},
{id:'voice',title:'The Door Nobody Opened',zh:'沒人開過的門',topic:'被動語態、名詞子句、間接問句',teacher:'Professor Vale',place:'禁書區入口',scene:'The door was opened at midnight. The report does not identify the person. Mira asks whether the lock was damaged. The inspector wants to know when the door opened.',rule:'被動 be + p.p. 不必指出施事者；間接問句用 wh + S + V，不倒裝。',example:'Could you tell me when the door opened?',qs:[
 Q('The door ____ at midnight.',['was opened','opened by was','has opening','was open by'],0,'門是被打開的，過去簡單被動語態為 was opened。'),
 Q('Could you tell me ____?',['when did the door open','when the door opened','when opened the door','when does open the door'],1,'間接問句維持「疑問詞 + 主詞 + 動詞」的直述語序。'),
 Q('Mira asked ____ the seal had been broken.',['that','whether','what','which'],1,'表示「是否」的名詞子句用 whether（或 if）。'),
 Q('The original ledger ____ in the vault for decades.',['kept','has kept','has been kept','is keeping'],2,'帳冊是「被保存」，現在完成被動用 has been kept。')
],clue:'門確實被打開，但報告沒有說誰開的。'},
{id:'condition',title:'The Spell That Might Have Failed',zh:'可能失效的魔咒',topic:'分詞構句與假設語氣',teacher:'Professor Moss',place:'地下實驗室',scene:'Examining the lock, Mira discovers silver dust. If the protection spell had worked, the door would not have opened. The team considers whether the spell was disabled remotely.',rule:'分詞構句的隱含主詞通常與主句一致。過去反事實：If + had p.p., would have p.p.；不等於直接證明原因。',example:'If the spell had worked, the door would have remained closed.',qs:[
 Q('If the spell ____ worked, the door would have stayed shut.',['has','had','will have','would'],1,'與過去事實相反的條件句，if 子句用過去完成式 had + p.p.。'),
 Q('Examining the lock, ____ found silver dust.',['the dust','the door','Mira','the night'],2,'Examining 的執行者是人，主句主詞必須是 Mira 才不會變成懸垂分詞。'),
 Q('____ from a distance, the silver dust looked like ordinary chalk.',['Seeing','Seen','To see','Having saw'],1,'銀粉是「被看見」，分詞構句用過去分詞 Seen。'),
 Q('If Theo had returned the spare key, the council ____ suspected him.',['would not','will not have','would not have','had not'],2,'過去反事實主句結構為 would (not) have + p.p.。')
],clue:'銀粉來自失效的保護咒，不必然來自犯人。'},
{id:'advanced',title:'The Truth in the Margin',zh:'寫在頁邊的真相',topic:'倒裝、強調與長難句',teacher:'Professor Rowan',place:'校長室',scene:'Not until the original ledger is found does the mystery become clear. It was the maintenance charm that had moved the key. The supposed signature was an automatic copying error.',rule:'Not until 放句首時，主句部分倒裝；It is/was ... that ... 強調成分。',example:'Not until the ledger was found did we understand the error.',qs:[
 Q('Not until midnight ____ the truth.',['we discovered','did we discover','we did discovered','discovered we did'],1,'否定副詞片語 Not until 置於句首，主句需部分倒裝（did + S + V）。'),
 Q('It was the maintenance charm that moved the key. What is emphasised?',['The key','The time','The maintenance charm','The location'],2,'It was X that ... 分裂句強調夾在中間的 X（the maintenance charm）。'),
 Q('Rarely ____ such a peculiar copying error.',['the council has seen','has the council seen','seen has the council','the council saw'],1,'否定意義副詞 Rarely 放句首，助動詞 has 需移到主詞前。'),
 Q('Only after checking the margin notes ____ the mistake.',['did Iris notice','Iris noticed','noticed Iris','was Iris notice'],0,'Only after ... 放句首修飾全句時，主句需倒裝為 did Iris notice。')
],clue:'原來鑰匙是被維護魔咒移走的。Theo 的錯誤證詞需要更正，但不是偷竊證據。'},
{id:'exam',title:'The Trial of the Silver Key',zh:'銀色鑰匙終章',topic:'考試綜合應用',teacher:'Academy Council',place:'審議大廳',scene:'The council asks you to submit a final report. Explain the sequence, distinguish evidence from claims, and make a polite recommendation. All the earlier clues matter.',rule:'綜合：先辨識句型，確認時間順序與證據，再選合適連接詞及字彙。',example:'Although the key had been moved, there was no evidence of theft.',qs:[
 Q('By the time the council met, the key ____ recovered.',['had been','has being','was have','would be have'],0,'會議召開前鑰匙已被尋回，用過去完成被動 had been recovered。'),
 Q('The evidence was limited; ____, the council withheld its judgement.',['despite','although','therefore','whereas'],2,'分號後需用連接副詞 therefore 表因果結果。'),
 Q('Which request is most appropriate in a formal report?',['Give me the log now.','Could you provide the original log?','Fancy a cuppa?','The log is useless.'],1,'正式報告應使用委婉且專業的 Could you provide...?'),
 Q('____ the confusion, no student was found responsible for theft.',['Although','Because','Despite','Unless'],2,'the confusion 是名詞片語，表讓步應使用介系詞 Despite。')
],clue:'案件結束：以語言釐清真相，而不是靠猜測定罪。'}
];

CLASSES.push(
{id:'mirror',title:'The Mirror That Repeated Tomorrow',zh:'預告明天的鏡子',topic:'未來式、未來完成式與時間子句',teacher:'Professor Rowan',place:'星辰院公共休息室',scene:'A week after the silver key inquiry, Iris finds a mirror that predicts the next evening. “By nine tomorrow, the caretaker will have sealed the east wing,” it says. Theo wants to enter before the seal is placed. Mira reminds him that a prediction is not proof.',rule:'will have + p.p. 表示在未來某時點前完成。when / before / as soon as 引導未來時間副詞子句時，通常用現在式，不用 will。',example:'By nine tomorrow, the caretaker will have sealed the east wing. We will leave before the caretaker arrives.',qs:[Q('By nine tomorrow, the caretaker ____ the east wing.',['seals yesterday','will have sealed','has sealed yesterday','will sealing'],1,'未來某個時間點前完成：will have sealed。'),Q('We will leave as soon as the caretaker ____.',['will arrive','arrives','arriving','would arrived'],1,'未來時間副詞子句 as soon as 後使用現在式。'),Q('What does the mirror claim?',['The wing was sealed last night.','The sealing will be complete by nine tomorrow.','Theo has sealed the wing.','The mirror has proved who did it.'],1,'by nine tomorrow 是未來期限；鏡子的預言尚未核實。')],clue:'鏡子預告東翼將封閉，但它的來源仍未確認。'},
{id:'portrait',title:'The Portrait with Two Stories',zh:'兩套說詞的肖像',topic:'情態動詞推測、轉述與證據強度',teacher:'Professor Vale',place:'古籍院畫廊',scene:'The portrait claims it saw Mira carrying a mirror. Iris has a signed library receipt from the same time. “The portrait might have mistaken someone else for her,” says Theo. Vale asks you to distinguish a possible explanation from a certainty.',rule:'might/may have + p.p. 表示對過去的可能推測；must have + p.p. 表示有強烈依據的推論，不是已證實事實；cannot have + p.p. 表示強烈否定推測。',example:'The portrait might have mistaken someone else for Mira.',qs:[Q('We are not certain, but the portrait ____ mistaken someone for Mira.',['must to have','might have','might has','should having'],1,'不確定的過去推測：might have + p.p.。'),Q('Which sentence expresses the strongest positive inference?',['She might have left.','She could have left.','She must have left.','She may have left.'],2,'must have 表示說話者有較強的推論依據，但仍不是直接證明。'),Q('Vale said, “I am checking the receipt.” Which is a natural past-tense report?',['Vale said he was checking the receipt.','Vale said was he checking the receipt.','Vale said he checking the receipt.','Vale said he checks yesterday the receipt.'],0,'轉述過去的發言可用 was checking；保持主詞在動詞前。')],clue:'畫像認錯人的可能性不能排除；收據顯示 Mira 當時在圖書館。'},
{id:'eastwing',title:'The East Wing at Nine',zh:'九點鐘的東翼',topic:'讓步、推論與複合長句',teacher:'Professor Moss',place:'東翼觀測室',scene:'The group reaches the east wing at eight. The caretaker explains that the mirror is a training device which repeats scheduled maintenance notices. Although the portrait sounded confident, its view was blocked by a curtain. Rowan asks you to write the final report without exaggerating the evidence.',rule:'although + 子句；despite + 名詞或 V-ing。which 可引導補充說明的關係子句；therefore 表示有依據的結果。',example:'Although the portrait sounded confident, its view was blocked.',qs:[Q('____ its confident tone, the portrait could not identify the visitor.',['Although','Despite','Because','Even though'],1,'its confident tone 是名詞片語，despite 可接。'),Q('The mirror, ____ repeats maintenance notices, was a training device.',['who','where','which','what'],2,'which 指物並引導非限定關係子句。'),Q('Which conclusion is supported by the scene?',['Mira stole the mirror.','The portrait never makes mistakes.','The mirror repeated a scheduled notice.','The caretaker intended to deceive everyone.'],2,'管理員說明鏡子是重播維護通知的訓練裝置；其他推斷無直接依據。')],clue:'東翼事件結案：預言只是維護通知；自信的證人也可能受限於視野。'}
);
const CAMPUS=[
{title:'Professor Rowan',role:'句構與時態教授',place:'鐘塔教室',img:'grammar-lab',line:'“A timeline is worth a thousand excuses.”',zh:'一條時間線勝過一千個藉口。',topic:'time'},
{title:'Professor Vale',role:'證據與語法規則教授',place:'古籍院',img:'the-experiment',line:'“An assertion is not evidence.”',zh:'主張不等於證據。',topic:'agreement'},
{title:'Professor Moss',role:'魔藥與假設語氣教授',place:'地下實驗室',img:'game-arena',line:'“If you had read the instructions, we would still have a ceiling.”',zh:'如果你當初有讀說明，我們現在還會有天花板。',topic:'condition'},
{title:'Iris',role:'室友 · 星辰院',place:'星辰院公共休息室',img:'royal-delusion',line:'“I had finished my homework before the owl exploded. Mostly.”',zh:'貓頭鷹爆炸之前我就寫完功課了。大概吧。',topic:'time'},
{title:'Theo',role:'室友 · 魔藥院',place:'魔藥教室',img:'game-arena',line:'“I remember locking the door. Returning the key is another matter.”',zh:'我記得鎖門。至於還鑰匙又是另一回事。',topic:'verbals'},
{title:'Mira',role:'圖書館學生 · 古籍院',place:'禁書區',img:'everyday-stories',line:'“Could you tell me where the original record is?”',zh:'你能告訴我原始紀錄在哪裡嗎？',topic:'voice'}
];
const HOUSES=[
['星辰院 · Astral House','royal-delusion','時態、順序與敘事','time'],
['古籍院 · Archives House','everyday-stories','精準閱讀、關係子句與證據','links'],
['魔藥院 · Alchemy House','game-arena','動詞搭配、假設語氣與推理','condition']
];
function renderCampus(back){
 return back+'<section class="card"><div class="eyebrow">CAMPUS DIRECTORY</div><h2>認識你的教授、同學與宿舍</h2><p>每個人的說話方式都藏著文法。可在不解鎖或暴露主線答案的情況下練習。</p></section><div class="academy-grid academy-campus">'+CAMPUS.map(c=>'<article class="academy-tile"><div class="academy-art" style="--lex-art:url(./assets/posters/'+c.img+'.webp)"></div><div class="academy-copy"><small>'+e(c.role)+' · '+e(c.place)+'</small><h3>'+e(c.title)+'</h3><p class="academy-dialogue">'+e(c.line)+'</p><p>'+e(c.zh)+'</p>'+btn('data-speak="'+e(c.line)+'"','聽台詞')+btn('data-academy-study="'+c.topic+'"','和角色練習 →','primary')+'</div></article>').join('')+'</div><h2>三大宿舍</h2><div class="academy-grid academy-campus">'+HOUSES.map(([name,img,desc,topic])=>'<article class="academy-tile"><div class="academy-art" style="--lex-art:url(./assets/posters/'+img+'.webp)"></div><div class="academy-copy"><h3>'+e(name)+'</h3><p>'+e(desc)+'</p>'+btn('data-academy-study="'+topic+'"','進入練習室','primary')+'</div></article>').join('')+'</div>';
}
function renderClueJournal(back){
 const completed=academyStatus().filter(c=>c.done);
 return back+'<section class="card"><div class="eyebrow">PRIVATE CASE FILE</div><h2>我的案件筆記</h2><p>已通關 '+completed.length+' / '+CLASSES.length+' 章。只顯示已解鎖的線索，未完成章節不劇透。</p>'+(completed.length?'<ol class="academy-journal">'+completed.map(c=>'<li><strong>'+e(c.zh)+'</strong><p>'+e(c.clue)+'</p>'+btn('data-academy-study="'+c.id+'"','複習文法')+'</li>').join('')+'</ol>':'<p>尚無線索。完成第一章就能開始建立案件筆記。</p>')+'</section>';
}

export const COLLECTIONS=[
['finance','Freddy’s Financial Disaster','商業、法律與財務','royal-delusion',l=>/^TG-/.test(l.episode)],
['science','The Scientist’s Secret','研究、心理與學術','the-experiment',l=>/^EXP-/.test(l.episode)],
['british','The British Survival Kit','英式生活與自然口語','everyday-stories',l=>/^BRIT-|^STORY-/.test(l.episode)],
['magic','The Magical Archives','學院奇幻故事與私人小說生字','game-arena',l=>/^AST-/.test(l.episode)],
['tech','The Future of Technology','外刊、科技與跨領域','press-editorial',l=>/^LAB-|^PRESS-/.test(l.episode)]
];
export function collectionWords(store,id){
 const c=COLLECTIONS.find(x=>x[0]===id),ids=new Set(c?store.getCurriculum().lessons.filter(c[4]).map(l=>l.id):[]);
 return store.getMasterVocabulary().filter(w=>id==='all'||id==='magic'&&w.isNovel||c&&w.sources.some(s=>ids.has(s.lessonId)));
}
export function startDeck(store,id){
 const words=collectionWords(store,id),now=Date.now(),rank=w=>w.state.seen&&w.state.dueAt<=now?3:w.state.seen&&w.state.level===0?2:!w.state.seen?1:0;
 return {id,rated:{},words:shuffle(words).sort((a,b)=>rank(b)-rank(a)).slice(0,40).map(w=>w.key),index:0,flip:false};
}
const hero=(img,k,t,p)=>'<section class="hero-card hero-poster learning-hero" style="--hero-img:url(./assets/posters/'+img+'.webp)"><div class="eyebrow">'+k+'</div><h1>'+t+'</h1><p>'+p+'</p></section>';
const btn=(attr,label,cl='')=>'<button type="button" class="btn '+cl+'" '+attr+'>'+label+'</button>';
function maskWordInExample(text,w){
 const forms=[w.word,...(w.forms||[])].filter(Boolean).sort((a,b)=>b.length-a.length);
 if(!forms.length)return text;
 const re=new RegExp('\\b('+forms.map(f=>f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\b','gi');
 return String(text||'').replace(re,'______');
}
const RATE_LABELS=['不熟 · 本輪重測','認得 · 明天','熟悉 · 3天後','會使用 · 7天後'];
export function renderLexicon(store,ui,library){
 const s=ui.lexDeck,mode=ui.lexMode||'home',top=hero('royal-delusion','THE LEXICON · FIELD GUIDE','詞彙探索世界','從故事發現詞彙，用主動回想和遊戲記住它。');
 const back=btn('data-lex-mode="home"','← 返回探索大廳');
 const undo=s?.undo?btn('data-lex-undo','↶ 復原上次評分','sm'):'';
 if(mode==='library')return back+library();
 if(mode==='deck'&&s){
 const w=store.getMasterVocabulary().find(w=>w.key===s.words[s.index]);
 if(!w)return top+'<section class="card"><h2>本輪探索完成</h2><p>本輪共 '+s.words.length+' 張詞卡，已評定 '+(s.id==='daily'?Object.keys(s.slotRatings).length:Object.keys(s.rated).length)+' 張；熟練度只依實際自評更新。</p>'+undo+back+'</section>';
 const rawScene=w.examples?.[0]?.text||w.example||'本詞尚無情境例句。';
 const displayScene=s.flip?rawScene:maskWordInExample(rawScene,w);
 const image=COLLECTIONS.find(c=>c[0]===s.id)?.[3]||'royal-delusion';
 const isRated=Object.hasOwn(s.id==='daily'?s.slotRatings:s.rated,s.id==='daily'?s.index:w.key);
 const chosenRate=s.id==='daily'?s.slotRatings[s.index]:s.rated[w.key];
 return back+undo+'<section class="card lex-card"><div class="lex-art" style="--lex-art:url(./assets/posters/'+image+'.webp)"><span>'+e(w.sources[0]?.label||'私人收藏')+'</span><span>'+ (s.index+1)+' / '+s.words.length+(s.id==='daily'&&s.retry?.includes(w.key)&&s.words.lastIndexOf(w.key)===s.index?' · 本輪重測':'')+'</span></div><div class="lex-content"><div class="eyebrow">DISCOVER · '+e(w.pos)+'</div><h1>'+e(w.word)+'</h1>'+(w.ipa?'<p class="small muted" style="margin:-4px 0 8px">'+e(w.ipa)+'</p>':'')+'<p class="lex-example">'+e(displayScene)+'</p><div class="row">'+btn('data-speak="'+e(w.word)+'" data-speak-accent="en-GB"','🇬🇧 英式')+btn('data-speak="'+e(w.word)+'" data-speak-accent="en-US"','🇺🇸 美式')+(s.flip&&rawScene&&rawScene!=='本詞尚無情境例句。'?btn('data-speak="'+e(rawScene)+'"','🔊 聽例句'):'')+'</div>'+(s.flip?'<div class="lex-definition"><h2>'+e(w.en||'尚無英英解釋')+'</h2><p>'+e(w.zh||'尚無中文釋義')+'</p><p>'+e(w.coll||'')+'</p><small>'+e((w.forms||[]).join(' · '))+'</small></div><p class="small muted" style="margin:8px 0 6px">評定熟練度（決定下次複習日）：</p><div class="row">'+RATE_LABELS.map((t,i)=>btn('data-lex-rate="'+i+'" '+(isRated?'disabled':''),t,chosenRate===i?'selected':'')).join('')+'</div>':'<div class="mt-md">'+btn('data-lex-flip','翻開詞卡查看釋義','primary')+'</div>')+'<div class="row mt-md">'+btn('data-lex-move="-1" '+(!s.index?'disabled':''),'上一張')+btn('data-lex-move="1" '+(!s.flip?'disabled':''),'下一張 →',s.flip?'primary':'')+(!s.flip?btn('data-lex-move="1"','略過此張','ghost sm'):'')+'</div></div></section>';
 }
 return top+'<section class="card"><div class="eyebrow">CHOOSE YOUR ADVENTURE</div><h2>詞彙學習 · 選擇方式</h2><div class="row">'+btn('data-daily-deck','新詞＋到期詞混合學習','primary')+btn('data-lex-deck="all"','探索收藏（最多 40 詞）','primary')+btn('data-nav="recall"','拼字、配對與聽音')+btn('data-learning-game="connections"','詞彙分類解謎')+btn('data-learning-game="family"','詞性家族')+btn('data-learning-game="collocation"','搭配詞拼圖')+btn('data-lex-mode="stories"','Freddy 財務案件劇場','primary')+btn('data-lex-mode="vn-hub"','學術與外刊詞彙連續劇','primary')+btn('data-lex-mode="library"','完整詞庫／搜尋')+'</div></section><div class="academy-grid">'+COLLECTIONS.map(([id,title,desc,img])=>{const words=collectionWords(store,id),due=words.filter(w=>w.state.seen&&w.state.dueAt<=Date.now()).length,known=words.filter(w=>w.state.seen&&w.state.level===3).length;return '<article class="academy-tile"><div class="academy-art" style="--lex-art:url(./assets/posters/'+img+'.webp)"></div><div class="academy-copy"><h3>'+e(title)+'</h3><p>'+e(desc)+'</p><small>'+words.length+' 詞 · '+due+' 待複習 · '+known+' 自評會使用</small>'+btn('data-lex-deck="'+id+'" '+(!words.length?'disabled':''),'開啟收藏 →','primary')+'</div></article>';}).join('')+'</div>';
}
export function academyStatus(log=studioLog()){
 let open=true;return CLASSES.map(c=>{const record=log['academy:'+c.id],done=record?.passed===true,available=open;open=open&&done;return {...c,done,available};});
}
function shuffleList(arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function getGrammarMistakes(history=practiceHistory()){
 const latest=new Map();
 for(const rec of Object.values(history).sort((a,b)=>String(a.at||'').localeCompare(String(b.at||'')))){
  if(['academy','grammar-diagnostic','grammar-study'].includes(rec.mode))latest.set(rec.questionId,rec);
 }
 return [...latest.values()].filter(r=>!r.correct).map(r=>{
  const c=CLASSES.find(x=>x.id===r.skill);
  const qIdx=Number(String(r.questionId||'').split(':')[2]);
  const q=c?.qs?.[Number.isInteger(qIdx)?qIdx:0];
  return {questionId:r.questionId,skill:r.skill,topic:c?.topic||r.skill,zh:c?.zh||r.skill,stem:r.stem||q?.stem||'',options:r.options||q?.options||[],answer:Number.isInteger(r.answer)?r.answer:q?.answer,choice:r.choice,why:r.why||q?.why||''};
 }).filter(x=>x.stem);
}
export function startClass(id,diagnostic=false,study=false){
 const c=CLASSES.find(x=>x.id===id);if(!diagnostic&&!c)return null;
 const rawItems=diagnostic?CLASSES.map(x=>({...x.qs[0],topic:x.id,qIdx:0})):c.qs.map((x,i)=>({...x,topic:c.id,qIdx:i,...(study&&c.id==='advanced'&&i===1?{stem:'It was the librarian that found the book. What is emphasised?',options:['The book','The time','The librarian','The location']}: {})}));
 return {id,diagnostic,study,index:0,results:[],result:null,items:diagnostic?rawItems:shuffleList(rawItems),uid:'academy-'+Date.now()+'-'+Math.random().toString(36).slice(2,8)};
}
export function gradeClass(s,choice){
 if(!s||s.result||!s.items[s.index]||!Number.isInteger(choice)||choice<0||choice>=s.items[s.index].options.length)return null;
 const q=s.items[s.index],idx=Number.isInteger(q.qIdx)?q.qIdx:s.index;
 const record={id:s.uid+'-'+s.index,questionId:'academy:'+q.topic+':'+(s.diagnostic?'diag':idx),mode:s.diagnostic?'grammar-diagnostic':s.study?'grammar-study':'academy',skill:q.topic,correct:choice===q.answer,choice,answer:q.answer,stem:q.stem,options:q.options,why:q.why,hint:false,plays:0,at:new Date().toISOString()};
 s.result={choice,correct:record.correct};s.results.push(record);return record;
}
function classPassThreshold(total){return Math.max(1,Math.ceil(total*0.75));}
export function finishClass(s){
 if(!s||s.index!==s.items.length)return false;
 const score=s.results.filter(x=>x.correct).length;
 if(s.diagnostic)return saveStudio('academy:diagnostic',{kind:'academy-diagnostic',weak:s.results.filter(x=>!x.correct).map(x=>x.skill),score,total:s.results.length});
 if(s.study)return saveStudio('academy-study:'+s.id,{kind:'academy-study',score,total:s.results.length});
 const old=studioLog()['academy:'+s.id],passed=score>=classPassThreshold(s.items.length);
 return saveStudio('academy:'+s.id,{kind:'academy',passed:old?.passed===true||passed,score,total:s.results.length});
}
export function renderAcademy(store,ui,library){
 const top=hero('grammar-lab','ASTERWICK ACADEMY · THE SILVER KEY','文法魔法學院','教授、室友、三大宿舍與連續案件。先理解線索，再使用文法。');
 const back=btn('data-academy-mode="home"','← 返回學院');
 if(ui.academyMode==='library')return back+library();
 if(ui.academyMode==='campus')return top+renderCampus(back);
 if(ui.academyMode==='journal')return top+renderClueJournal(back);
 const s=ui.academySession;
 if(ui.academyMode==='class'&&s){
 const c=CLASSES.find(x=>x.id===s.id),q=s.items[s.index],r=s.result;
 if(!q){
  const correct=s.results.filter(x=>x.correct).length,need=classPassThreshold(s.items.length),passed=correct>=need;
  const missed=s.results.filter(x=>!x.correct);
  const reviewHtml=missed.length?'<div class="mt-md"><h3>本輪錯題逐題回顧（已同步至記憶寶庫錯題本）</h3>'+missed.map(m=>'<div class="list-row"><p style="margin:0 0 4px;font-weight:600">'+e(m.stem)+'</p><div class="small muted">你的作答：'+e(m.options?.[m.choice]||'—')+' · 正解：<strong>'+e(m.options?.[m.answer]||'—')+'</strong></div><div class="small mt-sm">'+e(m.why)+'</div></div>').join('')+'</div>':'<div class="callout ok mt-md">本輪全對，沒有錯題！</div>';
  return top+'<section class="card"><h2>'+correct+'/'+s.items.length+' · '+(s.diagnostic?'診斷結果':s.study?'自由練習結果':passed?'✓ 成功解開案件':'還需要核對線索')+'</h2>'+(s.diagnostic?'<p>建議補強：'+e(missed.map(x=>CLASSES.find(c=>c.id===x.skill)?.topic).join('、')||'本輪無錯題')+'</p>':s.study?'<p>自由練習不會提前解鎖或揭曉主線。</p>':passed?'<p>'+e(c.clue)+'</p>':'<p>答對 '+need+'/'+s.items.length+' 題即可解鎖下一章。可重試，舊通關不會消失。</p>')+reviewHtml+'<div class="row mt-md">'+back+(!s.study&&!s.diagnostic&&passed&&academyStatus().find(x=>!x.done&&x.available)?btn('data-academy-start="'+e(academyStatus().find(x=>!x.done&&x.available).id)+'"','繼續下一章 →','primary'):'')+btn((s.study?'data-academy-study':'data-academy-start')+'="'+e(s.id)+'"','洗牌重測')+btn('data-entry="review"','前往記憶寶庫錯題本')+'</div></section>';
 }
 return top+'<section class="card">'+back+'<div class="eyebrow">'+e(c?.teacher||'PLACEMENT TEST')+' · '+(s.index+1)+' / '+s.items.length+'</div><h2>'+e(c?.zh||'文法診斷')+'</h2>'+(c&&!s.study?'<div class="skill-document">'+e(c.scene)+'</div><details class="academy-help"><summary>教授的課前提示（需要時展開）</summary><p>'+e(c.rule)+'</p><p>'+e(c.example)+'</p></details>':s.study?'<div class="skill-document"><strong>'+e(c.rule)+'</strong><p>'+e(c.example)+'</p></div>':'')+'<h3>'+e(q.stem)+'</h3><div class="stack">'+q.options.map((o,i)=>btn('data-academy-answer="'+i+'" '+(r?'disabled':''),(r&&i===q.answer?'✓ ':r&&i===r.choice?'✕ ':'')+e(o),'skill-option '+(r&&i===q.answer?'skill-correct':r&&i===r.choice?'skill-wrong':''))).join('')+'</div>'+(r?'<div class="callout '+(r.correct?'ok':'bad')+' mt-md"><strong>'+(r.correct?'✓ 答對了':'✕ 答案是「'+e(q.options[q.answer])+'」')+'</strong><p class="mt-sm mb-0">'+e(q.why)+'</p></div><div class="mt-sm">'+btn('data-academy-next',s.index+1<s.items.length?'下一題 →':'查看本章結果 →','primary')+'</div>':'')+'</section>';
 }
 const log=studioLog(),diagnosis=log['academy:diagnostic'],status=academyStatus(log),latest=new Map(Object.values(practiceHistory()).filter(x=>['academy','grammar-diagnostic','grammar-study','forge','detective','evolution','academy-rpg'].includes(x.mode)).sort((a,b)=>String(a.at).localeCompare(String(b.at))).map(x=>[x.skill,x.correct])),weak=CLASSES.filter(x=>latest.get(x.id)===false);
 return top+back+'<section class="card"><h2>正式課程與自由練習</h2><p>每章答對 75% 以上即解鎖下一章；也可以先用自由練習暖身（不劇透）。</p><div class="row">'+btn('data-academy-start="diagnostic"',CLASSES.length+' 題文法診斷','primary')+'</div>'+(diagnosis?'<p>上次診斷：'+e(diagnosis.score)+'/'+e(diagnosis.total)+' · 建議補強 '+e((diagnosis.weak||[]).map(id=>CLASSES.find(x=>x.id===id)?.topic).join('、')||'無')+'</p>':'')+(weak.length?'<div class="callout info"><strong>最近答錯的文法主題</strong><div class="row">'+weak.map(c=>btn('data-academy-study="'+c.id+'"',e(c.topic))).join('')+'</div></div>':'')+'</section><div class="academy-grid">'+status.map((c,i)=>'<article class="academy-tile '+(!c.available?'academy-locked':'')+'"><div class="academy-copy"><div class="eyebrow">CHAPTER '+(i+1)+' · '+e(c.place)+'</div><h3>'+e(c.zh)+'</h3><p>'+e(c.topic)+'</p><small>'+e(c.teacher)+' · '+c.qs.length+' 題 · '+(c.done?'✓ 已通關':c.available?'可探索':'尚未解鎖')+'</small>'+btn('data-academy-start="'+c.id+'" '+(!c.available?'disabled':''),c.done?'重玩':'進入課程 →','primary')+btn('data-academy-study="'+c.id+'"','自由練習（不推進劇情）')+'</div></article>').join('')+'</div>';
}
