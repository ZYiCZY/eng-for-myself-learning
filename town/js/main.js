// The town engine: walking, entering, sitting, eating, working, dressing, reading, flying and running errands.
import {INK,oval,poly,line,path,shadow,text,sky,cloud} from './kit.js';
import {img,load,frame,icon,food,bust,person as paintPerson,size as frameSize,FACES,FOODS,CREW} from './sprites.js';
import {places,FILMS} from './places.js';
import {W,H,BUILDINGS,THINGS,place,blocked,onRoad,route,ground,drawThing,drawBuilding,cars,moveCars,drawCar,drawScooter,minimap} from './island.js';
import {NAMES,SHOPS,ORDER,REPLY,ORDERS,CITIES,BORDER,MISSIONS} from './data.js';
import {TALKS} from './friends.js';
import {VOICE,CASES} from './voices.js';
import * as music from './music.js';
import * as photos from './photos.js';
import {realMinutes,WEEK,day,hour as hourOf,weekday,weekend,two,clock,WHERE,INDOOR,plan,TEXTS,fill,arriving,dice} from './life.js';
import {LESSONS} from './lessons.js';
const $=s=>document.querySelector(s),cv=$('#stage'),g=cv.getContext('2d'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.floor(Math.random()*a.length)],wait=ms=>new Promise(r=>setTimeout(r,ms));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
/* ---- save ---- */
const KEY='ecu_town_v1',SITE=location.pathname.includes('/town/'); // inside the study site the island can link back to the real courses
const START=8*60+30; // the story opens on a Monday morning at half past eight
const fresh=()=>({money:60,fit:'cardigan',outfits:['cardigan','pyjamas'],bond:{},read:{},need:{food:70,energy:85,fun:55,social:50},done:{},mission:null,album:[],zh:true,talked:{},ticket:null,pass:null,hold:null,x:560,y:870,time:{mode:'story',min:START},mail:{},inbox:{},queue:[],meet:null,school:{},miss:[]});
let S=fresh();try{const v=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('town-trial:v3'));if(v&&v.need)S={...S,...v};}catch{} // the trial's save carries over where the trial was played
if(!S.time||!['story','real'].includes(S.time.mode)||!Number.isFinite(S.time.min))S.time={mode:'story',min:START};
let full=false;const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));full=false;}catch{if(!full){full=true;toast('This browser is out of space, so the island can’t save.','這個瀏覽器的空間滿了，小島暫時存不了檔。');}}};
for(const a of S.album)if(a.url){a.id=a.id||'p'+Math.random().toString(36).slice(2);photos.put(a.id,a.url);delete a.url;}
const now=()=>S.time.mode==='real'?realMinutes():S.time.min;
/* ---- state ---- */
const me={name:'Chloe',x:S.x,y:S.y,dir:1,vert:0,step:0,mood:'smile',moodT:0,pose:'stand',poseT:0,seat:null,bed:null,path:[],then:null,busy:'',busyT:0};
let t=0,room=null,cam={x:me.x,y:me.y},ride=null,follower=null,guests=[],film=null,fly=null,lock=0,stick=null,flash=0,near=[],vw=1,vh=1,dpr=1,bed=null;
if(blocked(me.x,me.y)){me.x=560;me.y=870;}
/* clothes: every outfit is a painted Chloe */
const OUTFITS={cardigan:['School cardigan','學院針織外套',0],pyjamas:['Moon pyjamas','月亮睡衣',0],hoodie:['Blue hoodie','藍色帽T',18],dress:['Strawberry dress','草莓洋裝',26],trench:['Trench coat and beret','風衣與紅貝雷帽',34],coat:['Wine winter coat','酒紅冬大衣',38],gown:['Midnight gown','午夜晚禮服',55]};
if(!OUTFITS[S.fit])S.fit='cardigan';
const HOMES={Eddie:[690,985],Ron:[1930,985],Percy:[1660,1900],Hermione:[2170,1574],Annabeth:[1180,600],Harry:[1560,1190],Susie:[985,1584],Draco:[1290,985],Freddy:[2480,1576],Luke:[2310,1900]};
const folk=Object.entries(HOMES).map(([name,[x,y]],i)=>({name,x,y,hx:x,hy:y,where:null,place:'',goal:null,dir:1,step:0,mood:'smile',pose:'stand',rest:1+i%4,path:[],say:'',sayT:0}));
const scooters=[{x:700,y:845},{x:1700,y:985},{x:2500,y:845}];
const friend=n=>folk.find(f=>f.name===n);
const hour=()=>hourOf(now());
const outside=()=>folk.filter(f=>!f.where);
const phase=()=>{const h=hour();return h<5.5||h>=19?'night':h<7||h>=17?'dusk':'day';};
/* ---- small helpers ---- */
const need=(k,v)=>{S.need[k]=clamp(S.need[k]+v,0,100);hud();};
const feel=(m,s=4)=>{me.mood=m;me.moodT=s;};
const pose=(p,s=3)=>{me.pose=p;me.poseT=s;};
const bubble=(f,s,d=3.2)=>{f.say=s;f.sayT=d;f.sayZh='';};
function pay(n){if(S.money<n){toast(`You need £${n}. A shift at the café would help.`,`還差 £${n-S.money}，去咖啡廳打工就有了。`);feel('sad');return false;}S.money-=n;hud();save();return true;}
function earn(n){S.money+=n;hud();save();const e=$('#money');e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');}
let toastT;function toast(en,zh=''){const e=$('#toast');e.innerHTML='';const b=document.createElement('b');b.textContent=en;e.append(b);if(zh&&S.zh){const s=document.createElement('span');s.textContent=zh;e.append(s);}e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),3600);}
const face=(canvas,who,mood='smile')=>bust(canvas,who,mood);
const wearing=()=>me.apron?'apron':S.fit;
const bond=n=>S.bond[n]||0,hearts=n=>Math.min(5,Math.floor(bond(n)/3));
const closer=(n,v)=>{const b=hearts(n);S.bond[n]=Math.max(0,bond(n)+v);if(hearts(n)>b)toast(`You and ${n} are closer now.`,`和 ${n} 更熟了。`);};
/* ---- dialogue ---- */
let answer=null;
function ask(who,en,zh,choices=[['Continue','繼續']],mood='smile'){
 stop();$('#toast').classList.remove('on');$('#title').classList.remove('on');const el=$('#talk'),n=VOICE[who]?hearts(who):0;el.dataset.who=who;face($('#talk canvas'),who,mood);$('#talk h2').textContent=NAMES[who]||who;$('#talk .bond').textContent='♥'.repeat(n);$('#talk .en').textContent=en;$('#talk .zh').textContent=zh;
 const list=$('#talk .choices');list.innerHTML='';
 return new Promise(res=>{answer=res;choices.forEach(([a,b],i)=>{const k=document.createElement('button');k.type='button';k.innerHTML='<b></b><span class="zh"></span>';k.firstChild.textContent=a;k.lastChild.textContent=b||'';k.onclick=()=>{el.hidden=true;answer=null;res(i);};list.append(k);});el.hidden=false;list.firstChild.focus({preventScroll:true});});
}
const busy=()=>!$('#talk').hidden||!$('#sheet').hidden||!!fly||lock>0;
function sheet(title,zh,build,onclose){stop();$('#toast').classList.remove('on');$('#title').classList.remove('on');const e=$('#sheet');$('#sheet h2').textContent=title;$('#sheet .sub').textContent=zh;const b=$('#sheet .body');b.innerHTML='';b.className='body';e.hidden=false;sheet.close=()=>{e.hidden=true;b.innerHTML='';sheet.close=()=>{};onclose&&onclose();hud();};build(b);}
sheet.close=()=>{};
const button=(en,zh,fn,cls='')=>{const b=document.createElement('button');b.type='button';b.className=cls;b.innerHTML='<b></b><span class="zh"></span>';b.firstChild.textContent=en;b.lastChild.textContent=zh;b.onclick=fn;return b;};
const pic=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w*2;c.height=h*2;c.style.width=w+'px';c.style.height=h+'px';const q=c.getContext('2d');q.scale(2,2);draw(q);return c;};
/* ---- moving ---- */
function stop(){me.path=[];me.then=null;stick&&(stick.dx=stick.dy=0);}
function stand(){if(film)film=null;if(me.seat||me.bed){const s=me.seat;me.seat=null;me.bed=null;me.busy='';if(room){me.y=clamp((s?s.y:me.y)+34,room.lo,room.hi);}else me.y+=26;if(follower)follower.seat=null;}}
function goTo(x,y,then){stand();if(room){me.path=[[clamp(x,40,room.w-40),clamp(y,room.lo,room.hi)]];}else me.path=route(me.x,me.y,x,y);me.then=then||null;if(!me.path.length&&then)then();}
/* ---- room life ---- */
const G={};const P=places(G);for(const k in P)P[k].id=k;
G.zh=()=>S.zh;G.film=()=>film&&{id:film.f.id,en:film.f.shots[shot()][0],zh:film.f.shots[shot()][1],shot:shot(),u:film.u%1};const shot=()=>Math.min(film.f.shots.length-1,Math.floor(film.u));
G.enter=(id,at)=>{const p=P[id];music.stop();room=p;ride=null;stop();stand();[me.x,me.y]=at||p.start;me.dir=1;cam.x=me.x;guests=[];film=null;
 syncGuests(true);
 if(follower){follower.sayT=0;follower.x=me.x-60;follower.y=me.y-14;follower.seat=null;}
 cover();title(p.en,p.zh);hud();meeting();if(follower){const l=VOICE[follower.name].at[id];if(l&&S.meet?.place!==id)setTimeout(()=>room===p&&follower&&remark(follower,l),1500);}};
/* the friends whose day has brought them here */
function syncGuests(first){if(!room||room.abroad||room.id==='home')return;const id=room.id==='hall'?'cinema':room.id,here=folk.filter(f=>f!==follower&&f.where===id&&!(room.id==='cinema'&&hall.has(f.name))&&!(room.id==='hall'&&!hall.has(f.name))).map(f=>f.name);
 guests=guests.filter(o=>here.includes(o.name));const seats=shuffle(room.items.filter(i=>i.seats).flatMap(i=>i.seats)),limit=Math.max(1,seats.length-(room.id==='school'?1:2));
 for(const name of here){if(guests.some(o=>o.name===name))continue;const s=guests.filter(o=>o.seat).length<limit?seats.find(q=>!taken(q)):null,n=guests.length;
  let gap=0,free=room.start[0];if(first&&!s)for(let x=room.id==='school'?1010:200;x<=room.w-90;x+=70){const g=Math.min(400,...guests.map(o=>Math.abs(o.x-x)),...room.stand.map(o=>Math.abs(o[1]-x)),Math.abs(me.x-x)*.8);if(g>gap){gap=g;free=x;}}
  const o={name,seat:s,x:s?s.x:free,y:s?s.y:Math.min(room.hi,room.lo+22+n%2*26),dir:1,mood:'smile',pose:'stand',rest:0,path:[],guest:true,busy:s&&['cafe','food'].includes(room.id)&&n===0?'eat':''};guests.push(o);if(!first&&VOICE[name].wave)bubble(o,VOICE[name].wave);}}
const hall=new Set(); // who has already gone in to see the film
const remark=(f,[en,zh])=>{bubble(f,en,5.5);if(S.zh)f.sayZh=zh;};
G.leave=()=>{music.stop();const id=room.id;const b=place(id);room=null;guests=[];film=null;me.x=b.x;me.y=b.y+34;me.seat=me.bed=null;cam.x=me.x;cam.y=me.y;if(follower){follower.x=me.x-40;follower.y=me.y;follower.seat=null;}S.x=me.x;S.y=me.y;save();cover();hud();};
G.enterHall=async()=>{if(!S.ticket){const i=await ask('usher','Sorry, I need to see your ticket first.','不好意思，要先看妳的票。',[['Oh! I’ll go and buy one.','喔！我去買票。']],'wow');return;}hall.clear();folk.filter(f=>f.where==='cinema').slice(0,3).forEach((f,i)=>i%2&&hall.add(f.name));G.enter('hall');};
const taken=s=>guests.some(o=>o.seat===s)||follower?.seat===s||me.seat===s;
G.sit=it=>{let list=it.seats.filter(s=>!taken(s));if(!list.length&&room&&it.name)list=room.items.filter(i=>i.name===it.name&&i.seats).flatMap(i=>i.seats).filter(s=>!taken(s));if(!list.length){toast('Those seats are taken.','這裡有人坐了。');return;}list.sort((a,b)=>Math.abs(a.x-me.x)-Math.abs(b.x-me.x));const s=list[0];me.pose='stand';me.poseT=0;me.seat=s;me.x=s.x;me.y=s.y;me.path=[];
 if(follower){const o=list[1]||(room?room.items.filter(i=>i.seats).flatMap(i=>i.seats).find(q=>!taken(q)):null);if(o){follower.seat=o;follower.x=o.x;follower.y=o.y;}if(!film&&room?.id!=='hall')bubble(follower,VOICE[follower.name].sit,3.5);need('social',4);}
 need('energy',3);
 if(room?.id==='hall')startFilm();else if(S.hold)setTimeout(eat,500);else feel('happy');hud();};
