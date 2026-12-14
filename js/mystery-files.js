// Two existing mystery series, adapted into evidence-first investigations.
// No changes to the source lesson IDs, articles, vocabulary or quiz records.
import {studioLog,saveStudio} from './studios.js?v=20261213-stable1';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const mysteryLesson=l=>!!l&&(/^(crown|harbour)-/i.test(l.id||'')||/^(CROWN|HARBOUR)-/i.test(l.episode||''));
const cases={
 'crown-ep01':{type:'BRITISH MYSTERY',scene:'Mayfair auction house · London',image:'./assets/rooms/mayfair.webp',brief:'You are assisting Eleanor Vance at a rare-book auction. Inspect the documents before drawing a conclusion.',clues:[['Auction catalogue','An allegedly pristine 1892 first edition. Opening reserve: £90,000.','拍賣目錄'],['Restoration notes','A faint cobalt sheen on the binding thread. The synthetic pigment was not manufactured until 1954.','修復檢查'],['Conversation · Alistair Finch','“People who scrutinise margins too closely tend to ruin pleasant evenings.”','人物對話'],['Wax-sealed envelope','A genuine 1892 page. “Look behind the plate on page 147 before tomorrow’s gavel falls.”','神祕信件']],question:'Which conclusion is best supported by the evidence?',options:['Finch has confessed to forging the book.','The advertised provenance is suspect; the book may be a decoy. Inspect page 147 next.','The auction reserve proves the book is authentic.'],answer:1,required:[1,3],why:'1954 年才出現的顏料與 1892 年原始裝訂不符；信件另指向第 147 頁。原劇情尚未揭露真正主謀，因此不能直接定罪。'},
 'harbour-ep01':{type:'AMERICAN MYSTERY',scene:'KPDL Coastal Radio · Oregon',image:'./assets/rooms/kpdl.webp',brief:'Join Maya Chen on the overnight shift. Reconstruct the strange broadcast and examine the records.',clues:[['Studio log · 11:48 p.m.','Line Two flickered amber. The overnight call-in desk was supposed to be disconnected.','電台值班紀錄'],['Call transcript','“At 11:15 tomorrow morning, the Cedar Point buoy will register a sudden barometric drop and Ferry Seven will lose rudder power.”','廣播逐字稿（非音檔）'],['Internal relay record','Origin: old lighthouse tower. Decommissioned in 1998. No external phone number.','線路紀錄'],['Next morning · 11:15 a.m.','The emergency siren split the fog. Daniel turned to Maya’s crumpled notepad.','隔天現場紀錄']],question:'Which conclusion can you justify at the end of Episode One?',options:['The old lighthouse is definitely haunted.','Daniel was the caller.','The warning coincides with the siren; the disabled relay needs investigation. The caller’s identity remains unknown.'],answer:2,required:[1,2,3],why:'來電預告、停用燈塔的線路紀錄及準時響起的警報都值得追查，但不能因此確定來電者身分或超自然原因。'}
};

