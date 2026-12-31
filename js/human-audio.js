import {CAST_META,CAST_PLANNED} from './character-voice-index.js?v=20261225-voice16';
import {EXPRESSION_STYLES,EXPRESSION_SAMPLE,EXPRESSION_CAST,expressionForCue} from './voice-expression.js?v=20261217-voice9';
import {HUMAN_AUDIO,HUMAN_LESSONS,ACTING_SCRIPTS} from './human-audio-catalog.js?v=20261215-audio1';
import {NEURAL_SCENES,NEURAL_WORD_SLUGS,NEURAL_WORD_BASE} from './neural-audio-catalog.js?v=20261217-voice2';
import {RECORDED_LINES,RECORDED_LINE_BASE} from './recorded-lines-catalog.js?v=20261225-gemini1';
import {NEURAL_LINES,NEURAL_LINE_BASE} from './neural-lines-catalog.js?v=20261231-bridge1';
import {BOOK_LINES,BOOK_LINE_BASE} from './book-lines-catalog.js?v=20261229-books18';
import {lineKey} from './voice-key.js?v=20261215-audio1';
import {duckMusic} from './music-player.js?v=20261217-voice2';
import {claimAudio,onAudioClaim} from './audio-arbiter.js';
onAudioClaim(kind=>{if(kind==='embed'||kind==='radio')stopSpeaking();});
import {CHARACTER_AUDIO} from './character-voice-catalog.js?v=20261228-stars1';
import {CHARACTER_RECORDINGS,CHARACTER_RECORDING_BASE,TONE_ONLY_RECORDINGS} from './character-recordings.js?v=20261225-voice16';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=x=>String(x??'').normalize('NFC').trim().replace(/[‘’]/g,"'").replace(/\s+/g,' ').replace(/[.?!]+$/,'').toLowerCase();
const stripTags=x=>String(x??'').replace(/(?:^|\s)#[A-Za-z0-9_]+/g,' ').trim();
const wordSlug=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
const modes=['en-GB','en-US','compare','mixed'];
const rates=[.5,.75,1,1.25,1.5];
const ambiguous=new Set(['record','present','read','lead','wind','live','close','tear','bow','minute','object','conduct','permit','produce','refuse','content','desert','invalid','contract','project','resume','use','house','does']);
const validURL=u=>{try{return ['https:','http:'].includes(new URL(u).protocol)}catch{return false}};
const key='ecu_human_accent_v1';
const castFallbackKey='ecu_cast_device_fallback_v1';
const recordedKey='ecu_recorded_voice_v1';
export function recordedVoiceOn(){try{return localStorage.getItem(recordedKey)!=='no'}catch{return true}}
function saveRecordedVoice(on){try{localStorage.setItem(recordedKey,on?'yes':'no');return true}catch{return false}}
function allowCastFallback(){try{return localStorage.getItem(castFallbackKey)==='yes'}catch{return false}}
function saveCastFallback(on){try{localStorage.setItem(castFallbackKey,on?'yes':'no');return true}catch{return false}}
let dialogueTimer=null;
function cancelDialogueTimer(){if(dialogueTimer!==null){clearTimeout(dialogueTimer);dialogueTimer=null;}}
// A short, cancelable conversational beat; it is not part of the recorded waveform.
export function dialogueBeat(line,next){const cue=String(line?.cue||'');const text=String(line?.text||'');const change=line?.character!==next?.character;return Math.min(950,(/停頓|哽咽|猶豫|受傷|驚訝|哀求|低聲|懷念/.test(cue)||/…|\.\.\./.test(text)?600:change?340:180)+(/[?!]$/.test(text.trim())?100:0));}
let local=[],dbPromise,player=null,quickPlayer=null,queue=[],index=0,blobURL='',serial=0,blind=false,loop=false,ab=[null,null],shuffle=false,walking=false,current=null,report=()=>{},lastRequest=null,initialized=false,recordLesson=()=>{},creditStart=null;
const $=id=>document.getElementById(id);
export function getAccent(){try{const v=localStorage.getItem(key);return modes.includes(v)?v:'en-GB'}catch{return 'en-GB'}}
export function setAccent(v){if(!modes.includes(v))return false;try{localStorage.setItem(key,v);return true}catch{return false}}
function db(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{if(typeof indexedDB==='undefined'){reject(Error('IndexedDB unavailable'));return}const r=indexedDB.open('ecu-human-audio',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('recordings'))r.result.createObjectStore('recordings',{keyPath:'id'})};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('資料庫被其他分頁占用'));});
 return dbPromise;
}
async function transact(mode,fn){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('recordings',mode);let result;try{const r=fn(t.objectStore('recordings'));r.onsuccess=()=>{result=r.result};r.onerror=()=>reject(r.error)}catch(e){reject(e);return}t.oncomplete=()=>resolve(result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error)})}
export async function loadLocalAudio(){try{local=await transact('readonly',o=>o.getAll());return true}catch{return false}}
if(typeof window!=='undefined')window.addEventListener('ecu-files',e=>{if(e.detail.kinds.includes('voice'))void loadLocalAudio()});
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
// Pre-voiced sentences (dialogue, example sentences, grammar examples, whole articles).
function makeNeuralLineItem(rawText,key,code){
 const isUS=code==='u',long=String(rawText||'').length>400;
 return {id:'neural-line-'+code+'-'+key,text:String(rawText||'').trim(),accent:isUS?'en-US':'en-GB',
  speaker:isUS?'Edge Neural (US)':'Edge Neural (UK)',credit:'Microsoft Edge Neural TTS（AI 神經語音 · 非真人）',license:'免費神經語音示範',
  url:NEURAL_LINE_BASE+'/'+(isUS?'us':'gb')+'/'+key+'.mp3',kind:long?'article':'line',human:false,neural:true,status:'neural-tts'};
}
function makeNeuralWordItem(rawText,slug,acc){
 const isUS=acc==='en-US';
 return {
   id:'neural-word-'+(isUS?'us':'gb')+'-'+slug,
   text:String(rawText||'').trim(),
   accent:isUS?'en-US':'en-GB',
   speaker:isUS?'Edge Neural · Andrew (US)':'Edge Neural · Sonia (UK)',
   credit:'Microsoft Edge Neural TTS（AI 神經語音 · 非真人）',
   license:'免費神經語音示範',
   url:NEURAL_WORD_BASE+'/'+(isUS?'us':'gb')+'/'+slug+'.mp3',
   kind:'word',
   human:false,
   neural:true,
   status:'neural-tts'
 };
}
// A recording only stands in for the accent it was made in; the older voices cover everything else.
export function matchRecordedAudio(text,{accent='en-GB'}={}){
 const key=lineKey(text),have=Object.hasOwn(RECORDED_LINES,key)?RECORDED_LINES[key]:'';
 if(!have||!recordedVoiceOn()||accent!==(have[0]==='u'?'en-US':'en-GB'))return {items:[]};
 return {items:[{id:'recorded-'+key,text:String(text||'').trim(),accent,speaker:'Gemini · '+have.slice(1),credit:'Gemini AI 生成語音（非真人）',license:'使用者以 Gemini 生成',url:RECORDED_LINE_BASE+'/'+key+'.mp3',kind:'line',human:false,neural:true,status:'neural-tts'}]};
}
export function matchNeuralAudio(text,{accent='en-GB',kind=''}={}){
 const k=norm(text);if(!k)return {items:[]};
 const kt=norm(stripTags(text));
 // 1) Match pre-synthesized Kokoro-82M listening / dictation / acting / scenario scenes
 const sceneHits=NEURAL_SCENES.filter(x=>{const nx=norm(x.text);return nx===k||(kt&&nx===kt);});
 if(sceneHits.length){
   const gb=sceneHits.filter(x=>x.accent==='en-GB');
   const us=sceneHits.filter(x=>x.accent==='en-US');
   let items=[];
   if(accent==='compare'){
     if(gb[0]&&us[0])items=[gb[0],us[0]];
     else items=[sceneHits[0]];
   }else if(accent==='mixed'){
     items=[sceneHits[0]];
   }else if(accent==='en-US'){
     items=us.length?[us[0]]:[sceneHits[0]];
   }else{
     items=gb.length?[gb[0]]:[sceneHits[0]];
   }
   return {items};
 }
 // 2) Match pre-voiced sentences and articles. A sentence has the speaker's accent (British unless
 //    the character is American); if the other accent is asked for, the recorded one still plays.
 const lk=lineKey(text),have=NEURAL_LINES[lk];
 if(have){
   const want=accent==='en-US'?'u':'g';
   const codes=accent==='compare'&&have.length>1?['g','u']:[have.includes(want)?want:have[0]];
   return {items:codes.map(c=>makeNeuralLineItem(text,lk,c))};
 }
 // The long textbooks (B2 to C2) are kept outside the published site, which has a size limit.
 if(BOOK_LINES.has(lk))return {items:[{...makeNeuralLineItem(text,lk,'g'),url:BOOK_LINE_BASE+'/'+lk+'.mp3'}]};
 // 3) Match pre-synthesized Edge Neural Master Vocabulary UK & US word MP3s
 const slug=wordSlug(text);
 if(slug&&NEURAL_WORD_SLUGS.has(slug)){
   if(accent==='compare')return {items:[makeNeuralWordItem(text,slug,'en-GB'),makeNeuralWordItem(text,slug,'en-US')]};
   if(accent==='en-US')return {items:[makeNeuralWordItem(text,slug,'en-US')]};
   return {items:[makeNeuralWordItem(text,slug,'en-GB')]};
 }
 return {items:[]};
}