function eat(){if(!S.hold||me.busy)return;const k=S.hold,row=Object.values(SHOPS).flatMap(s=>s.menu).find(m=>m[0]===k);me.busy='eat';me.busyT=me.seat?6:4;me.eating=k;S.hold=null;hud();me.after=()=>{need('food',row?row[4]:15);need('fun',4);if(['coffee','tea','icedlatte','bubble','espresso'].includes(k))need('energy',10);feel('love');toast(...(k==='strawberries'?['Strawberries. The best thing in the world.','草莓，世界上最棒的東西。']:k==='tea'?['Proper Earl Grey, no sugar. Perfect.','正統伯爵茶，不加糖，完美。']:['That was delicious!','好好吃！']));save();};}
G.give=k=>{if(S.hold)toast('Your hands are full. Eat that first.','手上還有東西，先吃掉吧。');else{S.hold=k;toast('Find a seat and enjoy it.','找個位子坐下來吃吧。');hud();save();}};
G.make=(k,en,zh)=>{if(S.hold)return G.give(k);lock=2.6;me.pose='work';me.poseT=2.6;toast(en,zh);setTimeout(()=>G.give(k),2600);};
G.sleep=it=>{me.bed=it;me.x=it.x;me.y=it.y;me.path=[];me.napT=5;me.skip=S.time.mode==='story';toast('Sweet dreams…','做個好夢……');hud();};
G.shop=async id=>{const s=SHOPS[id];if(S.hold){toast('Your hands are full. Eat that first.','手上還有東西，先吃掉吧。');return;}
 const i=await ask(s.who,s.en,s.zh,[...s.menu.map(m=>[`${m[1]}  £${m[3]}`,m[2]]),['Just looking, thanks.','看看就好，謝謝。']]);if(i===s.menu.length)return;
 const m=s.menu[i],w=m[1].toLowerCase(),ways=shuffle(pick(ORDER).ways(w)),j=await ask('Chloe',`How do you order the ${w}?`,`怎麼點「${m[2]}」？`,ways,'smile'),r=ways[j][2],[en,zh,mood]=REPLY[r];
 if(!pay(m[3]))return;await ask(s.who,en,zh,undefined,mood);if(r>0)need('social',3);else feel(r<0?'wow':'smile');G.give(m[0]);};
G.ticket=async()=>{if(S.ticket!=null){await ask('usher','You already have a ticket. Screen 1 is on your right.','妳已經有票了，1 廳在右手邊。');return;}
 const i=await ask('usher','Good evening. Which film would you like to see?','您好，想看哪一部？',[...FILMS.map(f=>[`${f.title}  £8`,f.zh]),['Not today, thanks.','今天先不看。']]);if(i===FILMS.length)return;
 const j=await ask('usher','Near the front or towards the back?','要前面還是後面？',[['Towards the back, please.','後面，謝謝。'],['Near the front, please.','前面，謝謝。']]);
 if(!pay(8))return;S.ticket=i;save();hud();await ask('usher',(j?'Mind your neck! ':'Good choice. ')+'Here’s your ticket. Screen 1, on the right.',(j?'小心脖子痠！':'好選擇。')+'這是妳的票，右邊 1 廳。');};
function startFilm(){film={f:FILMS[S.ticket||0],u:0};guests.forEach(o=>o.mood='smile');toast('Shh. The film is starting.','噓，電影開始了。');if(S.hold)setTimeout(eat,900);}
async function endFilm(){const f=film;film=null;S.ticket=null;need('fun',35);feel('laugh');save();const who=follower?.name||'Chloe',i=await ask(who,follower?'So, what did you think?':'What did I think of it?',follower?'妳覺得怎麼樣？':'我覺得這部怎麼樣？',[['It had me on the edge of my seat.','我看得好緊張、好投入。'],['It was sweet, if a little short.','很溫馨，只是有點短。'],['I may have cried. Don’t tell anyone.','我可能哭了，別說出去。']]);feel(['wow','happy','sad'][i]);if(follower)need('social',10);}
/* ---- clothes ---- */
function dressing(shop){let fit=S.fit;const T=shop?['Willow & Thread','試穿看看，喜歡再買']:['My wardrobe','點一下就換上'];
 sheet(...T,b=>{b.classList.add('dress');const mirror=pic(230,380,()=>{}),list=document.createElement('div'),foot=document.createElement('div');list.className='grid';foot.className='foot';const left=document.createElement('div');left.className='mirror';left.append(mirror,foot);b.append(left,list);
  const draw=()=>{const q=mirror.getContext('2d'),im=img(fit);q.clearRect(0,0,230,380);const go=()=>{q.clearRect(0,0,230,380);frame(q,fit,0,115,368,.74);};im.ok?go():im.ready.then(go);
   foot.innerHTML='';const owned=S.outfits.includes(fit),cost=OUTFITS[fit][2];
   foot.append(owned?button('Wear it','穿上',()=>{S.fit=fit;save();feel('happy');pose('dance',2);sheet.close();},'main'):button(`Buy it  £${cost}`,'買下並穿上',()=>{if(!pay(cost)){sheet.close();return;}S.outfits.push(fit);S.fit=fit;save();need('fun',12);feel('love');pose('dance',2.4);sheet.close();toast('It really suits you!','真的很適合妳！');},'main'));
   list.querySelectorAll('button').forEach(k=>k.setAttribute('aria-pressed',k.dataset.k===fit));};
  for(const k in OUTFITS){const o=OUTFITS[k],has=S.outfits.includes(k);if(!shop&&!has)continue;const e=button(o[0],o[1]+(has?'':` £${o[2]}`),()=>{fit=k;draw();});e.dataset.k=k;e.prepend(pic(92,150,q=>{const go=()=>frame(q,k,0,46,146,.3);const im=img(k);im.ok?go():im.ready.then(go);}));list.append(e);}
  draw();});}
G.wardrobe=()=>dressing(false);
G.clothes=async talk=>{if(talk){const i=await ask('tailor','Hi! Are you after anything in particular?','嗨！想找什麼特別的嗎？',[['Could I try some things on?','我可以試穿嗎？'],['I’m just browsing, thanks.','我只是逛逛，謝謝。']]);if(i){await ask('tailor','No rush at all. Shout if you need me.','不急，需要再叫我。');return;}await ask('tailor','Of course. The fitting room’s free.','當然，試衣間是空的。');}dressing(true);};
/* ---- the café shift ---- */
G.work=async()=>{if(S.need.energy<15){toast('You’re too tired. Have a rest first.','太累了，先休息一下吧。');feel('sleepy');return;}
 const go=await ask('barista','Five customers, one apron. Listen to each order and pick the right tray. Ready?','五位客人，一條圍裙。看懂點單、選對托盤。準備好了嗎？',[['Ready!','準備好了！'],['Maybe later.','晚點再說。']]);if(go)return;
 me.apron=true;me.x=900;me.y=560;let won=0,right=0;const list=shuffle(ORDERS).slice(0,5),who=shuffle(folk.map(f=>f.name)),all=[...new Set(ORDERS.flatMap(o=>o[1]))];
 const round=n=>{const [en,items,zh]=list[n],start=performance.now(),swap=()=>{const a=[...items];if(a.length>1&&Math.random()<.4)a[Math.floor(Math.random()*a.length)]=pick(all.filter(k=>!items.includes(k)));else if(a.length===1&&Math.random()<.5)a.push(pick(all.filter(k=>!items.includes(k))));else a[0]=pick(all.filter(k=>!items.includes(k)));return a;},key=a=>[...a].sort().join();
  const trays=[items];while(trays.length<3){const a=swap();if(!trays.some(b=>key(b)===key(a)))trays.push(a);}
  sheet('Your shift',`第 ${n+1} 位客人，共 5 位`,b=>{b.classList.add('job');const top=document.createElement('div');top.className='order';const c=document.createElement('canvas');c.width=c.height=200;face(c,who[n]);const p=document.createElement('p');p.textContent=en;const z=document.createElement('p');z.className='zh';z.textContent=zh;const w=document.createElement('div');w.append(p,z);top.append(c,w);const row=document.createElement('div');row.className='trays';b.append(top,row);
   for(const a of shuffle(trays)){const k=document.createElement('button');k.type='button';k.setAttribute('aria-label',a.join(' and '));k.append(pic(168,104,q=>{q.fillStyle='rgba(70,45,30,.16)';q.beginPath();q.ellipse(84,92,78,9,0,0,7);q.fill();a.forEach((f,i)=>food(q,f,a.length>1?46+i*76:84,96,a.length>1?76:88));}));k.onclick=()=>{const ok=key(a)===key(items),fast=performance.now()-start<9000;row.querySelectorAll('button').forEach(x=>x.disabled=true);k.classList.add(ok?'yes':'no');if(ok){right++;closer(who[n],1);const v=fast?6:4;won+=v;p.textContent=fast?`Wow, that was quick! Keep the change.  +£${v}`:`Perfect, thank you.  +£${v}`;z.textContent=fast?'哇，好快！不用找了。':'太好了，謝謝。';}else{p.textContent='Oh. That’s not quite what I ordered.';z.textContent='呃，這不太像我點的。';}setTimeout(()=>{if($('#sheet').hidden)return;n<4?round(n+1):done();},1500);};row.append(k);}
  },()=>{if(!round.next)me.apron=false;});};
 const done=()=>{sheet.close();me.apron=false;earn(won);need('energy',-14);need('social',6);feel(right>3?'laugh':'smile');ask('barista',right===5?`Five out of five! Here’s £${won}.`:right?`${right} out of 5. Here’s £${won} for today.`:'Tough shift. Come back tomorrow?',right===5?`五位全對！這是 £${won}。`:right?`答對 ${right} 位，今天的薪水 £${won}。`:'今天不太順，再來一次吧？');};
 // quitting halfway still pays for what was done
 const oldRound=round;let finished=false;const run=n=>oldRound(n);run(0);$('#sheet .x').onclick=()=>{sheet.close();me.apron=false;if(won&&!finished){finished=true;earn(won);toast(`You left early with £${won}.`,`提早下班，領到 £${won}。`);}$('#sheet .x').onclick=()=>sheet.close();};};
/* ---- flying ---- */
G.checkin=async()=>{if(S.pass){await ask('agent',`You’re all set for ${CITIES[S.pass.to].en}. Security is next.`,`前往${CITIES[S.pass.to].zh}已經辦好了，接下來過安檢。`);return;}
 const ks=Object.keys(CITIES),i=await ask('agent','Good morning! Where are you flying today?','您好！今天要飛去哪裡？',[...ks.map(k=>[`${CITIES[k].en}, please.  £${CITIES[k].fare}`,`${CITIES[k].zh}來回機票`]),['Nowhere yet.','還沒決定。']]);if(i===ks.length)return;const c=CITIES[ks[i]];
 await ask('guard','May I see your passport, please?','請給我看一下護照。',[['Here you are.','在這裡。']]);
 const j=await ask('agent','Are you checking any bags, or is it just carry-on?','有行李要託運嗎？還是只有隨身行李？',[['Just carry-on.','只有隨身行李。'],['One bag to check, please.','一件要託運，謝謝。']]);
 const w=await ask('agent','Window or aisle?','靠窗還是靠走道？',[['Window, please.','靠窗，謝謝。'],['Aisle, please.','靠走道，謝謝。']]);
 if(!pay(c.fare))return;S.pass={to:ks[i],seat:w?'14C':'14A',ok:false};save();hud();await ask('agent',`${j?'Your bag’s on its way. ':''}Seat ${S.pass.seat}, Gate 7. Have a lovely flight!`,`${j?'行李送出去了。':''}座位 ${S.pass.seat}，7 號登機門。旅途愉快！`);};