// Interactive reconstructions are faithful to the first episode, not new canon.
const investigations={
 'crown-ep01':{stages:['Auction room','Restoration bench','Witness encounter','Workshop'],timeline:[['1892','First edition published'],['1954','Synthetic pigment becomes available'],['Auction evening','Eleanor inspects the binding'],['Midnight','Envelope arrives']],order:[0,1,2,3],compare:[0,1],compareQ:'What is inconsistent between the catalogue and the material evidence?',compareOptions:['The date of the pigment is incompatible with an untouched original binding.','The asking price determines the publication date.','Finch’s warning proves his guilt.'],compareAnswer:0,witness:'Alistair Finch',dialogue:[['What did you mean by scrutinising margins?','“People who scrutinise margins too closely tend to ruin pleasant evenings.”'],['Does this establish who forged the book?','No confession is recorded in the original episode.'],['What should we inspect next?','The anonymous note points to the plate on page 147.']],hint:'Compare the year printed in the catalogue with the earliest possible date of the pigment.',words:[['provenance','documented history of an object’s ownership','來源與流傳紀錄'],['scrutinise','examine very carefully','仔細審視'],['decoy','something intended to distract attention','誘餌']]},
 'harbour-ep01':{stages:['Radio studio','Call transcript','Relay records','Harbour'],timeline:[['11:48 p.m.','Unexpected line lights up'],['Night shift','Caller issues warning'],['After the call','Maya checks the relay record'],['11:15 a.m. next day','Emergency siren sounds']],order:[0,1,2,3],compare:[1,3],compareQ:'What does the matching timing support?',compareOptions:['The caller must be Daniel.','The warning deserves investigation; the identity remains unknown.','The lighthouse is certainly haunted.'],compareAnswer:1,witness:'Daniel Cruz',dialogue:[['What happened at the harbour?','The emergency siren split the fog at the predicted time.'],['Who was the caller?','The episode does not establish the identity.'],['What makes the relay unusual?','The recorded origin is a lighthouse tower decommissioned in 1998.']],hint:'Compare what was predicted with what actually happened; avoid assuming the caller’s identity.',words:[['relay','equipment that passes a signal onward','中繼設備'],['decommissioned','taken out of official service','已停用'],['crumpled','crushed into folds','皺巴巴的']]}
};
const state=id=>{const x=studioLog()['mystery:v1:'+id]||{};return {...x,links:Array.isArray(x.links)?x.links:[],read:Array.isArray(x.read)?x.read:[],picked:Array.isArray(x.picked)?x.picked:[],answer:Number.isInteger(x.answer)?x.answer:null,solved:!!x.solved,tab:['scene','board','timeline','interview','verdict'].includes(x.tab)?x.tab:'scene',order:Array.isArray(x.order)?x.order:[],compared:Number.isInteger(x.compared)?x.compared:null,asked:Array.isArray(x.asked)?x.asked:[],hint:!!x.hint,attempts:Number(x.attempts)||0};};
export function mysteryAction(id,action,index){
 const c=cases[id],d=investigations[id];if(!c||!d)return false;const s=state(id),n=Number(index);
 if(action==='tab'&&['scene','board','timeline','interview','verdict'].includes(String(index)))s.tab=String(index);
 else if(action==='inspect'&&Number.isInteger(n)&&c.clues[n]){
  s.focus=n;
  s.missed=false;
  if(n!==3&&!s.read.includes(n))s.read.push(n);
 }
 else if(action==='unlock'&&s.focus===3){
  s.missed=String(index)!==scenes[id].code;
  if(!s.missed&&!s.read.includes(3))s.read.push(3);
 }
 else if(action==='undo-order')s.order.pop();
 else if(action==='link'&&s.picked.includes(n)){
  if(s.links.includes(n))s.links=s.links.filter(i=>i!==n);
  else s.links=s.links.length===2?[n]:[...s.links,n];
 }
 else if(action==='pin'&&s.read.includes(n)){s.picked=s.picked.includes(n)?s.picked.filter(x=>x!==n):[...s.picked,n];s.links=s.links.filter(i=>s.picked.includes(i));if(!d.compare.every(x=>s.picked.includes(x)))s.compared=null;}
 else if(action==='order'&&Number.isInteger(n)&&d.timeline[n]&&s.read.length===c.clues.length&&!s.order.includes(n))s.order.push(n);
 else if(action==='clear-order')s.order=[];
 else if(action==='compare'&&d.compareOptions[n]&&d.compare.every(x=>s.picked.includes(x)))s.compared=n;
 else if(action==='ask'&&d.dialogue[n]&&s.read.includes(id==='crown-ep01'?2:3))s.asked=[...new Set([...s.asked,n])];
 else if(action==='hint')s.hint=!s.hint;
 else if(action==='verdict'&&c.options[n]&&s.read.length===c.clues.length){s.answer=n;s.attempts++;s.solved=s.solved||(n===c.answer&&c.required.every(x=>s.picked.includes(x))&&d.compare.every(x=>s.picked.includes(x))&&s.compared===d.compareAnswer&&s.order.join(',')===d.order.join(','));}
 else if(action==='restart'){Object.assign(s,{links:[],focus:null,missed:false,read:[],picked:[],answer:null,solved:false,tab:'scene',order:[],compared:null,asked:[],hint:false,attempts:0});}
 else return false;return saveStudio('mystery:v1:'+id,s);
}
const scenes = {
 'crown-ep01': {
   points:[[19,75],[46,57],[78,43],[84,82]],
   code:'1954', prompt:'修復師的封存盒 · 輸入裝訂線顏料最早生產的年份',
   guide:'Theodore', tip:'An edition and its binding can have different birthdays. Check the thread.',
   labels:['翻閱目錄','檢查裝訂線','找 Finch','查閱封存信件']
 },
 'harbour-ep01': {
   points:[[12,64],[54,83],[91,46],[77,20]],
   code:'1115',prompt:'調出隔天的港口紀錄 · 輸入來電預告的時間，四位數字',
   guide:'Riven',tip:'The call came at night. What time did the voice give for tomorrow?',
   labels:['檢查電話','讀值班筆記','查線路','望向港口']
 }
};
function explore(id,c,s,b) {
 const scene=scenes[id];
 const markers=scene.points.map(([x,y],i)=>{
   const label=scene.labels[i];
   return `<button type="button" style="left:${x}%;top:${y}%" class="trace ${s.focus===i?'chosen':''}" aria-label="${label}" title="${label}" data-mystery-id="${id}" data-mystery-action="inspect" data-mystery-index="${i}">${s.read.includes(i)?'✓':'+'}</button>`;
 }).join('');
 const i=s.focus;
 let note='<p>點選場景中的光點，檢查物件或詢問目擊者。</p>';
 if(i===3&&!s.read.includes(3)){
   note='<label for="case-code">'+scene.prompt+'</label><div class="row"><input id="case-code" inputmode="numeric" maxlength="4" placeholder="0000">'+b('unlock',0,'核對','primary')+'</div>';
   if(s.missed)note+='<p role="status">紀錄對不上。再讀一次「'+scene.labels[1]+'」裡的英文。</p>';
 } else if(s.read.includes(i)){
   const [name,line,kind]=c.clues[i];
   note='<small>'+e(kind)+'</small><h3>'+e(name)+'</h3><p lang="en">'+e(line)+'</p>'+b('pin',i,s.picked.includes(i)?'從證據牆取下':'釘上證據牆','primary');
 }
 return '<div class="case-stage"><img src="'+c.image+'" alt="'+e(c.scene)+'">'+markers+'</div><article class="case-note" aria-live="polite">'+note+'</article>'+
 '<div class="row">'+b('tab','board','查看證據牆 · '+s.picked.length)+b('hint',0,s.hint?'收起提示':'詢問 '+scene.guide)+'</div>'+
 (s.hint?'<blockquote>'+scene.guide+' · '+scene.tip+'<br>'+e(investigations[id].hint)+'</blockquote>':'');
}

