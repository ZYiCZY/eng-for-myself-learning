// One chapter of the Nine Stars: a painted place, three things to look at, and the star at the end of it.
import {questionHtml,freshAnswer,answerWith,answerText,nudge,esc} from './challenge.js?v=20261228-stars1';
import {PROLOGUE,CHAPTERS} from './map-story.js?v=20261228-stars1';
import {portrait} from './academy-cast.js?v=20261215-audio1';
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
import {savePractice} from './skill-lab.js?v=20261215-audio1';
import {loadGameProfile,saveGameProfile} from './game.js?v=20261229-words1';
import {bumpDeed} from './guild-deeds.js?v=20261228-stars1';
import {chapterState,chapterKey,chapterOpen} from './star-progress.js?v=20261228-stars1';
const SOUND='star:sound';
export function mountMapChapter(root,id,{speak,stop=()=>{},notify=()=>{},speechRate=()=>1}={}){
 const n=CHAPTERS.findIndex(c=>c.id===id),c=CHAPTERS[n];if(!c||!chapterOpen(id))return;
 const opening=n===0?[...PROLOGUE,...c.open]:c.open;
 let s=chapterState(id),here=!s.opened?{at:'open',i:0}:s.done?{at:'end'}:{at:'look'},u=freshAnswer(),graded=null,hinted=false,zh=true,sound=studioLog()[SOUND]?.on!==false;
 const save=patch=>{const next={...s,...patch};if(!saveStudio(chapterKey(id),{kind:'star-chapter',opened:next.opened,spots:next.spots,done:next.done,stars:next.stars}))notify('進度存不進這台裝置');s=chapterState(id);};
 const act=(k,t,cls='btn',more='')=>'<button type="button" class="'+cls+'" data-mc="'+k+'" '+more+'>'+t+'</button>';
 const say=async(text,who,auto)=>{
  if(!speak||who==='Chloe')return;
  const r=await Promise.resolve(speak(text,{character:who,rate:speechRate()})).catch(()=>null);
  if(!auto&&(!r||r.ok===false))notify(r?.error||'這句現在放不出來，可以先看文字');
 };
 const spotNow=()=>c.spots[here.spot],beatNow=()=>here.at==='open'?opening[here.i]:here.at==='close'?c.close[here.i]:here.at==='spot'?spotNow().beats[s.spots[here.spot].at]:null;
 const readOut=()=>{const b=beatNow();stop();if(sound&&b?.en)say(b.en,b.who,true);};
 const stars=k=>'★'.repeat(k)+'☆'.repeat(3-k);
 function speech(b){return '<div class="mc-say'+(b.who==='Chloe'?' is-me':'')+'"><div class="mc-name"><b>'+b.who+'</b>'+(b.who==='Chloe'?'<small>你的台詞，換你念</small>':act('say','🔊 再聽一次','mc-ear'))+'</div><p lang="en">'+esc(b.en)+'</p>'+(zh?'<p class="gd-zh">'+esc(b.zh)+'</p>':'')+'</div>';}
 function render(){
  const b=beatNow(),talking=b?.who?b.who:here.at==='spot'?[...spotNow().beats].slice(0,s.spots[here.spot].at).reverse().find(x=>x.who&&x.who!=='Chloe')?.who:'';
  const found=s.spots.filter(x=>x.done).length;let body='';
  if(b?.who)body=speech(b)+act('next','繼續 →','btn primary gd-go');
  else if(b?.q)body='<div class="mc-ask">'+(b.q.who?'<p class="small muted">聽 '+b.q.who+' 說：</p>':'')+questionHtml(b.q,u,{graded:graded!==null,zh:true})+(graded===null?'<div class="gd-foot">'+(hinted?'':act('hint','💡 給我提示'))+'</div>':'<div class="gd-result '+(graded?'is-good':'is-bad')+'" role="status"><strong>'+(graded?'沒錯！':'還不對。')+'</strong><p>'+(graded?esc(b.q.why):'再看一次句子，想想哪裡不對。')+'</p></div>'+act(graded?'next':'retry',graded?'繼續 →':'再試一次','btn primary gd-go'))+'</div>';
  else if(here.at==='look')body='<p class="mc-lead">'+(found?'還有 '+(3-found)+' 個地方沒看。':'點圖上發亮的地方，把三個都查清楚。')+'</p><div class="mc-list">'+c.spots.map((x,i)=>act('spot',(s.spots[i].done?'✓ ':'')+x.label,'btn'+(s.spots[i].done?'':' primary'),'data-i="'+i+'"')).join('')+'</div>';
  else if(here.at==='end'){const after=CHAPTERS[n+1];body='<div class="mc-won"><span class="mc-star" aria-hidden="true">★</span>'+(c.word?'<p>第 '+(n+1)+' 顆星，刻著 <strong lang="en">'+c.word+'</strong></p>':'<p>第九顆星，就是你。</p><p class="mc-line" lang="en">We were never lost, only waiting for you.</p>')+'<div class="gd-big" aria-label="'+s.stars+' 顆評價">'+stars(s.stars)+'</div><p class="small muted">'+(s.stars===3?'一次都沒答錯。':'答錯越少，評價越高，可以再玩一次。')+'</p><div class="row mc-after">'+(after?'<button type="button" class="btn primary" data-star-chapter="'+after.id+'">前往下一站：'+after.title+' →</button>':'')+act('again','再玩一次')+'<button type="button" class="btn" data-guild-tab="map">回到地圖</button></div></div>';}
  root.innerHTML='<section class="mc"><header class="mc-head"><div><small>第 '+(n+1)+' 章 · <span lang="en">'+esc(c.en)+'</span></small><h1>'+esc(c.title)+'</h1></div><div class="mc-tools">'+act('sound',sound?'🔊 自動播放':'🔇 靜音','btn sm','aria-pressed="'+sound+'"')+act('zh',zh?'隱藏中文':'顯示中文','btn sm')+'</div></header>'+
   '<div class="mc-scene is-'+here.at+'"><img class="mc-art" src="./assets/guild/map-'+id+'.webp" alt="'+esc(c.title)+'" width="1200" height="800">'+
   (here.at==='look'?c.spots.map((x,i)=>'<button type="button" class="mc-spot'+(s.spots[i].done?' is-done':'')+'" style="left:'+x.x+'%;top:'+x.y+'%" data-mc="spot" data-i="'+i+'" aria-label="'+x.label+(s.spots[i].done?'，看過了':'')+'"><i aria-hidden="true">'+(s.spots[i].done?'✓':'')+'</i></button>').join(''):'')+
   (here.at==='spot'?'<span class="mc-where">'+spotNow().label+'</span>':'')+
   (talking&&here.at!=='look'?'<figure class="mc-actor">'+portrait(talking)+'<figcaption>'+talking+'</figcaption></figure>':'')+'</div>'+
   '<div class="card mc-box"><div class="mc-dots" aria-label="已查 '+found+'／3">'+s.spots.map(x=>'<i class="'+(x.done?'on':'')+'"></i>').join('')+'</div>'+body+'</div></section>';
  const f=root.querySelector('[data-ch-form]');if(f)f.onsubmit=e=>{e.preventDefault();const ok=answerText(b.q,u,f.elements.word.value);if(ok!==null)grade(ok);};
 }
 const fresh=()=>{u=freshAnswer();graded=null;hinted=false;};
 const patchSpot=(i,patch)=>save({spots:s.spots.map((x,k)=>k===i?{...x,...patch}:x)});
 function grade(ok){
  const i=here.spot,at=s.spots[i].at,q=beatNow().q,qid='star:'+id+':'+i+':'+at;graded=ok;stop();
  if(!savePractice({id:qid+':'+Date.now(),questionId:qid,mode:'adaptive',skill:q.skill,correct:ok,hint:hinted||!!u.shown,plays:0,at:new Date().toISOString()}))notify('練習紀錄沒有存成功');
  if(ok){bumpDeed('right');if(['order','type','error','listen'].includes(q.kind))bumpDeed(q.kind);}else patchSpot(i,{slips:s.spots[i].slips+1});
  render();
 }
 function finish(){
  const slips=s.spots.reduce((a,x)=>a+x.slips,0),first=!s.done;save({done:true,stars:Math.max(s.stars,slips===0?3:slips<3?2:1)});bumpDeed('place');here={at:'end'};
  if(first){const p=loadGameProfile();p.xp=(p.xp||0)+60;p.gold=(p.gold||0)+40;notify(saveGameProfile(p)?'找到一顆星：+60 XP、+40 金幣':'獎勵沒有存成功');}
 }
 function next(){
  fresh();
  if(here.at==='open'){if(++here.i>=opening.length){save({opened:true});here={at:'look'};}}
  else if(here.at==='close'){if(++here.i>=c.close.length)finish();}
  else{const i=here.spot,at=s.spots[i].at+1;if(at<spotNow().beats.length)patchSpot(i,{at});else{patchSpot(i,{at:0,done:true});here=s.spots.every(x=>x.done)?{at:'close',i:0}:{at:'look'};}}
  render();readOut();
 }
 root.onclick=e=>{
  const ch=e.target.closest('[data-ch]'),q=beatNow()?.q;
  if(ch&&!ch.disabled&&q){
   if(ch.dataset.ch==='hear'){say(ch.dataset.text,q.who,false);return;}
   const r=answerWith(q,u,ch);if(r===undefined)return;if(r===null)render();else grade(r);return;
  }
  const b=e.target.closest('[data-mc]');if(!b)return;const k=b.dataset.mc;
  if(k==='next')return next();
  if(k==='say'){const x=beatNow();say(x.en,x.who,false);return;}
  if(k==='spot'){here={at:'spot',spot:Number(b.dataset.i)};fresh();render();readOut();return;}
  if(k==='zh')zh=!zh;
  if(k==='sound'){sound=!sound;saveStudio(SOUND,{kind:'star-sound',on:sound});if(!sound)stop();}
  if(k==='hint'&&q){hinted=true;nudge(q,u);}
  if(k==='retry'){const gone=u.pick>=0?[...u.gone,u.pick]:u.gone,letters=u.letters;u=freshAnswer();u.gone=gone;u.letters=letters;graded=null;}
  if(k==='again'){save({opened:false,spots:[0,1,2].map(()=>({at:0,slips:0,done:false}))});here={at:'open',i:0};fresh();}
  render();
 };
 // All three were looked at, but the page was closed before the ending.
 if(here.at==='look'&&s.spots.every(x=>x.done))here={at:'close',i:0};
 render();
}