G.security=async()=>{if(!S.pass){await ask('guard','Boarding pass, please. No pass? Check in over there first.','請出示登機證。沒有嗎？請先到那邊報到。',[['Oh, right. Thanks.','喔對，謝謝。']]);return;}if(S.pass.ok){toast('You’re already through. Gate 7 is on the right.','已經過安檢了，7 號登機門在右邊。');return;}
 const i=await ask('guard','Any liquids or laptops in your bag?','包包裡有液體或筆電嗎？',[['Just a small bottle of water. I’ll drink it now.','只有一小瓶水，我現在喝掉。'],['No, nothing like that.','沒有。'],['Only my sense of adventure.','只有我的冒險精神。']]);await ask('guard',['Thank you. Off you go, then.','Great. You’re through.','…That’s allowed. Barely. Go on.'][i],['謝謝，可以過了。','好，請通過。','……這個可以帶。勉強。過吧。'][i],undefined,i===2?'laugh':'smile');S.pass.ok=true;save();me.x=720;feel(i===2?'laugh':'smile');};
G.board=async()=>{if(!S.pass?.ok){toast(S.pass?'Go through security first.':'Check in first, then come back to Gate 7.',S.pass?'要先過安檢。':'先報到，再回來 7 號登機門。');return;}const k=S.pass.to;await flight(CITIES[k].en,CITIES[k].zh);S.pass=null;save();const c=CITIES[k],opts=BORDER[k];G.enter(k);let i;do{i=await ask('guard',c.ask[0],c.ask[1],opts);if(!opts[i][2])await ask('guard','Er… let me ask that again.','呃……我再問一次。',undefined,'wow');}while(!opts[i][2]);await ask('guard',`Enjoy ${c.en}!`,`祝妳在${c.zh}玩得開心！`);need('fun',15);feel('wow');};
G.flyHome=async()=>{const i=await ask('agent','Ready to head home to the island?','準備回島上了嗎？',[['Yes, take me home.','好，回家吧。'],['Not yet!','還沒！']]);if(i)return;await flight('Home','回島上');room=P.airport;G.leave();toast('Home sweet home.','回到家了。');};
function flight(en,zh){return new Promise(r=>{fly={u:0,en,zh,done:r};hud();});}
G.photo=async k=>{me.dir=1;feel('laugh',3);pose('peace',3);if(follower){follower.x=me.x+95;follower.y=me.y;follower.path=[];follower.pose='wave';follower.poseT=3;}await wait(450);const c=document.createElement('canvas');c.width=720;c.height=470;const q=c.getContext('2d'),s=.75;q.imageSmoothingQuality='high';q.scale(s,s);q.translate(-(clamp(me.x,480,room.w-480)-480),-86);paintRoom(q,s);let url;try{url=c.toDataURL('image/jpeg',.82);}catch{toast('The camera jammed. Please try again.','相機卡住了，再試一次。');return;}flash=1;const id='p'+Date.now();photos.put(id,url);S.album=[{k,id,d:new Date().toLocaleDateString('zh-TW')},...S.album];for(const a of S.album.splice(12))photos.drop(a.id);if(S.mission?.id==='postcard')S.mission.got=true;need('fun',8);save();hud();await wait(700);album();};
function album(){sheet('Postcards','我的明信片',b=>{b.classList.add('album');if(!S.album.length){const p=document.createElement('p');p.className='empty';p.textContent='還沒有明信片。到機場搭飛機，站到城市裡的黃色標記就能拍照。';b.append(p);}for(const a of S.album){const f=document.createElement('figure'),i=new Image();photos.get(a.id).then(u=>{if(u)i.src=u;else i.replaceWith(document.createTextNode('這台裝置上沒有這張照片。'));});i.alt=CITIES[a.k].en;const c=document.createElement('figcaption');c.textContent=`${CITIES[a.k].en}  ${a.d}`;f.append(i,c);b.append(f);}});}
G.local=async()=>{const who=room.stand[0][0],L=CITIES[room.id].local;const a=await ask(who,L[0][0],L[0][1],[...L.slice(1).map(x=>[x[0],x[1]]),['Bye for now!','先這樣，掰掰！']]);if(a<L.length-1){await ask(who,L[a+1][2],L[a+1][3],undefined,'laugh');need('social',6);}};
/* ---- library and record shop ---- */
G.mystery=()=>sheet('Short mysteries','讀完找出真相',b=>{b.classList.add('menu');for(const k of CASES)b.append(button(k.title,k.zh+(S.read[k.id]?'（已破案）':''),()=>openCase(k),'main'));});
function openCase(k){sheet(k.title,k.zh,b=>{b.classList.add('case');k.text.forEach((en,i)=>{const p=document.createElement('p');p.className='en';p.textContent=en;const z=document.createElement('p');z.className='zh';z.textContent=k.tz[i];b.append(p,z);});
 const w=document.createElement('p');w.className='words';w.textContent=k.words.map(x=>x.join(' ')).join('　');b.append(w);const h=document.createElement('h3');h.textContent=k.q;const hz=document.createElement('span');hz.className='zh';hz.textContent=k.qz;h.append(hz);b.append(h);const row=document.createElement('div');row.className='choices';b.append(row);
 k.a.forEach(([en,zh],i)=>row.append(button(en,zh,e=>{const ok=i===k.ok,btn=e.currentTarget;btn.classList.add(ok?'yes':'no');if(!ok){feel('wow');btn.disabled=true;return;}row.querySelectorAll('button').forEach(x=>x.disabled=true);const y=document.createElement('p');y.className='en why';y.textContent='Correct! '+k.why[0];const yz=document.createElement('p');yz.className='zh';yz.textContent=k.why[1];b.append(y,yz,button('Close the case','結案',()=>{sheet.close();pose('cheer',2);},'main'));y.scrollIntoView({block:'nearest'});feel('happy');need('fun',S.read[k.id]?4:18);S.read[k.id]=true;save();}))); });}
G.warm=()=>{feel('happy',5);need('energy',6);need('fun',3);toast('Toasty. The rain can stay outside.','好暖和。雨就留在外面吧。');};
G.librarian=async()=>{const i=await ask('librarian','Good afternoon, dear. Something with a body in it, or something without?','午安，親愛的。想看有命案的，還是沒有的？',[['Something with a mystery, please.','請給我推理的。'],['Is there anywhere quiet to sit?','有安靜的地方可以坐嗎？'],['I’m only sheltering from the rain.','我只是來躲雨的。']]);if(i===0){await ask('librarian','Third shelf by the ladder. The clue is always in the weather.','梯子旁第三層。線索總是藏在天氣裡。');G.mystery();}else await ask('librarian',i===1?'The green sofa, dear. It eats people. Nobody ever gets up again.':'Then shelter properly, by the fire. That’s what libraries are for.',i===1?'那張綠沙發，親愛的。它會吃人，坐下去就沒人想起來。':'那就到壁爐邊好好躲。圖書館就是做這個用的。',undefined,'laugh');need('social',4);};
G.listen=()=>{const now=document.createElement('p');sheet('Listening station','戴上耳機，選一張',b=>{b.classList.add('menu');now.className='zhalways';now.textContent='三首都是這座小島自己的原創曲，由瀏覽器即時演奏。';for(const m of music.RECORDS)b.append(button(m.title,`${m.zh}　${m.mood[0]}（${m.mood[1]}）`,()=>{music.play(m.id,()=>hud());sheet.close();feel('happy',6);pose('dance',5);need('fun',8);toast(`Now playing: ${m.title}`,`正在播放：${m.zh}`);hud();},'main'));if(music.playing())b.append(button('Stop the music','停止播放',()=>{music.stop();sheet.close();hud();}));b.append(now);});};
G.piano=()=>{music.stop();sheet('The old piano','點琴鍵彈彈看',b=>{b.classList.add('piano');const k=document.createElement('div');k.className='keys';for(const [n,l] of [[60,'C'],[62,'D'],[64,'E'],[65,'F'],[67,'G'],[69,'A'],[71,'B'],[72,'C']]){const e=document.createElement('button');e.type='button';e.textContent=l;e.setAttribute('aria-label','note '+l);e.onpointerdown=()=>music.key(n);e.onclick=ev=>{if(!ev.detail)music.key(n);};k.append(e);}const p=document.createElement('p');p.textContent='Try this: E D C D E E E';b.append(k,p);need('fun',5);});};
G.vinyl=async()=>{const i=await ask('vinyl','Afternoon. What sort of mood are we in?','午安。今天是什麼心情？',music.RECORDS.map(m=>[`Something ${m.mood[0]}.`,m.mood[1]+'的']));const m=music.RECORDS[i];await ask('vinyl',`Then you want “${m.title}”. Have a listen. No rush.`,`那妳要聽《${m.zh}》。聽聽看，不急。`);need('social',4);music.play(m.id,()=>hud());feel('happy',5);toast(`Now playing: ${m.title}`,`正在播放：${m.zh}`);hud();};
/* ---- friends and errands ---- */
const errandOf=n=>Object.keys(MISSIONS).find(k=>MISSIONS[k].who===n);
const mark=f=>{const k=errandOf(f.name),m=S.mission;if(m){const d=MISSIONS[m.id];if(d.kind==='race')return f.name===d.to?'?':'';return d.who===f.name?(ready()?'?':''):'';}return k&&!S.done[k]?'!':'';};
function ready(){const m=S.mission;if(!m)return false;const d=MISSIONS[m.id];return d.kind==='bring'?S.hold===d.item:d.kind==='collect'||d.kind==='clues'?m.got.length===d.spots.length:d.kind==='chase'?m.n>=3:d.kind==='wear'?d.wear.includes(S.fit):d.kind==='photo'?!!m.got:false;}
function startErrand(k){const d=MISSIONS[k];S.mission={id:k};if(d.kind==='collect'||d.kind==='clues')S.mission.got=[];if(d.kind==='race')S.mission.left=d.time;if(d.kind==='chase'){S.mission.n=0;owl.i=0;[owl.x,owl.y]=OWL[0];}if(d.kind==='race')hold(d.to);save();hud();title(d.title,d.zh);toast(...d.todo);}
async function finish(f){const d=MISSIONS[S.mission.id],k=S.mission.id;if(d.kind==='clues'){let i;const s=d.suspects;while(!s[i=await ask('Susie',...d.q,s)][2])await ask('Susie',...d.no,undefined,'sad');}
 if(d.kind==='bring')S.hold=null;S.mission=null;if(d.kind==='race')unhold(d.to);S.done[k]=(S.done[k]||0)+1;if(k==='dress')S.ticket=S.ticket??0;closer(d.who,5);await ask(f.name,d.end[0],d.end[1],[[`Any time!  +£${d.pay}`,`不客氣！ +£${d.pay}`]],'happy');earn(d.pay);need('social',10);need('fun',10);feel('laugh');title('Errand done!','任務完成！');save();hud();}
async function talk(f){stop();if(f.x!==me.x){me.dir=f.x>me.x?1:-1;f.dir=-me.dir;}f.path=[];f.rest=4;const m=S.mission,k=errandOf(f.name);
 if(m&&((MISSIONS[m.id].kind==='race'&&f.name===MISSIONS[m.id].to)||(MISSIONS[m.id].who===f.name&&ready())))return finish(f);
 const V=VOICE[f.name],opts=[],add=(en,zh,fn)=>opts.push([en,zh,fn]),pj=S.fit==='pyjamas'&&!me.apron;
 if(!m&&k){add(S.done[k]?'Need any more help?':'You look like you need something.',S.done[k]?'還需要幫忙嗎？':'看起來有事要找人幫忙？',async()=>{const d=MISSIONS[k];if(!await ask(f.name,...d.ask,[[`I’m on it.  (+£${d.pay})`,'交給我。'],['Not right now, sorry.','抱歉，現在不行。']]))startErrand(k);});}
 if(S.hold&&!me.busy&&!(m&&MISSIONS[m.id].item===S.hold)){const it=S.hold;add('This is for you.','這個給你。',async()=>{const love=V.fav.includes(it);S.hold=null;closer(f.name,love?4:1);need('social',love?14:7);f.mood='happy';if(!f.seat){f.pose='wave';f.poseT=2;}feel(love?'love':'happy');save();hud();await ask(f.name,...(love?V.gift:V.meh),undefined,'happy');});}
 add('What’s new?','最近怎麼樣？',async()=>{const list=[...V.talks,...TALKS.filter(e=>e.n===f.name)];const i=(S.talked[f.name]||0)%list.length,e=list[i];S.talked[f.name]=i+1;const c=await ask(f.name,e.t,e.z,e.choices.map(c=>[c.t,c.z])),r=e.choices[c];await ask(f.name,r.r,r.rz,undefined,'happy');closer(f.name,r.delta);need('social',6+r.delta*3);feel(r.delta>1?'laugh':'happy');save();});
 if(room?.id!=='hall')add(follower===f?'I’ll go on alone from here.':'Fancy hanging out?',follower===f?'接下來我自己走。':'要不要一起逛？',async()=>{if(follower===f){await ask(f.name,...V.bye);release();}else if(V.nope&&pj)await ask(f.name,...V.nope);else{await ask(f.name,...V.follow,undefined,'happy');await join(f.name,f.guest?f:null);need('social',5);}});
 add('Just saying hi. Bye!','只是打個招呼，掰！',()=>{if(!f.seat){f.pose='wave';f.poseT=2;}pose('wave',2);bubble(f,V.wave);});
 const i=await ask(f.name,...(pj?V.pj:pick(hearts(f.name)>0&&Math.random()<.6?V.warm:V.hi)),opts);await opts[i][2]();}
