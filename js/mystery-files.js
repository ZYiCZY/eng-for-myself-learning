// Two existing mystery series, adapted into evidence-first investigations.
// No changes to the source lesson IDs, articles, vocabulary or quiz records.
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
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
 if(action==='journal'&&typeof index==='string')s.journal=index;
 else if(action==='layout-reset')s.layout={};
 else if(action==='move'&&Array.isArray(index)){
  const [i,x,y]=index;
  if(!s.picked.includes(i)||!Number.isFinite(x)||!Number.isFinite(y))return false;
  s.layout={...s.layout,[i]:[x,y]};
 }
 else if(action==='tab'&&['scene','board','timeline','interview','verdict'].includes(String(index)))s.tab=String(index);
 else if(action==='inspect'&&Number.isInteger(n)&&c.clues[n]){
  s.focus=n;
  s.missed=false;
  if(n!==3&&!s.read.includes(n))s.read.push(n);
 }
 else if(action==='inspect-go'&&Number.isInteger(n)&&s.read.includes(n)){s.focus=n;s.missed=false;s.tab='scene';}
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
 else if(action==='verdict'&&!s.solved&&c.options[n]&&s.read.length===c.clues.length){s.answer=n;s.attempts++;s.solved=s.solved||(n===c.answer&&c.required.every(x=>s.picked.includes(x))&&d.compare.every(x=>s.picked.includes(x))&&s.compared===d.compareAnswer&&s.order.join(',')===d.order.join(','));}
 else if(action==='restart'){Object.assign(s,{journal:'',layout:{},links:[],focus:null,missed:false,read:[],picked:[],answer:null,solved:false,tab:'scene',order:[],compared:null,asked:[],hint:false,attempts:0});}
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

const outcomes = {
 'crown-ep01': [
  ['撤回指控','Finch 的律師要求你出示供詞。你翻遍筆記，只找到他那句含糊的警告。再問問他說的 margins 是什麼意思。'],
  ['暫緩落槌','Eleanor 合起拍賣目錄，把檢查燈轉向第 147 頁。'],
  ['落槌前的疑問','估價師把底價圈了起來。九萬英鎊只能說明賣家的期待。裝訂線的年代還沒有解釋。']
 ],
 'harbour-ep01': [
  ['未播出的怪談','Maya 劃掉稿子上的 haunted。線路紀錄可以定位訊號，卻無法證明燈塔裡有鬼。'],
  ['撤下人名','編輯問你哪一條紀錄能辨認 Daniel 的聲音。你手裡只有逐字稿，無法確認來電人。'],
  ['追查中繼站','Maya 把兩個時間寫在一起，將停用燈塔的紀錄放到下一班的桌上。']
 ]
};
function report(id,s,c,b){
 const choice=s.solved?c.answer:s.answer;
 const result=outcomes[id][choice];
 if(!result)return '';
 const success=choice===c.answer && s.solved;
 return '<article class="case-note" role="status"><small>調查紀錄 · 第 '+s.attempts+' 次提交</small><h3>'+result[0]+'</h3><p>'+result[1]+'</p>'+
 (success?'本集調查完成！ '+e(c.why):b('tab','interview','再查證詞')+b('tab','board','核對物證'))+'</article>';
}
function evidenceWall(id,s,c,b){
 const positions=c.clues.map((_,i)=>s.layout?.[i]||[i%2?75:25,i<2?24:76]);
 const pins=s.picked.map(i=>{
  const [x,y]=positions[i];
  const selected=s.links.includes(i);
  return `<div class="case-pin" data-pin="${i}" style="left:${x}%;top:${y}%">
   <button class="pin-grip" type="button" aria-label="移動${e(c.clues[i][2])}">⠿</button>
   <button type="button" aria-pressed="${selected}" data-mystery-id="${id}" data-mystery-action="link" data-mystery-index="${i}">${e(c.clues[i][2])}</button>
  </div>`;
 }).join('');
 const [a,z]=s.links.map(i=>positions[i]);
 const thread=a&&z?`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="${a[0]}" y1="${a[1]}" x2="${z[0]}" y2="${z[1]}" stroke="#ff735a" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`:'';
 const cards=s.picked.map(i=>'<details '+(s.links.includes(i)?'open':'')+'><summary>'+e(c.clues[i][0])+'</summary><p>'+e(c.clues[i][1])+'</p>'+b('pin',i,'取下證物')+'</details>').join('');
 return '<h2>證據牆</h2>'+(pins?
  '<p>點兩張紙條連線。拖動 ⠿ 或用方向鍵調整位置。</p><div class="case-wall" data-wall="'+id+'">'+thread+pins+'</div>'+b('layout-reset',0,'整理位置')+cards:
  b('tab','scene','回現場收集證物'))+
  '<label class="case-journal">調查筆記<textarea data-journal="'+id+'" rows="3" placeholder="哪兩個細節對不上？">'+e(s.journal||'')+'</textarea><small role="status"></small></label>';
}