// Character voices are explicit; never infer a person's gender from the spoken sentence.
// Voice names identify AI presets, not the actors' real voices.
const CAST_VOICE = Object.freeze({
 "Chloe": [
  "en-GB",
  "f",
  "bf_emma",
  0.98
 ],
 "Draco": [
  "en-GB",
  "m",
  "bm_george",
  0.94
 ],
 "Harry": [
  "en-GB",
  "m",
  "bm_fable",
  1.02
 ],
 "Ron": [
  "en-GB",
  "m",
  "bm_lewis,bm_fable",
  1.04
 ],
 "Hermione": [
  "en-GB",
  "f",
  "bf_isabella",
  1.01
 ],
 "Ginny": [
  "en-GB",
  "f",
  "bf_emma,bf_lily",
  1.04
 ],
 "Pansy": [
  "en-GB",
  "f",
  "bf_lily",
  0.99
 ],
 "Fred": [
  "en-GB",
  "m",
  "bm_lewis,bm_fable,bm_fable",
  1.09
 ],
 "George": [
  "en-GB",
  "m",
  "bm_lewis,bm_fable,bm_lewis",
  1.04
 ],
 "Theodore": [
  "en-GB",
  "m",
  "bm_george,bm_daniel",
  0.93
 ],
 "Cassian": [
  "en-GB",
  "m",
  "bm_george,bm_fable",
  0.98
 ],
 "Adrian": [
  "en-GB",
  "m",
  "bm_daniel,bm_fable",
  0.96
 ],
 "Eddie": [
  "en-GB",
  "m",
  "bm_daniel",
  0.95
 ],
 "Freddy": [
  "en-GB",
  "m",
  "bm_lewis",
  1.08
 ],
 "Susie": [
  "en-GB",
  "f",
  "bf_alice",
  0.97
 ],
 "Percy": [
  "en-US",
  "m",
  "am_puck",
  1.06
 ],
 "Luke": [
  "en-US",
  "m",
  "am_michael",
  0.94
 ],
 "Lucian": [
  "en-US",
  "m",
  "am_fenrir",
  0.92
 ],
 "Jason": [
  "en-US",
  "m",
  "am_liam",
  1
 ],
 "Annabeth": [
  "en-US",
  "f",
  "af_heart",
  1.02
 ],
 "Clarisse": [
  "en-US",
  "f",
  "af_bella",
  1.04
 ],
 "Thalia": [
  "en-US",
  "f",
  "af_kore",
  1.01
 ],
 "Riven": [
  "en-GB",
  "m",
  "bm_george,bm_lewis",
  0.95
 ],
 "Rowan": [
  "en-GB",
  "m",
  "bm_daniel,bm_lewis",
  0.94
 ],
 "Vale": [
  "en-GB",
  "m",
  "bm_george,bm_daniel,bm_daniel",
  0.92
 ],
 "Moss": [
  "en-GB",
  "f",
  "bf_alice,bf_emma",
  0.98
 ],
 "A": [
  "en-GB",
  "f",
  "bf_emma",
  1
 ],
 "B": [
  "en-GB",
  "m",
  "bm_george",
  1
 ],
 "Narrator": [
  "en-GB",
  "f",
  "bf_isabella",
  0.96
 ],
 "Cleo": [
  "en-GB",
  "f",
  "bf_emma",
  0.98
 ]
});
const CAST_SAMPLE="I thought you might like to hear a little more about what happened this morning. Shall we talk about it over coffee?";
export function characterVoice(name){const p=Object.hasOwn(CAST_VOICE,name)?CAST_VOICE[name]:null;return p?{accent:p[0],gender:p[1],voice:p[2],speed:p[3],character:name==='Cleo'?'Chloe':name}:null;}
function castScene(text,character,expression=''){
 const p=characterVoice(character);if(!p)return null;
 const k=norm(text),kt=norm(stripTags(text));
 const exact=x=>[k,kt].includes(norm(x.text));
 const matches=x=>x.character===p.character&&x.voice===p.voice&&x.speed===p.speed&&x.accent===p.accent&&exact(x);
 const expressive=expression?CHARACTER_AUDIO.find(x=>matches(x)&&x.expression===expression):null;
 if(expressive)return expressive;
 const generated=CHARACTER_AUDIO.find(x=>matches(x)&&!x.expression);
 if(generated)return generated;
 // During rollout, a stock recording may be reused only for an identical voice preset.
 if(p.voice.includes(','))return null;
 const preset=p.voice.split('_')[1];
 return NEURAL_SCENES.find(x=>x.accent===p.accent&&x.speaker.toLowerCase().includes('· '+preset+' (')&&exact(x))||null;
}
// The chosen Gemini recording of a character's clip. The clip keeps its id and carries the older voice along, which plays when the new file cannot be loaded.
function recordingOf(name){return recordedVoiceOn()&&Object.hasOwn(CHARACTER_RECORDINGS,name)?CHARACTER_RECORDINGS[name]:null;}
const recordedLabels=voice=>({voice:'Gemini '+voice,speaker:'Gemini · '+voice,credit:'Gemini AI 生成語音（非真人）',license:'使用者以 Gemini 生成'});
export function asRecorded(x){
 const id=String(x?.id||''),cast=id.startsWith('cast-')&&!x.older?recordingOf(x.character):null;if(!cast)return x;
 const who=x.character.toLowerCase()+'-',clip=id.slice(5+who.length);if(!id.startsWith('cast-'+who)||!Object.hasOwn(cast.files,clip))return x;
 return {...x,...recordedLabels(cast.voice),url:CHARACTER_RECORDING_BASE+who+(cast.files[clip]||clip)+'.mp3',older:x};
}
const voiceLabel=name=>{const cast=recordingOf(name);return cast?'Gemini '+cast.voice:characterVoice(name).voice.replaceAll(',',' + ');};
function toneClip(name,style){
 const p=characterVoice(name),made=CHARACTER_AUDIO.find(x=>x.character===p.character&&x.accent===p.accent&&x.voice===p.voice&&x.speed===p.speed&&x.expression===style&&norm(x.text)===norm(EXPRESSION_SAMPLE));
 if(made)return made;
 const cast=TONE_ONLY_RECORDINGS.includes(name)?recordingOf(name):null,slug=name.toLowerCase()+'-tone-'+style;
 return cast?{id:'tone-'+slug,character:name,text:EXPRESSION_SAMPLE,accent:p.accent,expression:style,kind:'sentence',human:false,neural:true,status:'neural-tts',...recordedLabels(cast.voice),url:CHARACTER_RECORDING_BASE+slug+'.mp3'}:null;
}
const toneCast=()=>[...EXPRESSION_CAST,...TONE_ONLY_RECORDINGS.filter(recordingOf)];
function clipById(id){return CHARACTER_AUDIO.find(x=>x.id===id)||toneCast().flatMap(n=>Object.keys(EXPRESSION_STYLES).map(k=>toneClip(n,k))).find(x=>x?.id===id)||null;}
function creditPlayback(){if(creditStart){const cb=creditStart;creditStart=null;try{cb();}catch(err){notify('音訊已播放，但學習紀錄更新失敗。');}}}
function notify(s){if($('humanAudioStatus'))$('humanAudioStatus').textContent=s;report(s)}
function init(){
 if(initialized)return;initialized=true;player=$('humanAudioElement');if(!player)return;
 player.preload='metadata';player.muted=false;try{player.volume=1}catch{};player.preservesPitch=true;if('webkitPreservesPitch'in player)player.webkitPreservesPitch=true;
 player.addEventListener('playing',()=>{if(current){claimAudio('voice');duckMusic(true);creditPlayback();if(current.reviewClip)heardVoice(current);}});
 player.addEventListener('pause',()=>duckMusic(false));
 player.addEventListener('ended',()=>{if(loop){player.currentTime=ab[0]??0;player.play().catch(()=>notify('請手動按播放'));}else if(index+1<queue.length){const next=index+1;if(current?.dialogue){const ticket=serial;const delay=dialogueBeat(current,queue[next]);cancelDialogueTimer();dialogueTimer=setTimeout(()=>{dialogueTimer=null;if(ticket===serial&&index+1===next)void playIndex(next);},delay);}else void playIndex(next)}else if(walking&&queue.length){void playIndex(0)}else {duckMusic(false);notify('播放完畢。')}});
 player.addEventListener('timeupdate',()=>{if(ab[0]!==null&&ab[1]!==null&&player.currentTime>=ab[1])player.currentTime=ab[0]});
 player.addEventListener('error',()=>{if(current)notify('目前音檔載入失敗，正在檢查同一錄音的其他來源。')});
 for(const n of ['play','pause','ended','emptied','timeupdate'])player.addEventListener(n,paintBar);
 // Closing the player leaves the voice going in the small bar, so the page with the questions can be read.
 $('humanAudioDialog')?.addEventListener('close',()=>{if($('humanAudioDialog')?.open)return;if(current&&(!player.paused||dialogueTimer))showBar();else stopSpeaking();});
}
/* The small bar: play and pause, from the start, the whole player, stop. It never covers the page. */
let bar=null;
function hideBar(){bar?.remove();bar=null;}
function showBar(){
 hideBar();if(!current)return;const make=(text,label,fn)=>{const b=document.createElement('button');b.type='button';b.className='btn sm';b.textContent=text;b.setAttribute('aria-label',label);b.onclick=fn;return b;};
 bar=document.createElement('section');bar.id='voiceBar';bar.setAttribute('aria-label','語音播放列');
 const text=document.createElement('p'),name=document.createElement('strong'),time=document.createElement('span');text.append(name,time);
 const again=()=>player.play().catch(()=>notify('播放沒有成功，請再按一次。'));
 bar.append(make('⏸','暫停',()=>{if(player.paused)void again();else player.pause();}),make('↺','從頭聽',()=>{player.currentTime=0;void again();}),text,make('播放器','打開完整播放器',()=>{hideBar();show();}),make('✕','停止並關閉',()=>stopSpeaking()));
 // A question may itself be inside an open dialog; nothing outside that one can be pressed.
 const over=[...document.querySelectorAll('dialog[open]')].at(-1);(over||document.body).append(bar);over?.addEventListener('close',()=>{if(bar?.parentNode===over)showBar();},{once:true});paintBar();
}
function paintBar(){
 if(!bar||!current)return;const [play,,text]=bar.children,set=(n,t)=>{if(n.textContent!==t)n.textContent=t;},clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 set(play,player.paused?'▶':'⏸');play.setAttribute('aria-label',player.paused?'播放':'暫停');
 set(text.firstChild,blind?'聽力播放':(current.character?current.character+'：':'')+current.text);
 set(text.lastChild,(Number.isFinite(player.duration)?clock(player.currentTime)+' / '+clock(player.duration):'載入中…')+(queue.length>1?'　第 '+(index+1)+' / '+queue.length+' 段':''));
}
function show(){init();if($('humanPlayerAccent'))$('humanPlayerAccent').value=getAccent();const d=$('humanAudioDialog');if(d&&!d.open)d.showModal()}
function cleanQuick(){if(!quickPlayer)return;try{quickPlayer.pause();quickPlayer.removeAttribute('src');quickPlayer.load();}catch{}quickPlayer=null;}
function cleanMedia(){cancelDialogueTimer();cleanQuick();if(!player)return;player.pause();player.removeAttribute('src');player.load();if(blobURL){URL.revokeObjectURL(blobURL);blobURL=''}}
function stopTTS(){try{if(typeof window!=='undefined'&&'speechSynthesis'in window)window.speechSynthesis.cancel();}catch{}}
export function stopSpeaking(){hideBar();serial++;creditStart=null;stopTTS();cleanMedia();duckMusic(false);current=null;queue=[];ab=[null,null];if($('humanAudioStatus'))$('humanAudioStatus').textContent='已停止。'}
export function isSpeaking(){return !!(quickPlayer&&!quickPlayer.ended||player&&!player.paused&&!player.ended||typeof window!=='undefined'&&window.speechSynthesis?.speaking)}
export function isSpeechSupported(){return typeof Audio!=='undefined'||(typeof window!=='undefined'&&'speechSynthesis'in window)}
function update(){
 if(!current)return;
 const isNeural=current.neural===true||current.human===false;
 if($('humanAudioTitle'))$('humanAudioTitle').textContent=isNeural?'✨ Neural Voice · AI 神經語音播放器':'🎙 Human Voice · 真人播放器';
 $('humanAudioMetadata').hidden=false;
 $('humanAudioDictation').hidden=blind||current.kind==='listening'||current.kind==='personal';$('humanAudioDictation').open=false;$('humanDictationInput').value='';$('humanDictationResult').textContent='';
 $('humanAudioLabel').textContent=blind?(isNeural?'聽力作答 · AI 神經語音（非真人）':'聽力作答 · 真人音檔'):(current.character?current.character+' · ':'')+current.text+' · '+current.accent+(current.expression?' · '+(EXPRESSION_STYLES[current.expression]?.label||current.expression):'');
 $('humanAudioMetadata').innerHTML=blind?'作答期間隱藏來源及逐字稿。':(isNeural?'<span class="tag neutral">✨ AI 神經語音（非真人）</span> ':'<span class="tag ok">🎙 合法真人原聲</span> ')+esc(current.speaker)+' · '+esc(current.credit)+' · '+esc(current.license)+(current.ipa?' · '+esc(current.ipa):'')+(current.pos?' · '+esc(current.pos):'')+(current.sense?' · '+esc(current.sense):'')+(validURL(current.sourceUrl)?' · <a target="_blank" rel="noopener" href="'+esc(current.sourceUrl)+'">來源</a>':'')+(validURL(current.licenseUrl)?' · <a target="_blank" rel="noopener" href="'+esc(current.licenseUrl)+'">授權</a>':'')+(isNeural?'':current.status==='user-attested'?' · 由匯入者自行確認，未經獨立核驗':' · Commons 來源資料已核對');
 $('humanAudioTranscript').hidden=blind;$('humanAudioTranscript').open=!blind;
 const fullScript=current.transcript||current.excerpt||current.text;
 $('humanAudioText').innerHTML='<p class="acting-script-text">'+esc(fullScript)+'</p>'+(current.transcriptUrl?'<p class="small muted mt-sm mb-0">'+esc(current.transcriptNote||'完整逐字稿')+' · <a target="_blank" rel="noopener" href="'+esc(current.transcriptUrl)+'">Commons 來源字幕 ↗</a></p>':'');
 if($('humanAudioShadowBtn'))$('humanAudioShadowBtn').hidden=blind;
 $('humanAudioOriginal').hidden=!current.fallback;$('humanAudioPosition').textContent=(index+1)+' / '+queue.length;paintBar();
}
export function audioCandidates(item,original=false){
 if(item.blob)return [];
 if(original)return [item.fallback].filter(Boolean);
 return [...new Set([item.mirror,item.rawMirror,item.url,item.fallback].filter(Boolean))];
}
async function playIndex(i,original=false){
 init();if(!player||i<0||i>=queue.length)return {ok:false,error:'沒有這一段錄音。'};
 const ticket=++serial;stopTTS();cleanMedia();index=i;current=queue[i];ab=[null,null];loop=false;update();
 const isNeural=current.neural===true||current.human===false;
 const labelKind=isNeural?'AI 神經語音':'真人錄音';
 let sources=audioCandidates(current,original);
 if(current.blob){blobURL=URL.createObjectURL(current.blob);sources=[blobURL]}
 if(!sources.length){notify('沒有音檔。');return {ok:false,error:'沒有音檔。'};}
 for(let n=0;n<sources.length;n++){
   if(ticket!==serial)return {ok:false,error:'播放已取消。'};
   player.pause();player.src=sources[n];player.muted=false;try{player.volume=1}catch{};player.playbackRate=Number($('humanAudioRate')?.value)||1;
   notify('載入'+labelKind+'來源 '+(n+1)+' / '+sources.length+'…');
   let timer;
   try{
     await Promise.race([player.play(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('載入逾時')),10000)})]);
     if(ticket!==serial)return {ok:false,error:'播放已取消。'};
     notify(labelKind+'播放中。');creditPlayback();return {ok:true,id:current.id,tier:isNeural?'neural':'human'};
   }catch(err){
     if(ticket!==serial)return {ok:false,error:'播放已取消。'};
     if(err.name==='NotAllowedError'){notify('瀏覽器要求手動播放，請按 ▶。');return {ok:false,error:'請按 ▶。'};}
     player.pause();
   }finally{clearTimeout(timer);}
 }
 if(current.older){queue[i]=current.older;return playIndex(i);}
 const error=labelKind+'來源暫時無法載入；未播放，不計入聽力紀錄。';creditStart=null;hideBar();notify(error);return {ok:false,error,unavailable:true};
}
function setQueue(items,{rate=1,hidden=false}={}){
 // A listening question is on the page: leave it in sight.
 const small=hidden&&!$('humanAudioDialog')?.open;if(small)init();else{hideBar();show();}
 queue=items.map(asRecorded);blind=hidden;index=0;ab=[null,null];loop=false;walking=false;shuffle=false;
 if($('humanAudioRate'))$('humanAudioRate').value=String(rates.includes(Number(rate))?rate:1);
 $('humanAudioAlternatives').innerHTML='';$('humanAudioTranscript').hidden=blind;
 const started=playIndex(0);if(small)showBar();return started;
}
async function playQuickMP3(item,{rate=1,onStarted=null,older=false,element=null}={}){
 if(typeof Audio==='undefined')return null;
 if(!older)item=asRecorded(item);
 try{if(typeof navigator!=='undefined'&&navigator.audioSession)navigator.audioSession.type='playback';}catch{}
 hideBar();const ticket=++serial;stopTTS();cleanMedia();
 const src=audioCandidates(item)[0];
 if(!src)return null;
 const a=element||new Audio();a.src=src;
 quickPlayer=a;
 a.preload='auto';
 a.playsInline=true;a.preservesPitch=true;if('webkitPreservesPitch'in a)a.webkitPreservesPitch=true;try{a.setAttribute('playsinline','');}catch{}
 a.playbackRate=rates.includes(Number(rate))?Number(rate):1;
 let started=false;
 const finish=()=>{if(quickPlayer===a){quickPlayer=null;duckMusic(false);}};
 a.addEventListener('ended',finish);
 a.addEventListener('error',()=>{if(ticket===serial&&quickPlayer===a&&(started||!item.older))notify('音檔播放中斷，請重新試聽或使用語音中心播放器。');finish();});
 claimAudio('voice');duckMusic(true);
 try{
   await a.play();
   if(ticket!==serial){a.pause();return {ok:false,error:'播放已取消。'};}
   started=true;
   if(onStarted)try{onStarted();}catch{}
   return {ok:true,id:item.id,tier:item.neural?'neural':'human'};
 }catch(err){
   if(ticket!==serial)return {ok:false,error:'播放已取消。'};
   if(quickPlayer===a)quickPlayer=null;
   duckMusic(false);
   if(err&&err.name==='NotAllowedError')return {ok:false,error:'瀏覽器擋下了這次播放，請再按一次 🔊。'};
   return item.older?playQuickMP3(item.older,{rate,onStarted,older:true}):null;
 }
}
let ttsHintShown=false;
const isAppleMobile=()=>typeof navigator!=='undefined'&&(/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));
// Safari 17+: put the page in "playback" mode on the first tap so sound is not silenced by the ringer switch.
if(typeof document!=='undefined'){const unlock=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch{}document.removeEventListener('pointerdown',unlock,true);};document.addEventListener('pointerdown',unlock,true);}
function pickBrowserVoice(accent,gender=''){
 if(typeof window==='undefined'||!('speechSynthesis'in window))return null;
 const voices=window.speechSynthesis.getVoices()||[];
 const target=accent==='en-US'?'en-us':'en-gb';
 if(gender){const names=gender==='m'?/\b(Daniel|Oliver|Arthur|George|Ryan|Andrew|Guy|Alex|Tom|Fred|Aaron|Gordon|James|Google UK English Male|Microsoft David)\b/i:/\b(Serena|Kate|Martha|Sonia|Libby|Maisie|Samantha|Karen|Ava|Allison|Susan|Jenny|Aria|Google UK English Female|Microsoft Zira)\b/i;return voices.find(v=>String(v.lang||'').toLowerCase()===target&&names.test(v.name||''))||null;}
 // Phones carry both good voices (Premium, Enhanced, Siri, Natural) and old robotic or joke ones; take the best that is installed.
 const lang=v=>String(v.lang||'').toLowerCase().replace('_','-'),score=v=>(lang(v)===target?40:lang(v).startsWith('en')?0:-1000)+(/premium|natural|neural/i.test(v.name+v.voiceURI)?30:/enhanced|siri/i.test(v.name+v.voiceURI)?20:/google|serena|kate|daniel|samantha|martha|arthur/i.test(v.name)?10:0)-(/eloquence|espeak|compact|\b(albert|bad news|bahh|bells|boing|bubbles|cellos|eddy|flo|fred|good news|grandma|grandpa|jester|junior|kathy|organ|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)\b/i.test(v.name+' '+v.voiceURI)?60:0);
 const best=[...voices].sort((x,y)=>score(y)-score(x))[0];return best&&score(best)>-500?best:null;
}
// A word the site has no file for (one the user added, for example): look for a volunteer's recording on Wikimedia Commons before using the device voice.
const SILENCE='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
const onlineWords=new Map();
export async function findOnlineWord(text,accent='en-GB'){
 const word=String(text||'').trim(),spellings=[...new Set([word.toLowerCase(),word])]; // “Paris” is kept under its capital, “Pendulum” is not
 if(!/^[A-Za-z][A-Za-z'’-]{1,29}$/.test(word)||ambiguous.has(norm(word))||typeof fetch==='undefined')return null;
 if(!onlineWords.has(word)){
  const files=spellings.flatMap(w=>[['en-GB','En-uk-'+w+'.ogg'],['en-GB','LL-Q1860 (eng)-Vealhurl-'+w+'.wav'],['en-US','En-us-'+w+'.ogg'],['en-US','LL-Q1860 (eng)-Flame, not lame-'+w+'.wav']]);
  const ask=new URL('https://commons.wikimedia.org/w/api.php');ask.search=new URLSearchParams({action:'query',format:'json',formatversion:'2',origin:'*',prop:'videoinfo',viprop:'derivatives|extmetadata',titles:files.map(f=>'File:'+f[1]).join('|')});
  const res=await fetch(ask,{signal:AbortSignal.timeout(3500)});if(!res.ok)return null;
  const pages=(await res.json())?.query?.pages||[];
  onlineWords.set(word,files.flatMap(([a,file])=>{
   const v=pages.find(p=>p.title==='File:'+file)?.videoinfo?.[0],url=v?.derivatives?.find(d=>d.type?.startsWith('audio/mpeg'))?.src;
   if(!url||!url.startsWith('https://upload.wikimedia.org/'))return [];
   const plain=k=>String(v.extmetadata?.[k]?.value||'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
   return [{id:'commons-'+file,text:word,accent:a,speaker:plain('Artist').replace(/\s*Recorder:.*/,'').replace(/^Speaker:\s*/,'').slice(0,60)||'Wikimedia Commons',license:plain('LicenseShortName')||'見來源頁',url,sourceUrl:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file.replaceAll(' ','_')),kind:'word',human:true,status:'online'}];
  }));
 }
 const found=onlineWords.get(word);return found.find(x=>x.accent===accent)||found[0]||null;
}
async function playOnlineWord(text,{accent,rate,onStarted}){
 if(typeof Audio==='undefined'||!/^[A-Za-z][A-Za-z'’-]{1,29}$/.test(String(text||'').trim())||typeof navigator!=='undefined'&&navigator.onLine===false)return null;
 // iPhone only lets a sound start inside the tap, so one silent moment starts now and the same player gets the word when it is found.
 hideBar();stopTTS();cleanMedia();const ticket=++serial,element=new Audio(SILENCE);element.play().catch(()=>{});
 let item=null;try{item=await findOnlineWord(text,accent);}catch{}
 if(ticket!==serial)return {ok:false,error:'播放已取消。'};
 if(!item)return null;
 const res=await playQuickMP3(item,{rate,onStarted,element});
 if(res?.ok)report('真人錄音'+(item.accent===accent?'':'（只找到'+(item.accent==='en-US'?'美式':'英式')+'）')+'：'+item.speaker+' · '+item.license+' · Wikimedia Commons');
 return res;
}
function speakBrowserFallback(text,{accent='en-GB',rate=1,onStarted=null,gender=''}={}){
 const clean=String(text||'').trim();
 if(!clean)return {ok:false,error:'沒有可播放文字。'};
 if(typeof window==='undefined'||!('speechSynthesis'in window)||typeof SpeechSynthesisUtterance==='undefined'){
   return {ok:false,error:'目前瀏覽器不支援即時語音合成，且此句尚無預錄音檔。'};
 }
 try{
   hideBar();++serial;cleanMedia();const synth=window.speechSynthesis;
   // iPhone drops an utterance queued right after cancel(); only cancel when something is playing.
   if(synth.speaking||synth.pending)synth.cancel();
   try{synth.resume();}catch{}
   const lang=accent==='en-US'?'en-US':'en-GB';
   const u=new SpeechSynthesisUtterance(clean);
   u.lang=lang;
   const v=pickBrowserVoice(lang,gender);
   if(gender&&!v){duckMusic(false);return {ok:false,error:'這個角色尚無正確的預錄音檔，裝置也沒有可確認的同口音、同性別聲線；未播放錯誤聲音。'};}
   if(v)u.voice=v;
   u.rate=Math.max(0.5,Math.min(1.5,Number(rate)||1));
   let fired=false;
   const fire=()=>{if(fired)return;fired=true;if(onStarted)try{onStarted();}catch{}};
   u.onstart=()=>{claimAudio('voice');duckMusic(true);fire();};
   u.onend=()=>duckMusic(false);
   u.onerror=()=>{duckMusic(false);report('即時語音未成功播放，請重試或確認裝置語音設定。');};
   synth.speak(u);
   if(isAppleMobile()&&!ttsHintShown){ttsHintShown=true;report('這句沒有預錄音檔，改用 iPhone／iPad 內建語音。若沒聲音：請把機身側邊的靜音鍵關掉、調高音量，再按一次 🔊。');}
   return {ok:true,tier:'browser-tts'};
 }catch{
   return {ok:false,error:'瀏覽器即時語音播放失敗，請重試。'};
 }
}
export async function speakText(text,{accent=getAccent(),forceAccent=false,rate=1,sense='',pos='',kind='',hidden=false,onStarted=null,character='',cue='',inline=false}={}){
 const preferred=(forceAccent&&modes.includes(accent))?accent:getAccent();
 lastRequest={text:String(text||''),hidden,character,cue};
 if(character){const p=characterVoice(character);if(!p)return {ok:false,error:'此角色尚未設定專屬聲線：'+character+'。'};const item=castScene(text,character,cue?expressionForCue(cue):'');if(item){const quick=hidden?null:await playQuickMP3(item,{rate,onStarted});if(quick)return quick;creditStart=onStarted;return setQueue([{...item,character:p.character}],{rate,hidden});}if(!allowCastFallback())return {ok:false,error:character+' 的專屬自然聲線尚未錄製此句。可在語音中心開啟裝置備援（音色會不同）。'};report('此角色專屬音檔尚未完成；本次為同口音、同性別的裝置備援。');return speakBrowserFallback(text,{accent:p.accent,gender:p.gender,rate,onStarted});}
 // Tier 1: Real Human Recordings (79 Wikimedia Commons + user-imported)
 const humanRes=matchAudio(text,{accent:preferred,rate,sense,pos,kind});
 if(humanRes.items.length){
   if(!hidden&&humanRes.items.length===1&&humanRes.items[0].kind==='word'&&!$('humanAudioDialog')?.open){
     const quick=await playQuickMP3(humanRes.items[0],{rate,onStarted});
     if(quick)return quick;
   }
   creditStart=onStarted;return setQueue(humanRes.items,{rate,hidden});
 }
 // Tier 2: Gemini recordings; if the file cannot be loaded, carry on to the older voices
 const recorded=matchRecordedAudio(text,{accent:preferred}).items[0];
 if(recorded){
   if(!hidden&&!$('humanAudioDialog')?.open){const quick=await playQuickMP3(recorded,{rate,onStarted});if(quick)return quick;}
   else{creditStart=onStarted;const res=await setQueue([recorded],{rate,hidden});if(!res.unavailable)return res;}
 }
 // Tier 3: Pre-synthesized Kokoro-82M Scenes & Edge Neural Master Vocab (UK & US)
 const neuralRes=matchNeuralAudio(text,{accent:preferred,kind});
 if(neuralRes.items.length){
   if(!hidden&&neuralRes.items.length===1&&(inline||['word','line'].includes(neuralRes.items[0].kind))&&!$('humanAudioDialog')?.open){
     const quick=await playQuickMP3(neuralRes.items[0],{rate,onStarted});
     if(quick)return quick;
   }
   // Read in place: when the file cannot be reached, the device speaks instead of a player opening over the page.
   if(inline){report('這一段的預錄音檔現在載入不了，改用裝置內建語音。');return speakBrowserFallback(text,{accent:preferred,rate,onStarted});}
   creditStart=onStarted;return setQueue(neuralRes.items,{rate,hidden});
 }
 // Tier 4: a single word may have a volunteer's recording online
 if(!hidden){const online=await playOnlineWord(text,{accent:preferred==='en-US'?'en-US':'en-GB',rate,onStarted});if(online)return online;}
 // Tier 5: Instant Browser Web Speech API fallback so no button ever fails silently
 return speakBrowserFallback(text,{accent:preferred,rate,onStarted});
}
function characterSceneItems(lines){return lines.map(l=>{const clip=castScene(l[2],l[0],expressionForCue(l[1]));return clip?{...clip,character:characterVoice(l[0])?.character||l[0],cue:l[1],dialogue:true}:null;});}
export function playCharacterScene(lines,{rate=1}={}){
 const items=characterSceneItems(lines);
 const missing=items.filter(x=>!x).length;
 if(!items.length||missing)return {ok:false,error:'整幕還有 '+missing+' 句缺少專屬聲線；先逐句播放已就緒的台詞，不用單人朗讀代替。'};
 creditStart=null;lastRequest=null;return setQueue(items,{rate});
}
export async function playHumanId(id,hidden=false,onStarted=null){creditStart=onStarted;const x=allAudio().find(a=>a.id===id);if(x)lastRequest={text:x.transcript||x.text,hidden};return x?setQueue([x],{hidden}):{ok:false,error:'找不到錄音'};}
export async function playCharacterClip(id,{rate=1}={}){
 const item=CHARACTER_AUDIO.find(x=>x.id===id);
 if(!item)return {ok:false,error:'找不到指定的專屬語音版本。'};
 creditStart=null;lastRequest=null;return setQueue([item],{rate});
}
export async function playPronComparison(text,blob,{rate=1,character='',lines=null,accent=getAccent(),cue='',clipId=''}={}){
 const exact=clipId?CHARACTER_AUDIO.find(x=>x.id===clipId&&norm(x.text)===norm(text)):null;
 let items=clipId?[exact]:lines?.length?characterSceneItems(lines):character?[castScene(text,character,cue?expressionForCue(cue):'')]:matchAudio(text,{accent}).items;
 if(clipId||character||lines?.length){if(!items.length||items.some(x=>!x))return {ok:false,error:'角色專屬示範音尚未全部就緒，不會以一般機械音取代。'};}
 else if(!items.length)items=matchNeuralAudio(text,{accent}).items;
 if(!items.length)return {ok:false,error:'此段落尚無預錄示範音檔，請先選擇有真人或神經配音的劇本。'};
 if(!(blob instanceof Blob)||!blob.size)return {ok:false,error:'先錄製自己的聲音'};
 creditStart=null;lastRequest=null;
 return setQueue([...items,{id:'self-current',text,kind:'personal',accent:'unknown',speaker:'本人',credit:'本機錄音',license:'私人練習',status:'user-attested',human:true,blob}],{rate});
}
export function audioCoverage(words=[]){
 const publicItems=HUMAN_AUDIO,groups=new Map();for(const x of publicItems.filter(x=>x.kind==='word'||x.kind==='phrase')){const k=norm(x.text);if(!groups.has(k))groups.set(k,new Set());groups.get(k).add(x.accent)}
 const target=new Set(words.map(w=>norm(w.word||w)).filter(Boolean));
 const neuralWords=NEURAL_WORD_SLUGS.size;
 const neuralScenes=NEURAL_SCENES.length+CHARACTER_AUDIO.length;
 return {total:publicItems.length,gb:publicItems.filter(x=>x.accent==='en-GB').length,us:publicItems.filter(x=>x.accent==='en-US').length,both:[...groups.values()].filter(s=>s.has('en-GB')&&s.has('en-US')).length,wordBoth:publicItems.filter(x=>x.kind==='word'&&x.accent==='en-GB'&&publicItems.some(y=>y.kind==='word'&&norm(y.text)===norm(x.text)&&y.accent==='en-US')).length,words:groups.size,example:publicItems.filter(x=>x.kind==='sentence').length,phrases:publicItems.filter(x=>x.kind==='phrase').length,listening:publicItems.filter(x=>x.kind==='listening').length,matched:[...target].filter(x=>groups.has(x)).length,missing:[...target].filter(x=>!groups.has(x)).length,local:local.length,neuralScenes,neuralWords,neuralTotal:neuralScenes+neuralWords*2};
}
const btn=(a,t,cls='')=>'<button type="button" class="btn '+(cls||'')+'" '+a+'>'+esc(t)+'</button>';
const accentOptions=()=>modes.map(v=>'<option value="'+v+'" '+(v===getAccent()?'selected':'')+'>'+({ 'en-GB':'British English (英式)','en-US':'American English (美式)',compare:'Accent Comparison (英美對比)',mixed:'Mixed Accents (混合)'}[v])+'</option>').join('');
export function getActingScripts(){return ACTING_SCRIPTS;}
export function renderActingLabSection(){
 return '<section class="card acting-lab-card" id="voiceMonologues"><div class="row between"><div><div class="eyebrow">THE ACTING LAB · 短篇劇場與跟讀錄音</div><h2>🎭 短篇劇場 · 照稿跟讀與 AI 發音評分匯出</h2><p class="small muted">每段台詞附上完整逐字稿，使用<strong>角色專屬 AI 語音</strong>，另有合法真人原聲。點「🎙 照稿錄音＆匯出」即可錄製自己的聲音、對比播放，並一鍵複製「AI 發音語調評分指令」！</p></div>'+btn('data-act="openPronunciation" data-acting-id="acting-northwind"','🎙 開啟跟讀錄音室','primary')+'</div>'
  +'<div class="acting-grid">'+ACTING_SCRIPTS.map(sc=>{
   const character=sc.humanAudioId?'':sc.cast.split(' ')[0];
   const hasNeural=!!(character&&castScene(sc.text,character));
   const badge=sc.humanAudioId?'🎙 合法真人原聲':hasNeural?'✨ 專屬神經配音':'專屬音檔待生成';
   const playLabel=sc.humanAudioId?'▶ 播放真人原聲':hasNeural?'▶ 聽角色專屬聲線':'音檔待生成';
   return '<article class="acting-scene-card">'
    +'<div class="row between"><strong>'+esc(sc.title)+'</strong><span class="tag '+(sc.humanAudioId?'ok':'neutral')+'">'+badge+' · '+(sc.accent==='en-GB'?'🇬🇧 英式':'🇺🇸 美式')+'</span></div>'
    +'<p class="small muted mt-sm mb-0"><strong>'+esc(sc.cast)+'</strong> · '+esc(sc.tone)+' · '+esc(sc.focus)+'</p>'
    +'<blockquote class="acting-transcript-box mt-sm">'+esc(sc.text)+'</blockquote>'
    +'<details class="mt-sm"><summary>中文對照（預設隱藏）</summary><p class="small mt-sm mb-0">'+esc(sc.zh)+'</p></details>'
    +'<div class="row mt-sm">'+(sc.humanAudioId?btn('data-human-id="'+esc(sc.humanAudioId)+'"',playLabel,'sm'):btn('data-speak="'+esc(sc.text)+'" data-speak-character="'+esc(character)+'" data-speak-accent="'+esc(sc.accent)+'" '+(hasNeural?'':'disabled'),playLabel,'sm'))+btn('data-act="openPronunciation" data-acting-id="'+esc(sc.id)+'"','🎙 照稿錄音＆匯出 AI 評分','primary sm')+'</div>'
   +'</article>';
  }).join('')+'</div></section>';
}

function renderCharacterStudio(){
 const names=Object.keys(CAST_VOICE).filter(n=>!['Cleo','A','B','Narrator'].includes(n));
 const exact=(n)=>{const p=characterVoice(n);return CHARACTER_AUDIO.filter(x=>x.character===n&&x.voice===p.voice&&x.speed===p.speed&&x.accent===p.accent&&!x.expression);};
 const ready=names.filter(n=>exact(n).some(x=>norm(x.text)===norm(CAST_SAMPLE))).length;
 const renderGroup=(accent)=>'<h3>'+esc(accent==='en-GB'?'British English · 英式':'American English · 美式')+'</h3><div class="hub-grid">'+names.filter(n=>characterVoice(n).accent===accent).map(n=>{
  const p=characterVoice(n),clips=exact(n),sample=clips.find(x=>norm(x.text)===norm(CAST_SAMPLE)),fresh=recordingOf(n)&&sample&&!asRecorded(sample).older?clips.find(x=>asRecorded(x).older):null,other=clips.filter(x=>x!==sample&&x!==fresh).slice(0,5); // without a new recording of the shared sentence, one of the character's own lines introduces the voice
  return '<article class="card"><strong>'+esc(n)+'</strong><p class="small muted">'+esc((p.gender==='m'?'男聲':'女聲')+' · '+voiceLabel(n)+' · '+clips.length+' 檔')+'</p>'+(fresh?'<p class="small" lang="en">'+esc(fresh.text)+'</p>':'')+'<button type="button" class="btn sm primary" '+(fresh?'data-human-cast-id="'+esc(fresh.id)+'"':'data-human-cast="'+esc(n)+'"')+' '+(sample?'':'disabled')+'>'+ (sample?'▶ 原速試聽':'音檔待生成')+'</button>'+(other.length?'<details class="mt-sm"><summary>情境試聽（'+other.length+'）</summary>'+other.map(x=>'<div class="mt-sm"><p class="small">'+esc(x.text)+'</p><button type="button" class="btn sm" data-human-cast-id="'+esc(x.id)+'">▶ 原速播放</button></div>').join('')+'</details>':'')+'</article>';
 }).join('')+'</div>';
 return '<section class="card mt-md" id="voiceCharacterStudio"><div class="row between"><div><h2>角色聲線試聽 · Character Voice Studio</h2><p class="small muted">使用角色固定的 AI 神經聲線與原始語速；音檔完成後才啟用試聽。AI 聲音不是原演員錄音。</p></div>'+btn('data-human-refresh-cast','重新整理音檔進度')+btn('data-human-stop','停止播放')+'</div><p><strong>'+ready+' / '+names.length+'</strong> 位角色的同句試聽已就緒 · '+CHARACTER_AUDIO.length+' 檔專屬預錄音</p><progress style="width:100%" max="'+names.length+'" value="'+ready+'"></progress><blockquote>'+esc(CAST_SAMPLE)+'</blockquote><label class="row mt-sm"><input type="checkbox" id="castDeviceFallback" '+(allowCastFallback()?'checked':'')+'> 沒有專屬音檔時允許裝置語音備援（音色可能較機械、不同於角色）</label><p class="small muted">預設關閉，不用不自然的裝置聲音冒充角色。一般字典與單字朗讀不受此設定影響。</p>'+renderGroup('en-GB')+renderGroup('en-US')+'</section>';
}


function renderExpressionStudio(){
 const names=toneCast(),styles=Object.keys(EXPRESSION_STYLES),ready=names.flatMap(n=>styles.map(k=>toneClip(n,k))).filter(Boolean),fresh=names.filter(recordingOf);
 return '<section class="card mt-md" id="voicePerformanceLab"><div class="eyebrow">PERFORMANCE LAB · 情緒語氣實驗室</div><h2>同一句，六種語氣</h2><p class="small muted">固定角色音色。'+(fresh.length?esc(fresh.join('、'))+' 是 Gemini 依語氣要求生成的新配音。':'')+'其他角色以合成語速、句間停頓與標點嘗試不同表現，不是模型原生的情緒表演，也未模擬真正耳語。請以實際聽感判斷。</p><blockquote>'+esc(EXPRESSION_SAMPLE)+'</blockquote><p><strong>'+ready.length+' / '+(names.length*styles.length)+'</strong> 檔語氣比較音檔已就緒。</p><div class="hub-grid">'+names.map(n=>'<article class="card"><strong>'+esc(n)+'</strong><div class="row mt-sm" style="flex-wrap:wrap;gap:6px">'+Object.entries(EXPRESSION_STYLES).map(([style,p])=>{const x=ready.find(x=>x.character===n&&x.expression===style);return btn(x?'data-human-expression="'+esc(x.id)+'"':'disabled',p.label+(x?' ▶':' · 待生成'),'sm');}).join('')+'</div></article>').join('')+'</div></section>';
}


const REVIEW_KEY='ecu_voice_reviews_v1';
const reviewLabels={natural:'自然',robotic:'偏機械',similar:'辨識度不足',accent:'口音不自然',emotion:'情緒不足',audio:'播放問題'};
function loadVoiceReviews(){try{const r=JSON.parse(localStorage.getItem(REVIEW_KEY)||'{}');return r&&typeof r==='object'&&!Array.isArray(r)?r:{}}catch{return {}}}
let reviewHeard=new Set(),reviewA='Draco',reviewB='Luke',reviewStyle='base';
const reviewKey=x=>{const y=asRecorded(x);return y.older?x.id+'@'+y.voice:x.id;};
function compareClip(name,style){
 const p=characterVoice(name);if(!p)return null;
 return style==='base'?CHARACTER_AUDIO.find(x=>x.character===p.character&&x.accent===p.accent&&x.voice===p.voice&&x.speed===p.speed&&!x.expression&&norm(x.text)===norm(CAST_SAMPLE))||null:toneClip(name,style);
}
function renderVoiceCompare(){
 const names=Object.keys(CAST_VOICE).filter(n=>!['A','B','Narrator','Cleo'].includes(n));
 const opts=chosen=>names.map(n=>'<option value="'+esc(n)+'" '+(n===chosen?'selected':'')+'>'+esc(n+' · '+characterVoice(n).accent)+'</option>').join('');
 const styles=[['base','原始專屬聲線'],...Object.entries(EXPRESSION_STYLES).map(([k,v])=>[k,v.label])].map(([k,v])=>'<option value="'+esc(k)+'" '+(k===reviewStyle?'selected':'')+'>'+esc(v)+'</option>').join('');
 const reviews=loadVoiceReviews();
 const card=(n,slot)=>{const p=characterVoice(n),x=compareClip(n,reviewStyle),r=x?reviews[reviewKey(x)]:null;
 return '<article class="card"><strong>'+slot+' · '+esc(n)+'</strong><p class="small muted">'+esc(p.accent+' · '+(x&&!asRecorded(x).older?p.voice.replaceAll(',',' + '):voiceLabel(n)))+'</p>'+btn(x?'data-human-review-play="'+esc(x.id)+'"':'disabled',x?'▶ 原速試聽':'音檔待生成','primary sm')+(x?'<div class="row mt-sm" style="flex-wrap:wrap">'+Object.entries(reviewLabels).map(([k,v])=>btn('data-human-voice-rating="'+esc(x.id)+'" data-rating="'+k+'" '+(reviewHeard.has(x.id)||k==='audio'?'':'disabled'),(r?.label===k?'✓ ':'')+v,'sm')).join('')+'</div><p class="small muted">'+(reviewHeard.has(x.id)?'可記錄自己的聽感。':'開始播放後可評分；無聲時可標記播放問題。')+'</p>':'')+'</article>';};
 const x=compareClip(reviewA,reviewStyle),y=compareClip(reviewB,reviewStyle);
 return '<section class="card mt-md" id="voiceCompareLab"><div class="eyebrow">VOICE CASTING ROOM · A/B 試聽</div><h2>比較角色辨識度與自然度</h2><p class="small muted">同句原速預錄音比較兩位角色。不改動全站聲線，評分只有你看得到。</p><div class="row" style="flex-wrap:wrap"><label>角色 A <select class="field" id="voiceCompareA">'+opts(reviewA)+'</select></label><label>角色 B <select class="field" id="voiceCompareB">'+opts(reviewB)+'</select></label><label>語氣 <select class="field" id="voiceCompareStyle">'+styles+'</select></label></div><blockquote>'+esc(reviewStyle==='base'?CAST_SAMPLE:EXPRESSION_SAMPLE)+'</blockquote><div class="hub-grid">'+card(reviewA,'A')+card(reviewB,'B')+'</div><div class="row mt-sm" style="flex-wrap:wrap">'+btn('data-human-review-both '+(x&&y?'':'disabled'),'▶ A → B 連續試聽','primary sm')+btn('data-human-stop','停止','sm')+btn('data-human-review-export '+(Object.keys(reviews).length?'':'disabled'),'匯出我的聽感紀錄 ('+Object.keys(reviews).length+')','sm')+'</div></section>';
}
function refreshComparePanel(){const el=$('voiceCompareLab');if(el)el.outerHTML=renderVoiceCompare();}
function heardVoice(item){if(item?.character&&item.id){reviewHeard.add(item.id);refreshComparePanel();}}
function saveVoiceReview(id,label){if((!reviewHeard.has(id)&&label!=='audio')||!Object.hasOwn(reviewLabels,label))return false;const x=clipById(id);if(!x)return false;const r=loadVoiceReviews();r[reviewKey(x)]={id,character:x.character,accent:x.accent,voice:asRecorded(x).voice,expression:x.expression||'base',label,note:reviewLabels[label],at:new Date().toISOString()};try{localStorage.setItem(REVIEW_KEY,JSON.stringify(r));return true}catch{return false}}
function exportVoiceReviews(){download({blob:new Blob([JSON.stringify(Object.values(loadVoiceReviews()),null,2)],{type:'application/json'}),filename:'ecu-voice-listening-reviews.json'});}


const FAVORITE_VOICE_KEY='ecu_voice_favorites_v1';
const voiceFilters={query:'',character:'all',accent:'all',category:'all',favorites:false,page:0};
const batchLabels={'preview':'角色試聽','phone':'電話','acting':'劇場','social':'社群貼文','npc':'NPC 日常','monologues':'獨白','messages':'私訊','groups':'群組','stories':'限動','location-stories':'地點限動','events':'分支事件','episodes':'每日劇情','replies':'自由訊息與留言','homes':'住宅拜訪','expression-preview':'情緒比較','expression-scenes':'情緒劇場'};
function favoriteVoiceIds(){try{const v=JSON.parse(localStorage.getItem(FAVORITE_VOICE_KEY)||'[]');return new Set(Array.isArray(v)?v.filter(x=>typeof x==='string'):[])}catch{return new Set()}}
function toggleFavoriteVoice(id){if(!CHARACTER_AUDIO.some(x=>x.id===id))return false;const ids=favoriteVoiceIds();if(ids.has(id))ids.delete(id);else ids.add(id);try{localStorage.setItem(FAVORITE_VOICE_KEY,JSON.stringify([...ids]));return true}catch{return false}}
function filterVoiceLibrary(){
 const q=norm(voiceFilters.query),saved=favoriteVoiceIds();
 return CHARACTER_AUDIO.filter(x=>(voiceFilters.character==='all'||x.character===voiceFilters.character)&&(voiceFilters.accent==='all'||x.accent===voiceFilters.accent)&&(voiceFilters.category==='all'||(CAST_META[x.id]?.[0]||'other')===voiceFilters.category)&&(!voiceFilters.favorites||saved.has(x.id))&&(!q||norm([x.character,x.text,x.voice,CAST_META[x.id]?.[1],batchLabels[CAST_META[x.id]?.[0]],EXPRESSION_STYLES[x.expression]?.label].filter(Boolean).join(' ')).includes(q)));
}
const VOICE_PAGE_SIZE=20;
function renderVoiceLibraryRows(){
 const rows=filterVoiceLibrary(),saved=favoriteVoiceIds(),pages=Math.max(1,Math.ceil(rows.length/VOICE_PAGE_SIZE));voiceFilters.page=Math.min(Math.max(0,voiceFilters.page),pages-1);const visible=rows.slice(voiceFilters.page*VOICE_PAGE_SIZE,(voiceFilters.page+1)*VOICE_PAGE_SIZE);
 return '<div class="row between"><p class="small muted">'+rows.length+' 檔符合條件 · 第 '+(voiceFilters.page+1)+' / '+pages+' 頁</p>'+btn('data-human-library-playlist '+(visible.length?'':'disabled'),'▶ 連播本頁（'+visible.length+'）','sm')+'</div>'+
 (visible.length?visible.map(x=>'<article class="human-row" style="align-items:flex-start;flex-wrap:wrap"><div style="min-width:0;flex:1;overflow-wrap:anywhere"><strong>'+esc(x.character)+'</strong><small>'+esc((x.accent==='en-GB'?'英式':'美式')+' · '+(batchLabels[CAST_META[x.id]?.[0]]||'其他')+(x.expression?' · '+(EXPRESSION_STYLES[x.expression]?.label||x.expression):''))+'</small><p class="mt-sm mb-0" lang="en">'+esc(x.text)+'</p></div><div class="row" style="gap:6px;flex-wrap:wrap">'+btn('data-human-library-id="'+esc(x.id)+'"','▶ 播放','sm primary')+btn('data-human-library-favorite="'+esc(x.id)+'" aria-pressed="'+saved.has(x.id)+'"',saved.has(x.id)?'★ 已收藏':'☆ 收藏','sm')+btn('data-human-library-shadow="'+esc(x.id)+'"','跟讀','sm')+'</div></article>').join(''):'<p class="muted">沒有符合的已生成音檔，請調整篩選條件。</p>')+
 '<div class="row mt-sm" style="justify-content:space-between">'+btn('data-human-library-page="-1" '+(voiceFilters.page===0?'disabled':''),'← 上一頁','sm')+'<small>每頁 '+VOICE_PAGE_SIZE+' 檔</small>'+btn('data-human-library-page="1" '+(voiceFilters.page+1===pages?'disabled':''),'下一頁 →','sm')+'</div>';
}
function refreshVoiceLibraryRows(){const el=$('voiceLibraryRows');if(el)el.innerHTML=renderVoiceLibraryRows();}
function renderVoiceLibrary(){
 const options=(arr,v)=>arr.map(([k,t])=>'<option value="'+esc(k)+'" '+(v===k?'selected':'')+'>'+esc(t)+'</option>').join('');
 const names=[...new Set(CHARACTER_AUDIO.map(x=>x.character))].sort();
 return '<section class="card mt-md" id="characterVoiceLibrary"><div class="eyebrow">CHARACTER AUDIO ARCHIVE · 專屬音檔庫</div><h2>角色語音搜尋與收藏</h2><p class="small muted">已部署 '+CHARACTER_AUDIO.length+' / '+CAST_PLANNED+' 檔預錄 AI 神經音訊。只列出目前音檔清單中的錄音；尚未生成的內容不會顯示可播放。</p><label>搜尋英文台詞或角色<input class="field" id="voiceLibraryQuery" type="search" value="'+esc(voiceFilters.query)+'" placeholder="例如 sweetheart、Draco、coffee"></label><div class="row mt-sm" style="flex-wrap:wrap;gap:8px"><label>角色<select id="voiceLibraryCharacter" class="field">'+options([['all','全部角色'],...names.map(n=>[n,n])],voiceFilters.character)+'</select></label><label>口音<select id="voiceLibraryAccent" class="field">'+options([['all','全部'],['en-GB','British'],['en-US','American']],voiceFilters.accent)+'</select></label><label>情境<select id="voiceLibraryCategory" class="field">'+options([['all','全部情境'],...Object.entries(batchLabels),['other','其他']],voiceFilters.category)+'</select></label></div><div class="row mt-sm" style="flex-wrap:wrap"><label><input id="voiceLibraryFavorites" type="checkbox" '+(voiceFilters.favorites?'checked':'')+'> 只顯示收藏</label>'+btn('data-human-library-reset','清除篩選','sm')+btn('data-human-stop','停止播放','sm')+'</div><div id="voiceLibraryRows" class="mt-sm">'+renderVoiceLibraryRows()+'</div></section>';
}

function renderBrowserCapabilities(){
 const audio=typeof document!=='undefined'?document.createElement('audio'):null;
 const mp3=!!audio?.canPlayType('audio/mpeg'),secure=typeof isSecureContext!=='undefined'&&isSecureContext;
 const microphone=secure&&typeof navigator!=='undefined'&&!!navigator.mediaDevices?.getUserMedia;
 const recorder=typeof MediaRecorder!=='undefined';
 const formats=recorder?['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'].filter(x=>MediaRecorder.isTypeSupported?.(x)):[];
 const rows=[['MP3 預錄語音',mp3?'瀏覽器支援解碼':'未回報 MP3 支援，請用原生播放器測試'],['安全連線',secure?'安全環境':'錄音需要 HTTPS 或 localhost'],['麥克風 API',microphone?'可申請權限（尚未授權）':'目前環境無法錄音'],['錄音格式',recorder?(formats.join(' / ')||'由瀏覽器自動選擇'):'不支援 MediaRecorder']];
 return '<details class="card mt-md" id="voiceBrowserCheck"><summary>裝置相容性檢查 · Browser Check</summary><p class="small muted">以下是此瀏覽器回報的能力，不代表音量、麥克風授權或背景播放已實測通過。角色 MP3 音色不依賴裝置內建語音。</p>'+rows.map(([k,v])=>'<p><strong>'+esc(k)+'</strong> · '+esc(v)+'</p>').join('')+'<p class="small muted">iOS／iPadOS 若阻擋自動播放，請直接按播放器播放鍵；錄音需允許麥克風。收藏及進度通常儲存在目前瀏覽器，不會自動跨裝置同步。</p></details>';
}
export function renderHumanLibrary(words=[]){
 const c=audioCoverage(words);
 const nw=HUMAN_AUDIO.find(x=>x.id==='northwind-gb');
 const rows=HUMAN_AUDIO.map(x=>'<article class="human-row"><div><strong>'+esc(x.text)+'</strong><small>'+(x.accent==='en-GB'?'🇬🇧 英式':'🇺🇸 美式')+' · '+esc(x.speaker)+' · '+esc(x.license)+'</small><a href="'+esc(x.sourceUrl)+'" target="_blank" rel="noopener">原始來源與授權</a></div><div class="row" style="gap:6px">'+btn('data-human-id="'+x.id+'"','▶ 播放真人','sm')+btn('data-act="openPronunciation" data-shadow-text="'+esc(x.transcript||x.text)+'" data-shadow-accent="'+esc(x.accent)+'" data-shadow-human="'+esc(x.id)+'"','🎙 跟讀','sm')+'</div></article>').join('');
 return '<section class="card" id="voiceQuickNav"><div class="eyebrow">VOICE CENTER · 語音中心</div><h2>今天想聽誰的聲音？</h2><p class="small muted">直接跳到你想使用的語音工具，不用從長篇教材往下滑。'+CHARACTER_AUDIO.length+' 檔角色專屬預錄音已列入目前音檔清單。</p><div class="row" style="flex-wrap:wrap;gap:8px">'+[['voiceCharacterStudio','角色聲線試聽'],['voiceCompareLab','A/B 聲線比較'],['voicePerformanceLab','情緒語氣'],['characterVoiceLibrary','搜尋音檔與收藏'],['voiceMonologues','角色獨白']].map(([id,t])=>btn('data-human-jump="'+id+'"',t,'sm')).join('')+btn('data-human-stop','停止播放','sm')+'</div></section>'+renderActingLabSection()
  +'<section class="card"><h1>語音中心（'+c.total+' 檔真人原聲 ＋ '+c.neuralTotal+' 檔英美神經語音）</h1><p>本網站採<strong>誠實分層語音引擎</strong>：① 優先播放 <strong>'+c.total+' 檔 Wikimedia Commons 合法真人原聲</strong>（🇬🇧 英式 <strong>'+c.gb+' 檔</strong>、🇺🇸 美式 <strong>'+c.us+' 檔</strong>；個人匯入 '+c.local+' 檔）；② 其次播放免費離線預錄的 <strong>'+c.neuralTotal+' 檔 AI 神經語音（非真人）</strong>，包含 <strong>Gemini</strong> 生成的角色、偵探與考試配音、<strong>Kokoro-82M</strong> '+c.neuralScenes+' 檔聽寫／盲聽／TOEFL／IELTS／劇場配音，以及 <strong>Edge Neural</strong> '+c.neuralWords+' 個核心詞彙英美雙口音 MP3；還有課文、題目和 A1 到 B1 教材的旁白；③ 你自己加的單字會連到 Wikimedia Commons 找志工的真人錄音；④ 都找不到時才用裝置內建的語音，並會告訴你；角色專屬音檔尚未完成時預設不使用裝置聲音。</p><label class="mt-sm" style="display:flex;gap:10px;align-items:flex-start;margin-bottom:16px"><input type="checkbox" id="recordedVoice" style="flex:none;width:22px;height:22px;margin:3px 0 0" '+(recordedVoiceOn()?'checked':'')+'><span>偵探事務所、雅思題目，還有 '+esc(Object.keys(CHARACTER_RECORDINGS).join('、'))+' 使用新配音（Gemini AI 生成，非真人；取消勾選就回到舊語音）</span></label><label>全站預設口音 <select id="humanAccent" class="field">'+accentOptions()+'</select></label><div class="row mt-sm">'+btn('data-human-playlist="all"','▶ 真人原聲連播')+btn('data-human-playlist="compare"','🇬🇧🇺🇸 英美交替對比')+btn('data-human-import','＋匯入私人真人音檔')+'</div>'
  +(nw?'<div class="skill-document mt-md"><div class="row between"><div><div class="eyebrow">REAL RP HUMAN AUDIO · 36 SEC</div><h2 style="margin:0">The North Wind and the Sun · 英式真人原聲逐字稿</h2></div><span class="tag ok">🎙 真人 RP 錄音</span></div><blockquote class="acting-transcript-box mt-sm">'+esc(nw.transcript)+'</blockquote><p class="small muted">'+esc(nw.transcriptNote||'')+'</p><div class="row mt-sm">'+btn('data-human-id="northwind-gb"','▶ 播放真人原聲','primary')+btn('data-act="openPronunciation" data-acting-id="acting-northwind"','🎙 照稿跟讀與匯出 AI 評分','primary')+btn('data-human-lesson="northwind"','盲聽理解小測驗')+'</div></div>':'')
  +renderCharacterStudio()+renderVoiceCompare()+renderExpressionStudio()+renderVoiceLibrary()+renderBrowserCapabilities()
  +'<details class="mt-md"><summary>展開全部 '+c.total+' 檔公開真人錄音清單（每條皆可播放或直接跟讀錄音）</summary>'+rows+'</details><h2>私人音檔（僅本機）</h2>'+(local.length?local.map(x=>'<article class="human-row"><div><strong>'+esc(x.text)+'</strong><small>'+esc(x.accent+' · '+x.speaker+' · '+x.license+' · '+x.status)+'</small></div>'+btn('data-human-id="'+x.id+'"','播放','sm')+btn('data-human-export="'+x.id+'"','匯出','sm')+btn('data-human-delete="'+x.id+'"','刪除','sm')+'</article>').join(''):'<p class="small muted">尚未匯入私人音檔。</p>')+'<p class="small mt-sm"><a href="https://dictionary.cambridge.org/" target="_blank" rel="noopener">Cambridge Dictionary 站外發音查詢 ↗</a> · <a href="./audio-test.html" target="_blank" rel="noopener">播放器測試頁 ↗</a></p></section>';
}
let lessonActive=false,lessonPlayed=false,lessonAnswers={},openShadowCb=null;
function renderLesson(){const l=HUMAN_LESSONS[0],d=$('humanLessonDialog');$('humanLessonBody').innerHTML='<h2>'+esc(l.title)+'</h2><p>'+esc(l.desc)+'</p>'+btn('data-human-lesson-play','播放原聲')+'<p id="humanLessonState">'+(lessonPlayed?'已開始播放；請先聽完再答題。':'尚未成功開始播放。')+'</p>'+l.questions.map((q,i)=>'<section class="card"><h3>'+esc(q.q)+'</h3>'+q.opts.map((o,j)=>btn('data-human-lesson-answer="'+i+':'+j+'" '+(!lessonPlayed||Object.hasOwn(lessonAnswers,i)?'disabled':''),o)).join('')+(Object.hasOwn(lessonAnswers,i)?'<p>'+esc(lessonAnswers[i]===q.a?'正確：'+q.why:'正解：'+q.opts[q.a]+'。'+q.why)+'</p>':'')+'</section>').join('')+(Object.keys(lessonAnswers).length===l.questions.length?'<div class="row mt-sm">'+btn('data-human-id="northwind-gb"','查看原聲與逐字稿','primary')+btn('data-human-lesson-shadow','🎙 照稿跟讀錄音')+'</div>':'');if(!d.open)d.showModal()}
function showImport(){const d=$('humanImportDialog');if(!d.open){if(lastRequest&&!lastRequest.hidden)$('humanImportText').value=lastRequest.text;d.showModal()}}
function download(row){const u=URL.createObjectURL(row.blob),a=document.createElement('a');a.href=u;a.download=row.filename||'recording';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}

async function refreshCharacterCatalog(){
 try{
  const response=await fetch(new URL('./character-voice-catalog.js',import.meta.url),{cache:'no-store'});
  if(!response.ok)return false;
  const raw=await response.text(),marker='export const CHARACTER_AUDIO = ';
  if(!raw.includes(marker))return false;
  const items=JSON.parse(raw.split(marker)[1].trim().replace(/;$/,''));
  if(!Array.isArray(items)||items.length<CHARACTER_AUDIO.length||!items.every(x=>typeof x.id==='string'&&typeof x.text==='string'&&typeof x.character==='string'&&typeof x.url==='string'&&x.url.startsWith('./assets/neural-audio/characters/')))return false;
  if(items.length===CHARACTER_AUDIO.length)return false;
  CHARACTER_AUDIO.splice(0,CHARACTER_AUDIO.length,...items);return true;
 }catch{return false;}
}

export function bindHumanAudio({onChange=()=>{},onNotify=()=>{},onLessonAnswer=()=>{},onShadow=null}={}){
 void refreshCharacterCatalog().then(changed=>{if(changed)onChange();});
 report=onNotify;recordLesson=onLessonAnswer;openShadowCb=onShadow;init();void loadLocalAudio().then(()=>onChange());
 document.addEventListener('input',ev=>{if(ev.target.id==='voiceLibraryQuery'){voiceFilters.query=ev.target.value;voiceFilters.page=0;refreshVoiceLibraryRows();}});
 document.addEventListener('change',ev=>{const t=ev.target;const filterKey={voiceLibraryCharacter:'character',voiceLibraryAccent:'accent',voiceLibraryCategory:'category',voiceLibraryFavorites:'favorites'}[t.id];if(filterKey){voiceFilters[filterKey]=filterKey==='favorites'?t.checked:t.value;voiceFilters.page=0;refreshVoiceLibraryRows();return;}if(['voiceCompareA','voiceCompareB','voiceCompareStyle'].includes(t.id)){if(t.id==='voiceCompareA')reviewA=t.value;else if(t.id==='voiceCompareB')reviewB=t.value;else reviewStyle=t.value;refreshComparePanel();return;}if(t.id==='recordedVoice'){if(!saveRecordedVoice(t.checked)){notify('設定未保存。');t.checked=recordedVoiceOn();}else{stopSpeaking();reviewHeard.clear();for(const [id,draw] of [['voiceCharacterStudio',renderCharacterStudio],['voiceCompareLab',renderVoiceCompare],['voicePerformanceLab',renderExpressionStudio]]){const el=$(id);if(el)el.outerHTML=draw();}notify(t.checked?'已使用新配音。':'已改回舊語音。');}return;}if(t.id==='castDeviceFallback'){if(!saveCastFallback(t.checked)){notify('備援設定未保存。');t.checked=allowCastFallback();}else notify(t.checked?'已允許裝置語音備援。':'角色語音只使用專屬預錄聲線。');return;}if(t.id==='humanAccent'||t.id==='humanPlayerAccent'){if(setAccent(t.value)){const req=lastRequest;stopSpeaking();onChange();$('humanPlayerAccent').value=getAccent();if(t.id==='humanPlayerAccent'&&req&&!req.hidden)void speakText(req.text,{character:req.character||'',cue:req.cue||''});else notify('全站口音已更新。')}else notify('口音設定未保存。')}if(t.id==='humanAudioRate'&&player)player.playbackRate=Number(t.value)});
 $('humanPlayerAccent').innerHTML=accentOptions();
 document.addEventListener('click',async ev=>{const el=ev.target.closest?.('button');if(!el)return;const d=el.dataset;
 if(!Object.keys(d).some(k=>k.startsWith('human')))return;
 ev.preventDefault();ev.stopImmediatePropagation();
 try{
 if(d.humanJump){const target=$(d.humanJump);if(target)target.scrollIntoView({block:'start',behavior:'smooth'});}
 else if(d.humanLibraryId){const x=CHARACTER_AUDIO.find(x=>x.id===d.humanLibraryId);if(!x){notify('音檔尚未就緒');return;}creditStart=null;lastRequest=null;await setQueue([x],{rate:1});}
 else if(d.humanLibraryFavorite){if(toggleFavoriteVoice(d.humanLibraryFavorite))refreshVoiceLibraryRows();else notify('收藏未能保存。');}
 else if(d.humanLibraryPage!==undefined){voiceFilters.page+=Number(d.humanLibraryPage)||0;refreshVoiceLibraryRows();$('characterVoiceLibrary')?.scrollIntoView({block:'start',behavior:'smooth'});}
 else if(d.humanLibraryReset!==undefined){Object.assign(voiceFilters,{query:'',character:'all',accent:'all',category:'all',favorites:false,page:0});const el=$('characterVoiceLibrary');if(el)el.outerHTML=renderVoiceLibrary();}
 else if(d.humanLibraryPlaylist!==undefined){const rows=filterVoiceLibrary().slice(voiceFilters.page*VOICE_PAGE_SIZE,(voiceFilters.page+1)*VOICE_PAGE_SIZE);if(rows.length){creditStart=null;lastRequest=null;await setQueue(rows,{rate:1});}}
 else if(d.humanLibraryShadow){const x=CHARACTER_AUDIO.find(x=>x.id===d.humanLibraryShadow);if(x&&openShadowCb){stopSpeaking();openShadowCb({text:x.text,accent:x.accent,character:x.character,title:x.character+' · '+(batchLabels[CAST_META[x.id]?.[0]]||'專屬語音'),clipId:x.id,tone:EXPRESSION_STYLES[x.expression]?.label||'原始專屬聲線',cue:x.expression?({warm:'溫柔',dry:'反諷',urgent:'急切',hesitant:'猶豫',quiet:'輕聲',casual:'日常'})[x.expression]||'':''});}}
 else if(d.humanReviewPlay){const x=clipById(d.humanReviewPlay);if(!x){notify('音檔尚未就緒');return;}const r=await playQuickMP3(x,{rate:1,onStarted:()=>heardVoice(x)});if(!r){creditStart=null;await setQueue([{...x,reviewClip:true}],{rate:1});}else if(!r.ok)notify(r.error);}
 else if(d.humanReviewBoth!==undefined){const x=compareClip(reviewA,reviewStyle),y=compareClip(reviewB,reviewStyle);if(!x||!y){notify('兩段音檔都就緒後才能比較。');return;}creditStart=null;lastRequest=null;await setQueue([x,y].map(x=>({...x,reviewClip:true,dialogue:true})),{rate:1});}
 else if(d.humanVoiceRating){if(saveVoiceReview(d.humanVoiceRating,d.rating)){refreshComparePanel();notify('已保存本機聽感紀錄。');}else notify('請先播放該音檔，再評分。');}
 else if(d.humanReviewExport!==undefined){exportVoiceReviews();}
 else if(d.humanRefreshCast!==undefined){const changed=await refreshCharacterCatalog();if(changed)onChange();notify(changed?'角色音檔清單已更新。':'目前沒有更新的已部署音檔，或網路暫時無法取得。');}
 else if(d.humanExpression){const item=clipById(d.humanExpression);if(!item){notify('語氣試聽尚未生成。');return;}const res=await playQuickMP3(item,{rate:1});if(!res){creditStart=null;await setQueue([item],{rate:1});}else if(!res.ok)notify(res.error);}
 else if(d.humanCast||d.humanCastId){const item=d.humanCastId?CHARACTER_AUDIO.find(x=>x.id===d.humanCastId):CHARACTER_AUDIO.find(x=>{const p=characterVoice(d.humanCast);return p&&x.character===p.character&&x.voice===p.voice&&x.speed===p.speed&&!x.expression&&norm(x.text)===norm(CAST_SAMPLE);});if(item){const r=await speakText(item.text,{character:item.character,rate:1});if(!r.ok)notify(r.error);}else notify('專屬試聽音檔尚未就緒。');}
 else if(d.humanId){await playHumanId(d.humanId);}
 else if(d.humanShadow!==undefined&&current&&!blind){const item=current;stopSpeaking();$('humanAudioDialog')?.close();if(openShadowCb)openShadowCb({text:item.transcript||item.excerpt||item.text,accent:item.accent==='en-US'?'en-US':'en-GB',humanAudioId:item.human?item.id:null,character:item.character||'',clipId:CHARACTER_AUDIO.some(x=>x.id===item.id)?item.id:'',tone:EXPRESSION_STYLES[item.expression]?.label||'',cue:item.cue||'',title:item.text});}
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