const OWL=[[830,1290],[2360,1220],[1500,560]],owl={x:0,y:0,i:0,fx:0,fy:0,u:1};
function errandTick(dt){const m=S.mission;if(!m)return;const d=MISSIONS[m.id];
 if(d.kind==='race'&&!busy()){m.left-=dt;if(m.left<=0){S.mission=null;unhold(d.to);save();hud();feel('sad');toast('Too late! Ask Hermione for another try.','來不及了！可以再找 Hermione 試一次。');}}
 if(room)return;
 if(d.spots)d.spots.forEach(([x,y],i)=>{if(!m.got.includes(i)&&Math.hypot(me.x-x,me.y-y)<44&&!busy()){m.got.push(i);save();if(d.kind==='clues')ask('Chloe',...d.clues[i],undefined,'wow').then(()=>{if(ready())toast('Three clues! Go and tell Susie.','三個線索都有了，去告訴 Susie。');});else{toast(`Shell ${m.got.length} of ${d.spots.length}`,`第 ${m.got.length} 個貝殼`);feel('happy',2);if(ready())toast('That’s all six. Back to Percy!','六個都齊了，回去找 Percy！');}hud();}});
 if(d.kind==='chase'){if(owl.u<1)owl.u=Math.min(1,owl.u+dt/1.6);else if(m.n<3){[owl.x,owl.y]=OWL[m.n];if(Math.hypot(me.x-owl.x,me.y-owl.y)<120){m.n++;save();owl.fx=owl.x;owl.fy=owl.y;if(m.n<3){[owl.x,owl.y]=OWL[m.n];owl.u=0;toast('She flew off! Follow the arrow.','牠飛走了！跟著箭頭走。');}else toast('Got her! Take her back to Harry.','抓到了！帶回去給 Harry。');feel('wow');hud();}}}}
const at=n=>{const f=friend(n);return INDOOR.includes(f.where)?place(f.where):f.where?{x:HOMES[n][0],y:HOMES[n][1]}:f;}; // where to point for a friend
function target(){const m=S.mission;if(!m)return S.meet?place(S.meet.place):null;const d=MISSIONS[m.id];if(d.kind==='race')return at(d.to);if(ready())return at(d.who);if(d.kind==='bring')return place(d.from);if(d.spots){let b=null,q=1e9;d.spots.forEach(([x,y],i)=>{const h=Math.hypot(x-me.x,y-me.y);if(!m.got.includes(i)&&h<q){q=h;b={x,y};}});return b;}if(d.kind==='chase')return owl;if(d.kind==='wear')return place(S.outfits.some(o=>d.wear.includes(o))?'home':'boutique');if(d.kind==='photo')return place('airport');return null;}
/* ---- what is close enough to use ---- */
function around(){const out=[];if(busy())return out;const add=(d,en,zh,fn,k)=>out.push({d,en,zh,fn,k:k||en});
 if(me.seat&&room?.id==='school'&&!me.busy)add(-1,'Start the lesson','開始上課',()=>G.lessons());if(me.seat||me.bed){add(0,'Get up','站起來',()=>{stand();hud();});if(S.hold&&!me.busy)add(1,'Eat','吃掉',eat);return out.sort((a,b)=>a.d-b.d);}
 if(room){for(const it of room.items){if(!it.acts&&!it.go)continue;const d=Math.abs(it.x-me.x);if(d<it.w/2+(it.id==='row'?0:34)){if(it.go)add(d,it.label,it.name,()=>it.go());else for(const a of it.acts)add(d,a[0],a[1],()=>a[2](it),it.id+a[0]);}}
  for(const f of [...guests,follower].filter(Boolean)){const d=Math.hypot(f.x-me.x,(f.y-me.y)*.5);if(d<90)add(d,`Talk to ${f.name}`,`和 ${f.name} 說話`,()=>talk(f));}}
 else{if(ride){add(0,'Park the scooter','停車',()=>{ride.x=me.x+30;ride.y=me.y;if(blocked(ride.x,ride.y))ride.x=me.x;ride=null;hud();});}
  for(const b of BUILDINGS)if(!b.house){const d=Math.hypot(me.x-b.x,me.y-b.y-26);if(d<78)add(d,`Go into ${b.id==='home'?'your home':(/^(Willow|Off|Food|Aster)/.test(b.en)?'':'the ')+b.en}`,`進${b.zh.replace(/（.*/,'')}`,()=>G.enter(b.id));}
  for(const f of outside()){const d=Math.hypot(f.x-me.x,f.y-me.y);if(d<(f===follower?50:84))add(d+(f===follower?60:0),`Talk to ${f.name}`,`和 ${f.name} 說話`,()=>talk(f));}
  if(!ride){for(const s of scooters){const d=Math.hypot(s.x-me.x,s.y-me.y);if(d<74)add(d,'Ride the scooter','騎機車',()=>{ride=s;stop();me.x=s.x;me.y=s.y;hud();});}
   for(const o of THINGS)if(o.seat){const d=Math.hypot(o.x-me.x,o.y-me.y);if(d<76)add(d+10,'Sit down','坐下',()=>{const off=o.kind==='sunbed'?-54:-27;G.sit({seats:[{x:o.x+off,y:o.y+9},{x:o.x-off,y:o.y+9}]});});}else if(o.kind==='kiosk'){if(Math.hypot(o.x-me.x,o.y-me.y)<100)add(30,'Buy an ice cream','買冰淇淋',()=>G.shop('icecream'));}else if(o.kind==='fountain'&&Math.hypot(o.x-me.x,(o.y-me.y)*1.5)<175)add(60,'Make a wish  £1','投幣許願',()=>{if(pay(1)){feel('love');pose('peace',2);need('fun',6);toast('I wish for one more scone.','我希望再來一顆司康。');}});}}
 if(S.hold&&!me.busy&&!ride)add(200,'Eat it now','現在吃',eat);
 if(room?.id==='records'&&music.playing())add(150,'Stop the music','停止播放',()=>{music.stop();hud();});
 return out.sort((a,b)=>a.d-b.d).slice(0,4);}
let nearKey='';function actions(){near=around();const k=near.map(n=>n.k+n.en).join('|')+S.zh;if(k===nearKey)return;nearKey=k;const e=$('#acts');e.innerHTML='';for(const n of near)e.append(button(n.en,n.zh,()=>{n.fn();nearKey='~';},'act'));}
/* ---- HUD ---- */
function hud(){$('#money b').textContent=`£${S.money}`;for(const k in S.need){const e=$(`#n-${k} i`);e.style.width=S.need[k]+'%';e.dataset.low=S.need[k]<25;}
 const h=$('#hold');h.hidden=!S.hold;if(S.hold&&h.dataset.k!==S.hold){h.dataset.k=S.hold;const q=h.querySelector('canvas').getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,96,96);icon(q,'snacks',FOODS.indexOf(S.hold),4,4,88,88);}if(!S.hold)h.dataset.k='';
 const m=S.mission,e=$('#task');e.hidden=!m&&!S.meet;if(!m&&S.meet){const b=place(S.meet.place);e.querySelector('b').textContent=`Meet ${S.meet.n}`;e.querySelector('.en').textContent=`${b.en}, before ${two(S.meet.until%24)}:00`;e.querySelector('.zh').textContent=`${two(S.meet.until%24)}:00 前到${b.zh.replace(/（.*/,'')}找 ${S.meet.n}。`;}if(m){const d=MISSIONS[m.id];e.querySelector('b').textContent=d.title;let en=d.todo[0],zh=d.todo[1];if(ready()&&d.kind!=='race'){en=`Go back to ${d.who}.`;const w=WHERE[friend(d.who).where];zh=`回去找 ${d.who}。${w?`（現在${w[1]}）`:''}`;}else if(d.spots)en=`${d.todo[0]}  ${m.got.length}/${d.spots.length}`;e.querySelector('.en').textContent=en;e.querySelector('.zh').textContent=zh;}
 document.body.classList.toggle('zh',S.zh);$('#zh').setAttribute('aria-pressed',S.zh);$('#zh span').textContent=S.zh?'中文 開':'中文 關';document.body.classList.toggle('inside',!!room);document.body.classList.toggle('flying',!!fly);nearKey='~';badge();showClock();}
let titleT;function title(en,zh){const e=$('#title');e.querySelector('b').textContent=en;e.querySelector('span').textContent=zh;e.classList.add('on');clearTimeout(titleT);titleT=setTimeout(()=>e.classList.remove('on'),2100);}
function cover(){const e=$('#cover');e.classList.remove('go');void e.offsetWidth;e.classList.add('go');}
function map(){if(room?.abroad){toast('The island map works on the island.','回到島上才能看島的地圖。');return;}if(room){toast('Step outside to use the map.','先走出門，才能用地圖。');return;}
 sheet('Island map','點地點就走過去，或花 £3 搭計程車',b=>{b.classList.add('map');const w=document.createElement('div');w.className='chart';const c=document.createElement('canvas');c.width=1200;c.height=900;minimap(c.getContext('2d'),1200,900);w.append(c);b.append(w);const list=document.createElement('div');list.className='go';b.append(list);
  const pin=(x,y,cls,label)=>{const e=document.createElement(cls==='pin'?'button':'i');e.className=cls;e.style.left=x/W*100+'%';e.style.top=y/H*100+'%';if(label)e.textContent=label;w.append(e);return e;};
  const choose=p=>{list.innerHTML='';const h=document.createElement('h3');h.textContent=p.en;const s=document.createElement('span');s.className='zh';s.textContent=p.zh;h.append(s);list.append(h,button('Walk there','走過去',()=>{sheet.close();goTo(p.x,p.y+34);},'main'),button('Take a taxi  £3','搭計程車',()=>{if(!pay(3)){sheet.close();return;}sheet.close();ride=null;me.x=p.x;me.y=p.y+34;cam.x=me.x;cam.y=me.y;if(follower){follower.x=me.x-40;follower.y=me.y;}cover();hud();}));};
  for(const p of [...BUILDINGS.filter(b=>!b.house),{en:'Fountain Park',zh:'噴水公園',x:1600,y:1420},{en:'South Beach',zh:'南邊沙灘',x:1000,y:1910},{en:'The Pier',zh:'碼頭',x:1600,y:2180}]){const e=pin(p.x,p.y+(['records','food','airport'].includes(p.id)?90:p.h?-p.h*.6:0),'pin',p.en);e.type='button';if(p.color)e.style.setProperty('--c',p.color);e.onclick=()=>choose(p);}
  for(const f of folk)if(mark(f)){const q=at(f.name);pin(q.x,q.y,'bang',mark(f));}pin(me.x,me.y,'me');const p=document.createElement('p');p.className='zhalways';p.textContent='「!」是有事找妳的朋友，「?」是可以交任務的人。';list.append(p);const ul=document.createElement('p');ul.className='zhalways who';ul.innerHTML='<b>現在大家在哪裡</b>';for(const f of folk){const l=document.createElement('span');l.textContent=`${f.name}：${f===follower?'跟妳在一起':(WHERE[f.where||(f.goal?'street':f.place)]||WHERE.street)[1]}`;ul.append(l);}list.append(ul);});}