function movePin(pin,x,y){
 const clamp=(n,min)=>Math.max(min,Math.min(100-min,n));
 const point=[clamp(x,23),clamp(y,19)];
 pin.style.left=point[0]+'%';
 pin.style.top=point[1]+'%';
 const wall=pin.parentElement;
 const line=wall.querySelector('line');
 if(line){
  const selected=wall.querySelectorAll('[aria-pressed=true]');
  selected.forEach((button,i)=>{
   line.setAttribute('x'+(i+1),parseFloat(button.parentElement.style.left));
   line.setAttribute('y'+(i+1),parseFloat(button.parentElement.style.top));
  });
 }
 return point;
}

if(typeof document!=='undefined'){
 document.addEventListener('input',event=>{
  const field=event.target;
  if(field.matches('textarea[data-journal]')){
   field.nextElementSibling.textContent=mysteryAction(field.dataset.journal,'journal',field.value)?'已儲存':'儲存失敗，請先複製筆記';
  }
 });
 document.addEventListener('pointerdown',event=>{
  const grip=event.target.closest('.pin-grip');
  if(!grip||event.button!==0)return;
  const pin=grip.parentElement,wall=pin.parentElement;
  const box=wall.getBoundingClientRect();
  const start=[parseFloat(pin.style.left),parseFloat(pin.style.top)];
  grip.setPointerCapture(event.pointerId);
  grip.onpointermove=ev=>movePin(pin,start[0]+100*(ev.clientX-event.clientX)/box.width,start[1]+100*(ev.clientY-event.clientY)/box.height);
  grip.onlostpointercapture=()=>{
   grip.onpointermove=null;
   mysteryAction(wall.dataset.wall,'move',[Number(pin.dataset.pin),parseFloat(pin.style.left),parseFloat(pin.style.top)]);
  };
 });
 document.addEventListener('keydown',event=>{
  const grip=event.target.closest('.pin-grip');
  const delta={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]}[event.key];
  if(!grip||!delta)return;
  event.preventDefault();
  const pin=grip.parentElement;
  const point=movePin(pin,parseFloat(pin.style.left)+delta[0],parseFloat(pin.style.top)+delta[1]);
  mysteryAction(pin.parentElement.dataset.wall,'move',[Number(pin.dataset.pin),...point]);
 });
}

