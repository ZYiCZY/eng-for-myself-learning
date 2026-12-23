// Windsor House, live: a small 2D life simulation. Tap furniture or a friend, and Chloe walks over and does it.
// Needs, wishes and lamps are play data kept under their own key; learning records and the island save are never written here.
import {drawSprite,spriteSrc} from './sprite-motion.js?v=20261223-sim1';
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
import {musicState,toggleMusic,pauseMusic} from './music-player.js?v=20261217-voice2';
import {portraitThumbnailUrl,portraitUrl} from './portrait-art.js?v=20261217-thumb1';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='island:simhouse:v1',W=1280,H=720,CELL=20;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

const NEEDS={
 hunger:{zh:'飽足',en:'Hunger',icon:'🍰',low:['Peckish','有點餓'],drain:.17},
 energy:{zh:'精力',en:'Energy',icon:'⚡',low:['Worn out','累壞了'],drain:.12},
 fun:{zh:'樂趣',en:'Fun',icon:'🎈',low:['Bored','無聊'],drain:.19},
 social:{zh:'社交',en:'Social',icon:'💬',low:['Lonely','想找人說話'],drain:.15}
};

// en is what the caption says while it happens; gain is added over the whole action.
const act=(id,zh,en,capZh,dur,emo,gain,extra={})=>({id,zh,en,capZh,dur,emo,gain,...extra});
const sit={pose:'sit'};
const HEARTH=[act('warm','在壁爐邊取暖','is warming her hands by the fire.','正在壁爐邊暖手。',5,'🔥',{energy:8,fun:6})];
const LAMP=[act('lamp','開燈／關燈','is flicking the lamp on and off.','正在開關檯燈。',1,'💡',{},{toggle:true})];
const ROOMS={
 bedroom:{zh:'主臥室',en:'Bedroom',img:'./assets/rooms/windsor-sage-bedroom.webp',top:520,right:'salon',objects:[
  {id:'hearth',zh:'壁爐',x:135,y:566,w:150,h:230,spots:[{x:225,y:600}],acts:HEARTH,glow:[125,515,170]},
  {id:'bed',img:'bed',zh:'四柱床',x:470,y:612,w:380,depth:80,spots:[{x:620,y:640,sx:398,sy:446}],acts:[
   act('nap','小睡一下','is taking a quick nap.','正在小睡。',8,'💤',{energy:45},{pose:'sleep'}),
   act('sleep','好好睡一覺','is fast asleep.','睡得正熟。',15,'💤',{energy:100,hunger:-12},{pose:'sleep'})]},
  {id:'lamp-bed',img:'floorlamp',zh:'立燈',x:695,y:540,w:150,depth:16,spots:[{x:740,y:566}],acts:LAMP,glow:[728,372,190],lamp:true},
  {id:'mirror',img:'mirror',zh:'穿衣鏡',x:1175,y:612,w:190,depth:24,spots:[{x:1090,y:640}],acts:[
   act('mirror','照鏡子練習自我介紹','is rehearsing her introduction in the mirror.','正對著鏡子練習自我介紹。',6,'✨',{fun:14,social:6})]},
  {id:'desk',img:'desk',zh:'書桌',x:985,y:582,w:220,depth:46,spots:[{x:985,y:620}],acts:[
   act('diary','寫日記','is jotting down a few thoughts.','正隨手寫下一些想法。',7,'✏️',{fun:18}),
   {id:'review',zh:'複習單字（打開真的詞卡）',entry:'review'}]},
  {id:'cat',img:'cat',zh:'小貓',x:850,y:690,w:125,depth:34,spots:[{x:940,y:692}],acts:[
   act('pet','摸摸小貓','is stroking the cat.','正在摸小貓。',5,'🐱',{fun:16,social:10})]}
 ]},
 salon:{zh:'雙窗客廳',en:'Salon',img:'./assets/rooms/windsor-green-salon.webp',top:500,left:'bedroom',right:'conservatory',objects:[
  {id:'rug',img:'rug',x:560,y:718,w:470,flat:true},
  {id:'hearth',zh:'壁爐',x:1145,y:560,w:150,h:230,spots:[{x:1060,y:594}],acts:HEARTH,glow:[1140,505,170]},
  {id:'shelf',img:'shelf',zh:'書櫃',x:285,y:540,w:270,depth:30,spots:[{x:290,y:566}],acts:[
   act('read','翻一本小說','is leafing through a novel.','正在翻一本小說。',8,'📖',{fun:26}),
   {id:'library',zh:'去星際圖書館看書',entry:'reading'}]},
  {id:'sofa',img:'sofa',zh:'沙發',x:560,y:572,w:330,depth:56,spots:[{x:495,y:606,sx:500,sy:555},{x:625,y:606,sx:622,sy:558}],acts:[
   act('lounge','窩在沙發上','is curled up on the sofa.','正窩在沙發上。',8,'😌',{energy:18,fun:8},sit)]},
  {id:'piano',img:'piano',zh:'鋼琴',x:880,y:560,w:250,depth:58,spots:[{x:800,y:596}],acts:[
   act('piano','彈鋼琴','is playing a tune on the piano.','正在彈鋼琴。',8,'🎵',{fun:34})]},
  {id:'vinyl',img:'vinyl',zh:'唱片機',x:565,y:688,w:210,table:true,depth:44,spots:[{x:430,y:690},{x:705,y:690}],acts:[
   act('dance','放島上音樂跳舞','is dancing to a record.','正跟著唱片跳舞。',9,'🎶',{fun:36,energy:-8},{pose:'dance',music:true}),
   {id:'hush',zh:'關掉音樂',hush:true}]},
  {id:'armchair',img:'armchair',zh:'扶手椅',x:150,y:640,w:190,depth:52,spots:[{x:265,y:660,sx:158,sy:612}],acts:[
   act('listen','坐著發呆','is daydreaming in the armchair.','正坐在扶手椅上發呆。',7,'💭',{energy:16,fun:6},sit)]}
 ]},
 conservatory:{zh:'陽光溫室',en:'Conservatory',img:'./assets/rooms/windsor-conservatory.webp',top:500,left:'salon',objects:[
  {id:'fern',img:'plant',zh:'蕨類盆栽',x:300,y:560,w:150,depth:30,spots:[{x:385,y:580}],acts:[
   act('water','幫植物澆水','is watering the ferns.','正在幫蕨類澆水。',5,'💧',{fun:14})]},
  {id:'tea',img:'tea',zh:'下午茶桌',x:640,y:610,w:270,table:true,depth:60,spots:[{x:500,y:616},{x:780,y:616}],acts:[
   act('tea','泡一壺茶','is having a nice cup of tea.','正在享用一杯好茶。',7,'🫖',{hunger:26,energy:12}),
   act('cake','吃司康和蛋糕','is tucking into scones and jam.','正大口吃司康配果醬。',8,'🍰',{hunger:52,fun:6})]},
  {id:'owl',img:'owl',zh:'雪鴞',x:930,y:560,w:150,depth:24,spots:[{x:865,y:590}],acts:[
   act('owl','跟貓頭鷹說早安','is having a word with the owl.','正在跟貓頭鷹說話。',5,'🦉',{fun:12,social:10})]},
  {id:'garden-chair',img:'armchair',zh:'花房扶手椅',x:1070,y:680,w:190,depth:52,spots:[{x:950,y:694,sx:1078,sy:652}],acts:[
   act('sun','曬太陽','is soaking up the sun.','正在曬太陽。',8,'🌞',{energy:24,fun:10},sit)]}
 ]}
};
const ORDER=['bedroom','salon','conservatory'];
const WISHES=[['piano','彈一首鋼琴','play the piano'],['cake','吃點甜的','have something sweet'],['pet','摸摸小貓','stroke the cat'],['chat','跟朋友聊一次天','have a chat with a friend'],['read','翻一本小說','leaf through a novel'],['dance','跳一支舞','have a dance'],['water','幫植物澆水','water the ferns'],['tea','泡一壺茶','make a pot of tea']];