function emote(){const e=$('#emote');e.hidden=!e.hidden;if(e.hidden||e.childElementCount)return;const moods=document.createElement('div'),poses=document.createElement('div');for(const m of FACES){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',m);const c=document.createElement('canvas');c.width=c.height=128;face(c,'Chloe',m);b.append(c);b.onclick=()=>{feel(m,8);react(m);};moods.append(b);}
 for(const [p,en,zh] of [['wave','Wave','揮手'],['dance','Dance','跳舞'],['cheer','Cheer','歡呼'],['gasp','Gasp','倒抽一口氣']])poses.append(button(en,zh,()=>{if(me.seat)stand();stop();pose(p,p==='dance'?6:2.5);if(p==='dance')need('fun',3);react(p);}));e.append(moods,poses);}
const HEAR={cheer:'dance',gasp:'wow',happy:'laugh',sleepy:'sad'};
function react(k){const l=room?[...guests,follower].filter(Boolean):outside(),w=HEAR[k]||k;for(const f of l)if(Math.hypot(f.x-me.x,f.y-me.y)<240){const s=VOICE[f.name][w];if(!s)continue;if((w==='wave'||w==='dance')&&!f.seat){f.pose=w;f.poseT=3;}bubble(f,s);}}
/* ---- a friend's day ---- */
const PARK=[[1420,1300],[1780,1300],[1480,1490],[1720,1490],[1390,1400],[1810,1400]],kept=new Set();
const spot=(n,p)=>{const i=folk.findIndex(f=>f.name===n);return p==='park'?PARK[i%6]:p==='beach'?[720+i*180,1965]:p==='pier'?[1580+i%2*40,2170+i%3*45]:HOMES[n];};
const door=p=>{const b=place(p);return [b.x,b.y+34];};
/* Send everybody where their timetable says. snap: time has jumped, so they are simply there. */
function settle(snap){let moved=false;for(const f of folk){if(f===follower||kept.has(f.name))continue;const p=plan(f.name,now()).place;if(p===f.place&&!snap)continue;if(p===f.place&&snap&&(f.where===p||!f.goal&&!f.where))continue;moved=true;const inside=INDOOR.includes(p),away=inside||p==='bed'||p==='home',to=inside?door(p):spot(f.name,p);
  if(f.where&&!snap){[f.x,f.y]=INDOOR.includes(f.where)?door(f.where):HOMES[f.name];}
  f.place=p;f.where=null;f.seat=null;f.path=[];[f.hx,f.hy]=to;
  if(snap){[f.x,f.y]=to;f.where=away?p:null;f.goal=null;}else{f.goal=away?p:null;f.path=route(f.x,f.y,...to);if(!f.path.length)[f.x,f.y]=to;}}
 if(moved){syncGuests();if(S.meet)meeting();hud();}}
/* hold: a friend waits outside their usual place, for an errand that needs them there. */
function hold(n){kept.add(n);const f=friend(n);if(f===follower)follower=null;f.where=f.goal=null;f.place='';f.path=[];[f.x,f.y]=[f.hx,f.hy]=HOMES[n];}
function unhold(n){kept.delete(n);friend(n).place='';}
if(S.mission&&MISSIONS[S.mission.id]?.kind==='race')hold(MISSIONS[S.mission.id].to);
function release(){const f=follower;if(!f)return;follower=null;f.seat=null;f.place='';f.path=[];f.rest=1;if(room){const id=room.abroad?null:room.id==='hall'?'cinema':room.id;if(id&&id!=='home'){f.where=id;[f.x,f.y]=door(id);}else[f.x,f.y]=HOMES[f.name];}settle();}
async function join(n,g){release();const f=friend(n);if(g)guests=guests.filter(o=>o!==g);f.where=f.goal=null;f.path=[];f.seat=null;f.pose='stand';if(room){f.x=g?g.x:room.start[0];f.y=clamp(g?g.y:room.start[1],room.lo,room.hi);}else if(Math.hypot(f.x-me.x,f.y-me.y)>420||!g){if(Math.hypot(f.x-me.x,f.y-me.y)>420){f.x=me.x-260;f.y=me.y;for(const [a,b] of [[-260,0],[260,0],[0,90],[-60,0],[0,0]])if(!blocked(me.x+a,me.y+b)){f.x=me.x+a;f.y=me.y+b;break;}}}follower=f;hud();}
/* ---- time ---- */
const nextAt=h=>{const m=now(),d=day(m)*1440+h*60;return d>m?d:d+1440;};
function showClock(){const m=now(),w=WEEK[weekday(m)];$('#time b').textContent=clock(m);$('#time span').textContent=S.zh?w[1]:w[0].slice(0,3);}
let minute=-1;function dayTick(dt){if(S.time.mode==='story'&&!busy())S.time.min+=dt;const m=Math.floor(now());if(m===minute)return;minute=m;showClock();settle();const n=mailTick();if(n&&!busy())toast(`New message from ${lastFrom}.`,`${lastFrom} 傳訊息給妳。`);if(S.meet&&m>=S.meet.until*60){const {n:who}=S.meet;S.meet=null;post(who,TEXTS[who].no);hud();}}
/* Jump ahead in story time. Every message that would have come in between is still delivered. */
function skipTo(m){if(S.time.mode!=='story'||m<=S.time.min)return 0;const gone=m-S.time.min;S.time.min=m;if(S.meet&&m>=S.meet.until*60){const {n:who}=S.meet;S.meet=null;post(who,TEXTS[who].no);}const n=mailTick();need('food',-Math.min(25,gone/40));settle(true);minute=Math.floor(m);save();hud();return n;}
function timeSheet(){const m=now(),story=S.time.mode==='story',w=WEEK[weekday(m)];sheet(`${w[0]}, ${clock(m)}`,story?`故事時間：第 ${day(m)+1} 天，${w[1]}。離開網頁就會停住。`:`真實時間：${w[1]}，跟著這台裝置走。`,b=>{b.classList.add('menu');
 const go=(en,zh,to)=>b.append(button(en,zh,()=>{sheet.close();cover();const n=skipTo(to);title(clock(now()),WEEK[weekday(now())][1]);if(n)toast(`${n} new message${n>1?'s':''} while you waited.`,`這段時間收到 ${n} 則訊息，都在手機裡。`);},'main'));
 if(story){go('Wait an hour','過一小時',m+60);if(hourOf(m)<12)go('Wait until lunchtime','等到中午 12 點',nextAt(12));if(hourOf(m)<18)go('Wait until the evening','等到傍晚 6 點',nextAt(18));go('Sleep until morning','睡到早上 8 點',nextAt(8));}
 b.append(button(story?'Follow real time instead':'Go back to story time',story?'改成跟著現實時間走，朋友的作息也會跟著':'回到故事時間，可以自己快轉',()=>{for(const q of S.queue.splice(0))post(q.n,q.t);S.meet=null;S.time.mode=story?'real':'story';S.mail[S.time.mode]=now();settle(true);minute=-1;save();sheet.close();cover();hud();}));
 const p=document.createElement('p');p.className='zhalways';p.textContent='朋友會照自己的作息上學、上班、吃飯和睡覺。快轉或切換時間都不會弄丟訊息。';b.append(p);});}
/* ---- messages ---- */
let lastFrom='',thread=null;
const box=n=>S.inbox[n]||(S.inbox[n]=[]),unread=n=>box(n).filter(m=>!m.me&&!m.read).length,allUnread=()=>folk.reduce((a,f)=>a+unread(f.name),0);
function badge(){const n=allUnread(),e=$('#phone i');e.textContent=n;e.hidden=!n;}
const stamp=m=>`${S.time.mode==='real'?'':`Day ${day(m)+1} `}${WEEK[weekday(m)][0].slice(0,3)} ${clock(m)}`;
function post(n,[en,zh],more={}){const l=box(n);if(more.id&&l.some(x=>x.id===more.id))return false;l.push({en,zh,at:stamp(more.when??now()),...more});if(l.length>150)l.splice(0,l.length-150);lastFrom=n;for(const x of l)if(x.me)x.seen=true;if(thread===n){l.at(-1).read=true;chat(n);}badge();save();return true;}
/* Deliver everything due since the last look, up to three days back. Returns how many arrived. */
function mailTick(){const mode=S.time.mode,m=now(),last=Math.max(S.mail[mode]??m,m-4320);let n=0;
 for(let h=Math.floor(last/60);h<=Math.floor(m/60);h++){const a=arriving(h);if(!a||a.at<=last||a.at>m||follower?.name===a.n||(room&&guests.some(g=>g.name===a.n)))continue;if(post(a.n,[a.en,a.zh],{id:mode+a.id,ask:a.ask,c:a.c,place:a.place,until:a.until,mode,when:a.at}))n++;}
 S.mail[mode]=m;for(const q of [...S.queue])if(q.at<=m){S.queue.splice(S.queue.indexOf(q),1);if(post(q.n,q.t))n++;}return n;}
const wake=n=>{let m=(Math.floor(now()/60)+1)*60;while(plan(n,m).place==='bed')m+=60;return m+7;};
/* Your line goes out; the answer comes a moment later, or in the morning if they are asleep. */
function send(n,mine,t){box(n).push({me:true,en:mine[0],zh:mine[1],at:stamp(now())});const asleep=follower?.name!==n&&plan(n,now()).place==='bed';S.queue.push({n,t:asleep?TEXTS[n].late:t,at:asleep?wake(n):now()});save();chat(n);if(!asleep)setTimeout(()=>{const l=mailTick();if(l&&!thread&&!busy())toast(`New message from ${n}.`,`${n} 回訊息了。`);},900);return !asleep;}
const portrait=(n,w=52)=>{const c=document.createElement('canvas');c.width=w*2;c.height=w*2;c.style.width=c.style.height=w+'px';face(c,n);return c;};
function phone(){thread=null;sheet('Messages','朋友傳來的訊息',b=>{b.classList.add('phone');const l=folk.map(f=>f.name).sort((a,c)=>unread(c)-unread(a)||(box(c).length>0)-(box(a).length>0));
 for(const n of l){const e=document.createElement('button');e.type='button';e.className='contact';const m=box(n).at(-1),w=document.createElement('div'),h=document.createElement('b'),s=document.createElement('span');h.textContent=n;s.textContent=m?(m.me?'You: ':'')+m.en:'Say hello';w.append(h,s);e.append(portrait(n),w);const u=unread(n);if(u){const i=document.createElement('i');i.textContent=u;e.append(i);}e.onclick=()=>chat(n);b.append(e);}},hangUp);}
function chat(n){thread=null;const T=TEXTS[n];sheet(n,'',b=>{b.classList.add('chat');const list=document.createElement('div');list.className='msgs';for(const m of box(n)){m.read=true;const e=document.createElement('div');e.className=m.me?'msg mine':'msg';const p=document.createElement('p');p.textContent=m.en;const z=document.createElement('p');z.className='zh';z.textContent=m.zh;const s=document.createElement('small');s.textContent=m.at+(m.me?(m.seen?'  已讀':'  已送達'):'');e.append(p,z,s);list.append(e);}
  if(!list.childElementCount){const p=document.createElement('p');p.className='empty';p.textContent='還沒有訊息，先傳一句吧。';list.append(p);}
  const row=document.createElement('div');row.className='choices',b.append(list,row);const say=(en,zh,fn)=>row.append(button(en,zh,fn)),waiting=S.queue.some(q=>q.n===n);
  if(waiting){const p=document.createElement('p');p.className='empty';p.textContent=plan(n,now()).place==='bed'&&follower?.name!==n?`${n} 睡著了，早上會回妳。`:`${n} 正在輸入……`;row.append(p);}
  else{const q=box(n).findLast(m=>!m.me&&m.ask&&!m.done);
   if(q?.ask==='chat')for(const [mine,theirs] of T.chat[q.c].slice(1))say(...mine,()=>{q.done=true;send(n,mine,theirs);closer(n,1);need('social',4);});
   if(q?.ask==='inv'){if(q.mode===S.time.mode&&now()<q.until*60-10&&S.meet?.n!==n){say('On my way!','我馬上過去！',()=>{q.done=true;if(send(n,['On my way!','我馬上過去！'],T.yes)){S.meet={n,place:q.place,until:q.until};meeting();}hud();});say('Sorry, I can’t make it today.','抱歉，今天沒辦法。',()=>{q.done=true;send(n,['Sorry, I can’t make it today.','抱歉，今天沒辦法。'],T.no);});}
    else if(S.meet?.n!==n)say('Sorry, I only just saw this!','抱歉，我現在才看到！',()=>{q.done=true;send(n,['Sorry, I only just saw this!','抱歉，我現在才看到！'],T.no);});}
   say('Where are you?','你在哪裡？',()=>{const w=plan(n,now()).place;send(n,['Where are you?','你在哪裡？'],follower?.name===n?['Er… right next to you?','呃……就在妳旁邊？']:fill(T.here,n,now()));if(w!=='bed')need('social',1);});
   if(follower?.name!==n&&!room?.abroad&&room?.id!=='hall')say('Can you come and find me?','可以來找我嗎？',()=>{const p=plan(n,now()).place,yes=!['school','bed'].includes(p)&&!kept.has(n)&&(hearts(n)>1||dice('come',n,Math.floor(now()/60))>.3);if(send(n,['Can you come and find me?','可以來找我嗎？'],yes?T.come:fill(T.busy,n,now()))&&yes)coming=n;});}
  row.append(button('← All messages','回訊息列表',()=>phone(),'back'));
  const last=list.lastElementChild;setTimeout(()=>last&&last.scrollIntoView({block:'nearest'}),0);},hangUp);thread=n;badge();save();}
let coming=null;const hangUp=()=>{thread=null;if(!coming)return;const c=coming;coming=null;const g=guests.find(o=>o.name===c)||null;setTimeout(()=>join(c,g).then(()=>bubble(friend(c),VOICE[c].wave)),1000);};
/* You promised to meet someone, and here they are. */
function meeting(){const m=S.meet;if(!m||room?.id!==m.place)return;const g=guests.find(o=>o.name===m.n)||(follower?.name===m.n?follower:null);if(!g)return;S.meet=null;closer(m.n,3);need('social',12);need('fun',6);setTimeout(()=>{if(room?.id===m.place){remark(g,VOICE[m.n].at[m.place]||VOICE[m.n].hi[0]);feel('happy');}},2300);save();hud();}
/* ---- Asterwick Academy ---- */
const COURSE={Grammar:['grammar','Grammar Academy','文法學院'],TOEIC:['toeic','TOEIC practice','多益練習'],IELTS:['ielts','IELTS practice','雅思練習'],Vocabulary:['vocab','Vocabulary','詞彙探索'],Speaking:['acting','Speaking studio','情緒口說'],Reading:['press','Press Lab','外刊閱讀']};
const classTime=()=>!weekend(now())&&hour()>=9&&hour()<16;
const todays=()=>LESSONS[day(now())%LESSONS.length];
const course=k=>{const [v,en,zh]=COURSE[k],a=document.createElement('a');a.className='main link';a.href=`../#/${v}`;a.innerHTML='<b></b><span></span>';a.firstChild.textContent=en;a.lastChild.textContent=zh+'（離開小島，存檔會保留）';return a;};
G.lessons=()=>sheet('On the board',classTime()?'今天的課，也可以挑別堂':'現在沒有老師上課，可以自己練習',b=>{b.classList.add('menu');if(S.miss.length)b.append(button(`Go over my mistakes (${S.miss.length})`,'再做一次答錯的題目',()=>{const list=S.miss.map(k=>{const [i,n]=k.split(':');return [LESSONS.find(l=>l.id===i),+n];}).filter(([l,n])=>l?.qs[n]);quiz(null,shuffle(list).slice(0,8));}));
 const t=todays();for(const l of [t,...LESSONS.filter(l=>l!==t)]){const r=S.school[l.id];b.append(button((l===t?'Today: ':'')+l.title,`${l.zh}・${l.tag}${r?`（最好 ${r.best}/4）`:''}`,()=>lesson(l),l===t?'main':''));}});
function lesson(l){sheet(l.title,l.zh,b=>{b.classList.add('case');const p=document.createElement('p'),z=document.createElement('p');p.className='en';z.className='zh';p.textContent=l.teach[0];z.textContent=l.teach[1];b.append(p,z,button('I’m ready. Four questions, please.','準備好了，來四題',()=>quiz(l,l.qs.map((_,i)=>[l,i])),'main'));});}
function quiz(l,list){let n=0,right=0;const step=()=>{if(n===list.length)return end();const [from,i]=list[n],x=from.qs[i],key=from.id+':'+i;
  sheet(l?l.title:'My mistakes',`第 ${n+1} 題，共 ${list.length} 題`,b=>{b.classList.add('case');const h=document.createElement('p');h.className='en';h.textContent=x.s;const row=document.createElement('div');row.className='choices';b.append(h,row);
   for(const a of shuffle([0,1,2]))row.append(button(x.a[a],'',e=>{const ok=a===x.ok;row.querySelectorAll('button').forEach(k=>{k.disabled=true;if(k.firstChild.textContent===x.a[x.ok])k.classList.add('yes');});if(!ok)e.currentTarget.classList.add('no');right+=ok;S.miss=S.miss.filter(k=>k!==key);if(!ok)S.miss.push(key);feel(ok?'happy':'wow',3);save();
     const y=document.createElement('p'),z=document.createElement('p');y.className='en why';y.textContent=(ok?'Correct. ':'Not quite. ')+x.why;z.className='zh';z.textContent=x.whyZh;const go=button(n+1<list.length?'Next question':'Finish',n+1<list.length?'下一題':'下課',()=>{n++;step();},'main');b.append(y,z,go);go.scrollIntoView({block:'nearest'});}));});};
 const end=()=>{if(l){const r=S.school[l.id]||{best:0,times:0};S.school[l.id]={best:Math.max(r.best,right),times:r.times+1};}need('fun',4);need('energy',-4);if(S.time.mode==='story')S.time.min+=30;save();hud();
  sheet(`${right} out of ${list.length}`,'小島的課堂紀錄',b=>{b.classList.add('menu');const p=document.createElement('p');p.className='en';p.textContent=right===list.length?'“Full marks. I shall tell everyone, quietly.”':right>=list.length/2?'“Good work. The ones you missed are the ones worth keeping.”':'“That’s what lessons are for. Shall we look at it again?”';const z=document.createElement('p');z.className='zh';z.textContent=right===list.length?'「全對。我會小聲告訴大家。」':right>=list.length/2?'「做得好。答錯的那幾題，才最值得記住。」':'「上課就是為了這個。要不要再看一次？」';b.append(p,z);if(right<list.length)b.append(button('Go over my mistakes','再做一次答錯的題目',()=>quiz(null,S.miss.slice(-8).map(k=>{const [i,q]=k.split(':');return [LESSONS.find(l=>l.id===i),+q];}).filter(([l,q])=>l?.qs[q])),'main'));if(SITE&&l)b.append(course(l.tag));b.append(button('Pack up my things','收拾東西',()=>{sheet.close();pose('cheer',1.6);}));const t=document.createElement('p');t.className='zhalways';t.textContent='這裡的分數只屬於小島，不會算進網站的正式學習紀錄。';b.append(t);});};
 step();}
G.teacher=async()=>{if(!classTime()){const i=await ask('teacher',weekend(now())?'It’s the weekend, dear. Even commas get a rest.':'Class is over for today, but the board is all yours.',weekend(now())?'今天是週末，親愛的。連逗號都放假。':'今天的課上完了，不過黑板借妳用。',[['Could I practise on my own?','我可以自己練習嗎？'],['See you next time!','下次見！']]);if(!i)G.lessons();return;}
 const t=todays(),i=await ask('teacher',`Good to see you, Chloe. Today it’s “${t.title}”. Take a seat?`,`很高興見到妳，Chloe。今天上「${t.zh}」。要入座嗎？`,[['Yes, I’m ready.','好，我準備好了。'],['What else do you teach?','您還教什麼？'],['I’m just saying hello.','我只是來打招呼。']]);if(i===0)lesson(t);else if(i===1)G.lessons();else{await ask('teacher','Then hello to you too. Mind the globe on your way out.','那也跟妳問好。出去時小心地球儀。',undefined,'laugh');need('social',3);}};
G.courses=()=>sheet('Noticeboard',SITE?'網站裡的正式課程和練習':'學院公告',b=>{b.classList.add('menu');if(SITE)for(const k in COURSE)b.append(course(k));const p=document.createElement('p');p.className='zhalways';p.textContent=SITE?'這些頁面會用到妳原本的教材和學習紀錄。':'平日 9 點到 16 點有課。';b.append(p);});
/* ---- menu ---- */
function menu(){sheet('Menu','選單',b=>{b.classList.add('menu');const link=(h,en,zh)=>{const a=document.createElement('a');a.className='main link';a.href=h;a.innerHTML='<b></b><span></span>';a.firstChild.textContent=en;a.lastChild.textContent=zh;b.append(a);};if(SITE){link('../#/home','Back to the study site','回英語島首頁');link('../#/review','Review my words','複習到期單字和錯題');}
 b.append(button('Clock','時間和快轉',()=>timeSheet()),button('Start the island again','小島重新開始',()=>restart()));});}
function restart(){sheet('Start again?','會清掉小島的錢、衣服、訊息和明信片。網站的學習紀錄不受影響。',b=>{b.classList.add('menu');b.append(button('Keep playing','繼續玩',()=>sheet.close(),'main'),button('Start again','重新開始',()=>{for(const a of S.album)photos.drop(a.id);kept.clear();S=fresh();save();music.stop();follower=null;ride=null;room=null;film=null;guests=[];hall.clear();me.seat=me.bed=null;me.x=S.x;me.y=S.y;for(const f of folk)f.place='';settle(true);minute=-1;sheet.close();cover();hud();}));});}
/* ---- time passing ---- */
function hero(dt){
 if(me.moodT>0&&(me.moodT-=dt)<=0)me.mood='smile';if(me.moodT<=0){const n=S.need;me.mood=n.energy<20?'sleepy':n.food<20?'sad':'smile';}
 if(me.poseT>0&&(me.poseT-=dt)<=0)me.pose='stand';
 if(me.busy&&(me.busyT-=dt)<=0){me.busy='';me.after&&me.after();me.after=null;}
 if(me.bed){need('energy',dt*12);if((me.napT-=dt)<=0){stand();feel('happy');if(me.skip){const h=hour();skipTo(h>=21?nextAt(8):h<7?day(now())*1440+480:now()+120);}toast('That’s better. Good as new!',me.skip?`舒服多了！現在是 ${clock(now())}。`:'舒服多了，精神百倍！');}}
 let dx=0,dy=0;if(!busy()&&!(me.busy&&!me.seat)){dx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);dy=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);if(stick&&(stick.dx||stick.dy)){dx=stick.dx;dy=stick.dy;}}
 const hand=dx||dy;if(hand){if(me.seat||me.bed){if(film)return;stand();hud();}me.path=[];me.then=null;if(me.pose!=='stand'&&!lock){me.pose='stand';me.poseT=0;}}
 else if(me.path.length&&!busy()){const [x,y]=me.path[0];dx=x-me.x;dy=y-me.y;if(Math.hypot(dx,dy)<(ride?14:7)){me.path.shift();if(!me.path.length){const f=me.then;me.then=null;if(f)f();}dx=dy=0;}}
 const L=Math.hypot(dx,dy),mag=hand?Math.min(1,L):1;me.moving=L>.05;
 if(me.moving){dx/=L;dy/=L;const sp=(room?290:ride?390:185)*mag*(S.need.energy<12?.7:1)*dt;if(room){me.x=clamp(me.x+dx*sp,40,room.w-40);me.y=clamp(me.y+dy*sp*.6,room.lo,room.hi);}else{let ok=false;if(!blocked(me.x+dx*sp,me.y)){me.x+=dx*sp;ok=true;}if(!blocked(me.x,me.y+dy*sp*.92)){me.y+=dy*sp*.92;ok=true;}if(!ok&&me.path.length)me.path=[];}
  me.step+=dt*(room?1.7:2.1)*(.5+mag/2);if(Math.abs(dx)>.12)me.dir=Math.sign(dx);me.vert=Math.abs(dy)>Math.abs(dx)*1.3?Math.sign(dy):0;}
 else if(!ride)me.vert=0;if(ride){ride.x=me.x;ride.y=me.y;}}
