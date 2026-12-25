import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
export const CASE_ID='midnight-inheritance-v1';
const KEY='astral-case:'+CASE_ID;
export const people=[
 ['Eleanor','Executor · 遺囑執行人','Responsible for delivering the sealed original.'],
 ['Oliver','Heir · 繼承人','Expects to inherit the house.'],
 ['Maya','Archivist · 檔案管理員','Responsible for document preservation.'],
 ['Thomas','Solicitor · 律師','Prepared the inventory and transfer rules.'],
 ['Beatrice','Cousin · 表親','Disputes the proposed sale of the estate.'],
 ['Arthur','Caretaker · 管家','Maintains the house and records visitors.']
];
export const chapters=[
 {title:'The Empty Safe',zh:'空蕩的保險箱',intro:'At midnight, the executor discovers that the original signed inheritance deed is missing. A public announcement is due the next morning.',locations:['Study','Hall'],required:['E1','E2','E3']},
 {title:'A Digital Shadow',zh:'數位足跡',intro:'The family group chat is full of accusations. Compare the actual records rather than accepting a screenshot at face value.',locations:['Drawing Room','Study'],required:['E4','E5','E6','T1']},
 {title:'The Unfinished Account',zh:'不完整的證詞',intro:'Two witnesses appear to disagree about the same document. Ask what each person actually saw, rather than what they inferred.',locations:['Library','Hall','Drawing Room'],required:['E7','E8','E9','T2','T3']},
 {title:'The Last Receipt',zh:'最後一張收據',intro:'Follow the chain of custody. Decide whether there is evidence of theft, a permitted transfer, or insufficient evidence.',locations:['Archive','Library'],required:['E10','E11','E12','T4']}
];
export const evidence=[
 ['E1',0,'Study','Safe inventory','23:40 — The original signed deed was checked in. A blue copy was listed separately.'],
 ['E2',0,'Hall','Visitor register','23:50 — Arthur records Oliver leaving the house. No parcel is noted.'],
 ['E3',0,'Study','Executor note','The executor authorises the archivist to relocate the original if moisture is detected, provided a signed receipt follows.'],
 ['E4',1,'Drawing Room','Family message screenshot','23:55 — Beatrice posts a cropped message: “I took the deed.” Sender and surrounding messages are missing.'],
 ['E5',1,'Study','Complete private message','23:52 — Oliver: “I took the deed copy to show my solicitor. The signed original stays in the safe.”'],
 ['E6',1,'Study','Email from Thomas','23:54 — A humidity alert was received. Please follow the executor’s preservation instruction and retain a receipt.'],
 ['E7',2,'Library','Humidity log','23:56 — A leak is recorded near the study safe; preservation protocol is triggered.'],
 ['E8',2,'Hall','Staff log','23:58 — Maya leaves the study carrying a sealed document wallet marked ORIGINAL.'],
 ['E9',2,'Drawing Room','Beatrice’s note','“He must have taken it.” The note contains an inference, not an eyewitness account.'],
 ['E10',3,'Archive','Archive intake receipt','00:04 — Sealed original deed received from Maya. Receipt is signed by the archive clerk and cites the executor note.'],
 ['E11',3,'Archive','Seal inspection','00:07 — The seal number matches the original inventory. The document remains intact.'],
 ['E12',3,'Library','Copy check','00:10 — Thomas compares Oliver’s blue copy with the original inventory: the copy bears no original signatures.']
];
export const questions=[
 ['T1',1,'Oliver','What exactly did you take?', ['E5'],'I distinctly remember taking the blue copy. I never said that I took the signed original.'],
 ['T2',2,'Beatrice','Did you actually see someone remove the original?', ['E4','E9'],'No. I assumed it was Oliver because I saw the screenshot. I did not witness the transfer.'],
 ['T3',2,'Arthur','What did you observe after the humidity alert?', ['E7','E8'],'I saw Maya carry a sealed wallet, but I could not see its contents. The staff log records the label, not its contents.'],
 ['T4',3,'Maya','Can you establish the chain of custody?', ['E3','E10','E11'],'I moved the original under Eleanor’s written permission. The signed archive receipt and matching seal establish where it went.']
];
// Optional follow-up interviews never gate the original four-episode storyline.
export const FOLLOWUPS=[
 {id:'F1',chapter:0,person:'Eleanor',requires:['E3'],support:'E3',prompt:'What limits did you place on the preservation procedure?',reply:'My permission was conditional. A receipt was required; permission alone does not establish that a transfer occurred.'},
 {id:'F2',chapter:1,person:'Oliver',requires:['E4','E5','T1'],support:'E5',prompt:'What context is missing from the quotation?',reply:'The word “copy” matters. Please distinguish the document I described from the signed original.'},
 {id:'F3',chapter:1,person:'Thomas',requires:['E3','E6'],support:'E6',prompt:'Why did you send the preservation reminder?',reply:'The message responds to a humidity alert. It is an instruction, not a confirmation that anyone completed the procedure.'},
 {id:'F4',chapter:2,person:'Beatrice',requires:['E9','T2'],support:'T2',prompt:'How confident are you about your allegation?',reply:'I was drawing a conclusion, not reporting something I witnessed. I should have checked the complete message.'},
 {id:'F5',chapter:2,person:'Arthur',requires:['E8','T3'],support:'T3',prompt:'What could you verify personally?',reply:'I could report the wallet and its label. I could not independently verify the contents.'},
 {id:'F6',chapter:3,person:'Maya',requires:['E3','E10','E11','T4'],support:'E10',prompt:'Which record independently documents the handover?',reply:'The archive clerk signed the receipt. Compare that with the seal inspection before reaching a conclusion.'}
];
export const PEOPLE_RELATIONS=[
 ['Eleanor','Thomas','Estate administration · 遺產管理'],
 ['Eleanor','Maya','Preservation authority · 文件保存授權'],
 ['Oliver','Beatrice','Relatives · 親屬'],
 ['Thomas','Oliver','Solicitor and heir · 律師與繼承人'],
 ['Maya','Arthur','House and archive staff · 屋內及檔案工作人員']
];
const known=new Set([...evidence.map(x=>x[0]),...questions.map(x=>x[0])]);
const profileLabels=['unassessed','review','supported','uncertain'];
export function availableFollowups(s,person){return FOLLOWUPS.filter(q=>q.person===person&&q.chapter<=s.chapter&&q.requires.every(id=>s.read.includes(id)));}
export function cleanInterviews(raw,chapter,read){
 const out={};for(const q of FOLLOWUPS){if(q.chapter<=chapter&&q.requires.every(id=>read.includes(id))&&raw?.[q.id]===q.support)out[q.id]=q.support;}return out;
}
export function answerFollowup(s,id,selected){
 const q=FOLLOWUPS.find(x=>x.id===id);if(!q||!availableFollowups(s,q.person).includes(q)||!s.read.includes(selected))return null;
 return selected===q.support;
}
export function cleanProfiles(raw){
 const out={};for(const [name] of people){const item=raw?.[name];if(!item||typeof item!=='object')continue;
 out[name]={status:profileLabels.includes(item.status)?item.status:'unassessed',note:typeof item.note==='string'?item.note.slice(0,3000):''};
 }return out;
}
export const RELATIONS=Object.freeze({supports:'Supports · 支持',contradicts:'Contradicts · 矛盾',context:'Adds context · 補充背景',uncertain:'Uncertain · 尚待查證'});
export function cleanLinks(raw,read){
 const allowed=new Set(read),seen=new Set(),out=[];
 if(!Array.isArray(raw))return out;
 for(const item of raw){
  if(!item||!allowed.has(item.from)||!allowed.has(item.to)||item.from===item.to||!Object.hasOwn(RELATIONS,item.relation))continue;
  const key=item.from+'>'+item.to;if(seen.has(key))continue;seen.add(key);
  out.push({from:item.from,to:item.to,relation:item.relation,note:typeof item.note==='string'?item.note.trim().slice(0,1000):''});
  if(out.length===100)break;
 }
 return out;
}
export function upsertLink(s,from,to,relation,note=''){
 const candidate=cleanLinks([{from,to,relation,note}],s.read);
 if(!candidate.length)return null;
 const existing=cleanLinks(s.links,s.read).filter(x=>x.from!==from||x.to!==to);
 if(existing.length>=100)return null;
 return [...existing,candidate[0]];
}
// Explicit timestamps only; untimed statements are never assigned invented times.
export const TIMED_RECORDS=Object.freeze(['E1','E2','E5','E6','E4','E7','E8','E10','E11','E12']);
export const COMPARISONS=[
 {id:'crop-context',ids:['E4','E5'],prompt:'Does the cropped message establish which document was taken?',options:['Yes, it identifies the signed original.','No, the full message distinguishes a copy from the original.','Both messages confirm that nothing was taken.'],answer:1,why:'“Deed copy” is more specific than “deed”. The cropped quotation removes essential context. A missing detail is not automatically proof of a lie.'},
 {id:'observation-inference',ids:['E9','T2'],prompt:'What is the status of Beatrice’s allegation?',options:['A direct eyewitness account.','An independently verified record.','An inference based on an incomplete message.'],answer:2,why:'“Must have” expresses a deduction here. Her interview explicitly states that she did not witness the transfer.'},
 {id:'label-content',ids:['E8','T3'],prompt:'Do these records disagree about what Arthur observed?',options:['No. The staff log reports a label, not verified contents.','Yes. Arthur denies that Maya carried anything.','Yes. The log establishes the contents beyond doubt.'],answer:0,why:'Both records are compatible: observing a labelled wallet is not the same as inspecting its contents.'},
 {id:'receipt-seal',ids:['E10','E11'],prompt:'How does the seal inspection relate to the receipt?',options:['It proves that the receipt was forged.','It supports the identification of the received document.','It is unrelated to the document.'],answer:1,why:'The receipt records the transfer; the matching seal adds independent identifying information. The two records support one another.'}
];
export function cleanTimeline(raw,read){
 const allowed=TIMED_RECORDS.filter(id=>read.includes(id)),saved=Array.isArray(raw)?[...new Set(raw.filter(id=>allowed.includes(id)))]:[];
 return [...saved,...allowed.filter(id=>!saved.includes(id)).sort((a,b)=>Number(a.slice(1))-Number(b.slice(1)))];
}
export function moveTimeline(order,id,delta){
 const i=order.indexOf(id),j=i+delta;if(i<0||![-1,1].includes(delta)||j<0||j>=order.length)return order.slice();
 const next=order.slice();[next[i],next[j]]=[next[j],next[i]];return next;
}
export function timelineAssessment(order,read){
 const expected=TIMED_RECORDS.filter(id=>read.includes(id));
 const actual=cleanTimeline(order,read);
 const positions=expected.map(id=>actual.indexOf(id));
 let reversed=0;for(let i=0;i<positions.length;i++)for(let j=i+1;j<positions.length;j++)if(positions[i]>positions[j])reversed++;
 return {count:expected.length,ready:expected.length>=2,correct:expected.length>=2&&reversed===0,reversed};
}
export function availableComparisons(read){return COMPARISONS.filter(c=>c.ids.every(id=>read.includes(id)));}
export function cleanComparisons(raw,read){
 const result={};for(const c of availableComparisons(read)){const answer=raw?.[c.id];if(Number.isInteger(answer)&&answer>=0&&answer<c.options.length)result[c.id]=answer;}return result;
}
export function cleanState(raw={}){
 const chapter=Math.max(0,Math.min(3,Number.isInteger(raw.chapter)?raw.chapter:0));
 const unlocked=new Set([...evidence.filter(x=>x[1]<=chapter).map(x=>x[0]),...questions.filter(x=>x[1]<=chapter).map(x=>x[0])]);
 const ids=v=>Array.isArray(v)?[...new Set(v.filter(x=>known.has(x)&&unlocked.has(x)))]:[];
 const read=ids(raw.read),pins=ids(raw.pins).filter(x=>read.includes(x));
 return {chapter,read,pins,links:cleanLinks(raw.links,read),timeline:cleanTimeline(raw.timeline,read),comparisons:cleanComparisons(raw.comparisons,read),interviews:cleanInterviews(raw.interviews,chapter,read),profiles:cleanProfiles(raw.profiles),hypothesis:typeof raw.hypothesis==='string'?raw.hypothesis:'',journal:typeof raw.journal==='string'?raw.journal:'',ending:['supported','insufficient','unsupported'].includes(raw.ending)?raw.ending:'',attempts:Number.isInteger(raw.attempts)?Math.max(0,raw.attempts):0};
}
export function canAdvance(s){return chapters[s.chapter].required.every(id=>s.read.includes(id));}
export function assessDeduction(s,claim){
 if(s.chapter!==3||!canAdvance(s))return null;
 if(claim==='uncertain')return 'insufficient';
 if(claim==='transfer'&&['E3','E8','E10','E11'].every(id=>s.pins.includes(id)))return 'supported';
 return 'unsupported';
}
const clue=id=>evidence.find(x=>x[0]===id)||questions.find(x=>x[0]===id);
const textOf=id=>{const x=clue(id);return x?(id.startsWith('T')?x[5]:x[4]):'';};
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
// What to do next, in one sentence. It names a record only when that record is needed for this episode.
export function nextMove(s){
 if(s.ending==='supported')return null;
 const id=chapters[s.chapter].required.find(x=>!s.read.includes(x));
 if(id){
  const c=clue(id);
  if(id.startsWith('T')){const need=c[4].find(x=>!s.read.includes(x));if(!need)return {text:'去問 '+c[2]+'，按「出示證據並追問」。',tab:'people',person:c[2]};const n=clue(need);return {text:'到 '+n[2]+' 打開 '+need+' 這份紀錄。',tab:'scene',place:n[2]};}
  return {text:'到 '+c[2]+' 打開 '+id+' 這份紀錄。',tab:'scene',place:c[2]};
 }
 if(s.chapter<3)return {text:'這一集必看的紀錄都看完了，拉到最下面就能進入下一集。'};
 const pins=['E3','E8','E10','E11'].filter(x=>!s.pins.includes(x)).length;
 return pins?{text:'找出能說明「文件被誰、依什麼許可、送去哪裡」的四份紀錄，按「釘選證據」。還差 '+pins+' 份。',tab:'scene'}:{text:'證據齊了，到「推論」選出結論。',tab:'deduction'};
}
export function mountAdvancedCase(root){
 let s=cleanState(studioLog()[KEY]),open=false,tab='scene',place='',person='',notice='';
 const button=(label,fn,cls='btn')=>{const b=node('button',label,cls);b.type='button';b.onclick=fn;return b;};
 const row=()=>{const n=node('div',null,'row');n.style.flexWrap='wrap';return n;};
 const save=patch=>{const next=cleanState({...s,...patch});if(!saveStudio(KEY,{...next,kind:'astral-case',caseId:CASE_ID,solved:next.ending==='supported'})){notice='本機儲存失敗，請檢查容量。';return false;}s=next;return true;};
 const update=patch=>{if(save(patch))render();else{const status=root.querySelector('[role="status"]');if(status)status.textContent=notice;}};
 const read=id=>update({read:[...s.read,id]});
 const pin=id=>update({pins:s.pins.includes(id)?s.pins.filter(x=>x!==id):[...s.pins,id]});
 function render(){
 root.replaceChildren();root.className='card';
 const header=node('div',null,'eyebrow');header.textContent='ADVANCED CASE · BRITISH MYSTERY';root.append(header,node('h2','The Midnight Inheritance · 午夜遺產之謎'));
 if(!open){root.append(node('p','六名人物、五個調查場景、四集連載。原創虛構案件，無劇集劇透。'),node('p',s.ending==='supported'?'已結案 · 可以回顧':('Episode '+(s.chapter+1)+' / 4 · 已調查 '+s.read.length+' 份紀錄')),button(s.read.length?'繼續調查':'開始調查',()=>{open=true;render()},'btn primary'));return;}
 root.append(button('← 返回案件入口',()=>{open=false;render()}),node('h3','Episode '+(s.chapter+1)+' · '+chapters[s.chapter].title),node('p',chapters[s.chapter].zh+' · '+chapters[s.chapter].intro));
 const bar=row();for(const [id,label] of [['scene','現場與手機證據'],['people','人物與審問'],['board','證據牆'],['timeline','時間線'],['compare','矛盾分析'],['deduction','推論'],['journal','調查筆記']]){const b=button(label,()=>{tab=id;notice='';render()},'btn '+(tab===id?'primary':''));b.setAttribute('aria-pressed',String(tab===id));bar.append(b)}root.append(bar);
 const status=node('p',notice||('已調查 '+s.read.length+' · 釘選 '+s.pins.length+' · 關聯 '+s.links.length));status.setAttribute('role','status');root.append(status);
 const move=nextMove(s);if(move){const box=node('p',null,'case-next');const words=node('span');words.append(node('b','下一步'),' '+move.text);box.append(words);if(move.tab&&!(tab===move.tab&&(!move.place||place===move.place)&&(!move.person||person===move.person)))box.append(button('帶我去',()=>{tab=move.tab;if(move.place)place=move.place;if(move.person)person=move.person;notice='';render()},'btn primary'));root.append(box);}
 const card=(id,title,text)=>{const n=node('article',null,'card');n.append(node('strong',id+' · '+title));if(s.read.includes(id))n.append(node('p',text),button(s.pins.includes(id)?'取消釘選':'釘選證據',()=>pin(id)));else n.append(button('開啟紀錄',()=>read(id)));return n;};
 if(tab==='scene'){
 const locations=[...new Set(chapters.slice(0,s.chapter+1).flatMap(x=>x.locations))];if(!locations.includes(place))place=chapters[s.chapter].locations[0];
 const places=row();for(const p of locations)places.append(button(p,()=>{place=p;render()},'btn '+(p===place?'primary':'')));root.append(places,node('h3',place));
 for(const [id,ep,loc,title,text] of evidence)if(ep<=s.chapter&&loc===place)root.append(card(id,title,text));
 }
 if(tab==='people'){
 const grid=node('div',null,'hub-grid');for(const [name,role,desc] of people){const n=node('article',null,'card');n.append(node('strong',name+' · '+role),node('p',desc),button('查看證詞',()=>{person=name;render()}));grid.append(n)}root.append(grid);
 if(person){root.append(node('h3',person+' · Interview'));const qs=questions.filter(x=>x[1]<=s.chapter&&x[2]===person);if(!qs.length)root.append(node('p','目前沒有可追問的證詞。'));for(const [id,ep,p,prompt,requires,answer] of qs){const n=node('article',null,'card');n.append(node('p',prompt));if(s.read.includes(id))n.append(node('p',answer),button(s.pins.includes(id)?'取消釘選':'釘選證詞',()=>pin(id)));else{const b=button('出示證據並追問',()=>read(id));b.disabled=!requires.every(x=>s.read.includes(x));n.append(b);if(b.disabled)n.append(node('small','先調查 '+requires.join('、')));}root.append(n);}}
 if(person){
 const profile=s.profiles[person]||{status:'unassessed',note:''};
 const sheet=node('section',null,'card');sheet.append(node('h3',person+' · Investigator dossier'),node('p','記下你對此人證詞的暫時判斷、可能動機與待查證事項。這些是私人筆記，不是系統認定的嫌疑或事實。'));
 const label=node('label','Assessment · 判斷狀態'),select=node('select');select.className='field';select.setAttribute('aria-label','Profile assessment');
 for(const [value,title] of [['unassessed','尚未判斷'],['review','需要查證'],['supported','目前有資料支持'],['uncertain','保留判斷']]){const option=node('option',title);option.value=value;select.append(option);}select.value=profile.status;label.append(select);
 const note=node('textarea');note.className='field';note.rows=4;note.maxLength=3000;note.value=profile.note;note.setAttribute('aria-label','Profile notes');note.placeholder='Possible motive / alibi / evidence / open questions';
 sheet.append(label,note,button('儲存人物檔案',()=>{notice='人物檔案已儲存';update({profiles:{...s.profiles,[person]:{status:select.value,note:note.value}}})},'btn primary'));root.append(sheet);
 const followups=availableFollowups(s,person);
 root.append(node('h3','Evidence-led interview · 證據式追問'),node('p','從已讀紀錄中挑選最直接回答問題的證據，再提出追問。'));
 if(!followups.length)root.append(node('p','暫無已解鎖的額外追問；先完成現場調查或基本訪談。'));
 for(const q of followups){
  const n=node('article',null,'card');n.append(node('h4',q.prompt));
  if(s.interviews[q.id])n.append(node('p','Evidence accepted · '+s.interviews[q.id]),node('p',q.reply));
  else{
   const label=node('label','Select evidence · 選擇佐證'),select=node('select');select.className='field';select.style.maxWidth='100%';select.setAttribute('aria-label','Interview evidence '+q.id);
   const blank=node('option','選擇一份紀錄');blank.value='';select.append(blank);
   for(const id of s.read){const c=clue(id),o=node('option',id+' · '+(id.startsWith('T')?c[2]+' — '+c[3]:c[3]));o.value=id;select.append(o);}
   label.append(select);const feedback=node('p','');feedback.setAttribute('aria-live','polite');
   n.append(label,button('提交佐證並追問',()=>{const result=answerFollowup(s,q.id,select.value);if(result!==true){feedback.textContent=result===null?'請先選擇已讀紀錄。':'這份紀錄不是本題最直接的佐證。請回頭核對問題與原文。';return;}notice='追問紀錄已儲存';update({interviews:{...s.interviews,[q.id]:select.value}});},'btn primary'),feedback);
  }root.append(n);
 }
 }
 const network=node('section',null,'card');network.append(node('h3','Relationship network · 人物關係'),node('p','已知角色關係；不代表任何人有罪。點選人物開啟個人調查檔案。'));
 for(const [a,b,relation] of PEOPLE_RELATIONS){const line=row();line.append(button(a,()=>{person=a;render()}),node('span','↔ '+relation+' ↔'),button(b,()=>{person=b;render()}));network.append(line);}root.append(network);
 }
 if(tab==='board'){
 root.append(node('h3','Pinned evidence'),node('p','比較原文：親眼所見、推測、完整訊息與文件收據並不具有相同證明力。'));
 for(const id of s.pins)root.append(card(id,id.startsWith('T')?'Witness statement':'Document',textOf(id)));
 if(!s.pins.length)root.append(node('p','尚未釘選證據。'));
 root.append(node('h3','Evidence connections · 自由證據關聯'),node('p','從已調查的紀錄選擇兩份證據，標記它們的關係並寫下自己的理由。這是私人推論，不會被當作已確認事實。'));
 const titleOf=id=>{const c=clue(id);return id+' · '+(id.startsWith('T')?c[2]+' — '+c[3]:c[3]);};
 const select=(label,items)=>{const wrap=node('label',label);wrap.className='stack';const input=node('select');input.className='field';input.style.maxWidth='100%';input.style.minWidth='0';for(const [value,name] of items){const o=node('option',name);o.value=value;input.append(o);}wrap.append(input);root.append(wrap);return input;};
 if(s.read.length>=2){
  const choices=s.read.map(id=>[id,titleOf(id)]),from=select('Evidence A · 起點',choices),to=select('Evidence B · 終點',choices),relation=select('Relationship · 關係',Object.entries(RELATIONS));
  from.setAttribute('aria-label','Evidence A');to.setAttribute('aria-label','Evidence B');relation.setAttribute('aria-label','Relationship');to.selectedIndex=1;
  const note=node('textarea');note.className='field';note.rows=3;note.maxLength=1000;note.placeholder='Why do these records connect?';note.setAttribute('aria-label','Connection reasoning');root.append(note);
  const preview=node('div',null,'card');root.append(preview);
  const show=()=>{preview.replaceChildren(node('strong',titleOf(from.value)),node('p',textOf(from.value)),node('strong',titleOf(to.value)),node('p',textOf(to.value)));};
  const edit=()=>{const old=s.links.find(x=>x.from===from.value&&x.to===to.value);relation.value=old?.relation||'supports';note.value=old?.note||'';show();};
  from.onchange=to.onchange=edit;edit();
  root.append(button('儲存證據關聯',()=>{const links=upsertLink(s,from.value,to.value,relation.value,note.value);if(!links){notice='請選兩份不同紀錄，或確認關聯數量未達上限。';status.textContent=notice;return;}if(save({links})){notice='證據關聯已儲存';render();}else status.textContent=notice;},'btn primary'));
 }else root.append(node('p','至少開啟兩份紀錄才可建立關聯。'));
 for(const link of s.links){
  const n=node('article',null,'card');
  n.append(node('strong',titleOf(link.from)+' → '+titleOf(link.to)),node('p',RELATIONS[link.relation]),node('p',link.note||'尚無理由'),button('移除關聯',()=>update({links:s.links.filter(x=>x.from!==link.from||x.to!==link.to)})));
  root.append(n);
 }
}
 if(tab==='timeline'){
 root.append(node('h3','Timeline · 自由重組'),node('p','按照紀錄中的時間排列事件。注意午夜後已經是下一天；事件發生時間與你發現證據的順序不同。沒有明確時間的紀錄不列入排序。'));
 const ordered=node('ol');ordered.style.paddingInlineStart='1.5rem';
 s.timeline.forEach((id,i)=>{
  const c=clue(id),item=node('li',null,'card');item.style.minWidth='0';
  item.append(node('strong',id+' · '+c[3]),node('p',textOf(id)));
  const controls=row(),up=button('↑ 提前',()=>{notice='';update({timeline:moveTimeline(s.timeline,id,-1)})}),down=button('↓ 延後',()=>{notice='';update({timeline:moveTimeline(s.timeline,id,1)})});
  up.disabled=i===0;down.disabled=i===s.timeline.length-1;up.setAttribute('aria-label','Move '+id+' earlier');down.setAttribute('aria-label','Move '+id+' later');
  controls.append(up,down);item.append(controls);ordered.append(item);
 });
 root.append(ordered);
 const check=button('核對時間線',()=>{const r=timelineAssessment(s.timeline,s.read);notice=r.correct?'時間線正確：目前已發現的時間紀錄順序一致。':'目前有 '+r.reversed+' 組事件先後顛倒。請核對時間與日期交界。';status.textContent=notice;},'btn primary');
 check.disabled=s.timeline.length<2;root.append(check);
 if(s.timeline.length<2)root.append(node('p','至少調查兩份含明確時間的紀錄。'));
 const untimed=s.read.filter(id=>!TIMED_RECORDS.includes(id));
 if(untimed.length){const list=node('details');list.append(node('summary','未標明事件時間的已讀紀錄'));for(const id of untimed)list.append(node('p',id+' — '+textOf(id)));root.append(list);}
 }
 if(tab==='compare'){
 root.append(node('h3','Contradiction Lab · 證詞與證據辨析'),node('p','辨別真正的矛盾、缺漏的語境、推測及互相支持的紀錄。只會顯示兩份資料均已調查的題目。'));
 const available=availableComparisons(s.read);
 if(!available.length)root.append(node('p','目前尚未取得可供交叉分析的證據組。繼續現場調查與人物訪談。'));
 for(const c of available){
  const panel=node('article',null,'card');panel.append(node('h4',c.prompt));
  for(const id of c.ids)panel.append(node('strong',id),node('p',textOf(id)));
  const chosen=s.comparisons[c.id],answered=Number.isInteger(chosen);
  c.options.forEach((option,i)=>{const b=button(option,()=>update({comparisons:{...s.comparisons,[c.id]:i}}),'btn '+(answered&&i===chosen?'primary':''));b.style.whiteSpace='normal';b.style.textAlign='left';b.disabled=answered;panel.append(b);});
  if(answered)panel.append(node('p',chosen===c.answer?'Correct · 辨析正確':'Review · 重新核對'),node('p',c.why),button('重新作答',()=>{const next={...s.comparisons};delete next[c.id];update({comparisons:next});}));
  root.append(panel);
 }
 }
 if(tab==='deduction'){
 const input=node('textarea');input.className='field';input.rows=5;input.maxLength=12000;input.value=s.hypothesis;input.placeholder='My hypothesis / supporting evidence / alternative explanation';input.onchange=()=>save({hypothesis:input.value});root.append(node('h3','自由假設'),input,button('保存假設',()=>update({hypothesis:input.value})));
 if(s.chapter<3)root.append(node('p','結論將於第四集開放，現階段可以修改假設。'));
 else{root.append(node('p','提交結論前，請釘選支持你推論的紀錄。系統以固定證據規則檢查，不使用 AI 自動評判文字。'));
 for(const [id,label] of [['theft','Oliver stole the signed original.'],['transfer','The original was transferred under permission.'],['uncertain','The available evidence is insufficient for a conclusion.']]){const b=button(label,()=>{const ending=assessDeduction(s,id);if(!ending)return;notice=ending==='supported'?'結案：證據鏈支持合法轉移。':ending==='insufficient'?'保留判斷：可再蒐集與核對證據。':'目前推論或釘選證據不足；回頭核對完整訊息與交接紀錄。';update({ending,attempts:s.attempts+1,hypothesis:input.value})});b.disabled=!canAdvance(s);root.append(b);}
 if(s.ending)root.append(node('p',s.ending==='supported'?'SUPPORTED · 已結案':s.ending==='insufficient'?'OPEN CASE · 保留判斷':'REOPEN · 待補證據'));
 }}
 if(tab==='journal'){const note=node('textarea');note.className='field';note.rows=7;note.maxLength=20000;note.value=s.journal;note.placeholder='Claim / evidence / reasoning / uncertainty';note.onchange=()=>save({journal:note.value});root.append(note,button('儲存調查報告',()=>update({journal:note.value})),button('匯出英文調查筆記',()=>{const blob=new Blob([['The Midnight Inheritance','My hypothesis:',s.hypothesis,'Journal:',note.value,'Pinned evidence:',...s.pins.map(id=>id+' — '+textOf(id)),'My evidence connections:',...s.links.map(x=>x.from+' → '+x.to+' ['+RELATIONS[x.relation]+'] '+x.note),'My timeline (not necessarily verified):',...s.timeline.map(id=>id+' — '+textOf(id)),'My comparisons:',...availableComparisons(s.read).filter(c=>Number.isInteger(s.comparisons[c.id])).map(c=>c.prompt+' — '+c.options[s.comparisons[c.id]]),'My personal dossiers (not established facts):',...Object.entries(s.profiles).map(([name,v])=>name+' ['+v.status+'] '+v.note),'Follow-up interviews:',...FOLLOWUPS.filter(q=>s.interviews[q.id]).map(q=>q.person+' — '+q.prompt+' ['+q.support+'] '+q.reply),'Status: '+(s.ending||'open')].join('\n\n')],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob),a=node('a');a.href=url;a.download='midnight-inheritance-journal.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}));}
 if(s.chapter<3){const next=button('解鎖下一集 →',()=>{if(canAdvance(s)){notice='';tab='scene';place='';update({chapter:s.chapter+1})}},'btn primary');next.disabled=!canAdvance(s);root.append(node('p','本集必要調查 '+chapters[s.chapter].required.filter(x=>s.read.includes(x)).length+'/'+chapters[s.chapter].required.length),next);}
 }
 render();
}
