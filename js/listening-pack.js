// RC5.4-A: independent local listening materials. Never touches the shared voice catalog.
const DB='ecu-listening-packs-v1', MAX=40*1024*1024;
const el=(tag,txt,attrs={})=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;};
const btn=(txt,fn)=>{const b=el('button',txt,{type:'button',class:'btn'});b.addEventListener('click',fn);return b;};
function db(){return new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('packs',{keyPath:'packId'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});}
async function transaction(mode,fn){const d=await db();try{return await new Promise((ok,no)=>{const tx=d.transaction('packs',mode),q=fn(tx.objectStore('packs'));tx.oncomplete=()=>ok(q.result);tx.onerror=tx.onabort=()=>no(tx.error||Error('Storage transaction failed'));});}finally{d.close();}}
const decode=new TextDecoder('utf-8',{fatal:true});
async function unzip(file){
 if(file.size>MAX)throw Error('ZIP 超過 40 MB');
 const a=new Uint8Array(await file.arrayBuffer()),v=new DataView(a.buffer);
 let p=a.length-22,stop=Math.max(0,a.length-65557);
 while(p>=stop&&v.getUint32(p,true)!==0x06054b50)p--;
 if(p<stop)throw Error('ZIP 結尾無效');
 const count=v.getUint16(p+10,true),size=v.getUint32(p+12,true),start=v.getUint32(p+16,true);
 if(count>120||start+size>p||v.getUint16(p+4,true)||v.getUint16(p+6,true))throw Error('不支援的 ZIP 格式');
 const out=new Map();let pos=start,total=0;
 for(let i=0;i<count;i++){
  if(pos+46>start+size||v.getUint32(pos,true)!==0x02014b50)throw Error('ZIP 目錄無效');
  const flags=v.getUint16(pos+8,true),method=v.getUint16(pos+10,true),compressed=v.getUint32(pos+20,true),len=v.getUint32(pos+24,true),n=v.getUint16(pos+28,true),ex=v.getUint16(pos+30,true),c=v.getUint16(pos+32,true),off=v.getUint32(pos+42,true);
  if(pos+46+n+ex+c>start+size)throw Error('ZIP 目錄長度錯誤');
  const name=decode.decode(a.subarray(pos+46,pos+46+n));pos+=46+n+ex+c;
  if(name.endsWith('/')||!(/(^|\/)listening-pack\.json$|\.mp3$/i.test(name)))continue;
  if(name.includes('..')||name.startsWith('/')||name.includes('\\')||flags&1||len>MAX||total+len>MAX||off+30>start||v.getUint32(off,true)!==0x04034b50)throw Error('不安全或不支援的 ZIP 檔案');
  const b=off+30+v.getUint16(off+26,true)+v.getUint16(off+28,true);
  if(b+compressed>start)throw Error('ZIP 資料截斷');
  const input=a.slice(b,b+compressed);let data;
  if(method===0)data=input;
  else if(method===8){if(typeof DecompressionStream==='undefined')throw Error('瀏覽器不支援 ZIP 解壓，請先解壓並選取 JSON 與 MP3');const reader=new Blob([input]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();const chunks=[];let bytes=0;try{while(true){const r=await reader.read();if(r.done)break;bytes+=r.value.length;if(bytes>len||bytes>MAX)throw Error('ZIP 解壓大小異常');chunks.push(r.value);}}finally{await reader.cancel().catch(()=>{});}data=new Uint8Array(await new Blob(chunks).arrayBuffer());}
  else throw Error('不支援此 ZIP 壓縮方式');
  if(data.length!==len)throw Error('ZIP 長度不一致');
  const leaf=name.split('/').pop();if(out.has(leaf))throw Error('ZIP 內有重複檔名');
  out.set(leaf,new Blob([data],{type:leaf.endsWith('.mp3')?'audio/mpeg':'application/json'}));total+=len;
 }
 return out;
}
const validId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,120}$/.test(x);
const short=(x,n=5000)=>typeof x==='string'&&x.length>0&&x.length<=n;
export async function validatePack(files){
 const jf=files.get('listening-pack.json');if(!jf||jf.size>1024*1024)throw Error('缺少 listening-pack.json 或格式過大');
 const p=JSON.parse(await jf.text());
 if(p.schemaVersion!=='ecu-listening-proposal-1.0'||!validId(p.packId)||!Array.isArray(p.items)||!p.items.length||p.items.length>30)throw Error('不支援的教材版本');
 const ids=new Set(),qids=new Set(),audio={};let size=0;
 for(const x of p.items){
  if(!validId(x.id)||ids.has(x.id)||!short(x.title,180)||!['TOEIC','IELTS','TOEFL'].includes(x.exam)||!short(x.part,40)||!['en-GB','en-US','en-AU','en-US-AU'].includes(x.accent)||x.voiceSource!=='synthetic-naturalistic'||!short(x.transcript,20000)||!Array.isArray(x.questions)||!x.questions.length||x.questions.length>60)throw Error('教材欄位無效');
  ids.add(x.id);const name=x.audioPath?.split('/').pop();if(!name||!/^[-a-zA-Z0-9_.]+\.mp3$/.test(name)||!files.has(name)||!/^\w{64}$/.test(x.sha256||''))throw Error('缺少音檔或 SHA-256');
  const blob=files.get(name);size+=blob.size;if(size>MAX||!blob.size)throw Error('音檔大小超出限制');
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');
  if(hash!==x.sha256.toLowerCase())throw Error('音檔校驗不符：'+name);
  audio[x.id]=blob;
  for(const q of x.questions){
   if(!validId(q.id)||qids.has(q.id)||!short(q.prompt,2000)||!short(q.skill,100))throw Error('題目欄位無效');
   qids.add(q.id);
   if(q.type==='multiple-choice'){if(!Array.isArray(q.options)||q.options.length<2||q.options.length>8||!q.options.every(z=>short(z,500))||!Number.isInteger(q.answerIndex)||q.answerIndex<0||q.answerIndex>=q.options.length)throw Error('選擇題格式無效');}
   else if(q.type==='fill-in'){if(!Array.isArray(q.acceptedAnswers)||!q.acceptedAnswers.length||!q.acceptedAnswers.every(z=>short(z,200)))throw Error('填空題格式無效');}
   else throw Error('不支援的題型');
  }
 }
 return {packId:p.packId,items:p.items,audio};
}
export const normalizeListeningAnswer=(s,kind)=>kind==='digits-only'?String(s).trim().replace(/[\s()-]/g,''):String(s).trim().toLowerCase().replace(/\s+/g,' ');
const modeFor=x=>x.exam==='IELTS'?'ieltsListening':x.exam==='TOEFL'?'toeflListening':'listening';
export function mountListeningPack(root,{savePractice,exam}={}){
 const heading=el('h2','Listening Audio Packs · 仿真人聽力');const help=el('p','匯入 ECU 聽力 ZIP 一次即可離線重用；也可解壓後選取 listening-pack.json 與全部 MP3。音檔保存在本機，不是公開教材或真人錄音。');
 const status=el('p','讀取本機教材…',{role:'status',class:'small muted'}),pick=el('input',null,{type:'file',multiple:'',accept:'.zip,.json,.mp3','aria-label':'匯入聽力教材 ZIP 或 JSON 與 MP3'});pick.style.maxWidth='100%';
 const library=el('div'),work=el('div');root.replaceChildren(heading,help,pick,status,library,work);
 let activeAudio=null,url='',timer=null,observer;
 function stop(){if(timer!==null){clearInterval(timer);timer=null;}if(activeAudio){activeAudio.pause();activeAudio.removeAttribute('src');activeAudio.load();activeAudio=null;}if(url){URL.revokeObjectURL(url);url='';}}
 observer=new MutationObserver(()=>{if(!root.isConnected){stop();observer.disconnect();}});observer.observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
 async function refresh(){try{const packs=await transaction('readonly',o=>o.getAll());if(!root.isConnected)return;library.replaceChildren();let count=0;for(const p of packs){for(const x of p.items){if(exam&&x.exam!==exam)continue;count++;const row=el('div',null,{class:'row'});row.style.flexWrap='wrap';row.append(el('strong',x.title+' · '+x.exam+' '+x.part+' · '+(x.accent==='en-US-AU'?'美式／澳洲混合':x.accent)+' · '+x.questions.length+' 題'),btn('正式模擬',()=>begin(p,x,true)),btn('精聽練習',()=>begin(p,x,false)));library.append(row);}}status.textContent=count?'已載入 '+count+' 組聽力。':'目前沒有此類型的本機教材。';}catch(e){status.textContent='無法讀取本機教材：'+e.message;}}
 pick.addEventListener('change',async()=>{const selected=Array.from(pick.files||[]);if(!selected.length)return;pick.disabled=true;try{let files;if(selected.length===1&&/\.zip$/i.test(selected[0].name))files=await unzip(selected[0]);else{files=new Map();for(const f of selected){if(files.has(f.name))throw Error('重複檔名');files.set(f.name,f);}}const pack=await validatePack(files);await transaction('readwrite',o=>o.put(pack));if(root.isConnected)await refresh();}catch(e){status.textContent='匯入失敗：'+e.message;}finally{pick.disabled=false;pick.value='';}});
 function begin(pack,x,examMode){
  stop();work.replaceChildren();let plays=0,submitted=false,preview=examMode&&x.exam!=='TOEFL'?Math.min(60,Math.max(0,Number(x.previewSeconds??30)||0)):0,completed=false,playing=false;
  const form=el('form'),feedback=el('div',null,{role:'status'}),info=el('p',examMode?(x.exam==='TOEFL'?'先聽完再顯示題目；只播放一次。':'讀題後可開始；只播放一次，完整播放後提交。'):'精聽可重播、調速，提交後顯示答案與逐字稿。');
  const hideQuestions=examMode&&x.exam==='TOEFL';form.hidden=hideQuestions;
  const audio=el('audio',null,{preload:'none',playsinline:''});activeAudio=audio;url=URL.createObjectURL(pack.audio[x.id]);audio.src=url;
  const play=btn(preview>0?'讀題 '+preview+' 秒':'播放音檔',async()=>{if(preview>0||submitted||playing||(examMode&&plays>0))return;try{await audio.play();}catch(e){feedback.textContent='無法播放：'+e.message;}});
  const rate=el('select',null,{'aria-label':'播放速度'});for(const speed of ['0.75','0.9','1','1.15'])rate.append(el('option',speed+'×',{value:speed}));rate.value='1';rate.onchange=()=>audio.playbackRate=Number(rate.value);
  const submit=el('button','提交全部答案',{type:'submit',class:'btn primary'});submit.disabled=true;play.disabled=preview>0;
  if(preview>0)timer=setInterval(()=>{if(!root.isConnected){stop();return;}preview--;play.textContent=preview?'讀題 '+preview+' 秒':'播放一次';if(!preview){clearInterval(timer);timer=null;play.disabled=false;}},1000);
  audio.onplaying=()=>{if(!playing){playing=true;plays++;}play.disabled=true;info.textContent='正在播放（'+plays+' 次）';};
  audio.onended=()=>{playing=false;completed=true;form.hidden=false;submit.disabled=false;play.disabled=examMode;play.textContent=examMode?'已播放一次':'重播音檔';info.textContent='已完成播放，可以提交答案。';};
  audio.onerror=()=>{playing=false;play.disabled=examMode&&plays>0;feedback.textContent='音檔載入失敗，請重新匯入或重新開始。';};
  const inputs=[];for(const [i,q] of x.questions.entries()){const field=el('fieldset');field.style.minWidth='0';field.style.margin='12px 0';field.append(el('legend',(i+1)+'. '+q.prompt));if(q.type==='multiple-choice'){const radios=q.options.map((opt,j)=>{const l=el('label');l.style.display='block';const r=el('input',null,{type:'radio',name:'q'+i,value:String(j),required:''});l.append(r,document.createTextNode(' '+opt));field.append(l);return r;});inputs.push(()=>radios.find(r=>r.checked)?.value);}else{const a=el('input',null,{type:'text',class:'field',required:'','aria-label':q.prompt,autocomplete:'off'});a.style.maxWidth='100%';field.append(a);inputs.push(()=>a.value);}form.append(field);}
  form.append(submit);
  form.addEventListener('submit',e=>{e.preventDefault();if(submitted||!completed||!form.reportValidity())return;submitted=true;audio.pause();play.disabled=true;submit.disabled=true;for(const i of form.querySelectorAll('input'))i.disabled=true;let score=0,failed=0;const at=new Date().toISOString(),attempt=crypto.randomUUID?.()||Date.now()+'-'+Math.random();feedback.replaceChildren();for(const [i,q] of x.questions.entries()){const answer=inputs[i](),correct=q.type==='multiple-choice'?Number(answer)===q.answerIndex:q.acceptedAnswers.some(z=>normalizeListeningAnswer(z,q.normalization)===normalizeListeningAnswer(answer,q.normalization));if(correct)score++;try{if(!savePractice?.({id:'pack:'+attempt+':'+i,questionId:pack.packId+':'+q.id,mode:modeFor(x),exam:x.exam,part:x.part,skill:q.skill,correct,hint:false,plays,at}))failed++;}catch{failed++;}feedback.append(el('p',(i+1)+'. '+(correct?'✓':'✗')+' 正解：'+(q.type==='multiple-choice'?q.options[q.answerIndex]:q.acceptedAnswers.join(' / '))));}feedback.prepend(el('h3',score+' / '+x.questions.length+(failed?' · '+failed+' 筆紀錄未能儲存':' · 已保存實際作答')));const transcript=el('details');transcript.append(el('summary','查看逐字稿'),el('p',x.transcript));transcript.lastChild.style.whiteSpace='pre-wrap';feedback.append(transcript);});
  work.append(el('h3',x.title),info);if(typeof x.formatNote==='string')work.append(el('p',x.formatNote,{class:'small muted'}));work.append(play);if(!examMode)work.append(el('label',' 速度 '),rate);work.append(audio,form,feedback,btn('結束本輪',()=>{stop();work.replaceChildren();}));work.scrollIntoView({block:'nearest'});
 }
 refresh();
}