function others(dt){
 for(const f of [...folk,...guests]){if(f.sayT>0)f.sayT-=dt;if(f.poseT>0&&(f.poseT-=dt)<=0)f.pose='stand';if(f.moodT>0&&(f.moodT-=dt)<=0)f.mood='smile';}
 if(follower&&!follower.seat){const f=follower;f.vert=Math.abs(me.y-f.y)>Math.abs(me.x-f.x)*1.3?Math.sign(me.y-f.y):0;const gap=room?95:58,d=Math.hypot(me.x-f.x,me.y-f.y);f.moving=d>gap;if(f.moving){const sp=(room?285:ride?400:190)*dt;f.x+=(me.x-f.x)/d*sp;f.y+=(me.y-f.y)/d*sp;if(Math.abs(me.x-f.x)>4)f.dir=Math.sign(me.x-f.x);f.step+=dt*2.1;}}
 if(room)return;
 for(const f of folk){if(f===follower||f.where)continue;f.moving=false;if(f.path.length){const [x,y]=f.path[0],dx=x-f.x,dy=y-f.y,d=Math.hypot(dx,dy);if(Math.hypot(me.x-f.x,me.y-f.y)<62&&(f.wait=(f.wait||0)+dt)<2.5)continue;if(f.wait>2.5&&Math.hypot(me.x-f.x,me.y-f.y)>90)f.wait=0;if(d<6){f.path.shift();if(!f.path.length&&f.goal){f.where=f.goal;f.goal=null;}}else{const sp=70*dt;f.x+=dx/d*sp;f.y+=dy/d*sp;f.moving=true;f.vert=Math.abs(dy)>Math.abs(dx)*1.3?Math.sign(dy):0;f.step+=dt*1.4;if(Math.abs(dx)>3)f.dir=Math.sign(dx);}}
  else if(f.goal){f.where=f.goal;f.goal=null;}else if((f.rest-=dt)<0){f.rest=2+Math.random()*5;const far=Math.hypot(f.x-f.hx,f.y-f.hy)>190;for(let i=0;i<6;i++){const x=f.hx+(Math.random()*2-1)*(far?10:130),y=f.hy+(Math.random()*2-1)*(far?10:46);let ok=true;const n=Math.ceil(Math.hypot(x-f.x,y-f.y)/14);for(let k=1;k<=n&&ok;k++){const a=f.x+(x-f.x)*k/n,b=f.y+(y-f.y)*k/n;if(blocked(a,b)||(onRoad(a,b)&&!far))ok=false;}if(ok){f.path=[[x,y]];break;}}}}
 moveCars(dt,[me,...outside()]);}