const images=new Map();
function image(src){let im=images.get(src);if(!im){im=new Image();im.src=src;images.set(src,im);}return im;}
const furniture=name=>image('./assets/furniture/'+name+'.webp');
let sim=null,ctxData=null,active=null;

function load(){
 const saved=studioLog()[KEY]||{},needs={};
 for(const k of Object.keys(NEEDS)){const v=Number(saved.needs?.[k]);needs[k]=Number.isFinite(v)?clamp(v,0,100):72;}
 return {needs,room:ROOMS[saved.room]?saved.room:'salon',lamps:saved.lamps&&typeof saved.lamps==='object'?saved.lamps:{},wishes:saved.wishes?.day===ctxData.day&&Array.isArray(saved.wishes.done)?saved.wishes.done:[],guests:Array.isArray(saved.guests)?saved.guests:null,auto:saved.auto!==false,talk:saved.talk&&typeof saved.talk==='object'?saved.talk:{}};
}
function persist(){if(sim)saveStudio(KEY,{needs:Object.fromEntries(Object.entries(sim.needs).map(([k,v])=>[k,Math.round(v)])),room:sim.me.room,lamps:sim.lamps,wishes:{day:ctxData.day,done:sim.wishes},guests:sim.people.filter(p=>p!==sim.me&&!p.leaving).map(p=>p.name),auto:sim.auto,talk:sim.talk});}
const person=(name,room,x,y)=>({name,room,x,y,face:1,step:0,plan:[],doing:null,queue:[],idle:1+Math.random()*3,bubble:null,emote:null});
const known=n=>ctxData.people.some(p=>p.name===n);
function start(){
 const s=load();
 sim={...s,time:0,speed:1,cam:null,me:null,people:[]};
 sim.me=person('Chloe',s.room,640,650);sim.people.push(sim.me);
 const names=ctxData.people.map(p=>p.name),pick=i=>names[(ctxData.day*3+i*5)%names.length];
 const guests=[...new Set((s.guests||[pick(0),pick(1)]).filter(known))].slice(0,3);
 guests.forEach((n,i)=>sim.people.push(person(n,i?'conservatory':s.room,i?560:900,i?660:640)));
}
const wishesToday=()=>[0,1,2].map(i=>WISHES[(ctxData.day*3+i)%WISHES.length]);

export function renderSimHouse(data){
 ctxData=data;
 return '<section class="sim-house" aria-label="溫莎小屋日常模擬">'
  +'<div class="sim-bar"><button type="button" class="btn sm" data-island-mode="map">← 地圖</button><strong class="sim-title">溫莎小屋</strong><div class="sim-speed" role="group" aria-label="遊戲速度"><button type="button" data-sim-speed="0" aria-label="暫停">⏸</button><button type="button" data-sim-speed="1" aria-label="正常速度">▶</button><button type="button" data-sim-speed="3" aria-label="三倍速度">⏩</button></div></div>'
  +'<div class="sim-stage"><canvas class="sim-canvas" tabindex="0" role="img" aria-label="溫莎小屋的房間。點家具、朋友或地板；也可以用方向鍵走路。"></canvas><div class="sim-menu" hidden></div><div class="sim-caption" role="status" aria-live="polite"></div></div>'
  +'<div class="sim-talk" hidden></div>'
  +'<div class="sim-queue" aria-label="接下來要做的事"></div>'
  +'<div class="sim-needs">'+Object.entries(NEEDS).map(([k,n])=>'<div class="sim-need" data-need="'+k+'"><span>'+n.icon+' '+n.zh+' <small lang="en">'+n.en+'</small></span><div class="sim-track" role="progressbar" aria-label="'+n.zh+'" aria-valuemin="0" aria-valuemax="100"><i></i></div></div>').join('')+'</div>'
  +'<div class="sim-wishes"></div>'
  +'<div class="row sim-tools"><button type="button" class="btn sm" data-sim-auto></button><button type="button" class="btn sm" data-sim-invite>邀朋友來</button><button type="button" class="btn sm" data-island-mode="scene">佈置房間</button></div>'
  +'<div class="sim-guests" hidden></div>'
  +'<details class="sim-list"><summary>用清單選要做的事</summary><div class="sim-list-body"></div></details>'
  +'<p class="small muted">這裡只是玩：需求和願望不會算進學習紀錄，離開時時間會停住，不會有懲罰。</p></section>';
}