// One sentence that always says what to do next, so the five tabs never leave anyone stuck.
function nextMove(id,c,d,s,b){
 const box=(text,button='')=>'<p class="case-next" role="note"><span><b>下一步</b> '+text+'</span>'+button+'</p>';
 const go=(tab,label)=>s.tab===tab?'':b('tab',tab,label,'primary');
 if(s.solved)return '';
 const left=c.clues.length-s.read.length;
 if(left)return box('在現場的圖上點「+」，還有 '+left+' 個地方沒看。',go('scene','去現場'));
 const pin=[...new Set([...c.required,...d.compare])].find(i=>!s.picked.includes(i));
 if(pin!=null)return box('在現場點「'+e(scenes[id].labels[pin])+'」，再按「釘上證據牆」。',s.tab==='scene'&&s.focus===pin?'':b('inspect-go',pin,'帶我去','primary'));
 if(s.compared!==d.compareAnswer)return box('到證據牆，點「'+e(c.clues[d.compare[0]][2])+'」和「'+e(c.clues[d.compare[1]][2])+'」，再回答下面的問題。',go('board','去證據牆'));
 if(s.order.join(',')!==d.order.join(','))return box('把四件事從最早排到最晚。排錯可以退回一步。',go('timeline','去時間線'));
 return box('證據都齊了，選出最合理的結論。',go('verdict','去推論'));
}
export function renderMystery(store,ui,original){
 const lessons=store.getCurriculum().lessons.filter(mysteryLesson),lesson=lessons.find(l=>l.id===ui.readingId),c=cases[lesson?.id],d=investigations[lesson?.id];
 if(!lesson){const regionOf=l=>/^(harbour)-/i.test(l.id||'')||/^HARBOUR-/i.test(l.episode||'')?'us':'uk';
 const groups=[['uk','British Mystery','英式懸疑','莊園、古籍、列車與英式社交謎團','./assets/rooms/mayfair.webp'],['us','American Mystery','美式懸疑','校園、海岸小鎮、研究與數位證據','./assets/rooms/kpdl.webp']];
 const tile=l=>{const a=cases[l.id];return '<button type="button" class="hub-tile mystery-episode" data-open-lesson="'+e(l.id)+'" data-target-view="mystery"><img src="'+e(a?.image|| (regionOf(l)==='uk'?'./assets/rooms/mayfair.webp':'./assets/rooms/kpdl.webp'))+'" alt=""><span><small>系列案件 · '+e(a?.type||l.series)+'</small><strong>'+e(l.title)+'</strong><small>'+(l.zhTitle?e(l.zhTitle)+' · ':'')+(state(l.id).solved?'已完成本集調查':'開始／繼續調查')+'</small></span><span>›</span></button>'};
 return '<div class="mystery-lobby"><section class="card mystery-head"><div class="eyebrow">MYSTERY BUREAU · UK & US</div><h1>偵探事務所</h1><p>用英文辦案：找線索、抓謊話、指認犯人。挑一件開始就好。</p></section><div id="detectiveDesk"></div><h2 class="mystery-more">更多案件</h2><div class="mystery-region-grid" id="mysteryRegions">'+groups.map(([id,en,zh,desc,fallback])=>'<button type="button" class="mystery-region-card" data-mystery-region="'+id+'" aria-pressed="false"><img src="'+fallback+'" data-mystery-art="'+id+'" alt=""><span><small>'+en+'</small><strong>'+zh+'</strong><span>'+desc+'</span></span></button>').join('')+'</div>'+groups.map(([id,en,zh])=>'<section data-mystery-panel="'+id+'" hidden><section class="card"><div class="row"><button type="button" class="btn" data-mystery-lobby>← 返回分類</button><h2>'+zh+' · '+en+'</h2></div><h3>Series Cases · 劇集案件</h3><div class="hub-grid">'+lessons.filter(l=>regionOf(l)===id).map(tile).join('')+'</div></section><section class="card" id="originalCases-'+id+'"></section></section>').join('')+'<details class="card" id="mysteryNovelsBureau"><summary>推理懸疑小說 · 站內全文</summary></details><details class="card"><summary>其他調查委託</summary><button class="btn" data-academy-mode="stories">夜間調查局</button></details></div>';
 }
 if(ui.mysteryReading||!c||!d)return '<button class="btn" data-mystery-mode="investigate">← 回到案件調查</button>'+original();
 const s=state(lesson.id),b=(action,n,label,cls='')=>'<button type="button" class="btn '+cls+'" data-mystery-action="'+action+'" data-mystery-id="'+e(lesson.id)+'" data-mystery-index="'+e(n)+'">'+e(label)+'</button>',orderOK=s.order.join(',')===d.order.join(','),compareOK=s.compared===d.compareAnswer,ready=s.read.length===c.clues.length&&orderOK&&compareOK&&c.required.every(x=>s.picked.includes(x))&&d.compare.every(x=>s.picked.includes(x));
 const tabs=[['scene','現場'],['board','證據牆'],['timeline','時間線'],['interview','訪談'],['verdict','推論']];
 let body='';
 if(s.tab==='scene')body=explore(lesson.id,c,s,b);
 if(s.tab==='board')body=evidenceWall(lesson.id,s,c,b)+'<h3>Cross-check · 交叉比對</h3>'+(s.links.length===2?'<p class="case-note">'+s.links.map(i=>e(c.clues[i][0])).join(' ↔ ')+'</p>':'')+((d.compare.every(x=>s.links.includes(x))||compareOK)?'<p>'+e(d.compareQ)+'</p><div class="stack">'+d.compareOptions.map((o,i)=>b('compare',i,o,s.compared===i?'selected':'')).join('')+'</div>'+(s.compared!==null?'<p class="callout">'+(compareOK?'比對成功。':'這個判斷尚未得到兩份證據支持。')+'</p>':''):'<p>選兩份能互相印證的紀錄。若無法比對，請換一組。</p>')+b('tab','timeline','前往時間線 →','primary');
 if(s.tab==='timeline')body='<h2>Reconstruct the timeline</h2><p>按事件卡片，按照發生先後順序排列。</p>'+(s.read.length!==c.clues.length?'<p>先調查全部現場紀錄。</p>'+b('tab','scene','回現場'):'<div class="mystery-clues">'+[2,0,3,1].filter(i=>!s.order.includes(i)).map(i=>b('order',i,d.timeline[i][1])).join('')+'</div><div class="mystery-order">'+s.order.map((i,j)=>'<div><strong>'+ (j+1)+'. '+e(d.timeline[i][0])+'</strong><p>'+e(d.timeline[i][1])+'</p></div>').join('')+'</div>'+b('undo-order',0,'退回一步')+b('clear-order',0,'重新排列')+(s.order.length===4?'<p class="callout">'+(orderOK?'時間線正確。':'有事件順序不符，再核對紀錄。')+'</p>':'')+b('tab','interview','前往訪談 →','primary'));
 if(s.tab==='interview')body='<h2>Interview · '+e(d.witness)+'</h2><p class="small muted">選擇想追問的細節。</p>'+(s.read.includes(lesson.id==='crown-ep01'?2:3)?d.dialogue.map(([q,a],i)=>'<div class="mystery-dialogue">'+b('ask',i,q)+(s.asked.includes(i)?'<p>'+e(a)+'</p>':'')+'</div>').join(''):'<p>先找到與此人物有關的現場紀錄。</p>')+b('tab','verdict','前往推論 →','primary');
 if(s.tab==='verdict')body='<h2>Submit your deduction</h2><p>調查 '+s.read.length+'/4 · 比對 '+(compareOK?'✓':'未完成')+' · 時間線 '+(orderOK?'✓':'未完成')+'</p><p>'+e(c.question)+'</p><div class="stack">'+(s.solved?e(c.options[c.answer]):ready?c.options.map((o,i)=>b('verdict',i,o,s.answer===i?'selected':'')).join(''):'先完成現場、釘選支持推論的證物、證物比對與時間線。')+'</div>'+report(lesson.id,s,c,b)+(s.solved?'<details><summary>案件英文字彙</summary>'+d.words.map(w=>'<p><strong>'+e(w[0])+'</strong> · '+e(w[1])+' · '+e(w[2])+'</p>').join('')+'</details>':'');
 return '<section class="card mystery-hero"><div class="eyebrow">'+e(c.type)+'</div><h1>'+e(lesson.title)+'</h1><p>'+e(c.scene)+'</p><p>'+e(c.brief)+'</p><div class="row"><button class="btn" data-reading-list="mystery">← 案件列表</button><button class="btn" data-mystery-mode="reading">原文與單字教材</button></div><p>已調查 '+s.read.length+'/4 · 證據 '+s.picked.length+' 張'+(s.solved?' · 已完成':'')+'</p></section><div class="mystery-tabs">'+tabs.map(([id,name])=>b('tab',id,name,s.tab===id?'selected':'')).join('')+'</div>'+nextMove(lesson.id,c,d,s,b)+'<section class="card mystery-workspace">'+body+'</section><details class="case-options"><summary>案件工具</summary>'+b('restart',0,'重置本集調查')+'<p>'+e(d.hint && s.hint && s.tab!=='scene'?d.hint:'')+'</p></details>';
}