let slow=0,saveT=0;
function tick(dt){t+=dt;if(lock>0)lock-=dt;if(flash>0)flash-=dt*1.6;if(fly){fly.u+=dt/6;if(fly.u>=1){if(S.time.mode==='story')S.time.min+=60;const d=fly.done;fly=null;cover();hud();d();}return;}
 hero(dt);others(dt);dayTick(dt);errandTick(dt);if(film){film.u+=dt/4.2;if(film.u>=film.f.shots.length)endFilm();}
 if((slow+=dt)>6){slow=0;if(!busy()){need('food',-1);need('energy',-.6);need('fun',-.8);need('social',-.6);}}
 if((saveT+=dt)>5){saveT=0;if(!room){S.x=me.x;S.y=me.y;}save();}
 const r=S.mission&&MISSIONS[S.mission.id].kind==='race';$('#clock').hidden=!r;if(r)$('#clock').textContent=Math.ceil(S.mission.left)+'s';actions();}
/* ---- painting ---- */
const depth=y=>.45+.09*clamp((y-470)/230,-.2,1.1);
function person(q,f,s){const isMe=f===me;
 if(f.seat?.back){q.save();q.beginPath();q.rect(f.x-90,120,180,366);q.clip();frame(q,isMe?wearing():f.name,3,f.x,584,.47);q.restore();return;}
 if(f.seat?.hall){q.save();q.beginPath();q.rect(f.x-90,200,180,247);q.clip();frame(q,isMe?wearing():f.name,3,f.x,592,.52);q.restore();return;}
 paintPerson(q,{sheet:isMe?wearing():f.name,x:f.x,y:f.y,s,t:t+(isMe?0:f.x*.01),step:f.step,dir:f.dir,vert:f.vert||0,moving:f.moving,seat:!!f.seat,eat:f.busy==='eat',pose:f.pose,mood:isMe&&me.moodT>0?f.mood:''});
 const h=isMe&&S.hold;if(h&&!f.busy&&!(f.moving&&f.vert<0))food(q,h,f.x+(f.seat?0:f.dir*30*s/.5),f.y-(f.seat?92:98)*s/.5,58*s/.5);}
/* a painted thought bubble: Chloe's face when her mood changes, or what she is eating */
function thought(q,x,y,k,what){q.save();q.translate(x,y);q.scale(k,k);q.fillStyle='rgba(255,252,242,.96)';q.strokeStyle='rgba(110,85,60,.55)';q.lineWidth=2;q.beginPath();q.arc(0,-36,34,0,7);q.fill();q.stroke();for(const [a,b,r] of [[-14,6,6],[-20,18,3.5]]){q.beginPath();q.arc(a,b,r,0,7);q.fill();q.stroke();}
 q.beginPath();q.arc(0,-36,31,0,7);q.clip();if(FACES.includes(what))icon(q,'faces',FACES.indexOf(what),-34,-72,68,78);else food(q,what,0,-12,48);q.restore();}
function tag(q,f,h,k){q.save();q.translate(f.x,f.y-h);q.scale(k,k);let y=0;q.lineJoin='round';q.lineWidth=5;q.strokeStyle='rgba(58,40,30,.8)';q.font='700 17px "Alegreya Sans",sans-serif';q.textAlign='center';q.textBaseline='middle';q.strokeText(f.name,0,y);q.fillStyle='#fff8e8';q.fillText(f.name,0,y);y-=20;const m=room?.abroad?'':mark(f);if(m){const b=Math.sin(t*4)*4;oval(q,0,y-14+b,15,15,m==='!'?'#f6c75a':'#9ccf9b',2);text(q,m,0,y-13+b,22);y-=36;}
 if(f.sayT>0){const wrap=(s,n)=>s.length<=n?[s]:(()=>{const i=s.lastIndexOf(' ',Math.ceil(s.length/2)+6);return i>0?[s.slice(0,i),s.slice(i+1)]:[s];})(),L=wrap(f.say,34),z=f.sayZh&&S.zh?[f.sayZh]:[];q.font='600 17px "Alegreya Sans","Noto Sans TC",sans-serif';const w=Math.max(...L.map(a=>q.measureText(a).width),...z.map(a=>a.length*13))+28,M=q.getTransform(),half=(w/2+8)*M.a,cx=q===g?clamp(M.e,Math.min(half,cv.width/2),Math.max(cv.width-half,cv.width/2)):M.e,sx=(cx-M.e)/M.a,hh=L.length*20+z.length*19+16;path(q,'rgba(255,252,242,.97)',c=>{c.roundRect(sx-w/2,y-hh-2,w,hh,12);},1.6,'rgba(110,85,60,.6)');poly(q,[[-7,y-3],[7,y-3],[0,y+7]],'rgba(255,252,242,.97)',0);L.forEach((a,i)=>text(q,a,sx,y-hh+17+i*20,17,INK,'center',undefined,600));z.forEach(a=>text(q,a,sx,y-12,13,'#7a6450','center',undefined,500));}q.restore();}
function paintRoom(q,s){const p=room,ph=phase(),im=img(p.img);if(im.ok){const h=im.naturalHeight*p.w/im.naturalWidth,c=(p.crop||0)*im.naturalWidth/p.w;q.drawImage(im,0,c,im.naturalWidth,im.naturalHeight-c,0,0,p.w,h-(p.crop||0));const e=im.naturalWidth/p.w;q.save();q.translate(0,720);q.scale(1,-1);q.drawImage(im,0,c+600*e,im.naturalWidth,120*e,0,-120,p.w,120.5);q.restore();q.save();q.scale(1,-1);q.drawImage(im,0,c,im.naturalWidth,60*e,0,0,p.w,60);q.restore();}
 if(p.paint)p.paint(q,t);if(!p.dark&&ph!=='day'){q.fillStyle=ph==='night'?'rgba(24,26,70,.24)':'rgba(214,110,60,.09)';q.fillRect(0,-60,p.w,900);}
 const list=[];for(const i of p.items){if(i.prop)list.push({y:i.y,d:()=>{shadow(q,i.x,i.y,112,14);frame(q,'props',5,i.x,i.y,.68);}});if(i.mark)list.push({y:-1,d:()=>{q.strokeStyle='rgba(255,240,190,.95)';q.lineWidth=4;q.setLineDash([12,9]);q.beginPath();q.ellipse(i.x,668,58,14,0,0,7);q.stroke();q.setLineDash([]);text(q,'PHOTO',i.x,669,15,'#fffaf0');}});}
 for(const [who,x,y] of p.stand)list.push({y,d:()=>{shadow(q,x,y,46,9);const [a,i]=CREW[who];q.save();q.translate(x,y);q.scale(1,1+Math.sin(t*1.8+x)*.004);frame(q,a,i,0,0,depth(y),me.x<x&&who!=='tailor');q.restore();}});
 const all=[...guests,follower].filter(Boolean);for(const f of all)list.push({y:f.y,d:()=>{if(!f.seat)shadow(q,f.x,f.y,40,8);person(q,f,depth(f.y));}});
 if(me.bed){list.push({y:478,d:()=>{const b=img('asleep'),k=1280/1536;if(b.ok)q.drawImage(b,760*k,330*k,310*k,255*k);for(let i=0;i<3;i++){const u=(t*.4+i/3)%1;q.globalAlpha=1-u;text(q,'z',700+u*40,330-u*80,30+u*18,'#fff8e6');q.globalAlpha=1;}}});}
 else list.push({y:me.y+.1,d:()=>{if(!me.seat)shadow(q,me.x,me.y,40,8);person(q,me,depth(me.y));}});
 list.sort((a,b)=>a.y-b.y).forEach(o=>o.d());for(const f of all)tag(q,f,f.seat?.hall?300:f.seat?.back?214:f.seat?232:248+(f.y-600)*.08,1.15);
 if(!me.bed&&(me.moodT>0||me.busy)&&!me.seat?.hall)thought(q,me.x+(me.seat?64:58),me.y-(me.seat?206:226),1.15,me.busy?me.eating:me.mood);if(p.dark&&film){q.fillStyle='rgba(8,4,14,.4)';q.fillRect(0,425,p.w,400);}}
