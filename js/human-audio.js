import {HUMAN_AUDIO,HUMAN_LESSONS,ACTING_SCRIPTS} from './human-audio-catalog.js?v=20261212-v72';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=x=>String(x??'').normalize('NFC').trim().replace(/[‘’]/g,"'").replace(/\s+/g,' ').replace(/[.?!]+$/,'').toLowerCase();
const modes=['en-GB','en-US','compare','mixed'];
const rates=[.5,.75,1,1.25,1.5];
const ambiguous=new Set(['record','present','read','lead','wind','live','close','tear','bow','minute','object','conduct','permit','produce','refuse','content','desert','invalid','contract','project','resume','use','house','does']);
const validURL=u=>{try{return ['https:','http:'].includes(new URL(u).protocol)}catch{return false}};
const key='ecu_human_accent_v1';
let local=[],dbPromise,player=null,queue=[],index=0,blobURL='',serial=0,blind=false,loop=false,ab=[null,null],shuffle=false,walking=false,current=null,report=()=>{},lastRequest=null,initialized=false,recordLesson=()=>{},creditStart=null;
const $=id=>document.getElementById(id);
export function getAccent(){try{const v=localStorage.getItem(key);return modes.includes(v)?v:'en-GB'}catch{return 'en-GB'}}
export function setAccent(v){if(!modes.includes(v))return false;try{localStorage.setItem(key,v);return true}catch{return false}}
function db(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{if(typeof indexedDB==='undefined'){reject(Error('IndexedDB unavailable'));return}const r=indexedDB.open('ecu-human-audio',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('recordings'))r.result.createObjectStore('recordings',{keyPath:'id'})};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('資料庫被其他分頁占用'));});
 return dbPromise;
}
async function transact(mode,fn){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('recordings',mode);let result;try{const r=fn(t.objectStore('recordings'));r.onsuccess=()=>{result=r.result};r.onerror=()=>reject(r.error)}catch(e){reject(e);return}t.oncomplete=()=>resolve(result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error)})}
export async function loadLocalAudio(){try{local=await transact('readonly',o=>o.getAll());return true}catch{return false}}
export async function saveLocalAudio(meta,blob){
 if(!(blob instanceof Blob)||!blob.size||blob.size>100*1024*1024||!meta.text?.trim()||!meta.speaker?.trim()||!meta.credit?.trim()||!meta.license?.trim()||!['en-GB','en-US','other','unknown'].includes(meta.accent))throw Error('請填完整錄音文字、口音、說話者、來源、授權；單檔限 100 MB。');
 if(meta.kind!=='personal'&&ambiguous.has(norm(meta.text))&&!meta.sense?.trim())throw Error('多音詞需要指定義項及詞性或時態，避免讀錯。');
 if(!meta.ownConfirmed)throw Error('必須確認音檔為真人且有合法使用權。');
 const row={...meta,id:'local-'+Date.now()+'-'+Math.random().toString(36).slice(2,9),text:meta.text.trim(),kind:meta.kind||'sentence',source:'個人匯入（使用者自行確認）',status:'user-attested',human:true,blob,filename:meta.filename||'recording',created:new Date().toISOString()};
 await transact('readwrite',o=>o.put(row));local.push(row);return row;
}
export async function deleteLocalAudio(id){await transact('readwrite',o=>o.delete(id));local=local.filter(x=>x.id!==id)}
export function allAudio(){return [...HUMAN_AUDIO,...local.filter(x=>x.human===true&&x.status==='user-attested')]}
export function matchAudio(text,{accent='en-GB',sense='',pos='',kind=''}={},records=allAudio()){
 const k=norm(text);if(!k)return {items:[],alternatives:[],error:'沒有可播放文字。'};
 const exact=records.filter(x=>x.human===true&&x.kind!=='personal'&&!(x.kind==='listening'&&x.status==='source-reviewed'&&!x.transcript)&&norm(x.text)===k&&(!kind||x.kind===kind||kind==='sentence'&&x.kind==='phrase'));
 const homograph=ambiguous.has(k);const normalizePOS=p=>({'n.':'noun','n':'noun','名詞':'noun','v.':'verb','v':'verb','動詞':'verb','adj.':'adjective','adj':'adjective','形容詞':'adjective','adv.':'adverb','adv':'adverb','副詞':'adverb'}[String(p).trim().toLowerCase()]||String(p).trim().toLowerCase());pos=normalizePOS(pos);
 const safe=exact.filter(x=>!homograph?(!sense||!x.sense||x.sense===sense)&&(!pos||!x.pos||normalizePOS(x.pos)===pos):!!sense&&x.sense===sense&&(!pos||normalizePOS(x.pos)===pos));
 if(homograph&&!sense)return {items:[],alternatives:exact,error:'此字有多種讀音。請在真人錄音庫選擇有標記義項的錄音，不自動猜讀音。'};
 const gb=safe.filter(x=>x.accent==='en-GB'),us=safe.filter(x=>x.accent==='en-US');
 const distinct=(a,b)=>a&&b&&a.id!==b.id&&(!a.url||!b.url||a.url!==b.url);
 let items=accent==='compare'?(distinct(gb[0],us[0])?[gb[0],us[0]]:[]):accent==='mixed'?[...safe.filter(x=>x.accent!=='unknown')]:safe.filter(x=>x.accent===accent);
 return {items,alternatives:safe,error:items.length?'':safe.length?'所選口音尚無對應錄音，請自行選擇其他可用錄音。':'尚待真人錄製：找不到與此文字完全相符的錄音。'};
}
function creditPlayback(){if(creditStart){const cb=creditStart;creditStart=null;try{cb();}catch(err){notify('音訊已播放，但學習紀錄更新失敗。');}}}
function notify(s){if($('humanAudioStatus'))$('humanAudioStatus').textContent=s;report(s)}
function init(){
 if(initialized)return;initialized=true;player=$('humanAudioElement');if(!player)return;
 player.preload='metadata';player.muted=false;try{player.volume=1}catch{};player.preservesPitch=true;if('webkitPreservesPitch'in player)player.webkitPreservesPitch=true;
 player.addEventListener('playing',()=>{if(current)creditPlayback()});
 player.addEventListener('ended',()=>{if(loop){player.currentTime=ab[0]??0;player.play().catch(()=>notify('請手動按播放'));}else if(index+1<queue.length){void playIndex(index+1)}else if(walking&&queue.length){void playIndex(0)}else notify('播放完畢。')});
 player.addEventListener('timeupdate',()=>{if(ab[0]!==null&&ab[1]!==null&&player.currentTime>=ab[1])player.currentTime=ab[0]});
 player.addEventListener('error',()=>{if(current)notify('目前音檔載入失敗，正在檢查同一錄音的其他來源。')});
 $('humanAudioDialog')?.addEventListener('close',()=>stopSpeaking());
}
function show(){init();if($('humanPlayerAccent'))$('humanPlayerAccent').value=getAccent();const d=$('humanAudioDialog');if(d&&!d.open)d.showModal()}
function cleanMedia(){if(!player)return;player.pause();player.removeAttribute('src');player.load();if(blobURL){URL.revokeObjectURL(blobURL);blobURL=''}}
let ttsTimer=null;
function stopTTS(){if(ttsTimer){clearTimeout(ttsTimer);ttsTimer=null;}try{if(typeof window!=='undefined'&&'speechSynthesis'in window)window.speechSynthesis.cancel();}catch{}}
function pickVoice(lang){
 try{
  const voices=window.speechSynthesis?.getVoices?.()||[];
  const target=lang==='en-US'?'en-us':'en-gb';
  return voices.find(v=>v.lang?.toLowerCase()===target&&/natural|neural|daniel|serena|samantha|kate|oliver|google/i.test(v.name))
   ||voices.find(v=>v.lang?.toLowerCase()===target)
   ||voices.find(v=>v.lang?.toLowerCase().startsWith(target.slice(0,5)))
   ||voices.find(v=>v.lang?.toLowerCase().startsWith('en'))
   ||null;
 }catch{return null;}
}
function speakWithTTS(text,{accent='en-GB',rate=1,onStarted=null}={}){
 const clean=String(text||'').trim();
 if(!clean)return Promise.resolve({ok:false,error:'沒有可播放文字。'});
 if(typeof window==='undefined'||!('speechSynthesis'in window)||typeof SpeechSynthesisUtterance==='undefined'){
  return Promise.resolve({ok:false,error:'此瀏覽器不支援語音朗讀，請匯入真人音檔。'});
 }
 const ticket=++serial;stopTTS();cleanMedia();
 const d=$('humanAudioDialog');if(d?.open)d.close();
 const langs=accent==='compare'?['en-GB','en-US']:[accent==='en-US'?'en-US':'en-GB'];
 const safeRate=Math.max(0.5,Math.min(1.5,Number(rate)||1));
 let started=false;
 const fireStart=()=>{if(!started&&ticket===serial){started=true;if(ttsTimer){clearTimeout(ttsTimer);ttsTimer=null;}if(onStarted){try{onStarted();}catch{}}}};
 try{
  const synth=window.speechSynthesis;
  langs.forEach((lang,idx)=>{
   const u=new SpeechSynthesisUtterance(clean);
   u.lang=lang;u.rate=safeRate;
   const voice=pickVoice(lang);if(voice)u.voice=voice;
   if(idx===0){
    u.onstart=fireStart;
    u.onerror=()=>{if(ticket===serial)fireStart();};
   }
   synth.speak(u);
  });
  ttsTimer=setTimeout(fireStart,300);
  return Promise.resolve({ok:true,mode:'tts'});
 }catch{
  return Promise.resolve({ok:false,error:'瀏覽器語音播放失敗，請重試。'});
 }
}
export function stopSpeaking(){serial++;creditStart=null;stopTTS();cleanMedia();current=null;queue=[];ab=[null,null];if($('humanAudioStatus'))$('humanAudioStatus').textContent='已停止。'}
export function isSpeechSupported(){return typeof Audio!=='undefined'||(typeof window!=='undefined'&&'speechSynthesis'in window)}
function update(){
 if(!current)return;
 $('humanAudioMetadata').hidden=false;
 $('humanAudioDictation').hidden=blind||current.kind==='listening'||current.kind==='personal';$('humanAudioDictation').open=false;$('humanDictationInput').value='';$('humanDictationResult').textContent='';
 $('humanAudioLabel').textContent=blind?'聽力作答 · 真人音檔':current.text+' · '+current.accent;
 $('humanAudioMetadata').innerHTML=blind?'作答期間隱藏來源及逐字稿。':esc(current.speaker)+' · '+esc(current.credit)+' · '+esc(current.license)+(current.ipa?' · '+esc(current.ipa):'')+(current.pos?' · '+esc(current.pos):'')+(current.sense?' · '+esc(current.sense):'')+(validURL(current.sourceUrl)?' · <a target="_blank" rel="noopener" href="'+esc(current.sourceUrl)+'">來源</a>':'')+(validURL(current.licenseUrl)?' · <a target="_blank" rel="noopener" href="'+esc(current.licenseUrl)+'">授權</a>':'')+(current.status==='user-attested'?' · 由匯入者自行確認，未經獨立核驗':' · Commons 來源資料已核對');
 $('humanAudioTranscript').hidden=blind;$('humanAudioTranscript').open=!blind;
 const fullScript=current.transcript||current.excerpt||current.text;
 $('humanAudioText').innerHTML='<p class="acting-script-text">'+esc(fullScript)+'</p>'+(current.transcriptUrl?'<p class="small muted mt-sm mb-0">'+esc(current.transcriptNote||'完整逐字稿')+' · <a target="_blank" rel="noopener" href="'+esc(current.transcriptUrl)+'">Commons 來源字幕 ↗</a></p>':'');
 if($('humanAudioShadowBtn'))$('humanAudioShadowBtn').hidden=blind;
 $('humanAudioOriginal').hidden=!current.fallback;$('humanAudioPosition').textContent=(index+1)+' / '+queue.length;
}
export function audioCandidates(item,original=false){
 if(item.blob)return [];
 if(original)return [item.fallback].filter(Boolean);
 return [...new Set([item.mirror,item.rawMirror,item.url,item.fallback].filter(Boolean))];
}
async function playIndex(i,original=false){
 init();if(!player||i<0||i>=queue.length)return {ok:false,error:'沒有這一段錄音。'};
 const ticket=++serial;stopTTS();cleanMedia();index=i;current=queue[i];ab=[null,null];loop=false;update();
 let sources=audioCandidates(current,original);
 if(current.blob){blobURL=URL.createObjectURL(current.blob);sources=[blobURL]}
 if(!sources.length){notify('沒有音檔。');return {ok:false,error:'沒有音檔。'};}
 for(let n=0;n<sources.length;n++){
   if(ticket!==serial)return {ok:false,error:'播放已取消。'};
   player.pause();player.src=sources[n];player.muted=false;try{player.volume=1}catch{};player.playbackRate=Number($('humanAudioRate')?.value)||1;
   notify('載入真人錄音來源 '+(n+1)+' / '+sources.length+'…');
   let timer;
   try{
     await Promise.race([player.play(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('載入逾時')),10000)})]);
     if(ticket!==serial)return {ok:false,error:'播放已取消。'};
     notify('真人錄音播放中。');creditPlayback();return {ok:true,id:current.id};
   }catch(err){
     if(ticket!==serial)return {ok:false,error:'播放已取消。'};
     if(err.name==='NotAllowedError'){notify('瀏覽器要求手動播放，請按播放器三角形。');return {ok:false,error:'請按播放器三角形。'};}
     player.pause();
   }finally{clearTimeout(timer);}
 }
 const error='真人音檔來源暫時無法載入，已改用瀏覽器語音播放。';notify(error);
 return speakWithTTS(current.transcript||current.text,{accent:getAccent(),rate:Number($('humanAudioRate')?.value)||1,onStarted:creditPlayback});
}
function setQueue(items,{rate=1,hidden=false}={}){
 show();queue=[...items];blind=hidden;index=0;ab=[null,null];loop=false;
 if($('humanAudioRate'))$('humanAudioRate').value=String(rates.includes(Number(rate))?rate:1);
 $('humanAudioAlternatives').innerHTML='';$('humanAudioTranscript').hidden=blind;
 return playIndex(0);
}
export async function speakText(text,{accent=getAccent(),forceAccent=false,rate=1,sense='',pos='',kind='',hidden=false,onStarted=null}={}){
 const preferred=(forceAccent&&modes.includes(accent))?accent:getAccent();
 const result=matchAudio(text,{accent:preferred,rate,sense,pos,kind});lastRequest={text:String(text||''),hidden};
 if(result.items.length){creditStart=onStarted;return setQueue(result.items,{rate,hidden});}
 // Automatic Web Speech TTS fallback when no human recording exists — never pop an empty 0:00/0:00 player.
 return speakWithTTS(text,{accent:preferred,rate,onStarted});
}
export async function playHumanId(id,hidden=false,onStarted=null){creditStart=onStarted;const x=allAudio().find(a=>a.id===id);if(x)lastRequest={text:x.transcript||x.text,hidden};return x?setQueue([x],{hidden}):{ok:false,error:'找不到錄音'};}
export async function playPronComparison(text,blob,{rate=1}={}){const r=matchAudio(text,{accent:getAccent()});if(!r.items.length)return {ok:false,error:'此段落目前使用瀏覽器語音示範（無對應公開真人錄音）；請直接按上方播放示範再回放自己的錄音。'};if(!(blob instanceof Blob)||!blob.size)return {ok:false,error:'先錄製自己的聲音'};creditStart=null;lastRequest=null;return setQueue([...r.items,{id:'self-current',text,kind:'personal',accent:'unknown',speaker:'本人',credit:'本機錄音',license:'私人練習',status:'user-attested',blob}],{rate});}
export function audioCoverage(words=[]){
 const publicItems=HUMAN_AUDIO,groups=new Map();for(const x of publicItems.filter(x=>x.kind==='word'||x.kind==='phrase')){const k=norm(x.text);if(!groups.has(k))groups.set(k,new Set());groups.get(k).add(x.accent)}
 const target=new Set(words.map(w=>norm(w.word||w)).filter(Boolean));
 return {total:publicItems.length,gb:publicItems.filter(x=>x.accent==='en-GB').length,us:publicItems.filter(x=>x.accent==='en-US').length,both:[...groups.values()].filter(s=>s.has('en-GB')&&s.has('en-US')).length,wordBoth:publicItems.filter(x=>x.kind==='word'&&x.accent==='en-GB'&&publicItems.some(y=>y.kind==='word'&&norm(y.text)===norm(x.text)&&y.accent==='en-US')).length,words:groups.size,example:publicItems.filter(x=>x.kind==='sentence').length,phrases:publicItems.filter(x=>x.kind==='phrase').length,listening:publicItems.filter(x=>x.kind==='listening').length,matched:[...target].filter(x=>groups.has(x)).length,missing:[...target].filter(x=>!groups.has(x)).length,local:local.length};
}
const btn=(a,t,cls='')=>'<button type="button" class="btn '+(cls||'')+'" '+a+'>'+esc(t)+'</button>';
const accentOptions=()=>modes.map(v=>'<option value="'+v+'" '+(v===getAccent()?'selected':'')+'>'+({ 'en-GB':'British English (英式)','en-US':'American English (美式)',compare:'Accent Comparison (英美對比)',mixed:'Mixed Accents (混合)'}[v])+'</option>').join('');
export function getActingScripts(){return ACTING_SCRIPTS;}
export function renderActingLabSection(){
 return '<section class="card acting-lab-card"><div class="row between"><div><div class="eyebrow">THE ACTING LAB · 短篇劇場與跟讀錄音</div><h2>🎭 短篇劇場 · 照稿跟讀與 AI 發音評分匯出</h2><p class="small muted">每段台詞都直接附上完整逐字稿。點「🎙 照稿錄音＆匯出」即可錄製自己的聲音、下載音檔，並一鍵複製「AI 發音語調評分指令」丟給其他 AI 幫你講評！</p></div>'+btn('data-act="openPronunciation" data-acting-id="acting-northwind"','🎙 開啟跟讀錄音室','primary')+'</div>'
  +'<div class="acting-grid">'+ACTING_SCRIPTS.map(sc=>'<article class="acting-scene-card">'
   +'<div class="row between"><strong>'+esc(sc.title)+'</strong><span class="tag '+(sc.humanAudioId?'ok':'neutral')+'">'+(sc.humanAudioId?'🎙 合法真人原聲':'🔊 瀏覽器示範音')+' · '+(sc.accent==='en-GB'?'🇬🇧 英式':'🇺🇸 美式')+'</span></div>'
   +'<p class="small muted mt-sm mb-0"><strong>'+esc(sc.cast)+'</strong> · '+esc(sc.tone)+' · '+esc(sc.focus)+'</p>'
   +'<blockquote class="acting-transcript-box mt-sm">'+esc(sc.text)+'</blockquote>'
   +'<details class="mt-sm"><summary>中文對照（預設隱藏）</summary><p class="small mt-sm mb-0">'+esc(sc.zh)+'</p></details>'
   +'<div class="row mt-sm">'+(sc.humanAudioId?btn('data-human-id="'+esc(sc.humanAudioId)+'"','▶ 播放真人原聲','sm'):btn('data-speak="'+esc(sc.text)+'" data-speak-accent="'+esc(sc.accent)+'"','🔊 聽示範語音','sm'))+btn('data-act="openPronunciation" data-acting-id="'+esc(sc.id)+'"','🎙 照稿錄音＆匯出 AI 評分','primary sm')+'</div>'
  +'</article>').join('')+'</div></section>';
}
export function renderHumanLibrary(words=[]){
 const c=audioCoverage(words);
 const nw=HUMAN_AUDIO.find(x=>x.id==='northwind-gb');
 const rows=HUMAN_AUDIO.map(x=>'<article class="human-row"><div><strong>'+esc(x.text)+'</strong><small>'+(x.accent==='en-GB'?'🇬🇧 英式':'🇺🇸 美式')+' · '+esc(x.speaker)+' · '+esc(x.license)+'</small><a href="'+esc(x.sourceUrl)+'" target="_blank" rel="noopener">原始來源與授權</a></div><div class="row" style="gap:6px">'+btn('data-human-id="'+x.id+'"','▶ 播放真人','sm')+btn('data-act="openPronunciation" data-shadow-text="'+esc(x.transcript||x.text)+'" data-shadow-accent="'+esc(x.accent)+'" data-shadow-human="'+esc(x.id)+'"','🎙 跟讀','sm')+'</div></article>').join('');
 return renderActingLabSection()
  +'<section class="card"><h1>真人原聲庫（共 '+c.total+' 檔真人錄音）</h1><p>已收錄 <strong>'+c.total+' 檔</strong>來自 Wikimedia Commons 的合法真人原聲（🇬🇧 英式 <strong>'+c.gb+' 檔</strong>、🇺🇸 美式 <strong>'+c.us+' 檔</strong>，其中 <strong>'+c.both+' 組</strong>同時有英美雙口音可對比；個人匯入 '+c.local+' 檔）。托福練習會自動切換美式口音，英式俱樂部與雅思使用英式口音；尚未收錄真人檔的詞句會自動用對應口音的瀏覽器語音朗讀，絕不將合成音標示為真人。</p><label>全站預設口音 <select id="humanAccent" class="field">'+accentOptions()+'</select></label><div class="row mt-sm">'+btn('data-human-playlist="all"','▶ 真人原聲連播')+btn('data-human-playlist="compare"','🇬🇧🇺🇸 英美交替對比')+btn('data-human-import','＋匯入私人真人音檔')+'</div>'
  +(nw?'<div class="skill-document mt-md"><div class="row between"><div><div class="eyebrow">REAL RP HUMAN AUDIO · 36 SEC</div><h2 style="margin:0">The North Wind and the Sun · 英式真人原聲逐字稿</h2></div><span class="tag ok">🎙 真人 RP 錄音</span></div><blockquote class="acting-transcript-box mt-sm">'+esc(nw.transcript)+'</blockquote><p class="small muted">'+esc(nw.transcriptNote||'')+'</p><div class="row mt-sm">'+btn('data-human-id="northwind-gb"','▶ 播放真人原聲','primary')+btn('data-act="openPronunciation" data-acting-id="acting-northwind"','🎙 照稿跟讀與匯出 AI 評分','primary')+btn('data-human-lesson="northwind"','盲聽理解小測驗')+'</div></div>':'')
  +'<details class="mt-md"><summary>展開全部 '+c.total+' 檔公開真人錄音清單（每條皆可播放或直接跟讀錄音）</summary>'+rows+'</details><h2>私人音檔（僅本機）</h2>'+(local.length?local.map(x=>'<article class="human-row"><div><strong>'+esc(x.text)+'</strong><small>'+esc(x.accent+' · '+x.speaker+' · '+x.license+' · '+x.status)+'</small></div>'+btn('data-human-id="'+x.id+'"','播放','sm')+btn('data-human-export="'+x.id+'"','匯出','sm')+btn('data-human-delete="'+x.id+'"','刪除','sm')+'</article>').join(''):'<p class="small muted">尚未匯入私人音檔。</p>')+'<p class="small mt-sm"><a href="https://dictionary.cambridge.org/" target="_blank" rel="noopener">Cambridge Dictionary 站外發音查詢 ↗</a> · <a href="./audio-test.html" target="_blank" rel="noopener">播放器測試頁 ↗</a></p></section>';
}
let lessonActive=false,lessonPlayed=false,lessonAnswers={},openShadowCb=null;
function renderLesson(){const l=HUMAN_LESSONS[0],d=$('humanLessonDialog');$('humanLessonBody').innerHTML='<h2>'+esc(l.title)+'</h2><p>'+esc(l.desc)+'</p>'+btn('data-human-lesson-play','播放原聲')+'<p id="humanLessonState">'+(lessonPlayed?'已開始播放；請先聽完再答題。':'尚未成功開始播放。')+'</p>'+l.questions.map((q,i)=>'<section class="card"><h3>'+esc(q.q)+'</h3>'+q.opts.map((o,j)=>btn('data-human-lesson-answer="'+i+':'+j+'" '+(!lessonPlayed||Object.hasOwn(lessonAnswers,i)?'disabled':''),o)).join('')+(Object.hasOwn(lessonAnswers,i)?'<p>'+esc(lessonAnswers[i]===q.a?'正確：'+q.why:'正解：'+q.opts[q.a]+'。'+q.why)+'</p>':'')+'</section>').join('')+(Object.keys(lessonAnswers).length===l.questions.length?'<div class="row mt-sm">'+btn('data-human-id="northwind-gb"','查看原聲與逐字稿','primary')+btn('data-human-lesson-shadow','🎙 照稿跟讀錄音')+'</div>':'');if(!d.open)d.showModal()}
function showImport(){const d=$('humanImportDialog');if(!d.open){if(lastRequest&&!lastRequest.hidden)$('humanImportText').value=lastRequest.text;d.showModal()}}
function download(row){const u=URL.createObjectURL(row.blob),a=document.createElement('a');a.href=u;a.download=row.filename||'recording';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
export function bindHumanAudio({onChange=()=>{},onNotify=()=>{},onLessonAnswer=()=>{},onShadow=null}={}){
 report=onNotify;recordLesson=onLessonAnswer;openShadowCb=onShadow;init();void loadLocalAudio().then(()=>onChange());
 document.addEventListener('change',ev=>{const t=ev.target;if(t.id==='humanAccent'||t.id==='humanPlayerAccent'){if(setAccent(t.value)){const req=lastRequest;stopSpeaking();onChange();$('humanPlayerAccent').value=getAccent();if(t.id==='humanPlayerAccent'&&req&&!req.hidden)void speakText(req.text);else notify('全站口音已更新。')}else notify('口音設定未保存。')}if(t.id==='humanAudioRate'&&player)player.playbackRate=Number(t.value)});
 $('humanPlayerAccent').innerHTML=accentOptions();
 document.addEventListener('click',async ev=>{const el=ev.target.closest?.('button');if(!el)return;const d=el.dataset;
 if(!Object.keys(d).some(k=>k.startsWith('human')))return;
 ev.preventDefault();ev.stopImmediatePropagation();
 try{
 if(d.humanId){await playHumanId(d.humanId);}
 else if(d.humanShadow!==undefined&&current&&!blind){const item=current;$('humanAudioDialog')?.close();if(openShadowCb)openShadowCb({text:item.transcript||item.excerpt||item.text,accent:item.accent==='en-US'?'en-US':'en-GB',humanAudioId:item.human?item.id:null,title:item.text});}
 else if(d.humanLessonShadow!==undefined){const nw=HUMAN_AUDIO.find(x=>x.id==='northwind-gb');lessonActive=false;$('humanLessonDialog')?.close();if(openShadowCb&&nw)openShadowCb({actingId:'acting-northwind',text:nw.transcript,accent:'en-GB',humanAudioId:'northwind-gb',title:nw.text});}
 else if(d.humanChoice){const x=allAudio().find(a=>a.id===d.humanChoice);if(x)await setQueue([x],{hidden:blind});}
 else if(d.humanPlaylist){creditStart=null;lastRequest=null;let items=d.humanPlaylist==='compare'?['schedule','how are you','thank you'].flatMap(x=>matchAudio(x,{accent:'compare'}).items):HUMAN_AUDIO.filter(x=>x.kind!=='listening'&&(getAccent()==='compare'||getAccent()==='mixed'||x.accent===getAccent()));if(items.length)await setQueue(items);}
 else if(d.humanClose!==undefined){$('humanAudioDialog').close()}
 else if(d.humanStop!==undefined){stopSpeaking();}
 else if(d.humanPrev!==undefined){await playIndex(Math.max(0,index-1))}
 else if(d.humanNext!==undefined){await playIndex(Math.min(queue.length-1,index+1))}
 else if(d.humanOriginal!==undefined){await playIndex(index,true)}
 else if(d.humanLoop!==undefined){loop=!loop;ab=[null,null];notify(loop?'單段循環已開啟':'循環已關閉')}
 else if(d.humanA!==undefined){if(current){ab=[player.currentTime,null];notify('已設定 A：'+ab[0].toFixed(1)+' 秒')}}
 else if(d.humanB!==undefined){if(ab[0]!==null&&player.currentTime>ab[0]){ab[1]=player.currentTime;notify('A–B 循環 '+ab[0].toFixed(1)+'–'+ab[1].toFixed(1)+' 秒')}else notify('先設定 A，再於較後時間設定 B。')}
 else if(d.humanClearAB!==undefined){ab=[null,null];notify('A–B 已取消')}
 else if(d.humanShuffle!==undefined){shuffle=!shuffle;const remaining=queue.slice(index+1);for(let i=remaining.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[remaining[i],remaining[j]]=[remaining[j],remaining[i]]}queue=[...queue.slice(0,index+1),...remaining];notify('已隨機排列剩餘錄音')}
 else if(d.humanWalk!==undefined){walking=!walking;notify(walking?'走路模式：播放清單循環。背景／鎖屏依裝置限制。':'已關閉走路模式')}
 else if(d.humanDictationHide!==undefined&&current&&!blind){$('humanAudioLabel').textContent='聽寫模式 · 文字已隱藏';$('humanAudioMetadata').hidden=true;$('humanAudioTranscript').hidden=true;$('humanAudioAlternatives').innerHTML='';$('humanAudioOriginal').hidden=true;$('humanDictationInput').focus()}
 else if(d.humanDictationReveal!==undefined&&current&&!blind){$('humanAudioMetadata').hidden=false;update();}
 else if(d.humanDictation!==undefined&&current&&!blind){const value=$('humanDictationInput').value;const ok=norm(value)===norm(current.text);$('humanDictationResult').textContent=ok?'正確。':'再聽一次。可展開逐字稿核對。';}
 else if(d.humanImport!==undefined){showImport()}
 else if(d.humanImportClose!==undefined){$('humanImportDialog').close()}
 else if(d.humanSave!==undefined){const f=$('humanFile').files[0];if(!f)throw Error('請選擇音檔');if(!/\.(mp3|m4a|wav|ogg|oga|webm|flac|aac)$/i.test(f.name)&&!f.type.startsWith('audio/'))throw Error('請選擇音訊格式');await saveLocalAudio({text:$('humanImportText').value,accent:$('humanImportAccent').value,speaker:$('humanSpeaker').value,credit:$('humanCredit').value,license:$('humanLicense').value,sourceUrl:$('humanSource').value,transcript:$('humanImportText').value,kind:$('humanKind').value,ipa:$('humanIPA').value,pos:$('humanPOS').value,sense:$('humanSense').value,lessonId:$('humanLessonId').value,ownConfirmed:$('humanConfirm').checked,filename:f.name},f);$('humanImportDialog').close();notify('真人音檔已保存在本機。');onChange()}
 else if(d.humanDelete){if(confirm('刪除此本機音檔？')){stopSpeaking();await deleteLocalAudio(d.humanDelete);onChange()}}
 else if(d.humanExport){const x=local.find(a=>a.id===d.humanExport);if(x)download(x)}
 else if(d.humanLesson){lessonActive=true;lessonPlayed=false;lessonAnswers={};renderLesson()}
 else if(d.humanLessonPlay!==undefined&&lessonActive){await playHumanId('northwind-gb',true,()=>{if(lessonActive){lessonPlayed=true;renderLesson()}})}
 else if(d.humanLessonAnswer&&lessonActive&&lessonPlayed){const [i,j]=d.humanLessonAnswer.split(':').map(Number),q=HUMAN_LESSONS[0].questions[i];if(q&&j>=0&&j<q.opts.length&&!Object.hasOwn(lessonAnswers,i)){lessonAnswers[i]=j;recordLesson({questionId:'human:northwind:'+i,mode:'listening',skill:'listening-inference',correct:j===q.a});renderLesson()}}
 else if(d.humanLessonClose!==undefined){lessonActive=false;$('humanLessonDialog').close();stopSpeaking()}
 }catch(err){notify(err.message||'音訊操作失敗。')}
 },true);
}

