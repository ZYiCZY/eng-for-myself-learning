// Original interactive puzzle packs, intentionally small and extensible.
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
const CON=[[
['揭露資訊',['reveal','disclose','uncover']],['延後',['delay','postpone','defer']],['查證',['verify','validate','confirm']],['隱藏',['hide','conceal','cover up']]
],[
['疲倦',['tired','exhausted','knackered']],['困惑',['confused','puzzled','bewildered']],['失望',['disappointed','gutted','disheartened']],['必要',['essential','indispensable','necessary']]
]];
const forge=(prompt,answer,why,skill)=>({prompt,parts:answer,why,skill});
const FORGE=[
forge('請問你能告訴我會議何時開始嗎？',['Could you tell me','when','the meeting','starts?'],'間接問句用直述語序。','voice'),
forge('Iris 抵達時，Theo 已經離開了。',['When Iris arrived,','Theo','had already','left.'],'had left 先於 arrived。','time'),
forge('儘管缺乏證據，他們仍繼續調查。',['Despite','the lack of evidence,','they','continued investigating.'],'despite + 名詞片語。','links'),
forge('每一份報告都有簽名。',['Each of','the reports','has','a signature.'],'Each 是單數主詞。','agreement'),
forge('直到午夜，我們才發現真相。',['Not until midnight','did','we','discover the truth.'],'否定副詞置首，主句部分倒裝。','advanced')
];
const DET=[
{prompt:'The professor has left before Iris arrived. 找出錯誤並修復。',answer:'The professor had left before Iris arrived.',accept:['The professor left before Iris arrived.'],why:'過去時間點之前可用過去完成式；before 已表順序，簡單過去也可。',skill:'time'},
{prompt:'Each of the students have a key. 改正主動詞一致。',answer:'Each of the students has a key.',why:'each 作單數主詞。',skill:'agreement'},
{prompt:'Despite she was tired, Iris checked the door. 保留 Despite，修正句型。',answer:'Despite being tired, Iris checked the door.',accept:['Despite her tiredness, Iris checked the door.','Despite feeling tired, Iris checked the door.'],why:'despite 接名詞或 V-ing，不直接接完整子句。',skill:'links'},
{prompt:'Could you tell me where is the key? 修正間接問句。',answer:'Could you tell me where the key is?',why:'間接問句不倒裝。',skill:'voice'}
];
const EVO=[
{prompt:'A2: I was tired. I went to class. 用 Although 合併。',answer:'Although I was tired, I went to class.',accept:['I went to class although I was tired.'],why:'although + S + V。',skill:'links',model:'B2: Despite feeling exhausted, I attended the lecture.'},
{prompt:'A2: Someone moved the key. 用被動句表達，省略施事者。',answer:'The key was moved.',why:'be + p.p.，不必指出誰移動。',skill:'voice',model:'B2: The key had been moved before the inspection began.'},
{prompt:'A2: I arrived. Theo had already left. 用 When 合併。',answer:'When I arrived, Theo had already left.',accept:['Theo had already left when I arrived.'],why:'had left 早於 arrived。',skill:'time',model:'B2: By the time I arrived, Theo had already departed.'}
];
const FAMILIES=[
{prompt:'The delivery was delayed. Please send an ____ confirmation. (addition：形容詞)',answer:'additional',why:'additional + 名詞，表示額外的。',skill:'詞性家族'},
{prompt:'The system runs ____. (automatic：副詞)',answer:'automatically',why:'副詞修飾 runs。',skill:'詞性家族'},
{prompt:'We need to ____ the information. (verification：動詞)',answer:'verify',why:'need to + 原形動詞。',skill:'詞性家族'},
{prompt:'The team assessed the ____ of the method. (reliable：名詞)',answer:'reliability',why:'the reliability of = ……的可靠性。',skill:'詞性家族'},
{prompt:'The evidence was ____. (convince：形容詞，令人信服的)',answer:'convincing',why:'convincing evidence = 有說服力的證據。',skill:'詞性家族'}
];
const COLL=[
forge('做出決定',['make','a','decision'],'make a decision，不是 do。','搭配詞'),
forge('進行一項實驗',['conduct','an','experiment'],'conduct an experiment。','搭配詞'),
forge('注意細節',['pay','attention','to details'],'pay attention to。','搭配詞'),
forge('免除額外費用',['waive','the additional','fee'],'waive a fee。','搭配詞')
];
const MODES={connections:'Word Connections · 詞彙分類',forge:'Sentence Forge · 句子組裝',detective:'Grammar Detective · 文法偵探',evolution:'Sentence Evolution · 句型進化',family:'Word Family Tree · 詞性家族',collocation:'Collocation Puzzle · 搭配詞拼圖'};
export function startLearningGame(mode,round=0){
 if(!Object.hasOwn(MODES,mode))return null;
 const uid='puzzle-'+Date.now()+'-'+Math.random().toString(36).slice(2,8);
 if(mode==='connections'){const groups=CON[round%CON.length];return {mode,round,uid,groups,tiles:shuffle(groups.flatMap(x=>x[1])),picked:[],solved:[],records:[],feedback:''};}
 const pack={forge:FORGE,detective:DET,evolution:EVO,family:FAMILIES,collocation:COLL}[mode];
 return {mode,round,uid,items:pack.map(x=>({...x,tiles:x.parts?shuffle(x.parts):null})),index:0,picked:[],result:null,records:[]};
}
const norm=x=>String(x??'').toLowerCase().trim().replace(/[.,!?]/g,'').replace(/\s+/g,' ');
export function puzzlePick(s,value){
 if(!s||s.result)return;
 if(s.mode==='connections'){if(!s.tiles.includes(value)||s.solved.some(i=>s.groups[i][1].includes(value)))return;s.picked=s.picked.includes(value)?s.picked.filter(x=>x!==value):s.picked.length<3?[...s.picked,value]:s.picked;}
 else{const q=s.items[s.index];if(!q?.tiles?.includes(value))return;s.picked=s.picked.includes(value)?s.picked.filter(x=>x!==value):[...s.picked,value];}
}
export function gradePuzzle(s,input){
 if(!s||s.result)return null;let correct,skill,questionId;
 if(s.mode==='connections'){
 if(s.picked.length!==3||s.solved.length===s.groups.length)return null;
 const i=s.groups.findIndex(([_,ws])=>ws.every(w=>s.picked.includes(w)));correct=i>=0&&!s.solved.includes(i);if(correct){s.solved.push(i);s.picked=[];}
 s.feedback=correct?'破解成功！':'這三個詞不是同一組。再試一次。';skill='語義分類';questionId='connections:'+s.round+':'+(correct?i:s.picked.slice().sort().join('|'));
 }else{
 const q=s.items[s.index];if(!q)return null;
 if(q.parts){if(s.picked.length!==q.parts.length)return null;correct=s.picked.join('\u0001')===q.parts.join('\u0001');}
 else{if(typeof input!=='string'||!input.trim()||input.length>1000)return null;correct=[q.answer,...(q.accept||[])].some(x=>norm(x)===norm(input));}
 s.result={correct,input:q.parts?s.picked.join(' '):input};skill=q.skill;questionId=s.mode+':'+s.index;
 }
 const record={id:s.uid+'-'+s.records.length,mode:s.mode,questionId,skill,correct,hint:false,plays:0,at:new Date().toISOString()};s.records.push(record);return record;
}
export function renderLearningGame(s){
 const button=(attr,label,cl='')=>'<button type="button" class="btn '+cl+'" '+attr+'>'+label+'</button>';
 const top='<section class="hero-card hero-poster learning-hero" style="--hero-img:url(./assets/posters/grammar-lab.webp)"><div class="eyebrow">ASTERWICK · PUZZLE ROOM</div><h1>'+e(MODES[s.mode])+'</h1></section><section class="card puzzle-room">'+button('data-puzzle-exit','← 返回大廳');
 const end=()=>'<h2>挑戰完成</h2><p>'+s.records.filter(r=>r.correct).length+' / '+s.records.length+' 次答對</p>'+button('data-learning-game="'+s.mode+'" data-game-round="'+(s.round+1)+'"','下一輪','primary')+'</section>';
 if(s.mode==='connections'){
 if(s.solved.length===s.groups.length)return top+end();
 return top+'<h2>破解四組詞義</h2><p>選三個核心意思相近的詞。詞義相近不等於所有場合都能互換。</p>'+s.solved.map(i=>'<div class="solved-group"><strong>'+e(s.groups[i][0])+'</strong><p>'+e(s.groups[i][1].join(' · '))+'</p></div>').join('')+'<div class="connection-grid">'+s.tiles.filter(w=>!s.solved.some(i=>s.groups[i][1].includes(w))).map(w=>button('data-puzzle-pick="'+e(w)+'" aria-pressed="'+s.picked.includes(w)+'"',e(w),s.picked.includes(w)?'selected':'')).join('')+'</div><div class="row">'+button('data-puzzle-clear','取消選取')+button('data-puzzle-grade '+(s.picked.length!==3?'disabled':''),'確認組合','primary')+'</div><p role="status">'+e(s.feedback)+'</p></section>';
 }
 const q=s.items[s.index];if(!q)return top+end();
 return top+'<div class="eyebrow">'+(s.index+1)+' / '+s.items.length+'</div><h2>'+e(q.prompt)+'</h2>'+(q.tiles?'<div class="puzzle-assembly">'+s.picked.map(x=>button('data-puzzle-pick="'+e(x)+'" '+(s.result?'disabled':''),e(x))).join('')+'</div><div class="row">'+q.tiles.filter(x=>!s.picked.includes(x)).map(x=>button('data-puzzle-pick="'+e(x)+'" '+(s.result?'disabled':''),e(x))).join('')+'</div>':'<textarea id="puzzleInput" class="field" rows="3" style="width:100%" '+(s.result?'disabled':'')+' placeholder="Type in English...">'+e(s.result?.input||'')+'</textarea>')+(s.result?'<div class="callout '+(s.result.correct?'ok':'bad')+'"><strong>'+ (s.result.correct?'正確！':'參考答案')+'</strong><p>'+e(q.parts?q.parts.join(' '):q.answer)+'</p><p>'+e(q.why)+'</p>'+(q.model?'<p>'+e(q.model)+'</p>':'')+'<small>固定答案比對，其他合理表達可能未收錄。</small></div>'+button('data-puzzle-next','下一題 →','primary'):'<div class="row mt-sm">'+(q.tiles?button('data-puzzle-clear','重組'):'')+button('data-puzzle-grade '+(q.tiles&&s.picked.length!==q.parts.length?'disabled':''),'確認答案','primary')+'</div>')+'</section>';
}