function paintIsland(z){const ph=phase(),n=ph==='night',hw=vw/z/2,hh=vh/z/2;const v=[cam.x-hw,cam.y-hh,cam.x+hw,cam.y+hh],see=(x,y,m=230)=>x>v[0]-m&&x<v[2]+m&&y>v[1]-80&&y<v[3]+(m>200?470:m);
 g.imageSmoothingQuality='high';ground(g,v,t,n);const list=[];
 for(const b of BUILDINGS)if(see(b.x,b.y))list.push({y:b.y,d:()=>drawBuilding(g,b,t,n,me.y<b.y&&me.y>b.y-b.h-80&&Math.abs(me.x-b.x)<b.w/2+20)});
 for(const o of THINGS)if(see(o.x,o.y))list.push({y:o.y,d:()=>drawThing(g,o,t)});
 for(const c of cars)if(see(c.x,c.y))list.push({y:c.y+18,d:()=>drawCar(g,c,n)});
 for(const s of scooters)if(s!==ride&&see(s.x,s.y))list.push({y:s.y,d:()=>drawScooter(g,s.x,s.y,1,false)});
 const K=.205,seen=outside();for(const f of seen)if(see(f.x,f.y))list.push({y:f.y,d:()=>{if(!f.seat)shadow(g,f.x,f.y,17,5);person(g,f,K);}});
 list.push({y:me.y+.1,d:()=>{if(ride)drawScooter(g,me.x,me.y+(me.moving?Math.sin(t*26)*.7:0),me.dir,true,me.vert);else{if(!me.seat)shadow(g,me.x,me.y,17,5);person(g,me,K);}}});
 const m=S.mission,d=m&&MISSIONS[m.id];if(d?.spots)d.spots.forEach(([x,y],i)=>{if(m.got.includes(i)||!see(x,y,60))return;list.push({y,d:()=>{const b=Math.sin(t*3+i)*4;oval(g,x,y,24,9,'rgba(255,207,94,.6)',0);if(d.mark==='shell')food(g,'shell',x,y+b-2,40);else{oval(g,x-3,y-32+b,13,13,'rgba(225,243,248,.9)',3,'#7a5a3c');line(g,[[x+6,y-22+b],[x+16,y-10+b]],5);}}});});
 if(d?.kind==='chase'){const u=owl.u,x=u<1?owl.fx+(owl.x-owl.fx)*u:owl.x,y=(u<1?owl.fy+(owl.y-owl.fy)*u:owl.y),lift=u<1?Math.sin(u*3.14)*160+20:0,X=m.n>=3?me.x+24:x,Y=m.n>=3?me.y-44:y-lift;list.push({y:Y+(m.n>=3?90:lift+200*(u<1)),d:()=>{shadow(g,X,m.n>=3?me.y:y,14,5);const w=u<1?Math.sin(t*22)*20:0;for(const q of [-1,1])path(g,'#e8e2d6',c=>c.ellipse(X+q*15,Y-20-w*.4,u<1?18:7,14,q*.5,0,7),3);oval(g,X,Y-20,15,20,'#fffaf0',3);for(const q of [-6,6]){oval(g,X+q,Y-26,6,6,'#ffe39a',2);oval(g,X+q,Y-26,2.4,2.4,INK,0);}poly(g,[[X-3,Y-22],[X+3,Y-22],[X,Y-16]],'#e0a33c',2);}});}
 list.sort((a,b)=>a.y-b.y).forEach(o=>o.d());
 if(n||ph==='dusk'){g.fillStyle=n?'rgba(28,30,78,.36)':'rgba(214,110,60,.13)';g.fillRect(v[0],v[1],v[2]-v[0],v[3]-v[1]);if(n){g.globalCompositeOperation='lighter';for(const o of THINGS)if(o.kind==='lamp'&&see(o.x,o.y)){const r=g.createRadialGradient(o.x,o.y-120,4,o.x,o.y-60,150);r.addColorStop(0,'rgba(255,196,110,.42)');r.addColorStop(1,'rgba(255,190,100,0)');g.fillStyle=r;g.fillRect(o.x-160,o.y-230,320,330);}for(const b of BUILDINGS)if(!b.house&&see(b.x,b.y)){const r=g.createRadialGradient(b.x,b.y-40,10,b.x,b.y-30,190);r.addColorStop(0,'rgba(255,190,110,.34)');r.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=r;g.fillRect(b.x-200,b.y-230,400,400);}g.globalCompositeOperation='source-over';}}
 const lab=Math.max(.9,.95/z);for(const b of BUILDINGS)if(!b.house&&see(b.x,b.y)){g.font='700 19px "Alegreya",serif';const w=g.measureText(b.en).width+26,y=b.y-b.h-20;path(g,'rgba(255,251,238,.94)',c=>c.roundRect(b.x-w/2,y-15,w,30,15),1.5,'rgba(110,85,60,.5)');text(g,b.en,b.x,y+1,19,b.color,'center','"Alegreya",serif',700);}
 for(const f of seen)if(see(f.x,f.y,40))tag(g,f,f.seat?98:109,lab);if((me.moodT>0||me.busy)&&!ride)thought(g,me.x+30,me.y-96,.72*lab,me.busy?me.eating:me.mood);
 for(const b of BUILDINGS)if(!b.house&&see(b.x,b.y)&&Math.hypot(me.x-b.x,me.y-b.y)<430){const k=Math.sin(t*4)*4;poly(g,[[b.x-11,b.y+14+k],[b.x+11,b.y+14+k],[b.x,b.y+k]],'#f6c75a',2);}
 if(me.path.length){const [x,y]=me.path.at(-1);path(g,null,c=>c.ellipse(x,y,15+Math.sin(t*6)*3,7,0,0,7),4,'#fff');}
 const a=target();if(a){const dx=a.x-me.x,dy=a.y-me.y,D=Math.hypot(dx,dy);if(D>150){const an=Math.atan2(dy,dx);g.save();g.translate(me.x+Math.cos(an)*92,me.y-48+Math.sin(an)*78);g.rotate(an);poly(g,[[24,0],[-12,-17],[-4,0],[-12,17]],'#f6c75a',2.5);g.restore();}}}
function paintFlight(){const u=fly.u,ph=phase();g.setTransform(dpr,0,0,dpr,0,0);sky(g,vw,vh,ph,t);const s=Math.min(1.5,vw/520);for(let i=0;i<9;i++){const x=((i*263-u*2600*(1+i%3*.4))%(vw+400)+vw+400)%(vw+400)-200;cloud(g,x,vh*(.12+i*.1),1+i%3*.8);}g.save();g.translate(vw/2,vh*.5+Math.sin(t*2)*10);g.rotate(-.12+u*.2);{const z=frameSize('bedplane',1),k=Math.min(.62*s,vw*.8/z[2]);frame(g,'bedplane',1,(z[4]-z[2]/2)*k,z[3]*k/2,k);}g.restore();text(g,fly.en==='Home'?'Flying home':`Flying to ${fly.en}`,vw/2,vh*.24,Math.min(44,vw/11),ph==='night'?'#fff':INK);text(g,fly.zh,vw/2,vh*.24+38,20,ph==='night'?'#fff':INK);const w=Math.min(420,vw*.7);line(g,[[vw/2-w/2,vh*.78],[vw/2+w/2,vh*.78]],8,'#fffaf0');oval(g,vw/2-w/2+w*u,vh*.78,12,12,'#d6493f');}
function view(){if(room){const k=vw/vh>.9?(room.dark?vh/720:Math.max(vh/720,Math.min(vw/room.w,vh/540))):Math.min(vh/720,vw/420),w=vw/k,x=w>=room.w?room.w/2:clamp(cam.x,w/2,room.w-w/2);return {k,x,top:720*k>vh?vh-720*k:(vh-720*k)*.4};}return {k:Math.max(vw/1700,Math.min(vw/440,vh/740))};}
function paint(){g.setTransform(1,0,0,1,0,0);if(fly){paintFlight();return;}const v=view();
 if(room){cam.x+=(me.x-cam.x)*.12;const k=v.k*dpr;g.imageSmoothingQuality='high';g.fillStyle='#2f2620';g.fillRect(0,0,cv.width,cv.height);g.setTransform(k,0,0,k,(vw/2-v.x*v.k)*dpr,v.top*dpr);paintRoom(g,k);if(me.path.length){const [x,y]=me.path[0];path(g,null,c=>c.ellipse(x,y,20+Math.sin(t*6)*4,7,0,0,7),4,'#fff');}}
 else{const hw=vw/v.k/2,hh=vh/v.k/2;cam.x+=(me.x-cam.x)*.14;cam.y+=(me.y-50-cam.y)*.14;cam.x=clamp(cam.x,Math.min(hw,W/2),Math.max(W-hw,W/2));cam.y=clamp(cam.y,Math.min(hh,H/2),Math.max(H-hh,H/2));const k=v.k*dpr;g.setTransform(k,0,0,k,(vw/2-cam.x*v.k)*dpr,(vh/2-cam.y*v.k)*dpr);paintIsland(v.k);}
 if(flash>0){g.setTransform(1,0,0,1,0,0);g.fillStyle=`rgba(255,255,255,${flash})`;g.fillRect(0,0,cv.width,cv.height);}}
/* ---- input ---- */
const keys={};addEventListener('keydown',e=>{if(e.target.closest?.('button,input')&&(e.key==='Enter'||e.key===' '))return;const k=e.key.length===1?e.key.toLowerCase():e.key;keys[k]=true;if(k.startsWith('Arrow')||k===' ')e.preventDefault();if((k==='e'||k==='Enter'||k===' ')&&near[0]&&!busy()){near[0].fn();nearKey='~';}if(k==='Escape')$('#sheet .x').click();});addEventListener('keyup',e=>{keys[e.key.length===1?e.key.toLowerCase():e.key]=false;});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
const toWorld=(x,y)=>{const v=view();return room?[(x-vw/2)/v.k+v.x,(y-v.top)/v.k]:[(x-vw/2)/v.k+cam.x,(y-vh/2)/v.k+cam.y];};
const knob=$('#stick');
cv.addEventListener('pointerdown',e=>{if(fly||busy())return;$('#emote').hidden=true;stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,drag:false};try{cv.setPointerCapture(e.pointerId);}catch{/* the finger has already lifted */}});
cv.addEventListener('pointermove',e=>{if(!stick||stick.id!==e.pointerId)return;const dx=e.clientX-stick.x,dy=e.clientY-stick.y,d=Math.hypot(dx,dy);if(!stick.drag&&d>14){stick.drag=true;knob.hidden=false;knob.style.left=stick.x+'px';knob.style.top=stick.y+'px';}if(stick.drag){const m=Math.min(d,52);stick.dx=dx/d*m/52;stick.dy=dy/d*m/52;knob.firstElementChild.style.transform=`translate(${dx/d*m}px,${dy/d*m}px)`;}});
const up=e=>{if(!stick||stick.id!==e.pointerId)return;const s=stick;stick=null;knob.hidden=true;if(!s.drag&&e.type==='pointerup')tap(...toWorld(e.clientX,e.clientY));};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function tap(x,y){if(busy()||(film&&me.seat))return;
 if(room){const f=[...guests,follower].filter(Boolean).find(f=>Math.abs(x-f.x)<48&&y<f.y&&y>f.y-(f.seat?210:240));if(f)return goTo(f.x+(me.x<f.x?-80:80),f.seat?f.y+30:f.y,()=>talk(f));
  const it=room.items.filter(i=>x>i.box[0]-8&&x<i.box[2]+8&&y>i.box[1]&&y<i.box[3]+10).sort((a,b)=>a.w-b.w)[0];
  if(it)return goTo(it.seats?it.seats.map(s=>s.x).sort((a,b)=>Math.abs(a-x)-Math.abs(b-x))[0]:it.x,it.mark?664:it.y+44,()=>{if(it.go)it.go();else if(it.acts.length===1)it.acts[0][2](it);else sheet('What would you like to do?',it.name,b=>{b.classList.add('menu');for(const a of it.acts)b.append(button(a[0],a[1],()=>{sheet.close();a[2](it);},'main'));});});
  return goTo(x,y);}
 const f=outside().find(f=>Math.abs(x-f.x)<28&&y<f.y+8&&y>f.y-96);if(f)return goTo(f.x+(me.x<f.x?-46:46),f.y+4,()=>{if(Math.hypot(f.x-me.x,f.y-me.y)<130)talk(f);});
 const b=BUILDINGS.find(b=>!b.house&&Math.abs(x-b.x)<b.w/2&&y<b.y+6&&y>b.y-b.h-30);if(b)return goTo(b.x,b.y+30,()=>{if(Math.hypot(b.x-me.x,b.y+30-me.y)<70)G.enter(b.id);});
 goTo(x,y);}
/* ---- page ---- */
function size(){vw=innerWidth;vh=innerHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=vw*dpr;cv.height=vh*dpr;}
addEventListener('resize',size);size();
$('#zh').onclick=()=>{S.zh=!S.zh;save();hud();};$('#map').onclick=()=>{if(!busy())map();};$('#album').onclick=()=>{if(!busy())album();};$('#face').onclick=emote;$('#sheet .x').onclick=()=>sheet.close();$('#skip').onclick=()=>{if(fly)fly.u=1;};$('#hold').onclick=()=>{if(!busy()&&!ride&&!me.busy)eat();};
$('#phone').onclick=()=>{if(!busy())phone();};$('#time').onclick=()=>{if(!busy())timeSheet();};$('#menu').onclick=()=>{if(!busy())menu();};
let last=0;function loop(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;if(!document.hidden){tick(dt);paint();}requestAnimationFrame(loop);}
/* ---- start: the things in view first, everything else quietly afterwards ---- */
const first=['grass','sand','cobble','water','buildings','academy','props','vehicles',wearing(),'faces',...Object.keys(HOMES),'snacks'];let got=0;first.forEach(n=>img(n).ready.then(()=>{$('#load i').style.width=++got/first.length*100+'%';}));
settle(true);load(first).then(async()=>{face($('#face canvas'),'Chloe','happy');hud();$('#load').hidden=true;window.__ready=true;const n=mailTick();if(n)toast(`${n} new message${n>1?'s':''} on your phone.`,`手機有 ${n} 則新訊息。`);title('Chloe’s Island','點地上或拖曳都能走，走近就會出現能做的事');for(const n of ['home','food','cafe','cinema','library','staff','crew','teacher','school',...Object.keys(HOMES).map(n=>'p-'+n.toLowerCase()),'records','boutique','airport','hall','bedplane',...Object.keys(OUTFITS),'apron','film1','film2','london','newyork','paris','tokyo'])await img(n).ready;});
requestAnimationFrame(loop);
addEventListener('pagehide',save);
// A handle for the automated checks of this trial.
window.__town={now,skipTo,settle,mailTick,hold,setTime:m=>{S.time={mode:'story',min:m};S.mail.story=m;settle(true);hud();},guests:()=>guests,follower:()=>follower,G,P,me,S:()=>S,room:()=>room,folk,cars,scooters,talk,startErrand,film:()=>film,fly:()=>fly,follow:n=>{const f=friend(n);f.where=null;f.goal=null;f.path=[];follower=f;},owl,tick,goTo,ride:()=>ride,busy};