/* ---------- walking ---------- */
const floorBottom=704;
function blocked(room,x,y){
 const r=ROOMS[room];if(x<36||x>W-36||y<r.top||y>floorBottom)return true;
 return r.objects.some(o=>o.depth&&Math.abs(x-o.x)<o.w*.4&&y>o.y-o.depth&&y<o.y+6);
}
function route(room,ax,ay,bx,by){
 const cols=W/CELL,rows=H/CELL,id=(c,r)=>r*cols+c,at=v=>[(v%cols)*CELL+CELL/2,Math.floor(v/cols)*CELL+CELL/2];
 const free=(c,r)=>c>=0&&r>=0&&c<cols&&r<rows&&!blocked(room,c*CELL+CELL/2,r*CELL+CELL/2);
 const near=(x,y)=>{let best=-1,d=1e9;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){if(!free(c,r))continue;const q=Math.hypot(c*CELL+10-x,r*CELL+10-y);if(q<d){d=q;best=id(c,r);}}return best;};
 const from=near(ax,ay),to=near(bx,by),cost=new Map([[from,0]]),prev=new Map(),open=new Set([from]),[tx,ty]=at(to);
 while(open.size){
  let cur=-1,low=1e9;for(const v of open){const [x,y]=at(v),f=cost.get(v)+Math.hypot(x-tx,y-ty);if(f<low){low=f;cur=v;}}
  if(cur===to)break;open.delete(cur);const c=cur%cols,r=Math.floor(cur/cols);
  for(let dc=-1;dc<=1;dc++)for(let dr=-1;dr<=1;dr++){
   if(!dc&&!dr||!free(c+dc,r+dr)||dc&&dr&&(!free(c+dc,r)||!free(c,r+dr)))continue;
   const n=id(c+dc,r+dr),g=cost.get(cur)+Math.hypot(dc,dr)*CELL;if(g<(cost.get(n)??1e9)){cost.set(n,g);prev.set(n,cur);open.add(n);}
  }
 }
 const out=[];for(let v=to;v!==from&&v!==undefined;v=prev.get(v))out.unshift(at(v));
 if(!blocked(room,bx,by)){out.pop();out.push([bx,by]);}
 return out;
}
const doorX=(room,to)=>ORDER.indexOf(to)>ORDER.indexOf(room)?W-44:44;
function goTo(p,room,x,y){
 p.plan=[];let r=p.room,cx=p.x,cy=p.y;
 while(r!==room){
  const next=ORDER[ORDER.indexOf(r)+Math.sign(ORDER.indexOf(room)-ORDER.indexOf(r))],dx=doorX(r,next);
  for(const pt of route(r,cx,cy,dx,650))p.plan.push({x:pt[0],y:pt[1]});
  p.plan.push({door:next,x:W-dx});cx=W-dx;cy=650;r=next;
 }
 for(const pt of route(room,cx,cy,x,y))p.plan.push({x:pt[0],y:pt[1]});
}