export function renderMystery(store,ui,original){
 const lessons=store.getCurriculum().lessons.filter(mysteryLesson),lesson=lessons.find(l=>l.id===ui.readingId),c=cases[lesson?.id],d=investigations[lesson?.id];
 if(!lesson)return '<section class="card"><div class="eyebrow">MYSTERY FILES · UK & US</div><h1>偵探事務所</h1><p>調查現場、比對證物、還原時間線，再提交你的推論。</p></section><div class="hub-grid">'+lessons.map(l=>{const a=cases[l.id];return '<button class="hub-tile mystery-episode" data-open-lesson="'+e(l.id)+'" data-target-view="mystery"><img src="'+e(a?.image||'./assets/posters/the-experiment.webp')+'" alt=""><span><small>'+e(a?.type||l.series)+'</small><strong>'+e(l.title)+'</strong><small>'+e(l.zhTitle||'')+' · '+(state(l.id).solved?'已完成本集調查':'開始／繼續調查')+'</small></span><span>›</span></button>';}).join('')+'</div><section class="card"><h3>學院委託</h3><button class="btn" data-academy-mode="stories">夜間調查局</button></section>';
 if(ui.mysteryReading||!c||!d)return '<button class="btn" data-mystery-mode="investigate">← 回到案件調查</button>'+original();
 const s=state(lesson.id),b=(action,n,label,cls='')=>'<button type="button" class="btn '+cls+'" data-mystery-action="'+action+'" data-mystery-id="'+e(lesson.id)+'" data-mystery-index="'+e(n)+'">'+e(label)+'</button>',orderOK=s.order.join(',')===d.order.join(','),compareOK=s.compared===d.compareAnswer,ready=s.read.length===c.clues.length&&orderOK&&compareOK&&c.required.every(x=>s.picked.includes(x))&&d.compare.every(x=>s.picked.includes(x));
 const tabs=[['scene','現場'],['board','證據牆'],['timeline','時間線'],['interview','訪談'],['verdict','推論']];
 let body='';
 if(s.tab==='scene')body=explore(lesson.id,c,s,b);
 if(s.tab==='board')body='<h2>Evidence board</h2><div class="mystery-clues">'+(s.picked.length?s.picked.map(i=>'<article class="mystery-clue"><h3>'+e(c.clues[i][0])+'</h3><p>'+e(c.clues[i][1])+'</p>'+b('link',i,s.links.includes(i)?'✓ 已選':'連結證物')+b('pin',i,'移除')+'</article>').join(''):'<p>從現場收集證物後，來這裡進行比對。</p>')+'</div><h3>Cross-check · 交叉比對</h3>'+(s.links.length===2?'<p class="case-note">'+s.links.map(i=>e(c.clues[i][0])).join(' ↔ ')+'</p>':'')+((d.compare.every(x=>s.links.includes(x))||compareOK)?'<p>'+e(d.compareQ)+'</p><div class="stack">'+d.compareOptions.map((o,i)=>b('compare',i,o,s.compared===i?'selected':'')).join('')+'</div>'+(s.compared!==null?'<p class="callout">'+(compareOK?'比對成功。':'這個判斷尚未得到兩份證據支持。')+'</p>':''):'<p>選兩份能互相印證的紀錄。若無法比對，請換一組。</p>')+b('tab','timeline','前往時間線 →','primary');
 if(s.tab==='timeline')body='<h2>Reconstruct the timeline</h2><p>按事件卡片，按照發生先後順序排列。</p>'+(s.read.length!==c.clues.length?'<p>先調查全部現場紀錄。</p>'+b('tab','scene','回現場'):'<div class="mystery-clues">'+[2,0,3,1].filter(i=>!s.order.includes(i)).map(i=>b('order',i,d.timeline[i][1])).join('')+'</div><div class="mystery-order">'+s.order.map((i,j)=>'<div><strong>'+ (j+1)+'. '+e(d.timeline[i][0])+'</strong><p>'+e(d.timeline[i][1])+'</p></div>').join('')+'</div>'+b('undo-order',0,'退回一步')+b('clear-order',0,'重新排列')+(s.order.length===4?'<p class="callout">'+(orderOK?'時間線正確。':'有事件順序不符，再核對紀錄。')+'</p>':'')+b('tab','interview','前往訪談 →','primary'));
 if(s.tab==='interview')body='<h2>Interview · '+e(d.witness)+'</h2><p class="small muted">選擇想追問的細節。</p>'+(s.read.includes(lesson.id==='crown-ep01'?2:3)?d.dialogue.map(([q,a],i)=>'<div class="mystery-dialogue">'+b('ask',i,q)+(s.asked.includes(i)?'<p>'+e(a)+'</p>':'')+'</div>').join(''):'<p>先找到與此人物有關的現場紀錄。</p>')+b('tab','verdict','前往推論 →','primary');
 if(s.tab==='verdict')body='<h2>Submit your deduction</h2><p>調查 '+s.read.length+'/4 · 比對 '+(compareOK?'✓':'未完成')+' · 時間線 '+(orderOK?'✓':'未完成')+'</p><p>'+e(c.question)+'</p><div class="stack">'+(ready||s.solved?c.options.map((o,i)=>b('verdict',i,o,s.answer===i?'selected':'')).join(''):'先完成現場、釘選支持推論的證物、證物比對與時間線。')+'</div>'+(s.solved?'<div class="callout ok">本集調查完成！ '+e(c.why)+'</div>':s.answer!==null?'<div class="callout">請重新核對推論與釘選證據。</div>':'')+(s.solved?'<details><summary>案件英文字彙</summary>'+d.words.map(w=>'<p><strong>'+e(w[0])+'</strong> · '+e(w[1])+' · '+e(w[2])+'</p>').join('')+'</details>':'');
 return '<section class="card mystery-hero"><div class="eyebrow">'+e(c.type)+'</div><h1>'+e(lesson.title)+'</h1><p>'+e(c.scene)+'</p><p>'+e(c.brief)+'</p><div class="row"><button class="btn" data-reading-list="mystery">← 案件列表</button><button class="btn" data-mystery-mode="reading">原文與單字教材</button></div><p>已調查 '+s.read.length+'/4 · 證據 '+s.picked.length+' 張'+(s.solved?' · 已完成':'')+'</p></section><div class="mystery-tabs">'+tabs.map(([id,name])=>b('tab',id,name,s.tab===id?'selected':'')).join('')+'</div><section class="card mystery-workspace">'+body+'</section><details class="case-options"><summary>案件工具</summary>'+b('restart',0,'重置本集調查')+'<p>'+e(d.hint && s.hint && s.tab!=='scene'?d.hint:'')+'</p></details>';
}
