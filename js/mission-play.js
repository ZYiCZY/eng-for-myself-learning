// The Story Quest screen: a hall of missions, a painted scene with whoever is talking, and the box underneath where the player acts.
import {questionHtml,freshAnswer,answerWith,answerText,nudge,esc} from './challenge.js?v=20261228-stars1';
import {MISSIONS,face,readMissionLog,saveMissionLog} from './missions.js?v=20261228-quest1';
import {newRun,readRun,orderOf,beatOf,advance,finished,endingOf,ready,act,small,judge,settle} from './mission-run.js?v=20261228-quest1';
import {portrait} from './academy-cast.js?v=20261215-audio1';
import {savePractice} from './skill-lab.js?v=20261215-audio1';
import {loadGameProfile,saveGameProfile} from './game.js?v=20261215-audio1';
import {bumpDeed} from './guild-deeds.js?v=20261228-stars1';
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
const SOUND='quest:sound',TONE=['會出問題','可以，但還能更好','說得漂亮'],QUEST_ART=['cafe','office','investigation','bridge'];
let open=null; // which mission is on screen; survives a redraw of the page
export function mountMissions(root,{speak,stop=()=>{},notify=()=>{},addWord,speechRate=()=>1}={}){
 let m=null,run=null,panel=false,zh=true,delta=null,ending=null,sound=studioLog()[SOUND]?.on!==false;
 const btn=(k,t,cls='btn',more='')=>'<button type="button" class="'+cls+'" data-mq="'+k+'" '+more+'>'+t+'</button>';
 const ear=(t,label='🔊')=>btn('hear',label,'ms-ear','data-text="'+esc(t)+'"'+(label==='🔊'?' aria-label="播放這句"':''));
 const play=async(text,auto,rate)=>{if(!speak)return;const r=await Promise.resolve(speak(text,{rate:rate||speechRate(),accent:m?.region==='us'?'en-US':'en-GB',forceAccent:true})).catch(()=>null);if(!auto&&(!r||r.ok===false))notify(r?.error||'這句現在放不出來，可以先看文字');};
 const keep=()=>{if(!saveMissionLog(m.id,{run:run?{...run,n:m.beats.length}:null}))notify('進度存不進這台裝置');};
 const starText=n=>'★'.repeat(n)+'☆'.repeat(3-n);
 function hall(){
  const log=readMissionLog(),done=MISSIONS.filter(x=>log[x.id]?.stars).length,found=MISSIONS.reduce((a,x)=>a+x.endings.filter(e=>log[x.id]?.endings?.includes(e.id)).length,0),all=MISSIONS.reduce((a,x)=>a+x.endings.length,0);
  return '<section class="ms-hall"><header class="ms-hero"><small>STORY QUESTS</small><h1>情境任務</h1><p>你說的每句話，對方都會有反應。說得好不好、聽懂多少，會走到不同的結局。</p><p class="ms-score"><b>'+done+'</b>／'+MISSIONS.length+' 個任務 · <b>'+found+'</b>／'+all+' 種結局</p></header><div class="ms-cards">'+
   MISSIONS.map(x=>{const v=log[x.id]||{},r=readRun(x,v.run),got=x.endings.filter(e=>v.endings?.includes(e.id)).length;
    return '<button type="button" class="ms-card" data-mq="open" data-id="'+x.id+'"><img src="./assets/'+(QUEST_ART.includes(x.id)?'covers/quest-'+x.id:'missions/'+x.art)+'.webp" alt="" width="600" height="400" loading="lazy" decoding="async"><span class="ms-card-body"><small>'+esc(x.level)+' · '+esc(x.play)+'</small><strong lang="en">'+esc(x.title)+'</strong><b>'+esc(x.zh)+'</b><span>'+esc(x.teaser)+'</span><em>'+(r&&r.at>0?'▶ 繼續（'+Math.round(r.at/x.beats.length*100)+'%）':v.stars?starText(Math.min(3,v.stars))+' · 結局 '+got+'／'+x.endings.length:v.completed?'舊版完成過，新版開始 →':'開始任務 →')+'</em></span></button>';}).join('')+'</div></section>';
 }
 const meter=x=>{const v=run.m[x.id],d=delta?.[x.id];return '<span class="ms-meter'+(d?d>0===(x.id!=='rent')?' is-up':' is-down':'')+'"><i aria-hidden="true">'+x.icon+'</i><small>'+x.zh+'</small>'+(x.max>10?'<b>'+(x.unit||'')+v+'</b>':'<span class="ms-pips" aria-label="'+v+'／'+x.max+'">'+[...Array(x.max)].map((_,i)=>'<i class="'+(i<v?'on':'')+'"></i>').join('')+'</span>')+(d?'<em>'+(d>0?'+':'−')+Math.abs(d)+'</em>':'')+'</span>';};
 const both=(en,z)=>'<p lang="en">'+esc(en)+'</p>'+(zh&&z?'<p class="ms-zh">'+esc(z)+'</p>':'');
 const line=(who,en,z)=>'<div class="ms-line"><div class="ms-name"><b>'+esc(who)+'</b>'+ear(en,'🔊 再聽一次')+'</div>'+both(en,z)+'</div>';
 const mine=en=>'<div class="ms-line is-me"><div class="ms-name"><b>你（Chloe）</b></div><p lang="en">'+esc(en)+'</p></div>';
 const verdict=(good,title,text)=>'<div class="ms-why '+(good?'is-good':'is-bad')+'" role="status"><strong>'+title+'</strong><p>'+esc(text)+'</p></div>';
 const go=(t='繼續 →')=>btn('next',t,'btn primary ms-go');
 const head=t=>'<h2 class="ms-ask">'+esc(t)+'</h2>';
 const docs=(list,tap)=>'<div class="ms-docs">'+list.map((d,i)=>'<article class="ms-doc"><h3>'+esc(d[0])+'</h3>'+d[1].map((t,k)=>{const id=i+'.'+k,b=run.b;return tap?'<button type="button" lang="en" class="ms-docline'+(b.gone?.includes(id)?' is-wrong':'')+(b.pick===id?' is-right':'')+'" data-mq="act" data-i="'+id+'" '+(b.done||b.gone?.includes(id)?'disabled':'')+'>'+esc(t)+'</button>':'<p lang="en">'+esc(t)+'</p>';}).join('')+'</article>').join('')+'</div>';
 const clue=(id,more='')=>{const c=m.clues[id];return '<button type="button" class="ms-clue'+(run.b.gone?.includes(id)?' is-wrong':'')+'" data-mq="act" data-i="'+id+'" '+(run.b.gone?.includes(id)?'disabled':'')+more+'><small>'+esc(c[0])+'</small><span lang="en">'+esc(c[1])+'</span>'+(zh?'<span class="ms-zh">'+esc(c[2])+'</span>':'')+'</button>';};
 function body(b){
  const s=run.b;
  if(!b.kind)return (b.note?'<div class="ms-note">'+both(b.en,b.zh)+ear(b.en)+'</div>':line(b.who,b.en,b.zh))+go();
  if(b.kind==='say'){
   if(s.done){const x=b.options[s.pick],best=b.options.find(y=>y.good===2);return mine(x.en)+line(x.re[0],x.re[1],x.re[2])+verdict(x.good===2,TONE[x.good],x.why)+(x.good===2?'<p class="ms-model">跟著念一次：'+ear(x.en,'🔊 聽示範')+'</p>':'<p class="ms-model">更好的說法：<span lang="en">'+esc(best.en)+'</span> '+ear(best.en,'🔊 聽示範')+'</p>')+go();}
   return head(b.ask)+'<div class="ms-opts">'+orderOf(run,b.options.length).map(i=>'<button type="button" lang="en" class="ms-opt" data-mq="act" data-i="'+i+'">'+esc(b.options[i].en)+'</button>').join('')+'</div>';
  }
  if(b.kind==='hear')return head(b.ask)+'<div class="ms-listen">'+btn('hear','▶ 播放','btn primary','data-text="'+esc(b.text)+'"')+btn('slow','慢一點','btn','data-text="'+esc(b.text)+'"')+(s.done||s.shown?'':btn('show','聽不到？看文字','ms-link'))+'</div>'+(s.done||s.shown?'<div class="ms-line"><p lang="en">'+esc(b.text)+'</p></div>':'')+'<div class="ms-opts">'+orderOf(run,b.options.length).map(i=>'<button type="button" class="ms-opt'+(s.gone?.includes(i)?' is-wrong':'')+(s.pick===i?' is-right':'')+'" data-mq="act" data-i="'+i+'" '+(s.done||s.gone?.includes(i)?'disabled':'')+'>'+esc(b.options[i])+'</button>').join('')+'</div>'+(s.done?verdict(true,'聽對了',b.why)+go():s.gone?verdict(false,'不是這個','再聽一次，注意關鍵的那幾個字。'):'');
  if(b.kind==='read')return head(b.ask)+docs(b.docs,true)+(s.done?verdict(true,'就是這一行',b.why)+go():s.gone?verdict(false,'不是這一行','把題目要找的東西想清楚，再讀一次。'):'');
  if(b.kind==='plan'){const full=b.rows.every((_,k)=>s.set?.[k]!==undefined);return head(b.ask)+(b.docs?'<details class="ms-ref" '+(s.done?'':'open')+'><summary>資料</summary>'+docs(b.docs,false)+'</details>':'')+'<div class="ms-plan">'+b.rows.map((r,k)=>'<fieldset '+(s.done?'disabled':'')+'><legend '+(/^[\x20-\x7e’“”]+$/.test(r[0])?'lang="en"':'')+'>'+esc(r[0])+'</legend><div>'+r[1].map((t,i)=>'<button type="button" class="ms-chip'+(s.set?.[k]===i?' is-on':'')+'" aria-pressed="'+(s.set?.[k]===i)+'" data-mq="act" data-row="'+k+'" data-i="'+i+'">'+esc(t)+'</button>').join('')+'</div></fieldset>').join('')+'</div>'+(s.done?verdict(true,'全部正確',b.why)+go():(s.hits!==undefined?verdict(false,b.rows.length+' 格對了 '+s.hits+' 格','哪一格不對要自己找。回去看資料。'):'')+btn('check','送出','btn primary ms-go',full&&s.hits===undefined?'':'disabled'));}
  if(b.kind==='line'){const put=s.put||[];return head(b.ask)+'<ol class="ms-time" lang="en">'+put.map(i=>'<li>'+esc(b.events[i])+'</li>').join('')+'</ol>'+(s.done?verdict(true,'時間線完成',b.why)+go():'<div class="ms-opts">'+orderOf(run,b.events.length).filter(i=>!put.includes(i)).map(i=>'<button type="button" lang="en" class="ms-opt'+(s.bad===i?' is-wrong':'')+'" data-mq="act" data-i="'+i+'">'+esc(b.events[i])+'</button>').join('')+'</div>'+(s.bad!==undefined?verdict(false,'還有更早的','在這件事之前，還發生了別的。'):''));}
  if(b.kind==='look'){const x=b.spots[s.now],seen=s.seen||[];return head(b.ask)+(x?'<div class="ms-find"><small>看到的</small>'+both(m.clues[x[4]][1],m.clues[x[4]][2])+'</div>'+line(...x[3]):'')+'<div class="ms-spots">'+b.spots.map((y,i)=>btn('act',(seen.includes(i)?'✓ ':'')+esc(y[2]),'ms-chip'+(s.now===i?' is-on':''),'data-i="'+i+'"')).join('')+'</div>'+(ready(b,run)?go():'<p class="small muted">還有 '+(b.spots.length-seen.length)+' 個地方。</p>');}
  if(b.kind==='ask'){const x=b.list[s.now],asked=s.asked||[],left=b.limit-asked.length;return head(b.ask)+(x?mine(x[0])+line(...x[1]):'')+(left>0?'<p class="ms-left">還能問 '+left+' 個</p><div class="ms-opts">'+b.list.map((y,i)=>asked.includes(i)?'':'<button type="button" lang="en" class="ms-opt" data-mq="act" data-i="'+i+'">'+esc(y[0])+'</button>').join('')+'</div>':go());}
  if(b.kind==='press'){
   if(s.done)return s.pick==='pass'?verdict(false,'你放過了這句話','其實有證據可以反駁。下次早一點問對問題。')+go():'<div class="ms-find"><small>你拿出的證據</small>'+both(m.clues[s.pick][1],m.clues[s.pick][2])+'</div>'+line(...b.re)+verdict(true,'一針見血',b.why)+go();
   return line(b.who,b.en,b.zh)+'<h2 class="ms-ask">這句話站得住腳嗎？拿出能反駁的線索。</h2><div class="ms-clues">'+run.clues.map(id=>clue(id)).join('')+'</div>'+(s.gone?verdict(false,'這條反駁不了','線索本身沒錯，但跟這句話沒有直接關係。'):'')+btn('act','我沒有證據，先放過','btn ms-pass','data-i="pass"');
  }
  const u=small(run),ok=s.done;return questionHtml(b.q,u,{graded:!!(ok||s.wrong),zh:true})+(ok?verdict(true,'沒錯',b.q.why)+go():s.wrong?verdict(false,'還不對','再看一次句子，想想哪裡不對。')+btn('retry','再試一次','btn primary ms-go'):s.hint?'':btn('hint','💡 給我提示'));
 }
 function talking(b){const s=run.b;if(['read','plan','line','q'].includes(b.kind))return '';if(b.kind==='say'||b.kind==='ask'){const x=b.kind==='ask'?b.who:s.done?b.options[s.pick].re[0]:'';if(x)return x;}if(b.kind==='look')return '';if(b.who)return b.who;for(let i=run.at-1;i>=0&&i>run.at-4;i--){const y=m.beats[i];if(y.note)return '';if(y.who&&(!y.when||y.when({m:run.m,f:run.f})))return y.who;}return '';}
 const scene=(b,who)=>{const src=face(who),s=run.b;return '<div class="ms-scene'+(b?.kind==='look'?' is-look':['read','plan','line','q'].includes(b?.kind)?' is-work':'')+'"><img class="ms-art" src="./assets/missions/'+m.art+'.webp" alt="'+esc(m.zh)+'" width="1200" height="800">'+
  (b?.kind==='look'?b.spots.map((x,i)=>'<button type="button" class="ms-spot'+(s.seen?.includes(i)?' is-done':'')+'" style="left:'+x[0]+'%;top:'+x[1]+'%" data-mq="act" data-i="'+i+'" aria-label="'+esc(x[2])+(s.seen?.includes(i)?'，看過了':'')+'"><i aria-hidden="true">'+(s.seen?.includes(i)?'✓':'')+'</i></button>').join(''):'')+
  (src?'<figure class="ms-actor" data-who="'+esc(who)+'"><img src="'+src+'" alt="'+esc(who)+'" width="360" height="360"><figcaption>'+esc(who)+'</figcaption></figure>':who?'<span class="ms-pa">📢 '+esc(who)+'</span>':'')+
  (b?.kind==='say'&&!s.done?'<figure class="ms-actor is-me">'+portrait('Chloe')+'<figcaption>你</figcaption></figure>':'')+'</div>';};
 function end(){
  const e=ending,v=readMissionLog()[m.id]||{},best=v.endings||[],o=m.output,draft=v.output||'';
  return '<div class="card ms-box"><div class="ms-end"><small>結局</small><h2>'+esc(e.title)+'</h2><div class="ms-stars" aria-label="'+e.stars+' 顆星">'+starText(e.stars)+'</div>'+both(e.en,e.zh)+ear(e.en,'🔊 聽結局')+'<p class="small muted">一次就答對 '+run.right+'／'+run.asked+'</p></div>'+
   '<h3>找到的結局 '+best.length+'／'+m.endings.length+'</h3><ul class="ms-album">'+m.endings.map(x=>'<li class="'+(best.includes(x.id)?'on':'')+'"><b>'+(best.includes(x.id)?esc(x.title):'？？？')+'</b><small>'+starText(x.stars)+'</small></li>').join('')+'</ul>'+
   (run.notes.length?'<h3>這幾句可以更好</h3><ul class="ms-review">'+run.notes.map(([at,i])=>{const b=m.beats[at];if(b.kind==='press')return '<li><p lang="en">'+esc(b.who)+': “'+esc(b.en)+'”</p><p>'+esc(b.why)+'</p></li>';const x=b.options?.[i],best=b.options?.find(y=>y.good===2);return x?'<li><p lang="en"><s>'+esc(x.en)+'</s></p><p lang="en">'+esc(best.en)+' '+ear(best.en)+'</p><p>'+esc(x.why)+'</p></li>':'';}).join('')+'</ul>':'<p class="ms-perfect">每一句都說得很得體。</p>')+
   '<h3>這次的單字</h3><ul class="ms-words">'+m.words.map((w,i)=>'<li><div><strong lang="en">'+esc(w[0])+'</strong> <small>'+esc(w[1])+'</small><p>'+esc(w[3])+'</p><p lang="en">'+esc(w[4])+'</p></div>'+(addWord?btn('word','加入單字','btn sm','data-i="'+i+'"'):'')+'</li>').join('')+'</ul>'+
   '<h3>用自己的英文寫</h3><p>'+esc(o.ask)+'</p><textarea id="missionOutput" class="field" rows="5" lang="en" placeholder="Write in English...">'+esc(draft)+'</textarea><ul class="ms-must" id="missionMust">'+must(draft)+'</ul><p class="small muted">打勾只代表有用到這些字，不檢查文法。</p><div class="row">'+btn('save','儲存我的英文','btn primary')+ear(o.model,'🔊 聽示範')+'</div><details><summary>看參考寫法（不是唯一答案）</summary><p lang="en">'+esc(o.model)+'</p></details>'+
   '<div class="row ms-after">'+btn('again','再玩一次，找別的結局','btn primary')+btn('hall','回到任務大廳')+'</div></div>';
 }
 const must=t=>{const x=String(t).toLowerCase().replace(/’/g,"'").replace(/(\d):(\d)/g,'$1.$2');return m.output.must.map(w=>{const any=w.split('|'),ok=any.some(k=>x.includes(k));return '<li class="'+(ok?'on':'')+'"><i aria-hidden="true">'+(ok?'✓':'○')+'</i> <span lang="en">'+any.map(esc).join(' / ')+'</span></li>';}).join('');};
 function render(){
  if(!m){root.innerHTML=hall();return;}
  const over=finished(m,run),b=over?null:beatOf(m,run),who=b?talking(b):'';
  root.innerHTML='<section class="ms"><header class="ms-head">'+btn('hall','←','btn sm','aria-label="回到任務大廳"')+'<div><h1 lang="en">'+esc(m.title)+'</h1><small>'+esc(m.zh)+'</small></div><div class="ms-tools">'+(m.clues&&!over?btn('book','📓 '+run.clues.length,'btn sm','aria-label="線索本" title="線索本" aria-expanded="'+panel+'"'):'')+btn('sound',sound?'🔊':'🔇','btn sm','aria-label="自動播放台詞" title="自動播放台詞" aria-pressed="'+sound+'"')+btn('zh','中','btn sm'+(zh?'':' is-off'),'aria-label="顯示中文翻譯" title="顯示中文翻譯" aria-pressed="'+zh+'"')+'</div></header>'+
   '<div class="ms-hud">'+m.meters.map(meter).join('')+'</div>'+scene(b,who)+
   (panel&&!over?'<div class="card ms-book"><h3>線索本</h3>'+(run.clues.length?'<ul>'+run.clues.map(id=>'<li><small>'+esc(m.clues[id][0])+'</small>'+both(m.clues[id][1],m.clues[id][2])+'</li>').join('')+'</ul>':'<p>還沒有線索。</p>')+'</div>':'')+
   (over?end():'<div class="card ms-box" data-beat="'+run.at+'"><div class="ms-bar"><i style="width:'+Math.round(run.at/m.beats.length*100)+'%"></i></div>'+body(b)+'</div>')+'</section>';
  const f=root.querySelector('[data-ch-form]');if(f)f.onsubmit=e=>{e.preventDefault();const ok=answerText(b.q,small(run),f.elements.word.value);if(ok!==null)grade(ok);};
  const t=root.querySelector('#missionOutput');if(t)t.oninput=()=>{root.querySelector('#missionMust').innerHTML=must(t.value);};
 }
 const record=(ok,b,hint)=>{
  const id='quest:'+m.id+':'+run.at;if(!savePractice({id:id+':'+Date.now(),questionId:id,mode:'adaptive',skill:b.q?.skill||b.skill||(b.kind==='hear'?'listening':b.kind==='say'?'pragmatics':'detail'),correct:ok,hint:!!hint,plays:0,at:new Date().toISOString()}))notify('練習紀錄沒有存成功');
  if(ok){bumpDeed('right');const d=b.kind==='hear'?'listen':b.q?.kind;if(['order','type','error','listen'].includes(d))bumpDeed(d);}
 };
 const before=()=>({...run.m}),measure=was=>{delta=Object.fromEntries(Object.entries(run.m).map(([k,v])=>[k,v-was[k]]).filter(x=>x[1]));};
 function grade(ok){const was=before(),b=beatOf(m,run),hint=run.b.hint||run.b.u?.shown;stop();judge(m,run,ok);measure(was);record(ok,b,hint);keep();render();}
 const speakNow=()=>{if(!sound||finished(m,run))return;const b=beatOf(m,run);if(b.en)play(b.en,true);else if(b.kind==='hear')play(b.text,true);};
 function conclude(){
  ending=endingOf(m,run);const v=readMissionLog()[m.id]||{},had=Array.isArray(v.endings)?v.endings:[],first=!v.stars,fresh=!had.includes(ending.id);
  if(!saveMissionLog(m.id,{completed:true,score:run.right,total:run.asked,stars:Math.max(Number(v.stars)||0,ending.stars),endings:fresh?[...had,ending.id]:had,last:ending.id,run:null})){notify('結局存不進這台裝置');return;}
  if(first||fresh){const xp=first?60:20,gold=first?40:15,p=loadGameProfile();p.xp=(p.xp||0)+xp;p.gold=(p.gold||0)+gold;notify(saveGameProfile(p)?(first?'任務完成':'新的結局')+'：+'+xp+' XP、+'+gold+' 金幣':'獎勵沒有存成功');}
 }
 const top=()=>{const y=root.getBoundingClientRect().top+scrollY-70;if(scrollY>y)scrollTo({top:Math.max(0,y)});};
 function start(id,again){
  m=MISSIONS.find(x=>x.id===id);if(!m){open=null;return;}open=id;ending=null;delta=null;panel=false;
  run=again?null:readRun(m,readMissionLog()[id]?.run);if(!run)run=settle(m,newRun(m));if(finished(m,run)){conclude();}else keep();
 }
 const close=()=>{open=null;m=null;run=null;ending=null;};
 root.onclick=e=>{
  const ch=e.target.closest('[data-ch]');
  if(ch&&m&&!ch.disabled&&!finished(m,run)){const b=beatOf(m,run),u=small(run),r=b.q?answerWith(b.q,u,ch):undefined;if(r===undefined)return;if(r===null){keep();render();}else grade(r);return;}
  const x=e.target.closest('[data-mq]');if(!x||x.disabled)return;const k=x.dataset.mq;
  if(k==='open'){start(x.dataset.id);render();scrollTo({top:0});speakNow();return;}
  if(!m)return;
  if(k==='hear'||k==='slow'){play(x.dataset.text,false,k==='slow'?.75:0);return;}
  if(k==='hall'){stop();close();render();scrollTo({top:0});return;}
  if(k==='word'){const w=m.words[Number(x.dataset.i)],r=addWord({word:w[0],pos:w[1],en:w[2],zh:w[3],example:w[4],bookTitle:m.title});if(r?.ok){x.textContent='已加入';x.disabled=true;}else notify(r?.error||'加不進去，請再試一次');return;}
  if(k==='save'){notify(saveMissionLog(m.id,{output:root.querySelector('#missionOutput').value.slice(0,6000)})?'已儲存你的英文':'儲存失敗');return;}
  const typed=root.querySelector('#missionOutput')?.value;
  if(k==='zh'||k==='sound'||k==='book'){
   if(k==='zh')zh=!zh;if(k==='book')panel=!panel;if(k==='sound'){sound=!sound;saveStudio(SOUND,{kind:'quest-sound',on:sound});if(!sound)stop();}
   delta=null;render();if(typed!==undefined){const t=root.querySelector('#missionOutput');t.value=typed;t.oninput();}return;
  }
  if(k==='again'){stop();start(m.id,true);render();scrollTo({top:0});speakNow();return;}
  if(finished(m,run))return;const b=beatOf(m,run);
  if(k==='next'){if(!ready(b,run))return;stop();delta=null;advance(m,run);if(finished(m,run))conclude();else keep();render();top();if(ending){if(sound)play(ending.en,true);}else speakNow();return;}
  if(k==='show'){run.b.shown=true;keep();render();return;}
  if(k==='hint'&&b.q){run.b.hint=true;nudge(b.q,small(run));keep();render();return;}
  if(k==='retry'&&b.q){const u=small(run),n=freshAnswer();n.gone=u.pick>=0?[...u.gone,u.pick]:u.gone;n.letters=u.letters;run.b.u=n;run.b.wrong=false;delta=null;keep();render();return;}
  if(k==='act'||k==='check'){
   const was=before(),r=act(m,run,k==='check'?{}:{i:x.dataset.i,row:x.dataset.row});measure(was);if(r!==null){stop();record(r,b,run.b.shown);}keep();render();
   if(sound){const s=run.b,said=b.kind==='say'&&s.done?b.options[s.pick].re[1]:b.kind==='look'&&s.now!==undefined?b.spots[s.now][3][1]:b.kind==='ask'&&s.now!==undefined?b.list[s.now][1][1]:b.kind==='press'&&s.done&&s.pick!=='pass'?b.re[1]:'';if(said)play(said,true);}
  }
 };
 if(open)start(open);
 render();
}