/* ---------- doing things ---------- */
const objectOf=(room,id)=>ROOMS[room].objects.find(o=>o.id===id);
const taken=(room,id,i,me)=>sim.people.some(p=>p!==me&&p.doing?.object===id&&p.doing.room===room&&p.doing.spot===i);
function freeSpot(room,o,me){const i=o.spots.findIndex((_,n)=>!taken(room,o.id,n,me));return i;}
function begin(p,room,id,a){
 const o=objectOf(room,id),spot=freeSpot(room,o,p);
 if(spot<0){if(p===sim.me)say('Someone is already there.','已經有人在用了。');return false;}
 const s=o.spots[spot];p.doing={room,object:id,act:a,spot,left:a.dur,total:a.dur,arrived:false};goTo(p,room,s.x,s.y);return true;
}
function stop(p){p.doing=null;p.plan=[];p.idle=2+Math.random()*3;}
function order(room,id,a){
 const me=sim.me;closeTalk();
 if(me.queue.length>=4){say('One thing at a time!','一次最多排四件事。');return;}
 me.queue.push({room,object:id,act:a});if(me.doing?.free)stop(me);paintPanel();
}
function finish(p){
 const {act:a,object,room}=p.doing;
 if(a.toggle){const key=room+':'+object;sim.lamps[key]=!sim.lamps[key];}
 if(p===sim.me){const w=wishesToday().find(w=>w[0]===a.id);if(w)grant(w);persist();}
 p.emote={t:1.6,icon:a.emo};stop(p);paintPanel();
}
function grant(w){if(sim.wishes.includes(w[0]))return;sim.wishes.push(w[0]);sim.needs.fun=clamp(sim.needs.fun+8,0,100);say('Wish granted: '+w[2]+'!','完成小願望：'+w[1]+'！',4);}
let captionUntil=0;
function say(en,zh,secs=3){captionUntil=performance.now()+secs*1000;setCaption(en,zh);}
function setCaption(en,zh){const el=active?.root.querySelector('.sim-caption');if(!el||el.dataset.line===en)return;el.dataset.line=en;el.innerHTML=en?'<span lang="en">'+esc(en)+'</span><small>'+esc(zh)+'</small>':'';}
function lowest(){return Object.keys(NEEDS).reduce((a,b)=>sim.needs[a]<=sim.needs[b]?a:b);}
function chooseFor(p){
 const pool=[];const want=p===sim.me?lowest():null;
 for(const room of p===sim.me?ORDER:[p.room,p.room,...ORDER])for(const o of ROOMS[room].objects)for(const a of o.acts||[])
  if(a.dur&&!a.toggle&&!a.music&&(p===sim.me?a.gain[want]>9:a.pose!=='sleep')&&freeSpot(room,o,p)>=0)pool.push([room,o.id,a]);
 return pool[Math.floor(Math.random()*pool.length)];
}
function think(p,dt){
 if(p===talking()?.who)return;
 p.idle-=dt;
 if(p===sim.me){
  if(p.queue.length&&!p.doing){const q=p.queue.shift();if(q.chat)approach(q.chat);else begin(p,q.room,q.object,q.act);paintPanel();return;}
  if(!sim.auto||p.idle>-6||sim.needs[lowest()]>55)return;
 }else if(p.idle>0)return;
 else if(p.leaving)return;
 else if(Math.random()<.35){
  const other=sim.people.find(q=>q!==p&&q!==sim.me&&q.room===p.room&&!q.doing&&!q.plan.length&&!q.leaving);
  if(other){p.doing={act:{dur:6,emo:'💬',chat:true},left:6,total:6,with:other,arrived:false};other.doing={act:{dur:9,emo:'💬',chat:true},left:9,total:9,with:p,arrived:true};const side=p.x<other.x?-1:1;goTo(p,p.room,clamp(other.x+side*96,60,W-60),other.y);return;}
 }else if(Math.random()<.4){goTo(p,p.room,120+Math.random()*1040,ROOMS[p.room].top+40+Math.random()*140);p.idle=3+Math.random()*4;return;}
 const c=chooseFor(p);if(c&&begin(p,...c))p.doing.free=true;else p.idle=3;
}

/* ---------- talking ---------- */
let talk=null;
const talking=()=>talk;
function approach(name){
 const who=sim.people.find(p=>p.name===name);if(!who){return;}
 if(who.doing?.with){who.doing.with.doing=null;}
 stop(who);who.wait=true;
 const side=sim.me.room===who.room&&sim.me.x>who.x?1:-1;
 let x=who.x+side*104;if(x<60||x>W-60)x=who.x-side*104;
 sim.me.doing={act:{id:'chat',dur:1e9,emo:'💬',chat:true},left:1e9,total:1e9,with:who,arrived:false,talkTo:who};goTo(sim.me,who.room,x,who.y+2);
}
function openTalk(who){
 const list=ctxData.events(who.name),i=(sim.talk[who.name]||0)%Math.max(1,list.length),ev=list[i];
 sim.talk[who.name]=i+1;talk={who,ev,reply:null};
 sim.needs.social=clamp(sim.needs.social+12,0,100);const w=wishesToday().find(w=>w[0]==='chat');if(w)grant(w);
 paintTalk();active?.root.querySelector('.sim-talk').scrollIntoView({block:'nearest',behavior:active.still?'auto':'smooth'});
}
function closeTalk(){
 const who=talk?.who||sim.me.doing?.talkTo;if(who)who.wait=false;
 if(sim.me.doing?.talkTo)stop(sim.me);
 if(talk){talk=null;paintTalk();persist();}
}
function paintTalk(){
 const el=active?.root.querySelector('.sim-talk');if(!el)return;el.hidden=!talk;if(!talk){el.innerHTML='';return;}
 const {who,ev,reply}=talk,p=ctxData.people.find(x=>x.name===who.name),line=reply?reply.r:ev?.t||'Lovely to see you, Chloe.',zh=reply?reply.rz:ev?.z||'見到妳真好，Chloe。';
 const pic=portraitThumbnailUrl(who.name)||portraitUrl(who.name);
 el.innerHTML='<div class="sim-talk-head">'+(pic?'<img src="'+esc(pic)+'" alt="">':'')+'<strong>'+esc(who.name)+'</strong><button type="button" class="btn sm" data-speak="'+esc(line)+'" data-speak-character="'+esc(who.name)+'" data-speak-accent="'+(p?.accent==='美式'?'en-US':'en-GB')+'">🔊 聽</button></div>'
  +(reply?'<p class="sim-me" lang="en">'+esc(reply.t)+'</p>':'')+'<p class="sim-line" lang="en">'+esc(line)+'</p><details><summary>看中文</summary><p>'+esc(zh)+'</p></details>'
  +(reply||!ev?'<div class="row"><button type="button" class="btn sm primary" data-sim-more>再聊一句</button><button type="button" class="btn sm" data-sim-bye>先這樣</button></div>'
   :'<div class="sim-choices">'+ev.choices.map((c,i)=>'<button type="button" class="btn" data-sim-say="'+i+'"><span lang="en">'+esc(c.t)+'</span></button>').join('')+'</div>');
}
function answer(i){
 const c=talk?.ev?.choices[i];if(!c)return;talk.reply=c;const d=Number(c.delta)||0;
 sim.needs.social=clamp(sim.needs.social+10+d*6,0,100);sim.needs.fun=clamp(sim.needs.fun+d*4,0,100);
 talk.who.emote={t:3,icon:['🙂','😄','💛'][clamp(d,0,2)]};paintTalk();paintPanel();
}

/* ---------- panel ---------- */
function mood(){const k=lowest(),v=sim.needs[k];if(v<30)return NEEDS[k].low;const avg=Object.values(sim.needs).reduce((a,b)=>a+b,0)/4;return avg>80?['On top of the world','心情超好']:avg>55?['Content','心情不錯']:['So-so','普普通通'];}
function paintPanel(){
 const root=active?.root;if(!root)return;
 for(const [k,v] of Object.entries(sim.needs)){const el=root.querySelector('[data-need="'+k+'"]'),t=el.querySelector('.sim-track');t.firstElementChild.style.width=v+'%';t.setAttribute('aria-valuenow',Math.round(v));el.classList.toggle('low',v<30);}
 const m=mood(),title=root.querySelector('.sim-title'),text=ROOMS[sim.me.room].zh+' · '+m[0]+' '+m[1];if(title.textContent!==text)title.textContent=text;
 root.querySelectorAll('[data-sim-speed]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.simSpeed)===sim.speed)));
 const auto=root.querySelector('[data-sim-auto]');auto.textContent='Chloe 自己找事做：'+(sim.auto?'開':'關');auto.setAttribute('aria-pressed',String(sim.auto));
 const now=sim.me.doing,items=[now?{t:now.talkTo?'找 '+now.talkTo.name+' 聊天':now.act.zh,i:'now'}:null,...sim.me.queue.map((q,i)=>({t:q.chat?'找 '+q.chat+' 聊天':q.act.zh,i}))].filter(Boolean);
 const queue=items.map(x=>'<button type="button" data-sim-cancel="'+x.i+'" aria-label="取消：'+esc(x.t)+'">'+esc(x.t)+' ✕</button>').join(''),q=root.querySelector('.sim-queue');if(q.dataset.html!==queue){q.dataset.html=queue;q.innerHTML=queue;}
 const wishes='<strong>今日小願望</strong>'+wishesToday().map(w=>'<span class="'+(sim.wishes.includes(w[0])?'done':'')+'">'+(sim.wishes.includes(w[0])?'★ ':'☆ ')+esc(w[1])+' <small lang="en">'+esc(w[2])+'</small></span>').join(''),we=root.querySelector('.sim-wishes');if(we.dataset.html!==wishes){we.dataset.html=wishes;we.innerHTML=wishes;}
}
const actButton=(room,o,a,i)=>a.entry?'<button type="button" data-entry="'+a.entry+'">'+esc(a.zh)+'</button>':'<button type="button" data-sim-do="'+room+'|'+o.id+'|'+i+'">'+esc(a.zh)+'</button>';
const guestButtons=n=>'<button type="button" data-sim-chat="'+esc(n)+'">跟 '+esc(n)+' 聊天</button><button type="button" data-sim-leave="'+esc(n)+'">送 '+esc(n)+' 出門</button>';
function paintLists(){
 const root=active?.root;if(!root)return;const guests=sim.people.filter(p=>p!==sim.me&&!p.leaving);
 root.querySelector('.sim-list-body').innerHTML=(guests.length?'<h3>來作客的朋友</h3><div class="sim-acts">'+guests.map(p=>guestButtons(p.name)).join('')+'</div>':'')+ORDER.map(r=>'<h3>'+ROOMS[r].zh+'</h3><div class="sim-acts">'+ROOMS[r].objects.flatMap(o=>(o.acts||[]).map((a,i)=>actButton(r,o,a,i))).join('')+'</div>').join('');
 root.querySelector('.sim-guests').innerHTML='<p class="small muted">最多三位朋友同時作客。</p><div class="sim-acts">'+ctxData.people.filter(p=>!guests.some(g=>g.name===p.name)).map(p=>'<button type="button" data-sim-guest="'+esc(p.name)+'">'+esc(p.name)+'</button>').join('')+'</div>';
}
function invite(name){
 if(sim.people.length>=4){say('The house is full. See someone out first.','客人滿了，先送一位朋友出門。');return;}
 const g=person(name,'salon',W-60,650);g.idle=1;goTo(g,'salon',900,660);g.emote={t:3,icon:'👋'};sim.people.push(g);
 say(name+' has just popped in.',name+' 來串門子了（在客廳）。');paintLists();persist();
}
function leave(name){const p=sim.people.find(q=>q.name===name);if(!p)return;if(sim.me.doing?.talkTo===p)closeTalk();if(p.doing?.with)p.doing.with.doing=null;sim.me.queue=sim.me.queue.filter(q=>q.chat!==name);stop(p);p.wait=false;p.leaving=true;p.emote={t:3,icon:'👋'};goTo(p,'conservatory',W-50,650);say(name+' is heading home.',name+' 要回家了。');paintLists();persist();}

/* ---------- loop ---------- */
const charH=y=>205+(y-500)*.16;
function update(dt){
 sim.time+=dt;
 for(const [k,n] of Object.entries(NEEDS))sim.needs[k]=clamp(sim.needs[k]-n.drain*dt,0,100);
 for(const p of [...sim.people]){
  if(p.emote&&(p.emote.t-=dt)<=0)p.emote=null;
  const held=p===sim.me&&active.keys.size;
  if(held){
   if(p.doing||p.queue.length||talk){closeTalk();stop(p);p.queue=[];}
   p.plan=[];p.idle=2;const k=active.keys,vx=(k.has('arrowright')||k.has('d'))-(k.has('arrowleft')||k.has('a')),vy=(k.has('arrowdown')||k.has('s'))-(k.has('arrowup')||k.has('w'));
   if(vx||vy){const m=Math.hypot(vx,vy),nx=p.x+vx/m*210*dt,ny=p.y+vy/m*150*dt,r=ROOMS[p.room];
    if(nx>W-40&&r.right){p.room=r.right;p.x=60;p.y=650;}else if(nx<40&&r.left){p.room=r.left;p.x=W-60;p.y=650;}
    else{if(!blocked(p.room,nx,p.y))p.x=nx;if(!blocked(p.room,p.x,ny))p.y=ny;}
    if(vx)p.face=vx;p.step+=dt*1.9;p.walking=true;}
   else p.walking=false;
   continue;
  }
  if(p.wait&&p!==sim.me&&!p.plan.length){p.walking=false;if(sim.me.room===p.room)p.face=sim.me.x<p.x?-1:1;continue;}
  if(p.plan.length){
   const t=p.plan[0];
   if(t.door){p.room=t.door;p.x=t.x;p.plan.shift();continue;}
   const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy),v=(p===sim.me?200:140)*dt;
   if(d<=v){p.x=t.x;p.y=t.y;p.plan.shift();}else{p.x+=dx/d*v;p.y+=dy/d*v;}
   if(Math.abs(dx)>3)p.face=Math.sign(dx);p.step+=dt*(p===sim.me?1.9:1.5);p.walking=true;
   if(!p.plan.length&&p.leaving){sim.people=sim.people.filter(q=>q!==p);paintLists();}
   continue;
  }
  p.walking=false;const d=p.doing;
  if(!d){think(p,dt);continue;}
  if(!d.arrived){d.arrived=true;
   if(d.with)p.face=d.with.x<p.x?-1:1;
   else{const o=objectOf(d.room,d.object);if(Math.abs(o.x-p.x)>12)p.face=Math.sign(o.x-p.x);}
   if(d.talkTo){openTalk(d.talkTo);paintPanel();}
  }
  const part=Math.min(dt,d.left)/d.total;d.left-=dt;
  if(p===sim.me&&d.act.gain)for(const [k,v] of Object.entries(d.act.gain))sim.needs[k]=clamp(sim.needs[k]+v*part,0,100);
  if(d.left<=0){if(d.act.chat)stop(p);else finish(p);}
 }
}
function pillow(p){const d=p.doing;if(!d?.arrived||!d.object)return null;const s=objectOf(d.room,d.object).spots[d.spot];return ['sit','sleep'].includes(d.act.pose)?{...s,pose:d.act.pose,z:objectOf(d.room,d.object).y+1}:null;}
function bubble(g,x,y,icon,k){const r=25*k;g.fillStyle='#fffdf6';g.strokeStyle='#b8843b';g.lineWidth=2*k;g.beginPath();g.arc(x,y-r,r,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(x-6*k,y-4*k);g.lineTo(x,y+7*k);g.lineTo(x+6*k,y-4*k);g.fill();g.font=26*k+'px system-ui,"Apple Color Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1e2621';g.fillText(icon,x,y-r+1);}
function camera(cw,ch){const focus=pillow(sim.me)?.sx??sim.me.x;const k=Math.max(ch/H,cw/W),vw=cw/k,vh=ch/k,tx=clamp(focus-vw/2,0,W-vw);if(sim.cam===null||sim.camRoom!==sim.me.room){sim.cam=tx;sim.camRoom=sim.me.room;}else sim.cam+=(tx-sim.cam)*.09;return {k,x:clamp(sim.cam,0,W-vw),y:H-vh};}
function draw(){
 const {canvas,g}=active,dpr=Math.min(2,window.devicePixelRatio||1),cw=canvas.clientWidth,ch=canvas.clientHeight;if(!cw)return;
 if(canvas.width!==Math.round(cw*dpr)||canvas.height!==Math.round(ch*dpr)){canvas.width=Math.round(cw*dpr);canvas.height=Math.round(ch*dpr);}
 const cam=active.cam=camera(cw,ch),room=ROOMS[sim.me.room],bg=image(room.img),still=active.still;
 g.setTransform(dpr*cam.k,0,0,dpr*cam.k,-cam.x*cam.k*dpr,-cam.y*cam.k*dpr);g.imageSmoothingEnabled=true;
 g.fillStyle='#d9ccb0';g.fillRect(0,0,W,H);if(bg.complete&&bg.naturalWidth)g.drawImage(bg,0,0,W,H);
 const things=[];
 for(const o of room.objects){
  if(!o.img)continue;const im=furniture(o.img);
  const paint=()=>{if(!im.complete||!im.naturalWidth)return;g.imageSmoothingEnabled=true;
   if(o.flat){g.drawImage(im,o.x-o.w/2,o.y-o.w*.44,o.w,o.w*.5);return;}
   g.fillStyle='rgba(40,28,14,.18)';g.beginPath();g.ellipse(o.x,o.y-6,o.w*.42,o.w*.06+4,0,0,7);g.fill();
   if(o.table){const t=furniture('table');if(t.naturalWidth)g.drawImage(t,o.x-o.w/2,o.y-o.w*.84,o.w,o.w);
    const s=o.id==='tea'?.42:.5,top=o.y-o.w*.5;if(o.id==='tea'){const c=furniture('cake');if(c.naturalWidth)g.drawImage(c,o.x+o.w*.02,top-o.w*.36,o.w*.4,o.w*.4);g.drawImage(im,o.x-o.w*.38,top-o.w*.25,o.w*s,o.w*s);}else g.drawImage(im,o.x-o.w*s/2,top-o.w*.4,o.w*s,o.w*s);return;}
   g.drawImage(im,o.x-o.w/2,o.y-o.w*FOOT[o.img],o.w,o.w);};
  if(o.flat)paint();else things.push([o.y,paint]);
 }
 const overlays=[];
 for(const p of sim.people){
  if(p.room!==sim.me.room)continue;const seat=pillow(p),x=seat?.sx??p.x,y=seat?.sy??p.y,h=seat?charH(p.y)*(seat.pose==='sleep'?.66:.9):charH(p.y);
  const dancing=p.doing?.arrived&&p.doing.act.pose==='dance';
  things.push([seat?.z??p.y,()=>{
   if(!seat){g.fillStyle='rgba(30,22,12,.26)';g.beginPath();g.ellipse(p.x,p.y,h*.17,h*.045,0,0,7);g.fill();}
   const face=dancing?(Math.floor(sim.time*2.2)%2?1:-1):p.face;
   if(seat?.pose==='sleep'){g.save();g.translate(x,y);g.rotate(-.32);drawSprite(g,image(spriteSrc(p.name)),{x:0,y:h*.62,h,pose:'sleep',face:1});g.restore();}
   else drawSprite(g,image(spriteSrc(p.name)),{x,y,h,face,pose:seat?'sit':'stand',step:p.walking?p.step%1:dancing&&!still?(sim.time*1.3)%1:null,lift:0});
  }]);
  const top=seat?.pose==='sleep'?y-h*.34:y-h*(seat?.pose==='sit'?.86:.98);
  overlays.push(()=>{
   if(p===sim.me){g.fillStyle='#e8b64c';g.strokeStyle='#fff8e2';g.lineWidth=2;const yy=top-12+(still?0:Math.sin(sim.time*3)*3);if(!p.doing?.arrived){g.beginPath();g.moveTo(x-10,yy-14);g.lineTo(x+10,yy-14);g.lineTo(x,yy);g.closePath();g.fill();g.stroke();}}
   const d=p.doing;
   if(p.emote)bubble(g,x,top-8,p.emote.icon,1.1);
   else if(d?.arrived){bubble(g,x,top-8,d.act.chat?['💬','☕','📚','😄','🎬','🤔'][Math.floor(sim.time/1.6+p.x)%6]:d.act.emo,1.1);
    if(p===sim.me&&d.total<1e6){g.fillStyle='rgba(20,30,25,.7)';g.fillRect(x-34,top+2,68,8);g.fillStyle='#e8c77b';g.fillRect(x-33,top+3,66*(1-d.left/d.total),6);}}
   if(p!==sim.me){g.font='600 17px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';const w=g.measureText(p.name).width+16,ny=(seat?p.y:y)+16;g.fillStyle='rgba(19,52,41,.86)';g.beginPath();g.rect(x-w/2,ny-12,w,24);g.fill();g.fillStyle='#fff6dc';g.fillText(p.name,x,ny);}
  });
 }
 things.sort((a,b)=>a[0]-b[0]).forEach(t=>t[1]());
 const m=ctxData.minute,night=m>=1140||m<330,dusk=!night&&m>=1020;
 if(night||dusk){g.fillStyle=night?'rgba(22,24,58,.42)':'rgba(150,80,40,.16)';g.fillRect(0,0,W,H);}
 g.globalCompositeOperation='lighter';
 for(const o of room.objects){if(!o.glow)continue;const on=o.lamp?!!sim.lamps[sim.me.room+':'+o.id]:true;if(!on)continue;const [x,y,r]=o.glow,f=o.lamp||still?1:.88+Math.sin(sim.time*9)*.06+Math.sin(sim.time*23)*.04,gr=g.createRadialGradient(x,y,4,x,y,r*f),a=(night?.5:.26)*f;gr.addColorStop(0,`rgba(255,176,84,${a})`);gr.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}
 g.globalCompositeOperation='source-over';
 overlays.forEach(f=>f());
 for(const [side,to] of [['left',room.left],['right',room.right]]){if(!to)continue;const label=(side==='left'?'← ':'')+ROOMS[to].zh+(side==='right'?' →':'');g.font='600 20px system-ui,"Noto Sans TC",sans-serif';const w=g.measureText(label).width+24,x=side==='left'?cam.x+10:Math.min(W,cam.x+cw/cam.k)-w-10;if(side==='left'?cam.x>200:cam.x+cw/cam.k<W-200)continue;g.fillStyle='rgba(19,52,41,.9)';g.beginPath();g.rect(x,H-52,w,38);g.fill();g.fillStyle='#fff6dc';g.textAlign='left';g.textBaseline='middle';g.fillText(label,x+12,H-33);active.doors[side]=[x,H-52,w,38,to];}
}
// Where each picture's feet sit inside its square frame.
const FOOT={bed:.905,floorlamp:.965,mirror:.965,desk:.895,cat:.81,shelf:.955,sofa:.78,piano:.955,vinyl:.89,armchair:.965,plant:.9,owl:.96,tea:.8};

function hit(wx,wy){
 for(const [side,d] of Object.entries(active.doors)){const [x,y,w,h,to]=d;if(ROOMS[sim.me.room][side]===to&&wx>=x&&wx<=x+w&&wy>=y&&wy<=y+h)return {door:to};}
 const here=sim.people.filter(p=>p!==sim.me&&p.room===sim.me.room&&!p.leaving).sort((a,b)=>b.y-a.y);
 for(const p of here){const s=pillow(p),x=s?.sx??p.x,y=s?.sy??p.y,h=charH(p.y);if(Math.abs(wx-x)<h*.24&&wy<y+10&&wy>y-h*.95)return {person:p};}
 const objs=ROOMS[sim.me.room].objects.filter(o=>o.acts).sort((a,b)=>b.y-a.y);
 for(const o of objs){const hh=o.h||o.w*(o.table?.8:(FOOT[o.img]||.9)-(o.img==='sofa'?.2:o.img==='cat'?.18:.03)),hw=['shelf','floorlamp','mirror','owl'].includes(o.img)?o.w*.3:o.w*.45;if(Math.abs(wx-o.x)<hw&&wy<o.y+6&&wy>o.y-hh)return {object:o};}
 return {floor:true};
}
function openMenu(html,cx,cy){const m=active.root.querySelector('.sim-menu');m.innerHTML=html;m.hidden=false;const st=active.canvas;m.style.left=clamp(cx-m.offsetWidth/2,6,Math.max(6,st.clientWidth-m.offsetWidth-6))+'px';m.style.top=clamp(cy-m.offsetHeight-10,6,Math.max(6,st.clientHeight-m.offsetHeight-6))+'px';}
function closeMenu(){const m=active?.root.querySelector('.sim-menu');if(m)m.hidden=true;}

export function mountSimHouse(){
 const root=document.querySelector('.sim-house');
 if(!root){if(active){persist();active.destroy();active=null;if(sim){closeTalk();stop(sim.me);sim.me.queue=[];}}return;}
 active?.destroy();
 if(!sim)start();else sim.wishes=sim.wishDay===ctxData.day?sim.wishes:(studioLog()[KEY]?.wishes?.day===ctxData.day?studioLog()[KEY].wishes.done:[]);
 sim.wishDay=ctxData.day;
 const canvas=root.querySelector('.sim-canvas'),keys=new Set();
 active={root,canvas,g:canvas.getContext('2d'),keys,doors:{},cam:null,still:matchMedia('(prefers-reduced-motion: reduce)').matches};
 const mine=active;
 canvas.addEventListener('click',ev=>{
  const r=canvas.getBoundingClientRect(),cx=ev.clientX-r.left,cy=ev.clientY-r.top,c=active.cam;if(!c)return;const wx=cx/c.k+c.x,wy=cy/c.k+c.y,h=hit(wx,wy);
  if(!root.querySelector('.sim-menu').hidden){closeMenu();if(h.floor)return;}
  if(h.person)openMenu('<strong>'+esc(h.person.name)+'</strong>'+guestButtons(h.person.name),cx,cy);
  else if(h.object){const o=h.object;openMenu('<strong>'+esc(o.zh)+'</strong>'+o.acts.map((a,i)=>actButton(sim.me.room,o,a,i)).join(''),cx,cy);}
  else{closeTalk();stop(sim.me);sim.me.queue=[];if(h.door){const left=doorX(sim.me.room,h.door)<W/2;goTo(sim.me,h.door,left?W-170:170,655);}else goTo(sim.me,sim.me.room,clamp(wx,50,W-50),clamp(wy,ROOMS[sim.me.room].top+8,floorBottom-4));paintPanel();}
 });
 root.addEventListener('click',ev=>{
  const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.simDo){const [room,id,i]=d.simDo.split('|'),a=objectOf(room,id).acts[Number(i)];closeMenu();if(a.hush){pauseMusic();return;}if(a.music&&!musicState().playing)toggleMusic();order(room,id,a);}
  else if(d.simChat){closeMenu();closeTalk();stop(sim.me);sim.me.queue=[];approach(d.simChat);paintPanel();}
  else if(d.simLeave){closeMenu();leave(d.simLeave);}
  else if(d.simGuest){invite(d.simGuest);root.querySelector('.sim-guests').hidden=true;}
  else if(d.simInvite!==undefined){const g=root.querySelector('.sim-guests');g.hidden=!g.hidden;}
  else if(d.simAuto!==undefined){sim.auto=!sim.auto;persist();}
  else if(d.simSpeed!==undefined)sim.speed=Number(d.simSpeed);
  else if(d.simCancel!==undefined){if(d.simCancel==='now'){closeTalk();stop(sim.me);}else sim.me.queue.splice(Number(d.simCancel),1);}
  else if(d.simSay!==undefined){answer(Number(d.simSay));return;}
  else if(d.simMore!==undefined){openTalk(talk.who);}
  else if(d.simBye!==undefined){closeTalk();}
  else return;
  paintPanel();
 });
 const moves=['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'];
 canvas.addEventListener('keydown',ev=>{const k=ev.key.toLowerCase();if(k==='escape')closeMenu();if(!moves.includes(k)||ev.ctrlKey||ev.metaKey||ev.altKey)return;ev.preventDefault();closeMenu();keys.add(k);});
 const up=ev=>keys.delete(ev.key.toLowerCase()),blur=()=>keys.clear(),hide=()=>{if(document.hidden)persist();};
 window.addEventListener('keyup',up);canvas.addEventListener('blur',blur);document.addEventListener('visibilitychange',hide);
 let raf=0,last=0,panel=0,saved=0;
 const tick=ts=>{
  const dt=Math.min(.05,(ts-(last||ts))/1000);last=ts;
  for(let i=0;i<sim.speed;i++)update(dt);
  draw();
  const d=sim.me.doing;if(ts>captionUntil)d?.arrived&&d.act.en?setCaption('Chloe '+d.act.en,'Chloe '+d.act.capZh):setCaption('','');
  if(ts-panel>400){panel=ts;paintPanel();}
  if(ts-saved>15000){if(saved)persist();saved=ts;}
  raf=requestAnimationFrame(tick);
 };
 mine.destroy=()=>{cancelAnimationFrame(raf);window.removeEventListener('keyup',up);document.removeEventListener('visibilitychange',hide);};
 paintLists();paintPanel();paintTalk();raf=requestAnimationFrame(tick);
}
// Read-only view for the browser test.
export const simSnapshot=()=>sim&&{room:sim.me.room,x:sim.me.x,y:sim.me.y,doing:sim.me.doing?.act.id||'',arrived:!!sim.me.doing?.arrived,needs:{...sim.needs},view:active?.cam||null,wishes:[...sim.wishes],guests:sim.people.filter(p=>p!==sim.me).map(p=>({name:p.name,room:p.room,x:p.x,y:p.y,leaving:!!p.leaving}))};
