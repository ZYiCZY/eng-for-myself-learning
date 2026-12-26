import {extraReply} from './island-reply.mjs';
// The town engine: walking, entering, sitting, eating, working, dressing, reading, flying and running errands.
import {INK,oval,poly,line,path,shadow,text,sky,cloud} from './kit.js';
import {outfitImage,img,load,frame,icon,food,bust,person as paintPerson,size as frameSize,bit,FACES,FOODS,CREW,warm,held} from './sprites.js';
import {places,FILMS} from './places.js';
import {filmOf} from '../../js/film-library.js';
import {changeFilms} from '../../js/film-log.js';
import {W,H,BUILDINGS,THINGS,place,doorX,blocked,onRoad,route,ground,drawThing,drawBuilding,cars,moveCars,drawCar,drawScooter,minimap} from './island.js';
import {NAMES,SHOPS,REPLY,CITIES,BORDER,MISSIONS} from './data.js';
import {TALKS} from './friends.js';
import {VOICE,CASES} from './voices.js';
import * as music from './music.js';
import * as R from './records.js';
import {mountMusicLibrary} from '../../js/music-library.js';
import {mountFilms} from '../../js/film-player.js';
import {makeAirwaves,claim} from './airwaves.js';
import {makeVoices} from './voice.js';
import {makeSpeaking,Listener,listen,ASK_MIC} from './speaking.js';
import * as B from './bank.js';
import {makeBank,change} from './bankroom.js';
import * as K from './calendar.js';
import * as photos from './photos.js';
import {book,join as joinPurse,firstPlayed,readFirst,firstMessages} from './shared.js';
import {SCENES,together,meetups,pair,RECALL,LET_DOWN,TRUST,FUN,step} from './together.js?v=20261226-town31';
import {makeAlbum} from './album.js';
import {makeHandset} from './handset.js?v=20261226-town31';
import {LEVELS,levelOf,levelled,pieces,check,closest,kindAfter,follow,answer as inTurn} from './english.js?v=20261226-town31';
import {setOff,setDates,WEEK,day,hour as hourOf,weekday,weekend,two,clock,WHERE,INDOOR,plan,TEXTS,fill,arriving,dice,yesAt,otherChat} from './life.js?v=20261226-town31';
import {MEET,atLine,greetings,reason,upNext,newestFirst} from './carry.js?v=20261226-town31';
import {LESSONS,lessonOf,lessonAt} from './lessons.js';
import {waysAt,HELLO,MORE,shiftAt,TRAYS} from './service.js';
import {GOODS2,AISLES,RECIPES,SILLY,canCook,AILMENTS,FARE,BAY,ONBOARD,CATCH,BOTTLES,AT2,FAV2} from './outings.js';
import {SHOPS2,PRESENTS,THANKS,FAV3,NOTICES,BOOTH,WORDS} from './highstreet.js';
import {SHOPS3,RIDDLES,LINES,SIGHTS,TURNS,SIDES,ENDS,SETS} from './abroad.js';
import {GOODS,SHELVES,PAINTS,firstHouse,tidy,allowed,bounds,VISIT} from './house.js';
const $=s=>document.querySelector(s),cv=$('#stage'),g=cv.getContext('2d'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.floor(Math.random()*a.length)],wait=ms=>new Promise(r=>setTimeout(r,ms));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
/* ---- save ---- */
const KEY='ecu_town_v1',FRAMED=window.parent!==window,SITE=location.pathname.includes('/town/'); // inside the study site the island can link back to the real courses
const START=8*60+30; // the story opens on a Monday morning at half past eight
const fresh=()=>({money:60,fit:'cardigan',outfits:['cardigan','pyjamas'],bond:{},read:{},need:{food:70,energy:85,fun:55,social:50},done:{},mission:null,album:[],zh:true,talked:{},ticket:null,pass:null,hold:null,x:560,y:870,time:{mode:'story',min:START},mail:{},inbox:{},queue:[],meet:null,school:{},miss:[],house:firstHouse(),diary:[],picked:-1,larder:{},basket:{},rail:null,seen:0,cooked:{},caught:{},bucket:[],bottles:0,appt:null,visits:0,notice:0,arcade:0,riddle:0,song:0,level:'normal',life:false,words:[],slips:[],zone:'device',birthdays:{},greeted:'',discs:[],rel:{},memo:[],pals:{},heard:{},text:1,zoom:1,calm:false,at:null,said:{},mic:false,bank:null});
let S=fresh(),seen=null;try{seen=localStorage.getItem(KEY);const v=JSON.parse(seen||localStorage.getItem('town-trial:v3'));if(v&&v.need)S={...S,...v};}catch{} // the trial's save carries over where the trial was played
for(const k of ['words','slips'])if(!Array.isArray(S[k]))S[k]=[];
if(!S.time||!['story','real'].includes(S.time.mode)||!Number.isFinite(S.time.min))S.time={mode:'story',min:START};
if(!S.birthdays||typeof S.birthdays!=='object')S.birthdays={};if(!Array.isArray(S.discs))S.discs=[];
/* The story has a real date too: its first Monday is `base` days after 1 January 2024, chosen so that the week she is in is this one, or the next one with school. */
const zone=()=>K.zoneOf(S.zone),dated=()=>{if(!Number.isFinite(S.time.base))S.time.base=K.schoolMonday(K.toLocal(zone(),Date.now()))-7*Math.floor(S.time.min/10080);};dated();
const cal=m=>S.time.mode==='story'?m+S.time.base*1440:m; // minutes of the game → minutes on the calendar
for(const k of ['rel','pals','heard','said'])if(!S[k]||typeof S[k]!=='object')S[k]={};if(!Array.isArray(S.memo))S.memo=[];
setDates(together);
setOff(m=>weekend(m)||K.holiday(cal(m)));
/* Where she is and what she is doing, so that opening the page again carries on from there. */
let settled=false;function where(){if(!settled)return;S.at=room?{room:room.id,x:Math.round(me.x),y:Math.round(me.y),with:follower?.name||null,film:film?+film.u.toFixed(1):null}:{room:null,with:follower?.name||null};if(!room){S.x=me.x;S.y=me.y;}}
let full=false,stale=false;const save=()=>{if(stale)return;where();try{if(localStorage.getItem(KEY)!==seen){stale=true;return;}const v=JSON.stringify(S);localStorage.setItem(KEY,v);seen=v;full=false;} // another tab saved since: its save wins, and the next touch loads it
 catch{if(!full){full=true;toast('This browser is out of space, so the island can’t save.','這個瀏覽器的空間滿了，小島暫時存不了檔。');}}};
const older=readFirst(),moved=firstPlayed(older)?joinPurse(S,older):null;if(!S.ledger)book(S,0);if(moved){save();if(moved.cash)setTimeout(()=>toast(`Your £${moved.cash} from the first island is in your purse now.`,`原本英語島的 £${moved.cash} 和朋友好感度已經搬過來了。`),6500);}
for(const a of S.album)if(a.url){a.id=a.id||'p'+Math.random().toString(36).slice(2);photos.put(a.id,a.url);delete a.url;}
Object.assign(SHOPS,SHOPS2,SHOPS3);for(const n in FAV3)VOICE[n].fav=[...VOICE[n].fav,...FAV3[n]];
for(const n in AT2){Object.assign(VOICE[n].at,AT2[n]);VOICE[n].fav=[...VOICE[n].fav,...FAV2[n]];}
S.basket={};S.bank=B.tidy(S.bank);S.house=tidy(S.house);if(!Array.isArray(S.diary))S.diary=[];
const now=()=>S.time.mode==='real'?K.toLocal(zone(),Date.now()):S.time.min;
const cityTime=k=>K.convert(zone(),K.CITY[k],cal(now()));
/* ---- state ---- */
const me={name:'Chloe',x:S.x,y:S.y,dir:1,vert:0,step:0,mood:'smile',moodT:0,pose:'stand',poseT:0,seat:null,bed:null,path:[],then:null,busy:'',busyT:0};
let t=0,room=null,cam={x:me.x,y:me.y},ride=null,follower=null,guests=[],film=null,fly=null,lock=0,stick=null,flash=0,near=[],vw=1,vh=1,dpr=1,bed=null;
if(blocked(me.x,me.y)){me.x=560;me.y=870;}
/* clothes: every outfit is a painted Chloe */
const OUTFITS={cardigan:['School cardigan','學院針織外套',0],pyjamas:['Moon pyjamas','月亮睡衣',0],hoodie:['Blue hoodie','藍色帽T',18],dress:['Strawberry dress','草莓洋裝',26],trench:['Trench coat and beret','風衣與紅貝雷帽',34],coat:['Wine winter coat','酒紅冬大衣',38],gown:['Midnight gown','午夜晚禮服',55]};
if(!OUTFITS[S.fit])S.fit='cardigan';
const HOMES={Eddie:[690,985],Ron:[1930,985],Percy:[1660,1900],Hermione:[2170,1574],Annabeth:[1090,650],Harry:[1560,1190],Susie:[985,1584],Draco:[1290,985],Freddy:[2480,1576],Luke:[2310,1900]};
const folk=Object.entries(HOMES).map(([name,[x,y]],i)=>({name,x,y,hx:x,hy:y,where:null,place:'',goal:null,dir:1,step:0,mood:'smile',pose:'stand',rest:1+i%4,path:[],say:'',sayT:0}));
const scooters=[{x:700,y:845},{x:1700,y:985},{x:2500,y:845}];
const friend=n=>folk.find(f=>f.name===n);
const hour=()=>hourOf(now());
const outside=()=>folk.filter(f=>!f.where);
const phase=()=>{const h=K.CITY[room?.id]?hourOf(cityTime(room.id)):hour();return h<5.5||h>=19?'night':h<7||h>=17?'dusk':'day';};
/* ---- small helpers ---- */
const need=(k,v)=>{S.need[k]=clamp(S.need[k]+v,0,100);hud();};
const feel=(m,s=4)=>{me.mood=m;me.moodT=s;};
const pose=(p,s=3)=>{me.pose=p;me.poseT=s;};
const bubble=(f,s,d=3.2)=>{f.say=s;f.sayT=d;f.sayZh='';};
function pay(n,en,zh){if(S.bank.card?.use){if(B.charge(S.bank,n,en,zh)){toast(`Paid by card: £${n}.`,`刷卡 £${n}，還能刷 £${B.room(S.bank.card)}。`);hud();save();return true;}if(S.money>=n)toast(S.bank.card.stop?'Your card is on hold, so you paid cash.':'That’s over your card limit, so you paid cash.',S.bank.card.stop?'卡片暫停中，這次用現金付。':'超過信用額度，這次用現金付。');}
 if(S.money<n){toast(`You need £${n}. A shift at the café would help.`,`還差 £${n-S.money}，去咖啡廳打工就有了。`);feel('sad');return false;}book(S,-n,en,zh);hud();save();return true;}
function earn(n,en,zh){book(S,n,en,zh);hud();save();const e=$('#money');e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');}
/* go: where a tap on the notice leads. Such a notice also stays a little longer. */
let toastT;function toast(en,zh='',go=null,duration=3600){const e=$('#toast');e.innerHTML='';e.classList.toggle('go',!!go);e.onclick=go?()=>{e.classList.remove('on');go();}:null;if(go){e.tabIndex=0;e.setAttribute('role','button');}else{e.removeAttribute('tabindex');e.setAttribute('role','status');}e.onkeydown=go?k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();k.stopPropagation();e.onclick();}}:null;const b=document.createElement('b');b.textContent=en;e.append(b);if(zh&&S.zh){const s=document.createElement('span');s.textContent=zh;e.append(s);}e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>{e.classList.remove('on');e.removeAttribute('tabindex');},go?7000:duration);}
const face=(canvas,who,mood='smile')=>bust(canvas,who,mood);
const wearing=()=>me.apron?'apron':me.bed?'pyjamas':S.fit;
const bond=n=>S.bond[n]||0,hearts=n=>Math.min(5,Math.floor(bond(n)/3));
const closer=(n,v)=>{const b=hearts(n);S.bond[n]=Math.max(0,bond(n)+v);if(hearts(n)>b)toast(`You and ${n} are closer now.`,`和 ${n} 更熟了。`);};
/* ---- English: words to tap, answers to type ---- */
const el=(tag,cls='',txt='')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=txt;return e;};
const levelRow=again=>{const g=el('div','levels');for(const k in LEVELS){const [en,zh,about]=LEVELS[k],e=button(en,zh+'　'+about,()=>{S.level=k;save();again();});e.setAttribute('aria-pressed',levelOf(S)===k);g.append(e);}return g;};
const level=()=>S.life&&levelOf(S)==='stretch'?'normal':levelOf(S); // pure life never makes you type first
const hasWord=w=>S.words.some(x=>x.w===w);
/* Fills an element with English; words worth keeping can be tapped. */
function wordy(p,text,from=''){p.textContent='';if(S.life){p.textContent=text;return p;}
 for(const [t,w] of pieces(text)){if(!w){p.append(t);continue;}const b=el('button','w',t);b.type='button';b.title='看意思';b.onclick=e=>{e.stopPropagation();wordCard(b,w,text,from);};p.append(b);}return p;}
function shutWord(){const c=$('#word');c.hidden=true;c.innerHTML='';}
function wordCard(at,w,ex,from){const c=$('#word');c.innerHTML='';const h=el('b','',w.w),keepIt=button(hasWord(w.w)?'Kept':'Keep it',hasWord(w.w)?'已經收下了':'收進複習',()=>{S.words.push({w:w.w,pos:w.pos,en:w.en,zh:w.zh,ex,from,d:Date.now()});if(S.words.length>300)S.words.shift();save();keepIt.disabled=true;keepIt.firstChild.textContent='Kept';keepIt.lastChild.textContent='已收下，網站的複習也會出現';},'main');
 keepIt.disabled=hasWord(w.w);h.append(el('i','',w.pos));c.append(h,el('p','',w.en),el('p','zhalways',w.zh),keepIt);c.hidden=false;
 const r=at.getBoundingClientRect(),W2=c.offsetWidth,H2=c.offsetHeight;c.style.left=clamp(r.left+r.width/2-W2/2,8,innerWidth-W2-8)+'px';c.style.top=(r.top-H2-8>8?r.top-H2-8:Math.min(innerHeight-H2-8,r.bottom+8))+'px';}
addEventListener('pointerdown',e=>{if(!$('#word').hidden&&!e.target.closest('#word,.w'))shutWord();},true);
/* What the short list of slips had to say about a typed line. */
function slipNote(text,found){const d=el('div','slip');
 if(!found.why.length){d.append(el('p','zhalways','沒有抓到常見的錯誤。這裡只檢查幾種常見的，不代表整句一定完美。'));return d;}
 const p=el('p','',found.fix);p.prepend(el('i','','You could write: '));d.append(p);for(const [en,zh] of found.why)d.append(el('small','',en),el('small','zhalways',zh));
 const has=()=>S.slips.some(x=>x.t===text),b=button(has()?'Kept':'Keep it',has()?'已經收下了':'收進複習',()=>{S.slips.push({t:text,fix:found.fix,why:found.why,d:Date.now()});if(S.slips.length>60)S.slips.shift();save();b.disabled=true;b.firstChild.textContent='Kept';b.lastChild.textContent='已收下，網站的文法筆記也會出現';});b.disabled=has();d.append(b);return d;}
function typeRow(onsend,label='Type your own answer'){const f=el('form','type'),i=document.createElement('input'),b=el('button','','Send');i.type='text';i.maxLength=160;i.autocomplete='off';i.lang='en';i.enterKeyHint='send';i.placeholder=label;i.setAttribute('aria-label',label+'　用英文打字');b.type='submit';f.append(i);if(Listener()){const m=el('button','mic','Say it');m.type='button';m.setAttribute('aria-label','用說的回答');m.onclick=async()=>{const old=f.nextElementSibling?.classList.contains('micnote')?f.nextElementSibling:null,note=old||el('p','zhalways micnote');note.setAttribute('role','status');if(!old)f.after(note);if(!S.mic){S.mic=true;save();note.textContent=ASK_MIC;return;}hushAll();claim('voice');m.disabled=true;note.textContent='請說英文……';const x=await listen('en-GB');m.disabled=false;if(!f.isConnected)return;if(x.text){i.value=x.text.slice(0,160);note.textContent='聽到的是這樣。可以先改再送出。';}else note.textContent=x.why;};f.append(m);}f.append(b);f.onsubmit=e=>{e.preventDefault();const v=i.value.trim();if(!/[a-z]|\p{Extended_Pictographic}/iu.test(v)){i.value='';i.placeholder='Try it in English 用英文試試看';return;}i.blur();onsend(v);};return f;}
/* ---- what is between her and each friend: closeness (hearts), trust, fun, and the things they did together ---- */
const rel=n=>S.rel[n]||(S.rel[n]={trust:0,fun:0}),grow2=(n,k,v)=>{const r=rel(n);r[k]=Math.max(-6,Math.min(20,(r[k]||0)+v));};
function remember(n,k,en,zh,trust=0,fun=0){if(!RECALL[n])return;grow2(n,'trust',trust);grow2(n,'fun',fun);const old=S.memo.findIndex(x=>x.n===n&&x.en===en);if(old>=0)S.memo.splice(old,1);S.memo.push({n,k,en,zh,d:cal(now())});if(S.memo.length>160)S.memo.shift();}
const memories=n=>S.memo.filter(x=>x.n===n);
/* ---- dialogue ---- */
let answer=null;
/* `more`: type - may be answered in her own words, which come back as {text}; first - typing comes before the written answers; note - something to show under the line. */
function ask(who,en,zh,choices=[['Continue','繼續']],mood='smile',more={}){
 stop();shutWord();$('#toast').classList.remove('on');$('#title').classList.remove('on');const box=$('#talk'),n=VOICE[who]?hearts(who):0;box.dataset.who=who;face($('#talk canvas'),who,mood);$('#talk h2').textContent=NAMES[who]||who;$('#talk .bond').textContent='♥'.repeat(n);wordy($('#talk .en'),en,NAMES[who]||who);$('#talk .zh').textContent=zh;$('#talk .hear')?.remove();const ear=voice.button(who,en);if(ear)$('#talk .who').append(ear);voice.say(who,en,ear);
 $('#talk .slip')?.remove();if(more.note)$('#talk .say').append(more.note);const hide=!!zh&&S.zh&&level()==='stretch';box.classList.toggle('hidezh',hide);$('#talk .peek').hidden=!hide;
 const list=$('#talk .choices');
 return new Promise(res=>{const done=v=>{if(typeof v==='number')voice.hers(choices[v][0]);else voice.hush();box.hidden=true;shutWord();answer=null;res(v);};answer=res;
  const written=()=>{list.innerHTML='';choices.forEach(([a,b],i)=>list.append(button(a,b||'',()=>done(i))));if(more.type)list.append(button('Say it my own way','自己打字回答',typed,'own'));};
  const typed=()=>{list.innerHTML='';const f=typeRow(text=>done({text})),hint=el('p','zhalways','會和寫好的回答比對，找最接近的意思，不是真人也不是 AI。');list.append(f,hint,button('Show me some answers','看看可以怎麼回答',()=>{written();list.firstChild.focus({preventScroll:true});},'own'));if(!box.hidden)f.firstChild.focus({preventScroll:true});};
  if(more.type&&more.first)typed();else written();box.hidden=false;if(!(more.type&&more.first))list.firstChild.focus({preventScroll:true});});
}
const busy=()=>!$('#talk').hidden||!$('#sheet').hidden||!!fly||lock>0;
function sheet(title,zh,build,onclose){voice.hush();stop();shutWord();$('#toast').classList.remove('on');$('#title').classList.remove('on');const e=$('#sheet');$('#sheet h2').textContent=title;$('#sheet .sub').textContent=zh;const b=$('#sheet .body');b.innerHTML='';b.className='body';e.hidden=false;hand.page();sheet.close=()=>{voice.hush();shutWord();e.hidden=true;b.innerHTML='';hand.away();sheet.close=()=>{};onclose&&onclose();hud();};build(b);}
sheet.close=()=>{};
const button=(en,zh,fn,cls='')=>{const b=document.createElement('button');b.type='button';b.className=cls;b.innerHTML='<b></b><span class="zh"></span>';b.firstChild.textContent=en;b.lastChild.textContent=zh;b.onclick=fn;return b;};
const pic=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w*2;c.height=h*2;c.style.width=w+'px';c.style.height=h+'px';const q=c.getContext('2d');q.scale(2,2);draw(q);return c;};
/* ---- moving ---- */
function stop(){me.path=[];me.then=null;stick&&(stick.dx=stick.dy=0);}
function stand(){if(me.pose==='reading')pose('stand',0);if(film)film=null;if(me.seat||me.bed){const s=me.seat;me.seat=null;me.bed=null;me.busy='';if(room){me.y=clamp((s?s.y:me.y)+34,room.lo,room.hi);}else me.y+=26;if(follower)follower.seat=null;}}
function goTo(x,y,then){stand();if(room){me.path=[[clamp(x,40,room.w-40),clamp(y,room.lo,room.hi)]];}else me.path=route(me.x,me.y,x,y);me.then=then||null;if(!me.path.length&&then)then();}
/* ---- room life ---- */
const G={};const P=places(G);for(const k in P)P[k].id=k;
G.zh=()=>S.zh;G.film=()=>film&&{id:film.f.id,en:film.f.shots[shot()][0],zh:film.f.shots[shot()][1],shot:shot(),u:film.u%1};const shot=()=>Math.min(film.f.shots.length-1,Math.floor(film.u));
const gate=id=>place(id==='bay'?'station':id),basketful=()=>Object.values(S.basket).reduce((a,n)=>a+n,0); // Gull Bay is reached from the station
G.enter=(id,at)=>{const p=P[id];if(p.house)['garden','attic','kitchen','sitting'].forEach(img);img(p.img);if(!(room?.house&&p.house))music.stop();if(p.house)G.furnish(id);edit=null;room=p;ride=null;stop();stand();[me.x,me.y]=at||p.start;me.dir=1;cam.x=me.x;guests=[];film=null;
 syncGuests(true);
 if(follower){follower.sayT=0;follower.x=me.x-60;follower.y=me.y-14;follower.seat=null;}
 cover();title(p.en,p.zh);hud();meeting();if(follower){const l=atLine(follower.name,id)||(id==='home'?VISIT[follower.name]:null);if(l&&S.meet?.place!==id)setTimeout(()=>{if(room===p&&follower){remark(follower,l);if(!busy())voice.say(follower.name,l[0]);}},1500);}};
/* the friends whose day has brought them here */
function syncGuests(first){if(!room||room.abroad&&room.id!=='bay'||room.house)return;const id=room.id==='hall'?'cinema':room.id,here=folk.filter(f=>f!==follower&&f.where===id&&!(room.id==='cinema'&&hall.has(f.name))&&!(room.id==='hall'&&!hall.has(f.name))).map(f=>f.name);
 guests=guests.filter(o=>here.includes(o.name));const why=n=>reason(box(n),id,S.time.mode,now());here.sort((a,b)=>!!why(b)-!!why(a));let beside=null; // whoever is expecting her sits down first, with a place beside them
 const seats=shuffle(room.items.filter(i=>i.seats).flatMap(i=>i.seats)),limit=Math.max(1,seats.length-(room.id==='school'?1:2));
 for(const name of here){if(guests.some(o=>o.name===name))continue;const r=why(name),pairs=r?room.items.filter(i=>i.seats).map(i=>i.seats.filter(q=>!taken(q))).filter(l=>l.length>1).sort((a,b)=>Math.abs(a[0].x-me.x)-Math.abs(b[0].x-me.x))[0]:null;if(pairs)beside=pairs[1];const s=pairs?pairs[0]:guests.filter(o=>o.seat).length<limit?seats.find(q=>!taken(q)&&q!==beside):null,n=guests.length;
  let gap=0,free=room.start[0];if(first&&!s)for(let x=room.id==='school'?1400:200;x<=room.w-90;x+=70){const g=Math.min(400,...guests.map(o=>Math.abs(o.x-x)),...room.stand.map(o=>Math.abs(o[1]-x)),Math.abs(me.x-x)*.8);if(g>gap){gap=g;free=x;}}
  const o={name,seat:s,x:s?s.x:free,y:s?s.y:Math.min(room.hi,room.lo+22+n%2*26),dir:1,mood:'smile',pose:'stand',rest:0,path:[],guest:true,busy:s&&(['cafe','food'].includes(room.id)&&(n===0||r)||r&&room.id==='cinema')?'eat':''};guests.push(o);if(r)o.waits=true;if(!first&&VOICE[name].wave)bubble(o,VOICE[name].wave);}}
const hall=new Set(); // who has already gone in to see the film
const remark=(f,[en,zh])=>{bubble(f,en,5.5);if(S.zh)f.sayZh=zh;};
G.leave=()=>{music.stop();const id=room.id;const b=gate(room.house?'home':id);if(basketful()){S.basket={};toast('You put everything back on the shelves.','還沒結帳，東西都放回架上了。');}edit=null;room=null;guests=[];film=null;me.x=doorX(b);me.y=b.y+34;me.seat=me.bed=null;cam.x=me.x;cam.y=me.y;if(follower){follower.x=me.x-40;follower.y=me.y;follower.seat=null;}S.x=me.x;S.y=me.y;save();cover();hud();};
G.enterHall=async()=>{if(!S.ticket){const i=await ask('usher','Sorry, I need to see your ticket first.','不好意思，要先看妳的票。',[['Oh! I’ll go and buy one.','喔！我去買票。']],'wow');return;}hall.clear();folk.filter(f=>f.where==='cinema').slice(0,3).forEach((f,i)=>i%2&&hall.add(f.name));G.enter('hall');};
const taken=s=>guests.some(o=>o.seat===s)||follower?.seat===s||me.seat===s;
G.sit=it=>{let list=it.seats.filter(s=>!taken(s));if(!list.length&&room&&it.name)list=room.items.filter(i=>i.name===it.name&&i.seats).flatMap(i=>i.seats).filter(s=>!taken(s));if(!list.length){toast('Those seats are taken.','這裡有人坐了。');return;}list.sort((a,b)=>Math.abs(a.x-me.x)-Math.abs(b.x-me.x));const s=list[0];me.pose='stand';me.poseT=0;me.seat=s;me.x=s.x;me.y=s.y;me.path=[];
 if(follower){const o=list[1]||(room?room.items.filter(i=>i.seats).flatMap(i=>i.seats).find(q=>!taken(q)):null);if(o){follower.seat=o;follower.x=o.x;follower.y=o.y;}if(!film&&room?.id!=='hall')bubble(follower,VOICE[follower.name].sit,3.5);need('social',4);}
 need('energy',3);
 if(room?.id==='hall')startFilm();else if(S.hold)setTimeout(eat,500);else feel('happy');
 const by=!follower&&room?.id!=='hall'&&guests.find(o=>o.seat&&it.seats.includes(o.seat));if(by&&!hello){bubble(by,VOICE[by.name].sit,3.5);need('social',4);}hud();};
function eat(){if(!S.hold||me.busy)return;if(PRESENTS.includes(S.hold)){toast('It’s a present, not a snack. Give it to a friend.','這是禮物，不能吃。去送給朋友吧。');return;}const k=S.hold,row=Object.values(SHOPS).flatMap(s=>s.menu).find(m=>m[0]===k);me.busy='eat';me.busyT=me.seat?6:4;me.eating=k;S.hold=null;hud();me.after=()=>{need('food',RECIPES[k]?RECIPES[k].food:row?row[4]:15);need('fun',4);if(['coffee','tea','icedlatte','bubble','espresso'].includes(k))need('energy',10);feel('love');toast(...(k==='strawberries'?['Strawberries. The best thing in the world.','草莓，世界上最棒的東西。']:k==='tea'?['Proper Earl Grey, no sugar. Perfect.','正統伯爵茶，不加糖，完美。']:['That was delicious!','好好吃！']));save();};}
const FULL=()=>PRESENTS.includes(S.hold)?['Your hands are full. Give that present to someone first.','手上還有禮物，先送給朋友吧。']:['Your hands are full. Eat that first.','手上還有東西，先吃掉吧。'];
G.give=k=>{if(S.hold)toast(...FULL());else{S.hold=k;toast(...(PRESENTS.includes(k)?['All wrapped up. Now, who’s it for?','包好了。要送給誰呢？']:['Find a seat and enjoy it.','找個位子坐下來吃吧。']));hud();save();}};
G.make=(k,en,zh)=>{if(S.hold)return G.give(k);lock=2.6;me.pose='work';me.poseT=2.6;toast(en,zh);setTimeout(()=>G.give(k),2600);};
G.sleep=it=>{img('chloe-shift');me.bed=it;me.x=it.x;me.y=it.y;me.path=[];me.napT=5;me.skip=S.time.mode==='story';toast('Sweet dreams…',follower?`做個好夢……${follower.name} 在樓下等妳。`:'做個好夢……');hud();};
/* A typed order: named the thing and was polite, forgot the manners or the name, or claimed to be the food. */
const ordered=(t,w)=>/\b(i am|i’m|i'm|im) (a |an |the )?\w+/i.test(t)&&!/\b(like|having|after|looking)\b/i.test(t)?-1:/\b(please|could|may|can i|i’d like|i'd like|i would like|would you|i’ll have|i'll have|might i|wondering if i)\b/i.test(t)?1:0;
G.shop=async id=>{const s=SHOPS[id];if(S.hold){toast(...FULL());return;}
 const lv=level(),i=await ask(s.who,...(lv==='easy'&&!s.gift?HELLO.easy:[s.en,s.zh]),[...s.menu.map(m=>[`${m[1]}  £${m[3]}`,m[2]]),['Just looking, thanks.','看看就好，謝謝。']]);if(i===s.menu.length)return;
 if(s.self){const m=s.menu[i];if(pay(m[3],m[1],m[2]))G.give(m[0]);return;}
 const m=s.menu[i],w=m[1].toLowerCase(),ways=shuffle(pick(waysAt(lv))(w)),j=S.life?ways.findIndex(x=>x[2]===1):await ask('Chloe',`How do you ${s.gift?'ask for':'order'} the ${w}?`,`${s.gift?'怎麼說想要':'怎麼點'}「${m[2]}」？`,ways,'smile',{type:true,first:lv==='stretch'}),own=typeof j==='object',found=own&&check(j.text),r=own?ordered(found.fix,w):ways[j][2],[en,zh,mood]=REPLY[r];
 if(lv==='stretch'&&!s.gift&&!S.life){const q=pick(MORE),a=shuffle(q.a),k=await ask(s.who,...q.q,a);if(a[k][2])need('social',2);else await ask(s.who,...q.no,undefined,'laugh');}
 if(!pay(m[3],m[1],m[2]))return;await ask(s.who,en,zh,undefined,mood,own?{note:slipNote(j.text,found)}:{});if(r>0)need('social',3);else feel(r<0?'wow':'smile');G.give(m[0]);};
G.ticket=async()=>{if(S.ticket!=null){await ask('usher','You already have a ticket. Screen 1 is on your right.','妳已經有票了，1 廳在右手邊。');return;}
 const i=await ask('usher','Good evening. Which film would you like to see?','您好，想看哪一部？',[...FILMS.map(f=>[`${f.title}  £8`,f.zh]),['A full-length film, please.  £8','真正的電影，整部都能看'],['Not today, thanks.','今天先不看。']]);if(i>FILMS.length)return;
 const real=i===FILMS.length?await new Promise(done=>{let f=null;sheet('Now showing','選一部，票價 £8。看不完沒關係，票會留著',b=>{const box=el('div','fm');b.append(box);mountFilms(box,{pick:x=>{f=x;sheet.close();}});},()=>done(f));}):null;if(i===FILMS.length&&!real)return;
 const j=await ask('usher','Near the front or towards the back?','要前面還是後面？',[['Towards the back, please.','後面，謝謝。'],['Near the front, please.','前面，謝謝。']]);
 if(!pay(8,'Cinema ticket','電影票'))return;S.ticket=real?real.id:i;save();hud();await ask('usher',(j?'Mind your neck! ':'Good choice. ')+'Here’s your ticket. Screen 1, on the right.',(j?'小心脖子痠！':'好選擇。')+'這是妳的票，右邊 1 廳。');};
// A real film: she may leave when she likes. The ticket is only torn up once the film has really been watched.
function showFilm(f){let seen=false,off=()=>{};guests.forEach(o=>o.mood='smile');
 sheet(f.title,`${f.zh}（${f.year}）`,b=>{const box=el('div','fm');b.append(box);off=air.screen(box,{only:f.id,finished:()=>{seen=true;}});},()=>{off();
  if(!seen){toast('Your ticket is still good. Sit down to carry on.','票還留著，再坐下就能從這裡接著看。');return;}
  changeFilms(v=>v.stubs.push({id:'t'+Date.now(),film:f.id,d:Date.now(),seat:'',with:follower?.name||''}));void endFilm({f});});}
function startFilm(){if(typeof S.ticket==='string'){const f=filmOf(S.ticket);if(f){showFilm(f);return;}S.ticket=0;}film={f:FILMS[S.ticket||0],u:0};guests.forEach(o=>o.mood='smile');toast('Shh. The film is starting.','噓，電影開始了。');if(S.hold)setTimeout(eat,900);}
async function endFilm(f=film){film=null;S.ticket=null;need('fun',35);feel('laugh');save();const who=follower?.name||'Chloe',i=await ask(who,follower?'So, what did you think?':'What did I think of it?',follower?'妳覺得怎麼樣？':'我覺得這部怎麼樣？',[['It had me on the edge of my seat.','我看得好緊張、好投入。'],['It was sweet, if a little short.','很溫馨，只是有點短。'],['I may have cried. Don’t tell anyone.','我可能哭了，別說出去。']]);feel(['wow','happy','sad'][i]);if(follower){need('social',10);remember(follower.name,'film',`watching “${f.f.title}” with you`,`跟妳一起看《${f.f.zh}》`,0,2);}}
/* ---- clothes ---- */
function previewFit(q,k,x,y,scale,active=()=>true){
 const art=outfitImage(k),legacy=img(k);
 const draw=()=>{if(!active())return;q.clearRect(0,0,x*2,y+12);frame(q,k,0,x,y,scale);};
 if(art.ok||legacy.ok)draw();
 if(!art.ok)art.ready.then(draw);
 if(!legacy.ok)legacy.ready.then(draw);
}
function dressing(shop){let fit=S.fit;const T=shop?['Willow & Thread','試穿看看，喜歡再買']:['My wardrobe','點一下就換上'];
 sheet(...T,b=>{b.classList.add('dress');const mirror=pic(230,380,()=>{}),list=document.createElement('div'),foot=document.createElement('div');list.className='grid';foot.className='foot';const left=document.createElement('div');left.className='mirror';left.append(mirror,foot);b.append(left,list);
  const draw=()=>{const selected=fit;previewFit(mirror.getContext('2d'),selected,115,368,.74,()=>fit===selected);
   foot.innerHTML='';const owned=S.outfits.includes(fit),cost=OUTFITS[fit][2];
   foot.append(owned?button('Wear it','穿上',()=>{S.fit=fit;save();feel('happy');pose('dance',2);sheet.close();},'main'):button(`Buy it  £${cost}`,'買下並穿上',()=>{if(!pay(cost,'New outfit','買新衣服')){sheet.close();return;}S.outfits.push(fit);S.fit=fit;save();need('fun',12);feel('love');pose('dance',2.4);sheet.close();toast('It really suits you!','真的很適合妳！');},'main'));
   list.querySelectorAll('button').forEach(k=>k.setAttribute('aria-pressed',k.dataset.k===fit));};
  for(const k in OUTFITS){const o=OUTFITS[k],has=S.outfits.includes(k);if(!shop&&!has)continue;const e=button(o[0],o[1]+(has?'':` £${o[2]}`),()=>{fit=k;draw();});e.dataset.k=k;e.prepend(pic(92,150,q=>{previewFit(q,k,46,146,.3);}));list.append(e);}
  draw();});}
G.wardrobe=()=>dressing(false);
G.clothes=async talk=>{if(talk){const i=await ask('tailor','Hi! Are you after anything in particular?','嗨！想找什麼特別的嗎？',[['Could I try some things on?','我可以試穿嗎？'],['I’m just browsing, thanks.','我只是逛逛，謝謝。']]);if(i){await ask('tailor','No rush at all. Shout if you need me.','不急，需要再叫我。');return;}await ask('tailor','Of course. The fitting room’s free.','當然，試衣間是空的。');}dressing(true);};
/* ---- the café shift ---- */
G.work=async()=>{if(S.need.energy<15){toast('You’re too tired. Have a rest first.','太累了，先休息一下吧。');feel('sleepy');return;}
 const go=await ask('barista','Five customers, one apron. Listen to each order and pick the right tray. Ready?','五位客人，一條圍裙。看懂點單、選對托盤。準備好了嗎？',[['Ready!','準備好了！'],['Maybe later.','晚點再說。']]);if(go)return;
 const art=img('chloe-shift');
 let finished=false,timer;
 const leaveShift=()=>{
  clearTimeout(timer);me.apron=false;me.shiftPose=null;
  if(!finished&&won){earn(won,'A shift at the Copper Kettle','咖啡廳打工');toast(`You left early with £${won}.`,`提早下班，領到 £${won}。`);}
  finished=true;
 };
 me.apron=true;me.x=900;me.y=560;let won=0,right=0;const list=shuffle(shiftAt(level())).slice(0,5),who=shuffle(folk.map(f=>f.name)),all=TRAYS;
 const round=n=>{const [en,items,zh]=list[n],start=performance.now(),swap=()=>{const a=[...items];if(a.length>1&&Math.random()<.4)a[Math.floor(Math.random()*a.length)]=pick(all.filter(k=>!items.includes(k)));else if(a.length===1&&Math.random()<.5)a.push(pick(all.filter(k=>!items.includes(k))));else a[0]=pick(all.filter(k=>!items.includes(k)));return a;},key=a=>[...a].sort().join();
  const trays=[items];while(trays.length<3){const a=swap();if(!trays.some(b=>key(b)===key(a)))trays.push(a);}
  sheet('Your shift',`第 ${n+1} 位客人，共 5 位`,b=>{b.classList.add('job');const top=document.createElement('div');top.className='order';const c=document.createElement('canvas');c.width=c.height=200;face(c,who[n]);const p=document.createElement('p');p.textContent=en;const z=document.createElement('p');z.className='zh';z.textContent=zh;const w=document.createElement('div');w.append(p,z);top.append(c,w);
   const server=document.createElement('canvas');
   server.width=128;server.height=192;
   server.style.cssText='width:clamp(38px,10vw,62px);height:auto;align-self:flex-end;border:none;box-shadow:none;background:none';
   server.hidden=true;top.append(server);
   const show=i=>{
    me.shiftPose=i;
    if(!art.ok)return;
    server.hidden=false;
    const q=server.getContext('2d');q.clearRect(0,0,128,192);
    q.drawImage(art,i*256+54,4,148,220,0,0,128,192);
   };
   show(1);
   art.ready.then(()=>{if(server.isConnected&&!finished)show(me.shiftPose);});
   const row=document.createElement('div');row.className='trays';b.append(top,row);
   for(const a of shuffle(trays)){const k=document.createElement('button');k.type='button';k.setAttribute('aria-label',a.join(' and '));k.append(pic(168,104,q=>{q.fillStyle='rgba(70,45,30,.16)';q.beginPath();q.ellipse(84,92,78,9,0,0,7);q.fill();a.forEach((f,i)=>food(q,f,a.length>1?46+i*76:84,96,a.length>1?76:88));}));k.onclick=()=>{const ok=key(a)===key(items),fast=performance.now()-start<9000;row.querySelectorAll('button').forEach(x=>x.disabled=true);k.classList.add(ok?'yes':'no');if(ok){right++;closer(who[n],1);const v=fast?6:4;won+=v;p.textContent=fast?`Wow, that was quick! Keep the change.  +£${v}`:`Perfect, thank you.  +£${v}`;z.textContent=fast?'哇，好快！不用找了。':'太好了，謝謝。';}else{p.textContent='Oh. That’s not quite what I ordered.';z.textContent='呃，這不太像我點的。';}show(ok?(n===4?3:items.includes('coffee')?2:0):1);
   timer=setTimeout(()=>{if(finished||!row.isConnected)return;n<4?round(n+1):done();},1500);};row.append(k);}
  },leaveShift);};
 const done=()=>{finished=true;sheet.close();earn(won,'A shift at the Copper Kettle','咖啡廳打工');need('energy',-14);need('social',6);feel(right>3?'laugh':'smile');ask('barista',right===5?`Five out of five! Here’s £${won}.`:right?`${right} out of 5. Here’s £${won} for today.`:'Tough shift. Come back tomorrow?',right===5?`五位全對！這是 £${won}。`:right?`答對 ${right} 位，今天的薪水 £${won}。`:'今天不太順，再來一次吧？');};
 // quitting halfway still pays for what was done
 round(0);};
/* ---- flying ---- */
G.checkin=async()=>{if(S.pass){await ask('agent',`You’re all set for ${CITIES[S.pass.to].en}. Security is next.`,`前往${CITIES[S.pass.to].zh}已經辦好了，接下來過安檢。`);return;}
 const ks=Object.keys(CITIES),i=await ask('agent','Good morning! Where are you flying today?','您好！今天要飛去哪裡？',[...ks.map(k=>[`${CITIES[k].en}, please.  £${CITIES[k].fare}`,`${CITIES[k].zh}來回機票`]),['Nowhere yet.','還沒決定。']]);if(i===ks.length)return;const c=CITIES[ks[i]];
 await ask('guard','May I see your passport, please?','請給我看一下護照。',[['Here you are.','在這裡。']]);
 const j=await ask('agent','Are you checking any bags, or is it just carry-on?','有行李要託運嗎？還是只有隨身行李？',[['Just carry-on.','只有隨身行李。'],['One bag to check, please.','一件要託運，謝謝。']]);
 const w=await ask('agent','Window or aisle?','靠窗還是靠走道？',[['Window, please.','靠窗，謝謝。'],['Aisle, please.','靠走道，謝謝。']]);
 if(!pay(c.fare,'Plane ticket','機票'))return;S.pass={to:ks[i],seat:w?'14C':'14A',ok:false};save();hud();await ask('agent',`${j?'Your bag’s on its way. ':''}Seat ${S.pass.seat}, Gate 7. Have a lovely flight!`,`${j?'行李送出去了。':''}座位 ${S.pass.seat}，7 號登機門。旅途愉快！`);};
G.security=async()=>{if(!S.pass){await ask('guard','Boarding pass, please. No pass? Check in over there first.','請出示登機證。沒有嗎？請先到那邊報到。',[['Oh, right. Thanks.','喔對，謝謝。']]);return;}if(S.pass.ok){toast('You’re already through. Gate 7 is on the right.','已經過安檢了，7 號登機門在右邊。');return;}
 const i=await ask('guard','Any liquids or laptops in your bag?','包包裡有液體或筆電嗎？',[['Just a small bottle of water. I’ll drink it now.','只有一小瓶水，我現在喝掉。'],['No, nothing like that.','沒有。'],['Only my sense of adventure.','只有我的冒險精神。']]);await ask('guard',['Thank you. Off you go, then.','Great. You’re through.','…That’s allowed. Barely. Go on.'][i],['謝謝，可以過了。','好，請通過。','……這個可以帶。勉強。過吧。'][i],undefined,i===2?'laugh':'smile');S.pass.ok=true;save();me.x=720;feel(i===2?'laugh':'smile');};
G.board=async()=>{if(!S.pass?.ok){toast(S.pass?'Go through security first.':'Check in first, then come back to Gate 7.',S.pass?'要先過安檢。':'先報到，再回來 7 號登機門。');return;}const k=S.pass.to;await flight(CITIES[k].en,CITIES[k].zh);S.pass=null;save();const c=CITIES[k],opts=BORDER[k];G.enter(k);minute=-1;toast(`It’s ${clock(cityTime(k))} in ${c.en}, ${K.short(cityTime(k))}.`,`${c.zh}現在是 ${clock(cityTime(k))}。`);let i;do{i=await ask('guard',c.ask[0],c.ask[1],opts);if(!opts[i][2])await ask('guard','Er… let me ask that again.','呃……我再問一次。',undefined,'wow');}while(!opts[i][2]);await ask('guard',`Enjoy ${c.en}!`,`祝妳在${c.zh}玩得開心！`);need('fun',15);feel('wow');};
G.flyHome=async()=>{const i=await ask('agent','Ready to head home to the island?','準備回島上了嗎？',[['Yes, take me home.','好，回家吧。'],['Not yet!','還沒！']]);if(i)return;await flight('Home','回島上');room=P.airport;G.leave();minute=-1;toast('Home sweet home.','回到家了。');};
function flight(en,zh){return new Promise(r=>{fly={u:0,en,zh,done:r};hud();});}
const WHERE2=k=>k==='booth'?{en:'The photo booth',zh:'快照亭'}:CITIES[k]||(k==='bay'?BAY:{en:'Somewhere',zh:'某個地方'});
const pictures=makeAlbum({S:()=>S,save,sheet,button,toast,place:WHERE2,people:Object.keys(HOMES)}),album=()=>pictures.open();
const keep=(k,url,ev)=>pictures.keep(k,url,{w:[...new Set([follower?.name,...(k==='booth'?[]:guests.filter(o=>Math.abs(o.x-clamp(me.x,480,(room?.w||960)-480))<470).map(o=>o.name))].filter(Boolean))],at:stamp(now()),ev});
G.photo=async k=>{me.dir=1;feel('laugh',3);pose('peace',3);if(follower){follower.x=me.x+95;follower.y=me.y;follower.path=[];follower.pose='wave';follower.poseT=3;}await wait(450);const c=document.createElement('canvas');c.width=720;c.height=470;const q=c.getContext('2d'),s=.75;q.imageSmoothingQuality='high';q.scale(s,s);q.translate(-(clamp(me.x,480,room.w-480)-480),-86);paintRoom(q,s);let url;try{url=c.toDataURL('image/jpeg',.82);}catch{toast('The camera jammed. Please try again.','相機卡住了，再試一次。');return;}flash=1;if(follower){const w=WHERE2(k);remember(follower.name,'photo',`our photo ${k==='booth'?'in the photo booth':'in '+w.en}`,`我們在${w.zh}拍的照片`,0,2);}{const d=S.mission&&MISSIONS[S.mission.id];keep(k,url,d?.kind==='photo'?d.title:'');if(d?.kind==='photo'&&(d.at?d.at===k:k!=='bay'))S.mission.got=true;}need('fun',8);save();hud();await wait(700);album();};
G.local=async()=>{const who=room.stand[0][0],L=(CITIES[room.id]||BAY).local;const a=await ask(who,L[0][0],L[0][1],[...L.slice(1).map(x=>[x[0],x[1]]),['Bye for now!','先這樣，掰掰！']]);if(a<L.length-1){await ask(who,L[a+1][2],L[a+1][3],undefined,'laugh');need('social',6);}};
/* ---- library and record shop ---- */
G.mystery=()=>sheet('Short mysteries','讀完找出真相',b=>{b.classList.add('menu');for(const k of CASES)b.append(button(k.title,k.zh+(S.read[k.id]?'（已破案）':''),()=>openCase(k),'main'));if(SITE)for(const [h,en,zh] of [['../open-knowledge.html','Today’s paper','今天的報紙：點開就讀，也能點字查詞'],['../open-knowledge.html#books','Whole books','整本的小說和教科書'],['../#/reading','The big library','星際圖書館：各樓層和妳匯入的書']]){const a=document.createElement('a');a.className='main link';a.href=h;a.target='_top';a.append(el('b','',en),el('span','',zh));a.onclick=e=>{sheet.close();let site=null;try{site=FRAMED&&window.parent.ecuPaper;}catch{/* framed by another site */}if(site&&h.includes('open-knowledge')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();site.open(new URL(a.href).hash);}};b.append(a);}});
function openCase(k){sheet(k.title,k.zh,b=>{b.classList.add('case');k.text.forEach((en,i)=>{const p=wordy(el('p','en'),en,k.title);const z=document.createElement('p');z.className='zh';z.textContent=k.tz[i];b.append(p,z);});
 const w=document.createElement('p');w.className='words';w.textContent=k.words.map(x=>x.join(' ')).join('　');b.append(w);const h=document.createElement('h3');h.textContent=k.q;const hz=document.createElement('span');hz.className='zh';hz.textContent=k.qz;h.append(hz);b.append(h);const row=document.createElement('div');row.className='choices';b.append(row);
 k.a.forEach(([en,zh],i)=>row.append(button(en,zh,e=>{const ok=i===k.ok,btn=e.currentTarget;btn.classList.add(ok?'yes':'no');if(!ok){feel('wow');btn.disabled=true;return;}row.querySelectorAll('button').forEach(x=>x.disabled=true);const y=document.createElement('p');y.className='en why';y.textContent='Correct! '+k.why[0];const yz=document.createElement('p');yz.className='zh';yz.textContent=k.why[1];b.append(y,yz,button('Close the case','結案',()=>{sheet.close();pose('cheer',2);},'main'));y.scrollIntoView({block:'nearest'});feel('happy');need('fun',S.read[k.id]?4:18);S.read[k.id]=true;save();}))); });}
G.warm=()=>{feel('happy',5);need('energy',6);need('fun',3);toast('Toasty. The rain can stay outside.','好暖和。雨就留在外面吧。');};
G.librarian=async()=>{const i=await ask('librarian','Good afternoon, dear. Something with a body in it, or something without?','午安，親愛的。想看有命案的，還是沒有的？',[['Something with a mystery, please.','請給我推理的。'],['Is there anywhere quiet to sit?','有安靜的地方可以坐嗎？'],['I’m only sheltering from the rain.','我只是來躲雨的。']]);if(i===0){await ask('librarian','Third shelf by the ladder. The clue is always in the weather.','梯子旁第三層。線索總是藏在天氣裡。');G.mystery();}else await ask('librarian',i===1?'The green sofa, dear. It eats people. Nobody ever gets up again.':'Then shelter properly, by the fire. That’s what libraries are for.',i===1?'那張綠沙發，親愛的。它會吃人，坐下去就沒人想起來。':'那就到壁爐邊好好躲。圖書館就是做這個用的。',undefined,'laugh');need('social',4);};
/* Real recordings from the study site's own player, the island's three tunes, and whatever she has brought in herself. */
// Only writes a text that changed: Safari drops a tap when the words under the finger are replaced, even by the same words.
const write=(e,t)=>{if(e.textContent!==t)e.textContent=t;};
let shelf='all',find='';
G.listen=()=>{let tick2=0;sheet('Records',room?.id==='records'?'戴上耳機，選一張':'選一張來放',b=>{b.classList.add('menu','deck');b.append(el('p','zhalways','正在準備唱片……'));
  R.open().then(()=>{if(b.className.includes('deck')&&!$('#sheet').hidden)deck(b);}).catch(()=>{b.textContent='';b.append(el('p','zhalways','唱片載入失敗，請檢查網路後再打開一次。'));});
  tick2=setInterval(()=>b.now?.(),500);},()=>{clearInterval(tick2);R.stopSample();});};
let picked=''; // the record she chose keeps its green frame, playing or paused
function deck(b){b.textContent='';const top=el('div','now'),name=el('b'),by=el('span','zhalways'),err=el('p','zhalways bad'),src=document.createElement('a'),row=el('div','row'),play=button('Play','播放',()=>{if(R.playing())R.pause();else R.play(R.state().track.id);b.now();}),nxt=button('Next','下一首',()=>{R.next();b.now();});
 src.target='_blank';src.rel='noopener';err.setAttribute('role','status');row.append(play,nxt);if(R.volumeFixed())row.append(el('span','zhalways','音量請用裝置旁邊的按鍵'));else{const v=document.createElement('input');v.type='range';v.min=0;v.max=1;v.step=.05;v.value=R.state().volume;v.setAttribute('aria-label','音量');v.oninput=()=>R.volume(v.value);row.append(v);}
 // The same three switches as on the site: the order, the whole list again, this song again.
 const M=R.library(),ways=el('div','tabs ways'),how=el('small','zhalways'),way=(en,zh,on,tap)=>{const e=button(en,zh,()=>{tap(R.state());b.now();});e.on=on;ways.append(e);};how.setAttribute('role','status');
 way('🔀 Shuffle','隨機播放',s=>s.shuffle,s=>M.setShuffle(!s.shuffle));if(M.setLoop)way('🔁 Loop','循環播放',s=>s.loop&&!s.repeat,s=>M.setLoop(s.repeat||!s.loop));way('🔂 Repeat one','單曲重播',s=>s.repeat,s=>M.setRepeat(!s.repeat));
 const sleeve=document.createElement('img'),made=el('small','zhalways');const art=el('div','art'),vinyl=el('span','vinyl'),spot=document.createElement('img');spot.alt='';vinyl.append(spot);art.append(vinyl,sleeve);sleeve.className='sleeve';sleeve.alt='';top.append(art,name,by,row,ways,how,err,src,made);const tabs=el('div','tabs'),q=document.createElement('input'),list=el('ul','kept');q.type='text';q.placeholder='Search 找歌名或作曲家';q.setAttribute('aria-label','搜尋唱片');q.value=find;q.oninput=()=>{find=q.value;fillList();};
 b.now=()=>{const t=R.state().track,on=R.state().playing;write(name,t.title);write(by,`${t.composer}${t.performer?'　'+t.performer:''}`);write(play.firstChild,on?'Pause':'Play');write(play.lastChild,on?'暫停':'播放');for(const e of ways.children)e.setAttribute('aria-pressed',!!e.on(R.state()));write(how,R.state().mode||'');write(err,R.external()?'外部音樂模式開著，站內音樂先暫停。到網站手機的音樂 App 可以關閉。':R.state().error||'');err.hidden=!err.textContent;src.hidden=!t.sourceUrl;if(t.sourceUrl){src.href=t.sourceUrl;write(src,'Source 來源：'+t.license);}
  made.hidden=!t.original;if(t.original)write(made,R.label(t)+'　'+t.license);art.classList.toggle('turning',on);const u=R.cover(t);for(const i of [sleeve,spot])if(i.src!==u)i.src=u;
  if(on)picked=t.id;list.querySelectorAll('[data-id]').forEach(e=>{const me=e.dataset.id===picked;e.classList.toggle('on',me);e.firstChild.setAttribute('aria-current',me);});b.own?.update();};
 /* At the counter: hear a little of it, then decide. */
 const counter=(t,buy)=>{const box=el('div','buy'),img=document.createElement('img'),text=el('p','',`Would you like “${t.title}”? It’s £5.`),zh=el('p','zhalways',`先試聽最熱鬧的 ${t.sample||30} 秒，再決定要不要買。`),row=el('div','row'),done=()=>{R.stopSample();box.remove();buy.setAttribute('aria-expanded',false);},hear=button('Preview',`試聽 ${t.sample||30} 秒`,()=>{if(R.sampling()===t.id)return R.stopSample(),show();if(R.external())return toast('External music is on.','外部音樂模式開著，請先到網站手機的音樂 App 關閉。');R.sample(t,bad=>{show();if(bad)toast('The preview would not play. Try again.','試聽放不出來，請再按一次。');});show();b.now();},'sample'),show=()=>{const on=R.sampling()===t.id;write(hear.firstChild,on?'Stop':'Preview');write(hear.lastChild,on?'停止試聽':`試聽 ${t.sample||30} 秒`);};
  img.src=R.cover(t);img.alt='';row.append(hear,button('Buy it · £5','買回家',()=>{if(!pay(5,'A record: '+t.title,'買唱片'))return;R.stopSample();S.discs.push(t.id);save();toast('It’s yours. It will be on the shelf at home.','買到了，家裡的唱片架也有。');fillList();},'yes'),button('Not today','先不要',done,'no'));box.append(img,text,zh,row);return box;};
 let own=null;const fillList=()=>{R.stopSample();own?.remove();own=null;const mine=shelf==='mine';q.hidden=list.hidden=mine;if(mine){own=el('div');list.after(own);b.own=mountMusicLibrary(own,{player:R.library(),play:(id,v)=>{R.play(id,v);feel('happy',6);if(!R.external())need('fun',3);b.now();hud();}});b.now();return;}b.own=null;list.textContent='';const h=R.hearts(),w=find.trim().toLowerCase(),hit=x=>!w||x.toLowerCase().includes(w);
  for(const t of R.tracks().filter(t=>(shelf==='hearts'?h.has(t.id):shelf==='bought'?S.discs.includes(t.id):shelf==='ours'?t.original:true)&&hit(t.title+' '+t.composer+' '+(t.mood||'')))){const li=el('li'),like=el('button','heart',h.has(t.id)?'♥':'♡'),play1=button(t.title,`${t.composer}${t.mood?'　'+t.mood:''}`,()=>{R.play(t.id);feel('happy',6);if(!R.external())need('fun',3);b.now();hud();},'song');li.dataset.id=t.id;like.type='button';like.setAttribute('aria-label','收藏 '+t.title);like.setAttribute('aria-pressed',h.has(t.id));like.onclick=()=>{R.heart(t.id);fillList();};li.append(play1,like);
   if(room?.id==='records'&&!t.file){const has=S.discs.includes(t.id),buy=button(has?'Owned':'£5',has?'已買':'買回家',()=>{const mine=li.querySelector('.buy');list.querySelector('.buy .no')?.click();if(!mine){li.append(counter(t,buy));buy.setAttribute('aria-expanded',true);li.querySelector('.buy').scrollIntoView({block:'nearest'});}});buy.disabled=has;li.append(buy);}list.append(li);}
  if(shelf==='ours'&&!w){const p=R.planned();if(p.length)list.append(el('li','zhalways soon',`還有 ${p.length} 首在計畫中，做好才會上架：${p.map(o=>o.title).join('、')}`));}
  if(!list.children.length)list.append(el('li','zhalways',shelf==='hearts'?'按 ♡ 收藏，和網站手機用的是同一份。':shelf==='bought'?'還沒買過唱片。到唱片行挑一張吧。':'找不到，換個字試試。'));b.now();};
 for(const [k,en,zh] of [['all','Shelves','全部'],['ours','ECU Originals','我們的原創'],['bought','My records','買過的'],['hearts','Hearts','收藏'],['mine','My music','匯入、分類、播放清單']]){const e=button(en,zh,()=>{shelf=k;tabs.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===e));fillList();});e.setAttribute('aria-pressed',shelf===k);tabs.append(e);}
 b.append(top,tabs,q,list,button('Radio & TV','電臺、Podcast、歌曲試聽、YouTube',()=>G.air(),'main'));if(SITE){const a=document.createElement('a');a.className='main link';a.href='../#/home/phone';a.target='_top';a.append(el('b','','More on the phone'),el('span','','Apple Music 官方播放器、多來源歌曲收藏'));a.onclick=()=>sheet.close();b.append(a);}
 fillList();const files=()=>R.tracks().filter(t=>t.file).length,had=files();setTimeout(()=>{if(shelf!=='mine'&&b.isConnected&&!$('#sheet').hidden&&b.className.includes('deck')&&files()!==had)fillList();},900);} // her own files take a moment to come out of storage
/* Radio, podcasts, song previews and the telly; and saying things aloud. */
const air=makeAirwaves({el,button,sheet,toast,hush:()=>{voice.hush();music.stop();R.pause();hud();},external:()=>R.external()||localStorage.getItem('ecu-external-music-v1')==='1',hour:()=>Math.floor(now()%1440/60),lines:(p,text)=>wordy(p,text,'電影')});
G.air=tab=>air.open(tab);
const voice=makeVoices({claim,duck:on=>R.duck(on),radio:()=>air.playing(),mode:()=>S.voice===1?1:R.external()||S.voice===2?2:0,quiet:()=>{R.stopSample();}});
const hushAll=()=>{voice.hush();music.stop();R.pause();air.stop();};
const booth=makeSpeaking({el,button,sheet,level,levelRow,S:()=>S,save,claim,quiet:hushAll,portrait:(n,w)=>{const c=document.createElement('canvas');c.width=w*2;c.height=Math.round(w*2.4);c.style.width=w+'px';face(c,n);return c;},cheer:n=>{feel('happy');need('fun',3);if(n&&HOMES[n])need('social',2);}});
G.speak=()=>booth.open();
/* ---- the bank ---- */
const purse={take:n=>{if(S.money<n)return false;book(S,-n,'To Harbour Bank','存進銀行或繳信用卡');return true;},give:n=>{book(S,n,'From Harbour Bank','從銀行領出');}};
const bank=makeBank({el,button,sheet,ask,toast,S:()=>S,save,hud,purse,level,hasWord,keepWord:w=>{S.words.push({...w,d:Date.now()});if(S.words.length>300)S.words.shift();save();},cheer:()=>{feel('happy');need('fun',3);}});
G.teller=()=>bank.teller();G.adviser=()=>bank.adviser();G.bank=tab=>bank.open(tab);
G.vault=()=>{feel('wow');toast('Forty centimetres of steel. Don’t even ask.','四十公分厚的鋼門。想都別想。');};
G.shareBoard=()=>Object.keys(B.FIRMS).filter(k=>k!=='index').map(k=>{const d=change(S.bank,k);return [B.FIRMS[k][0],B.pounds(B.price(S.bank,k)),Math.abs(d)<.05?'–':(d>0?'▲ ':'▼ ')+Math.abs(d).toFixed(1)+'%'];});
function bankDay(){B.advance(S.bank,day(cal(now())),purse,(en,zh)=>{B.note(S.bank,en,zh);if(!busy())toast(en,zh);},S.time.mode==='real');}
G.piano=()=>{hushAll();sheet('The old piano','點琴鍵彈彈看',b=>{b.classList.add('piano');const k=document.createElement('div');k.className='keys';for(const [n,l] of [[60,'C'],[62,'D'],[64,'E'],[65,'F'],[67,'G'],[69,'A'],[71,'B'],[72,'C']]){const e=document.createElement('button');e.type='button';e.textContent=l;e.setAttribute('aria-label','note '+l);e.onpointerdown=()=>music.key(n);e.onclick=ev=>{if(!ev.detail)music.key(n);};k.append(e);}const p=document.createElement('p');p.textContent='Try this: E D C D E E E';b.append(k,p);need('fun',5);});};
// What the shopkeeper puts on for each mood: the user's own songs.
const MOODS=[['windsor-morning','calm and elegant','平靜優雅的','Then you want “Windsor Morning”. Strings and piano, like early light. Have a listen. No rush.','那妳要聽《Windsor Morning》。弦樂和鋼琴，像清晨的光。聽聽看，不急。'],['coffee-before-nine','upbeat and jazzy','輕快、爵士的','“Coffee Before Nine”, then. A jazz trio for the first cup of the day. Have a listen.','那就《Coffee Before Nine》。配今天第一杯咖啡的爵士三重奏。聽聽看。'],['the-midnight-library','quiet, for reading','安靜、適合讀書的','“The Midnight Library”. Soft and slow. Good company for a book.','《The Midnight Library》。輕輕的、慢慢的，很適合陪妳看書。']];
G.vinyl=async()=>{const i=await ask('vinyl','Afternoon. What sort of mood are we in?','午安。今天是什麼心情？',[...MOODS.map(m=>[`Something ${m[1]}.`,m[2]]),['Has anything new come in?','有新到的唱片嗎？'],['Could I look through the shelves?','我可以自己翻翻看嗎？']]);if(i===MOODS.length){const j=await ask('vinyl','“A Rainy Afternoon in London”, fresh this week. Mellow café jazz. No real quartet, mind. A computer made it, and the sleeve says so.','《A Rainy Afternoon in London》，這週剛到，很放鬆的咖啡館爵士。不過沒有真的四重奏，是電腦做的，封套上也寫了。',[['Put it on, please.','請放來聽。'],['Maybe later.','下次吧。']]);if(j)return;try{await R.open();}catch{toast('It won’t play just now.','現在放不出來，請檢查網路。');return;}R.play('ecu-a-rainy-afternoon-in-london');need('social',4);feel('happy',6);shelf='ours';G.listen();return;}if(i===MOODS.length+1){G.listen();return;}const [id,,,line,zh]=MOODS[i];await ask('vinyl',line,zh);try{await R.open();}catch{toast('It won’t play just now.','現在放不出來，請檢查網路。');return;}R.play('ecu-'+id);need('social',4);feel('happy',5);hud();};
/* ---- friends and errands ---- */
const errandOf=n=>Object.keys(MISSIONS).find(k=>MISSIONS[k].who===n);
const mark=f=>{const k=errandOf(f.name),m=S.mission;if(m){const d=MISSIONS[m.id];if(d.kind==='race')return f.name===d.to?'?':'';return d.who===f.name?(ready()?'?':''):'';}return k&&!S.done[k]?'!':'';};
function ready(){const m=S.mission;if(!m)return false;const d=MISSIONS[m.id];return d.kind==='bring'?S.hold===d.item:d.kind==='collect'||d.kind==='clues'?m.got.length===d.spots.length:d.kind==='chase'?m.n>=3:d.kind==='wear'?d.wear.includes(S.fit):d.kind==='photo'?!!m.got:false;}
function startErrand(k){const d=MISSIONS[k];S.mission={id:k};if(d.kind==='collect'||d.kind==='clues')S.mission.got=[];if(d.kind==='race')S.mission.left=d.time;if(d.kind==='chase'){S.mission.n=0;owl.i=0;[owl.x,owl.y]=OWL[0];}if(d.kind==='race')hold(d.to);save();hud();title(d.title,d.zh);toast(...d.todo);}
async function finish(f){const d=MISSIONS[S.mission.id],k=S.mission.id;if(d.kind==='clues'){let i;const s=d.suspects;while(!s[i=await ask('Susie',...d.q,s)][2])await ask('Susie',...d.no,undefined,'sad');}
 if(d.kind==='bring')S.hold=null;S.mission=null;if(d.kind==='race')unhold(d.to);S.done[k]=(S.done[k]||0)+1;if(k==='dress')S.ticket=S.ticket??0;closer(d.who,5);remember(d.who,'errand',`the “${d.title}” errand`,`「${d.zh}」那次`,2);await ask(f.name,d.end[0],d.end[1],[[`Any time!  +£${d.pay}`,`不客氣！ +£${d.pay}`]],'happy');earn(d.pay,`Errand for ${f.name}`,`幫 ${f.name} 跑腿`);need('social',10);need('fun',10);feel('laugh');title('Errand done!','任務完成！');save();hud();}
/* A friend looks back at something the two of them really did. */
async function recall(f){const n=f.name,x=memories(n),hurt=x.findLast(m=>m.k==='missed'),m=hurt&&x.at(-1)===hurt?hurt:pick(x.filter(m=>m.k!=='missed').slice(-8))||hurt,l=(m.k==='missed'?LET_DOWN:RECALL[n]).map((t,i)=>t.replaceAll('{x}',[m.en,m.zh][i])).map((t,i)=>i?t:t[0].toUpperCase()+t.slice(1));
 const i=await ask(n,...l,m.k==='missed'?[['I’m sorry. I should have told you.','對不起，我應該先跟你說的。'],['Can we try again soon?','我們再約一次好嗎？']]:[['Me too. Let’s do it again.','我也是，我們再來一次吧。'],['You remember everything!','你什麼都記得！'],['Thank you for being there.','謝謝你陪我。']],m.k==='missed'?'sad':'happy');
 if(m.k==='missed'){S.memo.splice(S.memo.indexOf(m),1);grow2(n,'trust',1);await ask(n,i?'I’d like that. Pick a day.':'Thank you for saying so. It’s all right.',i?'好啊，妳挑一天。':'謝謝妳這樣說，沒關係了。',undefined,'happy');}else{grow2(n,i===2?'trust':'fun',1);need('social',6);feel('happy');}save();}
/* Where this friend really was with someone else, today or yesterday. */
function seenLately(n){const m=now(),d=day(m),h=hour(),l=[...meetups(d).filter(x=>x.until<=h),...(d?meetups(d-1):[])];return l.map(x=>({x,today:meetups(d).includes(x),o:x.s.a===n?x.s.b:x.s.b===n?x.s.a:null})).find(x=>x.o)||null;}
async function gossip(f){const {x,today:t,o}=seenLately(f.name),w=WHERE[x.place];await ask(f.name,`I was ${w[0]} with ${o} ${t?'this evening':'last night'}. We talked about ${x.s.about}.`,`${t?'今天傍晚':'昨天晚上'}我和 ${o} ${w[1]}，聊了${x.s.aboutZh}。`,[['That sounds fun.','聽起來很好玩。'],[`How is ${o}?`,`${o} 還好嗎？`]]).then(i=>i?ask(f.name,`Same as ever. ${o} was asking about you, too.`,`老樣子。${o} 也有問起妳。`,undefined,'happy'):null);need('social',4);}
/* ---- friends talking to each other ---- */
let duo=null,quiet=6;
const present=()=>room?(room.house?[]:guests):folk.filter(f=>!f.where&&Math.hypot(f.x-me.x,f.y-me.y)<620);
function chatting(dt){if(duo){if(busy())return;const here=present();if(!here.includes(duo.a)||!here.includes(duo.b)){duo=null;quiet=8;return;}duo.a.rest=duo.b.rest=5;if(!room){duo.a.path=[];duo.b.path=[];}
  if((duo.t-=dt)>0)return;const l=duo.s.lines[duo.i++];if(!l){const k=pair(duo.s.a,duo.s.b),d=day(now());if(S.heard[k]!==d){S.heard[k]=d;S.pals[k]=Math.min(20,(S.pals[k]||0)+1);save();}duo=null;quiet=40;return;}
  const [f,o]=l[0]===duo.a.name?[duo.a,duo.b]:[duo.b,duo.a];if(!f.seat)f.dir=Math.sign(o.x-f.x)||1;if(!o.seat)o.dir=Math.sign(f.x-o.x)||-1;o.sayT=0;remark(f,[l[1],l[2]]);f.sayT=duo.t=Math.max(3.4,l[1].length*.075);return;}
 if((quiet-=dt)>0||busy()||film||edit||S.mission&&MISSIONS[S.mission.id].kind==='race')return;quiet=3;const here=present().filter(f=>f!==follower&&!f.path?.length),l=SCENES.map(s=>({s,a:here.find(f=>f.name===s.a),b:here.find(f=>f.name===s.b)})).filter(x=>x.a&&x.b&&(room||Math.hypot(x.a.x-x.b.x,x.a.y-x.b.y)<260)&&Math.abs(x.a.x-me.x)<620&&S.heard[pair(x.s.a,x.s.b)+'@']!==day(now()));
 if(!l.length)return;const x=pick(l);S.heard[pair(x.s.a,x.s.b)+'@']=day(now());duo={...x,i:0,t:.2};if(!room&&Math.abs(x.a.x-x.b.x)>90){const by=f=>Math.hypot(f.x-me.x,f.y-me.y)<130,[stay,go]=by(x.b)?[x.b,x.a]:[x.a,x.b],y=stay.y,to=stay.x+Math.sign(go.x-stay.x)*78; // the one beside her stays put: she may be about to tap
  if(!by(go)&&!blocked(to,y)&&!onRoad(to,y)){go.path=[];go.x=to;go.y=y;}}}
async function joinIn(){const {s,a,b}=duo;duo=null;quiet=40;const last=s.lines.at(-1),i=await ask(last[0],last[1],last[2],[...s.sides.map(x=>[x[0],x[1]]),['I’m staying out of this!','這個我不介入！']]);if(i===s.sides.length){await ask(s.b,'Wise. Very wise.','明智，非常明智。',undefined,'laugh');need('fun',4);return;}
 const x=s.sides[i],other=x[2]===s.a?s.b:s.a;await ask(x[3],x[4],x[5],undefined,'laugh');closer(x[2],2);closer(other,1);grow2(x[2],'trust',1);for(const n of [s.a,s.b])remember(n,'chat',`talking about ${s.about} with you and ${n===s.a?s.b:s.a}`,`跟妳和 ${n===s.a?s.b:s.a} 聊${s.aboutZh}`,0,1);S.pals[pair(s.a,s.b)]=Math.min(20,(S.pals[pair(s.a,s.b)]||0)+1);need('social',10);need('fun',8);feel('laugh');for(const f of [a,b])if(!f.seat){f.pose='wave';f.poseT=1.5;}save();}
/* ---- everyone at a glance ---- */
function friendsSheet(){sheet('Friends','朋友和你們一起做過的事',b=>{b.classList.add('friends');const e2=n=>Object.entries(S.pals).filter(([k,v])=>v>0&&k.split('|').includes(n)).sort((a,c)=>c[1]-a[1]).slice(0,3).map(([k])=>k.split('|').find(x=>x!==n));
 for(const n of Object.keys(HOMES).sort((a,c)=>bond(c)-bond(a))){const d=el('details'),h=el('summary'),w=el('div'),r=rel(n),t=TRUST[step(r.trust)],u=FUN[step(r.fun)],p=WHERE[plan(n,now()).place];w.append(el('strong','',n+' '),el('span','bond','♥'.repeat(hearts(n))+'♡'.repeat(5-hearts(n))),el('p','',r.trust<0?'You let them down. A kept promise will help.':`${t[0]}. ${u[0]}.`),el('p','zh',r.trust<0?'妳讓對方失望了，守約一次就會好轉。':`${t[1]}・${u[1]}`));h.append(portrait(n,64),w);d.append(h);
  d.append(el('p','',`Right now: ${follower?.name===n?'with you':p[0]}.`),el('p','zh',`現在：${follower?.name===n?'跟妳在一起':p[1]}`));const c=e2(n);if(c.length)d.append(el('p','',`Often with ${c.join(', ')}.`),el('p','zh',`常和 ${c.join('、')} 在一起`));
  const ul=el('ul');for(const m of memories(n).filter(m=>m.k!=='missed').slice(-6).reverse()){const li=el('li','',m.en[0].toUpperCase()+m.en.slice(1));li.append(el('small','zhalways',`${K.short(m.d)}　${m.zh}`));ul.append(li);}d.append(ul.children.length?ul:el('p','zhalways','還沒有一起做過的事。約出來走走、送喜歡的東西，或一起拍照都算。'));b.append(d);}});}
/* A chat with a friend, at the level she picked, answered from the list or in her own words. */
async function chatter(f){const n=f.name,p=f===follower?null:here(),more=upNext(n,box(n),p,S.time.mode,now());if(more)return goOn(n,more);
 const list=[...VOICE[n].talks,...TALKS.filter(e=>e.n===n)],i=(S.talked[n]||0)%list.length,e=levelled(n,i,list[i],level());S.talked[n]=i+1;
 const c=await ask(n,e.t,e.z,e.choices.map(c=>[c.t,c.z]),'smile',{type:true,first:level()==='stretch'});
 if(typeof c==='number'){const r=e.choices[c];await ask(n,r.r,r.rz,undefined,'happy');closer(n,r.delta);need('social',6+r.delta*3);feel(r.delta>1?'laugh':'happy');}
 else{const easy=levelled(n,i,list[i],'easy');await ownWords(n,c.text,e,list[i].choices.map((x,j)=>[x.t,easy.choices[j].t]));}
 save();}
/* The place she is standing in, by the name the messages use. */
const here=()=>room?(room.id==='hall'?'cinema':room.id):null;
/* Something begun on the phone, carried on face to face. */
async function goOn(n,e){e.close();save();const c=await ask(n,e.t,e.z,e.choices.map(c=>[c.t,c.z]),'smile',{type:true,first:level()==='stretch'});
 if(typeof c==='number'){const r=e.choices[c];await ask(n,r.r,r.rz,undefined,'happy');closer(n,1);need('social',9);feel('laugh');}
 else await ownWords(n,c.text,e,e.choices.map(x=>[x.t]),fix=>Number.isInteger(e.c)?follow(n,fix,[{en:TEXTS[n].chat[e.c][0][0]}]):null);
 save();}
/* An answer she typed: the closest written one, else something on the same subject, else a reply to the kind of thing she said. */
async function ownWords(n,text,e,options,near=()=>null){const found=check(text),r=e.choices[closest(found.fix,options)],kind=r?'':kindAfter(found.fix,e.t),l=r?[r.r,r.rz]:(['crisis','rude','low'].includes(kind)?null:near(found.fix))??inTurn(n,kind,S.said??={});
  await ask(n,...l,undefined,['rude','low','crisis'].includes(kind)?'sad':'happy',S.life?{}:{note:slipNote(text,found)});if(kind!=='rude'){closer(n,r?Math.max(1,r.delta):1);need('social',8);}if(!['low','crisis'].includes(kind))feel(kind==='rude'?'wow':'happy');}
async function talk(f){stop();if(f.x!==me.x){me.dir=f.x>me.x?1:-1;f.dir=-me.dir;}f.path=[];f.rest=4;const m=S.mission,k=errandOf(f.name);
 if(m&&((MISSIONS[m.id].kind==='race'&&f.name===MISSIONS[m.id].to)||(MISSIONS[m.id].who===f.name&&ready())))return finish(f);
 const V=VOICE[f.name],opts=[],add=(en,zh,fn)=>opts.push([en,zh,fn]),pj=S.fit==='pyjamas'&&!me.apron;
 if(!m&&k){add(S.done[k]?'Need any more help?':'You look like you need something.',S.done[k]?'還需要幫忙嗎？':'看起來有事要找人幫忙？',async()=>{const d=MISSIONS[k];if(!await ask(f.name,...d.ask,[[`I’m on it.  (+£${d.pay})`,'交給我。'],['Not right now, sorry.','抱歉，現在不行。']]))startErrand(k);});}
 if(S.hold&&!me.busy&&!(m&&MISSIONS[m.id].item===S.hold)){const it=S.hold;add('This is for you.','這個給你。',async()=>{const love=V.fav.includes(it),big=birthday(f.name);S.hold=null;closer(f.name,(love?4:1)*(big?2:1));{const row=Object.values(SHOPS).flatMap(x=>x.menu).find(x=>x[0]===it);if(love&&row)remember(f.name,'gift',`the ${row[1].toLowerCase()} you gave me`,`妳送我的${row[2]}`,1);}need('social',love?14:7);f.mood='happy';if(!f.seat){f.pose='wave';f.poseT=2;}feel(love?'love':'happy');save();hud();await ask(f.name,...(PRESENTS.includes(it)?THANKS[f.name]:love?V.gift:V.meh),undefined,'happy');});}
 add('What’s new?','最近怎麼樣？',()=>chatter(f));
 if(memories(f.name).length)add('Do you remember…?','你還記得……嗎？',()=>recall(f));if(seenLately(f.name))add('Who have you seen lately?','你最近跟誰見面了？',()=>gossip(f));
 if(room?.id!=='hall')add(follower===f?'I’ll go on alone from here.':'Fancy hanging out?',follower===f?'接下來我自己走。':'要不要一起逛？',async()=>{if(follower===f){await ask(f.name,...V.bye);release();}else if(V.nope&&pj)await ask(f.name,...V.nope);else{await ask(f.name,...V.follow,undefined,'happy');await join(f.name,f.guest?f:null);need('social',5);}});
 add('Just saying hi. Bye!','只是打個招呼，掰！',()=>{if(!f.seat){f.pose='wave';f.poseT=2;}pose('wave',2);bubble(f,V.wave);voice.say(f.name,V.wave);});
 const p=here(),came=hello?.f===f?hello.l:null,expected=f.guest&&p&&reason(box(f.name),p,S.time.mode,now());if(came)hello=null;
 const i=await ask(f.name,...(came||(pj?V.pj:expected&&!f.greeted&&atLine(f.name,p)||pick(greetings(hearts(f.name)>0&&Math.random()<.6?V.warm:V.hi,p||f.place)))),opts);if(expected&&!came)f.greeted=true;await opts[i][2]();}
const OWL=[[830,1290],[2360,1220],[1500,560]],owl={x:0,y:0,i:0,fx:0,fy:0,u:1};
function errandTick(dt){const m=S.mission;if(!m)return;const d=MISSIONS[m.id];
 if(d.kind==='race'&&!busy()){m.left-=dt;if(m.left<=0){S.mission=null;unhold(d.to);save();hud();feel('sad');toast('Too late! Ask Hermione for another try.','來不及了！可以再找 Hermione 試一次。');}}
 if(room)return;
 if(d.spots)d.spots.forEach(([x,y],i)=>{if(!m.got.includes(i)&&Math.hypot(me.x-x,me.y-y)<44&&!busy()){m.got.push(i);save();if(d.kind==='clues')ask('Chloe',...d.clues[i],undefined,'wow').then(()=>{if(ready())toast('Three clues! Go and tell Susie.','三個線索都有了，去告訴 Susie。');});else{toast(`Shell ${m.got.length} of ${d.spots.length}`,`第 ${m.got.length} 個貝殼`);feel('happy',2);if(ready())toast('That’s all six. Back to Percy!','六個都齊了，回去找 Percy！');}hud();}});
 if(d.kind==='chase'){if(owl.u<1)owl.u=Math.min(1,owl.u+dt/1.6);else if(m.n<3){[owl.x,owl.y]=OWL[m.n];if(Math.hypot(me.x-owl.x,me.y-owl.y)<120){m.n++;save();owl.fx=owl.x;owl.fy=owl.y;if(m.n<3){[owl.x,owl.y]=OWL[m.n];owl.u=0;toast('She flew off! Follow the arrow.','牠飛走了！跟著箭頭走。');}else toast('Got her! Take her back to Harry.','抓到了！帶回去給 Harry。');feel('wow');hud();}}}}
const at=n=>{const f=friend(n);return INDOOR.includes(f.where)?gate(f.where):f.where?{x:HOMES[n][0],y:HOMES[n][1]}:f;}; // where to point for a friend
function target(){const m=S.mission;if(!m)return S.meet?gate(S.meet.place):null;const d=MISSIONS[m.id];if(d.kind==='race')return at(d.to);if(ready())return at(d.who);if(d.cook)return place(canCook(d.cook,S.larder)?'home':'market');if(d.kind==='bring')return place(d.from);if(d.spots){let b=null,q=1e9;d.spots.forEach(([x,y],i)=>{const h=Math.hypot(x-me.x,y-me.y);if(!m.got.includes(i)&&h<q){q=h;b={x,y};}});return b;}if(d.kind==='chase')return owl;if(d.kind==='wear')return place(S.outfits.some(o=>d.wear.includes(o))?'home':'boutique');if(d.kind==='photo')return place(d.from||'airport');return null;}
/* ---- what is close enough to use ---- */
function around(){const out=[];if(busy())return out;if(edit)return editing();const add=(d,en,zh,fn,k)=>out.push({d,en,zh,fn,k:k||en});
 if(me.seat&&room?.id==='school'&&!me.busy)add(-1,'Start the lesson','開始上課',()=>G.lessons());if(me.seat||me.bed){add(0,'Get up','站起來',()=>{stand();hud();});if(S.hold&&!me.busy){
 const drink=['tea','coffee','espresso','cocoa','icedlatte','bubble','lassi','lemonade'].includes(S.hold);
 add(1,drink?'Drink':'Eat',drink?'喝掉':'吃掉',eat);
 }else if(me.seat&&!me.busy&&!me.seat.back&&!me.seat.hall&&!film){
 const reading=me.pose==='reading';
 add(1,reading?'Close the book':'Read a little',reading?'闔上書':'讀一小段',()=>{
   if(reading){pose('stand',0);return;}
   pose('reading',14);
   toast(...pick([
    ['The last train had gone, but a light still shone in the ticket office.','末班車已經離站，售票處卻還亮著燈。'],
    ['A folded note fell out as I turned the page.','我翻頁時，一張摺好的紙條掉了出來。'],
    ['Someone had underlined my name in a book I had never seen.','一本我從沒見過的書裡，有人在我的名字底下畫了線。'],
    ['By the time I reached the pier, the fog had lifted.','等我走到碼頭，霧已經散了。']
   ]),null,9000);
 });
 }return out.sort((a,b)=>a.d-b.d);}
 if(room){for(const it of room.items){if(!it.acts&&!it.go)continue;const d=Math.abs(it.x-me.x);if(d<it.w/2+(it.id==='row'?0:34)){if(it.go)add(d,it.label,it.name,()=>it.go());else for(const a of it.acts)add(d,a[0],a[1],()=>a[2](it),it.id+a[0]);}}
  for(const f of [...guests,follower].filter(Boolean)){const d=Math.hypot(f.x-me.x,(f.y-me.y)*.5);if(d<90)add(d,`Talk to ${f.name}`,`和 ${f.name} 說話`,()=>talk(f));}}
 else{if(ride){add(0,'Park the scooter','停車',()=>{ride.x=me.x+30;ride.y=me.y;if(blocked(ride.x,ride.y))ride.x=me.x;ride=null;hud();});}
  for(const b of BUILDINGS)if(!b.house){const d=Math.hypot(me.x-doorX(b),me.y-b.y-26);if(d<200)img(P[b.id].img);if(d<78)add(d,`Go into ${b.id==='home'?'your home':(/^(Willow|Off|Food|Aster|Apple)/.test(b.en)?'':'the ')+b.en}`,`進${b.zh.replace(/（.*/,'')}`,()=>G.enter(b.id));}
  for(const f of outside()){const d=Math.hypot(f.x-me.x,f.y-me.y);if(d<(f===follower?50:84))add(d+(f===follower?60:0),`Talk to ${f.name}`,`和 ${f.name} 說話`,()=>talk(f));}
  if(!ride){for(const s of scooters){const d=Math.hypot(s.x-me.x,s.y-me.y);if(d<74)add(d,'Ride the scooter','騎機車',()=>{ride=s;stop();me.x=s.x;me.y=s.y;hud();});}
   for(const o of THINGS)if(o.seat){const d=Math.hypot(o.x-me.x,o.y-me.y);if(d<76)add(d+10,'Sit down','坐下',()=>{const off=o.kind==='sunbed'?-54:-27;G.sit({seats:[{x:o.x+off,y:o.y+9},{x:o.x-off,y:o.y+9}]});});}else if(o.kind==='kiosk'){if(Math.hypot(o.x-me.x,o.y-me.y)<100)add(30,'Buy an ice cream','買冰淇淋',()=>G.shop('icecream'));}else if(o.kind==='fountain'&&Math.hypot(o.x-me.x,(o.y-me.y)*1.5)<175)add(60,'Make a wish  £1','投幣許願',()=>{if(pay(1,'A wish in the fountain','噴水池許願')){feel('love');pose('peace',2);need('fun',6);toast('I wish for one more scone.','我希望再來一顆司康。');}});}}
 if(S.hold&&!me.busy&&!ride)add(200,'Eat it now','現在吃',eat);
 if(duo&&Math.min(Math.abs(duo.a.x-me.x),Math.abs(duo.b.x-me.x))<300)add(45,'Join in','加入他們的對話',joinIn);
 if(room?.id==='records'&&R.playing())add(150,'Stop the music','停止播放',()=>{R.pause();hud();});
 if((room?.id==='records'||room?.house)&&air.playing())add(150,'Turn off the radio','關掉聲音',()=>{air.stop();hud();});
 if(room?.house)return [...inReach(out,3),{en:'Decorate',zh:'佈置家裡',k:'decorate',fn:()=>{stop();edit={sel:null,x:me.x};hud();toast('Drag things to move them.','用手指拖曳家具就能搬。');}}];
 return inReach(out,4);}
// The nearest few. In a crowd, eating what she holds and stopping the music keep their places, or she could be stuck with them.
const KEEP=['Eat it now','Stop the music','Turn off the radio'];
function inReach(all,n){all.sort((a,b)=>a.d-b.d);const must=all.filter(o=>KEEP.includes(o.k)),near=all.filter(o=>!must.includes(o)).slice(0,n-must.length);return [...near,...must].sort((a,b)=>a.d-b.d);}
/* The list waits while a finger is on it: a button that is rebuilt mid-tap never gets its click. */
let nearKey='',pressing=false;$('#acts').addEventListener('pointerdown',()=>{pressing=true;});for(const e of ['pointerup','pointercancel','blur'])addEventListener(e,()=>setTimeout(()=>{pressing=false;}));
function actions(){near=around();const k=near.map(n=>n.k+n.en).join('|')+S.zh;if(k===nearKey||pressing)return;nearKey=k;const e=$('#acts');e.innerHTML='';for(const n of near)e.append(button(n.en,n.zh,()=>{n.fn();nearKey='~';},'act'));}
/* ---- HUD ---- */
function hud(){write($('#money b'),`£${S.money}`);for(const k in S.need){const e=$(`#n-${k} i`);e.style.width=S.need[k]+'%';e.dataset.low=S.need[k]<25;}
 const h=$('#hold');h.hidden=!S.hold;if(S.hold&&h.dataset.k!==S.hold){h.dataset.k=S.hold;const q=h.querySelector('canvas').getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,96,96);const [sh,n]=bit(S.hold),k=S.hold,go=()=>{if(h.dataset.k===k)icon(q,sh,n,4,4,88,88);};img(sh).ok?go():img(sh).ready.then(go);}if(!S.hold)h.dataset.k='';
 const m=S.mission,e=$('#task');e.hidden=!m&&!S.meet;if(!m&&S.meet){const b=place(S.meet.place)||P[S.meet.place];e.querySelector('b').textContent=`Meet ${S.meet.n}`;e.querySelector('.en').textContent=`${b.en}, before ${two(S.meet.until%24)}:00`;e.querySelector('.zh').textContent=`${two(S.meet.until%24)}:00 前到${b.zh.replace(/（.*/,'')}找 ${S.meet.n}。`;}if(m){const d=MISSIONS[m.id];e.querySelector('b').textContent=d.title;let en=d.todo[0],zh=d.todo[1];if(ready()&&d.kind!=='race'){en=`Go back to ${d.who}.`;const w=WHERE[friend(d.who).where];zh=`回去找 ${d.who}。${w?`（現在${w[1]}）`:''}`;}else if(d.spots)en=`${d.todo[0]}  ${m.got.length}/${d.spots.length}`;e.querySelector('.en').textContent=en;e.querySelector('.zh').textContent=zh;}
 document.body.classList.toggle('zh',S.zh);$('#zh').setAttribute('aria-pressed',S.zh);write($('#zh span'),S.zh?'中文 開':'中文 關');document.body.classList.toggle('inside',!!room);document.body.classList.toggle('flying',!!fly);document.body.classList.toggle('decorating',!!edit);nearKey='~';badge();showClock();hand.refresh();}
let titleT;function title(en,zh){const e=$('#title');e.querySelector('b').textContent=en;e.querySelector('span').textContent=zh;e.classList.add('on');clearTimeout(titleT);titleT=setTimeout(()=>e.classList.remove('on'),2100);}
function cover(){const e=$('#cover');e.classList.remove('go');void e.offsetWidth;e.classList.add('go');}
function map(){if(room?.abroad){toast('The island map works on the island.','回到島上才能看島的地圖。');return;}if(room){toast('Step outside to use the map.','先走出門，才能用地圖。');return;}
 sheet('Island map','點地點就走過去，或花 £3 搭計程車',b=>{b.classList.add('map');const w=document.createElement('div');w.className='chart';const c=document.createElement('canvas');c.width=1200;c.height=900;minimap(c.getContext('2d'),1200,900);w.append(c);
  const hold=el('div','chartbox'),tools=el('div','zoomers');let z=1;const zoomTo=(v,cx=hold.clientWidth/2,cy=hold.clientHeight/2)=>{const old=z;z=clamp(v,1,3);const px=(hold.scrollLeft+cx)/old,py=(hold.scrollTop+cy)/old;w.style.width=z*100+'%';hold.scrollLeft=px*z-cx;hold.scrollTop=py*z-cy;less.disabled=z<=1;more.disabled=z>=3;};
  const less=button('−','縮小',()=>zoomTo(z/1.5)),more=button('+','放大',()=>zoomTo(z*1.5));less.disabled=true;less.setAttribute('aria-label','縮小地圖');more.setAttribute('aria-label','放大地圖');tools.append(less,more);
  const two2=new Map();let from=null;const gap=()=>{const [a,c]=[...two2.values()];return Math.hypot(a.clientX-c.clientX,a.clientY-c.clientY);};
  hold.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;two2.set(e.pointerId,e);if(two2.size===2)from={d:gap(),z};});hold.addEventListener('pointermove',e=>{if(!two2.has(e.pointerId))return;two2.set(e.pointerId,e);if(from&&two2.size===2){const r=hold.getBoundingClientRect(),[a,c]=[...two2.values()];zoomTo(from.z*gap()/Math.max(20,from.d),(a.clientX+c.clientX)/2-r.left,(a.clientY+c.clientY)/2-r.top);}});for(const n of ['pointerup','pointercancel','pointerleave'])hold.addEventListener(n,e=>{two2.delete(e.pointerId);if(two2.size<2)from=null;});
  hold.append(w);const side=el('div','side');side.append(hold,tools);b.append(side);setTimeout(()=>{hold.scrollLeft=me.x/W*w.offsetWidth-hold.clientWidth/2;});const list=document.createElement('div');list.className='go';b.append(list);
  const pin=(x,y,cls,label)=>{const e=document.createElement(cls==='pin'?'button':'i');e.className=cls;e.style.left=x/W*100+'%';e.style.top=y/H*100+'%';if(label)e.textContent=label;w.append(e);return e;};
  const choose=p=>{list.innerHTML='';const h=document.createElement('h3');h.textContent=p.en;const s=document.createElement('span');s.className='zh';s.textContent=p.zh;h.append(s);list.append(h,button('Walk there','走過去',()=>{sheet.close();goTo(doorX(p),p.y+34);},'main'),button('Take a taxi  £3','搭計程車',()=>{if(!pay(3,'Taxi','計程車')){sheet.close();return;}sheet.close();ride=null;me.x=doorX(p);me.y=p.y+34;cam.x=me.x;cam.y=me.y;if(follower){follower.x=me.x-40;follower.y=me.y;}cover();hud();}));};
  for(const p of [...BUILDINGS.filter(b=>!b.house),{en:'Fountain Park',zh:'噴水公園',x:1600,y:1420},{en:'South Beach',zh:'南邊沙灘',x:1000,y:1910},{en:'The Pier',zh:'碼頭',x:1600,y:2180}]){const e=pin(p.x,p.y+(['records','food','airport','cafe','library'].includes(p.id)?90:p.h?-p.h*(p.id==='station'?1.15:.6):0),'pin',p.en);e.type='button';if(p.color)e.style.setProperty('--c',p.color);e.onclick=()=>choose(p);}
  for(const f of folk)if(mark(f)){const q=at(f.name);pin(q.x,q.y,'bang',mark(f));}pin(me.x,me.y,'me');const p=document.createElement('p');p.className='zhalways';p.textContent='「!」是有事找妳的朋友，「?」是可以交任務的人。';list.append(p);const ul=document.createElement('p');ul.className='zhalways who';ul.innerHTML='<b>現在大家在哪裡</b>';for(const f of folk){const l=document.createElement('span');l.textContent=`${f.name}：${f===follower?'跟妳在一起':(WHERE[f.where||(f.goal?'street':f.place)]||WHERE.street)[1]}`;ul.append(l);}list.append(ul);});}
function emote(){const e=$('#emote');e.hidden=!e.hidden;if(e.hidden||e.childElementCount)return;const moods=document.createElement('div'),poses=document.createElement('div');for(const m of FACES){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',m);const c=document.createElement('canvas');c.width=c.height=128;face(c,'Chloe',m);b.append(c);b.onclick=()=>{feel(m,8);react(m);};moods.append(b);}
 for(const [p,en,zh] of [['wave','Wave','揮手'],['dance','Dance','跳舞'],['cheer','Cheer','歡呼'],['gasp','Gasp','倒抽一口氣']])poses.append(button(en,zh,()=>{if(me.seat)stand();stop();pose(p,p==='dance'?6:2.5);if(p==='dance')need('fun',3);react(p);}));e.append(moods,poses);}
const HEAR={cheer:'dance',gasp:'wow',happy:'laugh',sleepy:'sad'};
function react(k){let told=false;const l=room?[...guests,follower].filter(Boolean):outside(),w=HEAR[k]||k;for(const f of l)if(Math.hypot(f.x-me.x,f.y-me.y)<240){const s=VOICE[f.name][w];if(!s)continue;if((w==='wave'||w==='dance')&&!f.seat){f.pose=w;f.poseT=3;}bubble(f,s);if(!told&&!busy()){told=true;voice.say(f.name,s);}}}
/* ---- a friend's day ---- */
const PARK=[[1420,1300],[1780,1300],[1480,1490],[1720,1490],[1390,1400],[1810,1400]],kept=new Set();
const spot=(n,p)=>{const i=folk.findIndex(f=>f.name===n);return p==='park'?PARK[i%6]:p==='beach'?[720+i*180,1965]:p==='pier'?[1580+i%2*40,2170+i%3*45]:HOMES[n];};
const door=p=>{const b=gate(p);return [doorX(b),b.y+34];};
/* Send everybody where their timetable says. snap: time has jumped, so they are simply there. */
function settle(snap){let moved=false;for(const f of folk){if(f===follower||kept.has(f.name))continue;const p=plan(f.name,now()).place;if(p===f.place&&!snap)continue;if(p===f.place&&snap&&(f.where===p||!f.goal&&!f.where))continue;moved=true;const inside=INDOOR.includes(p),away=inside||p==='bed'||p==='home',to=inside?door(p):spot(f.name,p);
  if(f.where&&!snap){[f.x,f.y]=INDOOR.includes(f.where)?door(f.where):HOMES[f.name];}
  f.place=p;f.where=null;f.seat=null;f.path=[];[f.hx,f.hy]=to;
  if(snap){[f.x,f.y]=to;f.where=away?p:null;f.goal=null;}else{f.goal=away?p:null;f.path=route(f.x,f.y,...to);if(!f.path.length)[f.x,f.y]=to;}}
 if(moved){syncGuests();meeting();hud();}}
/* hold: a friend waits outside their usual place, for an errand that needs them there. */
function hold(n){kept.add(n);const f=friend(n);if(f===follower)follower=null;f.where=f.goal=null;f.place='';f.path=[];[f.x,f.y]=[f.hx,f.hy]=HOMES[n];}
function unhold(n){kept.delete(n);friend(n).place='';}
if(S.mission&&MISSIONS[S.mission.id]?.kind==='race')hold(MISSIONS[S.mission.id].to);
function release(){const f=follower;if(!f)return;follower=null;f.seat=null;f.place='';f.path=[];f.rest=1;if(room){const id=room.abroad&&room.id!=='bay'?null:room.id==='hall'?'cinema':room.id;if(id&&!room.house){f.where=id;[f.x,f.y]=door(id);}else[f.x,f.y]=HOMES[f.name];}settle();}
async function join(n,g){release();const f=friend(n);if(g)guests=guests.filter(o=>o!==g);f.where=f.goal=null;f.path=[];f.seat=null;f.pose='stand';if(room){f.x=g?g.x:room.start[0];f.y=clamp(g?g.y:room.start[1],room.lo,room.hi);}else if(Math.hypot(f.x-me.x,f.y-me.y)>420||!g){if(Math.hypot(f.x-me.x,f.y-me.y)>420){f.x=me.x-260;f.y=me.y;for(const [a,b] of [[-260,0],[260,0],[0,90],[-60,0],[0,0]])if(!blocked(me.x+a,me.y+b)){f.x=me.x+a;f.y=me.y+b;break;}}}follower=f;hud();}
/* ---- time ---- */
const nextAt=h=>{const m=now(),d=day(m)*1440+h*60;return d>m?d:d+1440;};
function showClock(){const c=room&&K.CITY[room.id]?room:null,m=c?cityTime(c.id):now(),w=c?[c.en,c.zh]:WEEK[weekday(m)];$('#time').classList.toggle('away',!!c);write($('#time b'),clock(m));write($('#time span'),c?(S.zh?w[1]:w[0]):S.zh?w[1]:w[0].slice(0,3));write($('#time small'),K.short(c?m:cal(m)));}
let minute=-1;function dayTick(dt){if(S.time.mode==='story'&&!busy())S.time.min+=dt;const m=Math.floor(now());if(m===minute)return;minute=m;showClock();newDay();bankDay();settle();const n=mailTick();if(n&&!busy())notice(lastFrom);if(S.meet&&m>=S.meet.until*60){missed();hud();}}
/* Jump ahead in story time. Every message that would have come in between is still delivered. */
function skipTo(m){if(S.time.mode!=='story'||m<=S.time.min)return 0;const gone=m-S.time.min;S.time.min=m;bankDay();if(S.meet&&m>=S.meet.until*60){missed();}const n=mailTick();need('food',-Math.min(25,gone/40));settle(true);minute=Math.floor(m);save();hud();return n;}
function missed(){const {n:who,place:w}=S.meet;S.meet=null;post(who,TEXTS[who].no);remember(who,'missed',WHERE[w]?.[0]||'to meet me',WHERE[w]?.[1]||'找我',-2);}
/* A new date: a day worth noticing, or a birthday she wrote down. Said once. */
function newDay(){const m=cal(now()),d=K.iso(m);if(S.greeted===d||hour()<7)return;S.greeted=d;const x=K.special(m),near=[...folk].sort((a,b)=>bond(b.name)-bond(a.name)).map(f=>f.name);
 if(x){post(near[0],[x[4],x[5]],{id:'day'+d});if(!busy())toast(`Today is ${x[2]}.`,`今天是${x[3]}，${near[0]} 傳了訊息給妳。`,()=>hand.open(()=>chat(near[0])));}
 for(const n in S.birthdays){if(!birthday(n))continue;if(n==='Chloe'){for(const f of near.slice(0,3))post(f,['Happy birthday, Chloe! Hope it’s a lovely one.','生日快樂，Chloe！希望妳今天過得很開心。'],{id:'bday'+f+d});if(!busy())toast('Happy birthday!','生日快樂！朋友傳訊息來了，點這裡看。',()=>hand.open(inbox));}else if(!busy())toast(`It’s ${n}’s birthday today. A present would be nice.`,`今天是 ${n} 的生日，送個禮物吧。`);}save();}
const birthday=n=>!!S.birthdays[n]&&K.coming(cal(now()),{[n]:S.birthdays[n]},0).some(x=>x.who===n);
function timeSheet(){const m=now(),story=S.time.mode==='story',w=WEEK[weekday(m)],at=cal(m);sheet(`${w[0]}, ${K.dateEn(at)}`,`${K.dateZh(at)} ${w[1]} ${clock(m)}　`+(story?`故事時間第 ${day(m)+1} 天，離開網頁或對話時會停住`:'真實時間，離開也會繼續走'),b=>{b.classList.add('menu','time');
 const go=(en,zh,to)=>b.append(button(en,zh,()=>{sheet.close();cover();const n=skipTo(to);title(clock(now()),WEEK[weekday(now())][1]);if(n===1)notice(lastFrom);else if(n)toast(`${n} new messages while you waited.`,`這段時間收到 ${n} 則訊息，點這裡打開手機。`,()=>hand.open(inbox));},'main'));
 const clocks=el('div','clocks');for(const k in K.CITY){const c=cityTime(k),e=el('div'),d=day(c)-day(at);e.append(el('b','',clock(c)),el('strong','',CITIES[k].en),el('span','zhalways',CITIES[k].zh+(d>0?'　隔天':d<0?'　前一天':'')));clocks.append(e);}b.append(clocks);
 if(story){go('Wait an hour','過一小時',m+60);if(hourOf(m)<12)go('Wait until lunchtime','等到中午 12 點',nextAt(12));if(hourOf(m)<18)go('Wait until the evening','等到傍晚 6 點',nextAt(18));go('Sleep until morning','睡到早上 8 點',nextAt(8));}
 b.append(button('Calendar','行事曆：學期、節日和生日',()=>calendarSheet()));
 const jump=()=>{for(const q of S.queue.splice(0))post(q.n,q.t);S.meet=null;},done=()=>{S.bank.day=day(cal(now()));S.mail[S.time.mode]=now();settle(true);minute=-1;save();sheet.close();cover();hud();};
 if(story){const f=el('form','setdate'),d=document.createElement('input'),h=document.createElement('input'),k=el('button','','Go to this day');d.type='date';d.min='2024-01-01';d.max='2049-12-31';d.required=true;d.value=K.iso(at);d.setAttribute('aria-label','日期');h.type='time';h.required=true;h.value=two(Math.floor(hourOf(m)))+':'+two(Math.floor(m%60));h.setAttribute('aria-label','時間');k.type='submit';k.append(el('span','zh',' 換到這一天'));f.append(d,h,k);
  f.onsubmit=e=>{e.preventDefault();const [y,mo,dd]=d.value.split('-').map(Number),[hh,mm]=h.value.split(':').map(Number),want=K.dayNo(y,mo,dd);if(!Number.isFinite(want)||want<0||!Number.isFinite(hh))return;jump();let to=day(m)+((want%7-day(m)%7)+7)%7;if(to*1440+hh*60+mm<m)to+=7;S.time.min=to*1440+hh*60+mm;S.time.base=want-to;done();title(K.dateEn(cal(now())),K.dateZh(cal(now())));};b.append(f);}
 b.append(button(story?'Follow real time instead':'Go back to story time',story?'改成跟著現實時間走，朋友的作息也會跟著':'回到故事時間，可以自己快轉',()=>{jump();S.time.mode=story?'real':'story';done();}));
 const z=el('label','zone','小島的時區　'),q=document.createElement('select');for(const k in K.ZONES){const o=el('option','',`${K.ZONES[k][0]} ${K.ZONES[k][1]}`);o.value=k;q.append(o);}q.value=K.ZONES[S.zone]?S.zone:'device';q.onchange=()=>{jump();S.zone=q.value;S.bank.day=day(cal(now()));S.mail[S.time.mode]=now();settle(true);minute=-1;save();timeSheet();};z.append(q);b.append(z);
 b.append(el('p','zhalways','朋友會照自己的作息上學、上班、吃飯和睡覺，學校放假就過假日的作息。各城市的時間會自動算夏令時間。'));});}
function calendarSheet(){const at=cal(now()),t=K.term(at);sheet('Calendar',K.dateZh(at)+'　'+(t?t[5]:'學校放假中'),b=>{b.classList.add('menu','time');const ul=el('ul','kept');
 for(const x of [...(S.meet?[{at,en:`Meet ${S.meet.n}`,zh:`和 ${S.meet.n} 有約，${WHERE[S.meet.place]?.[1]||''}`}]:[]),...K.coming(at,S.birthdays)]){const li=el('li'),w=el('div');w.append(el('strong','',x.en),el('span','zhalways',x.zh));li.append(el('b','',K.short(x.at)),w);ul.append(li);}b.append(el('h3','','Coming up'),ul);
 b.append(el('h3','','Birthdays'),el('p','zhalways','朋友的生日由妳決定。當天會提醒妳，送禮物特別有心；妳自己的生日，朋友會傳訊息來。'));const f=el('form','setdate'),who=document.createElement('select'),d=document.createElement('input'),k=el('button','','Save');who.setAttribute('aria-label','誰的生日');for(const n of ['Chloe',...Object.keys(HOMES)]){const o=el('option','',n==='Chloe'?'Me 我自己':n);o.value=n;who.append(o);}d.type='date';d.required=true;d.setAttribute('aria-label','生日');k.type='submit';f.append(who,d,k);
 f.onsubmit=e=>{e.preventDefault();if(!/^\d{4}-\d\d-\d\d$/.test(d.value))return;S.birthdays[who.value]=d.value.slice(5);S.greeted='';save();calendarSheet();};b.append(f);const l=el('ul','kept');for(const n in S.birthdays){const li=el('li'),w=el('div'),[mo,dd]=S.birthdays[n].split('-').map(Number);w.append(el('strong','',n==='Chloe'?'Me':n),el('span','zhalways',`${mo}月${dd}日`));li.append(w,button('Remove','移除',()=>{delete S.birthdays[n];save();calendarSheet();}));l.append(li);}b.append(l,button('← Clock','回時間',()=>timeSheet(),'back'));});}
/* ---- messages ---- */
let lastFrom='',thread=null;
/* The banner for a new message. A tap takes the phone out and opens that conversation. */
const notice=(n,zh='傳訊息給妳，點這裡看')=>toast(`New message from ${n}.`,`${n} ${zh}。`,()=>hand.open(()=>chat(n)));
const box=n=>S.inbox[n]||(S.inbox[n]=[]),unread=n=>box(n).filter(m=>!m.me&&!m.read).length,allUnread=()=>folk.reduce((a,f)=>a+unread(f.name),0);
function badge(){const n=allUnread(),e=$('#phone i');write(e,String(n));e.hidden=!n;}
const stamp=m=>`${WEEK[weekday(m)][0].slice(0,3)} ${K.short(cal(m))} ${clock(m)}`;
function post(n,[en,zh],more={}){const l=box(n);if(more.id&&l.some(x=>x.id===more.id))return false;l.push({en,zh,at:stamp(more.when??now()),i:S.count=(S.count||0)+1,t:more.when??now(),mode:S.time.mode,...more});if(l.length>150)l.splice(0,l.length-150);lastFrom=n;for(const x of l)if(x.me)x.seen=true;if(thread===n){l.at(-1).read=true;chat(n);}badge();save();return true;}
/* Deliver everything due since the last look, up to three days back. Returns how many arrived. */
function mailTick(){const mode=S.time.mode,m=now(),last=Math.max(S.mail[mode]??m,m-4320);let n=0;
 for(let h=Math.floor(last/60);h<=Math.floor(m/60);h++){const a=arriving(h);if(!a||a.at<=last||a.at>m||follower?.name===a.n||(room&&guests.some(g=>g.name===a.n)))continue;if(a.ask==='chat'&&box(a.n).findLast(m=>m.ask==='chat')?.c===a.c){const c=otherChat(a.n,a.c,a.at);if(c!==a.c){a.c=c;[a.en,a.zh]=TEXTS[a.n].chat[c][0];}}if(post(a.n,[a.en,a.zh],{id:mode+a.id,ask:a.ask,c:a.c,place:a.place,until:a.until,mode,when:a.at}))n++;}
 S.mail[mode]=m;for(const q of [...S.queue])if(q.at<=m){S.queue.splice(S.queue.indexOf(q),1);if(post(q.n,q.t,q.more||{}))n++;}return n;}
const wake=n=>{let m=(Math.floor(now()/60)+1)*60;while(plan(n,m).place==='bed')m+=60;return m+7;};
/* Your line goes out; the answer comes a moment later, or in the morning if they are asleep. */
function send(n,mine,t,awake=false,more=null){box(n).push({me:true,en:mine[0],zh:mine[1],at:stamp(now()),i:S.count=(S.count||0)+1,t:now(),...mine[2]});const asleep=!awake&&follower?.name!==n&&plan(n,now()).place==='bed';S.queue.push({n,t:asleep?TEXTS[n].late:t,more:asleep?null:more,at:asleep?wake(n):now()});save();chat(n);if(!asleep)setTimeout(()=>{const l=mailTick();if(l&&!thread&&!busy())notice(n,'回訊息了，點這裡看');},900);return !asleep;}
const portrait=(n,w=52)=>{const c=document.createElement('canvas');c.width=w*2;c.height=w*2;c.style.width=c.style.height=w+'px';face(c,n);return c;};
/* What the phone knows and what is on it. The pages are the island's own, so nothing here is only for show. */
const tuned=()=>{const r=R.state()||site2()?.ecuMusic?.musicState?.(),a=site2()?.ecuAir?.state?.();return r?.playing&&r.track?{title:r.track.title,open:()=>G.listen()}:a?.playing&&a.now?{title:a.now.title,open:()=>G.air()}:null;},site2=()=>{try{return FRAMED&&window.parent.document?window.parent:window;}catch{return window;}};
const hand=makeHandset({el,sheet:(...a)=>sheet(...a,hangUp),close:()=>sheet.close(),facts:()=>{const m=now();return {time:clock(m),date:S.zh?K.dateZh(cal(m)):K.dateEn(cal(m)),energy:S.need.energy,unread:allUnread(),playing:tuned()};},
 letter:()=>{const n=newestFirst(folk.map(f=>f.name).filter(n=>unread(n)),box)[0],m=n&&box(n).findLast(m=>!m.me);return m?{small:'New message',en:n+': '+m.en,zh:m.zh,go:()=>chat(n)}:null;},
 today:()=>{const m=S.mission&&MISSIONS[S.mission.id];if(S.meet)return {small:'Today',en:`Meet ${S.meet.n} before ${two(S.meet.until%24)}:00`,zh:`和 ${S.meet.n} 有約，${WHERE[S.meet.place]?.[1]||''}`,go:()=>calendarSheet()};if(m)return {small:'To do',en:m.title,zh:m.todo[1],go:()=>chatOr(m.who)};const x=K.coming(cal(now()),S.birthdays)[0];return x&&{small:K.short(x.at),en:x.en,zh:x.zh,go:()=>calendarSheet()};},
 apps:()=>[['friends','Friends','朋友',()=>friendsSheet()],['calendar','Calendar','行事曆',()=>calendarSheet()],['clock','Clock','時鐘',()=>timeSheet()],['radio','Radio & TV','電臺',()=>G.air()],['bank','Bank','銀行',()=>bank.open()],['wallet','Wallet','收支',()=>moneyBook()],['diary','Diary','日記',()=>G.diary()],['words','English','單字',()=>englishSheet()],
  ...(S.life?[]:[['speaking','Speaking','口說',()=>G.speak()],['school','Lessons','短課',()=>G.lessons()]]),['settings','Settings','設定',()=>viewSheet()],...(SITE&&!S.life?[['study','Review','網站複習',()=>{sheet.close();window.open('../#/review','_top');}]]:[]),
  ['messages','Messages','訊息',()=>inbox(),1],['music','Music','音樂',()=>G.listen(),1],['photos','Photos','明信片',()=>album(),1],['map','Map','地圖',()=>map(),1]]});
const chatOr=n=>folk.some(f=>f.name===n)?chat(n):inbox();
function inbox(){thread=null;sheet('Messages','朋友傳來的訊息',b=>{b.classList.add('phone');const l=newestFirst(folk.map(f=>f.name),box);
 for(const n of l){const e=document.createElement('button');e.type='button';e.className='contact';const m=box(n).at(-1),w=document.createElement('div'),h=document.createElement('b'),s=document.createElement('span');h.textContent=n;s.textContent=m?(m.me?'You: ':'')+m.en:'Say hello';w.append(h,s);e.append(portrait(n),w);if(m?.at)e.append(el('small','',m.at));const u=unread(n);if(u){const i=document.createElement('i');i.textContent=u;e.append(i);}e.onclick=()=>chat(n);b.append(e);}},hangUp);}
function chat(n){thread=null;const T=TEXTS[n];sheet(n,'',b=>{hand.backTo(inbox);if(hand.out)$('#sheet h2').prepend(portrait(n,34));b.classList.add('chat');const list=document.createElement('div');list.className='msgs';for(const m of box(n)){m.read=true;const e=document.createElement('div');e.className=m.me?'msg mine':'msg';const p=m.me?el('p','',m.en):wordy(el('p'),m.en,n);const z=document.createElement('p');z.className='zh';z.textContent=m.zh;const s=document.createElement('small');s.textContent=m.at+(m.me?(m.seen?'  已讀':'  已送達'):'');const ear=voice.button(m.me?'Chloe':n,m.en);if(ear)s.append(ear);e.append(p,z,s);if(m.why&&!S.life)e.append(slipNote(m.en,m));list.append(e);}
  const old=firstMessages(n);if(old.length){const d=document.createElement('details'),y=document.createElement('summary');d.className='earlier';y.textContent=`Earlier messages　原本地圖的訊息（${old.length}）`;d.append(y);for(const h of old)for(const x of h.lines){const e=document.createElement('div'),p=document.createElement('p'),z=document.createElement('p'),s=document.createElement('small');e.className=x.n==='Chloe'?'msg mine':'msg';p.textContent=x.t||'';z.className='zh';z.textContent=x.z||'';s.textContent=(x.n===n||x.n==='Chloe'?'':x.n+'　')+`Day ${h.day} ${clock(h.minute||0)}`;e.append(p,z,s);d.append(e);}list.prepend(d);}
  if(!box(n).length&&!old.length){const p=document.createElement('p');p.className='empty';p.textContent='還沒有訊息，先傳一句吧。';list.append(p);}
  const row=document.createElement('div'),reply=hand.out?el('div','reply'):b;row.className='choices';if(hand.out){reply.append(row);b.append(list,reply);}else b.append(list,row);const lines=[],say=(en,zh,fn)=>{lines.push([en,fn]);row.append(button(en,zh,()=>fn([en,zh])));},waiting=S.queue.some(q=>q.n===n);
  if(waiting){const p=document.createElement('p');p.className='empty';p.textContent=plan(n,now()).place==='bed'&&follower?.name!==n?`${n} 睡著了，早上會回妳。`:`${n} 正在輸入……`;row.append(p);}
  else{const q=box(n).findLast(m=>!m.me&&m.ask&&!m.done);
   if(q?.ask==='chat')for(const [mine,theirs] of T.chat[q.c].slice(1))say(...mine,my=>{q.done=true;send(n,my,theirs);closer(n,1);need('social',4);});
   if(q?.ask==='inv'){if(q.mode===S.time.mode&&now()<q.until*60-10&&S.meet?.n!==n){say('On my way!','我馬上過去！',my=>{q.done=true;if(send(n,my,yesAt(n,q.place))){S.meet={n,place:q.place,until:q.until};meeting();}hud();});say('Sorry, I can’t make it today.','抱歉，今天沒辦法。',my=>{q.done=q.no=true;send(n,my,T.no);});}
    else if(S.meet?.n!==n)say('Sorry, I only just saw this!','抱歉，我現在才看到！',my=>{q.done=q.no=true;send(n,my,T.no);});}
   say('Where are you?','你在哪裡？',my=>{const w=plan(n,now()).place;const p=plan(n,now()),beside=follower?.name===n;send(n,[my[0],my[1],{...my[2],where:true}],beside?['Er… right next to you?','呃……就在妳旁邊？']:fill(T.here,n,now()),false,beside?null:{here:true,place:p.place,until:Math.floor(now()/1440)*24+p.until});if(w!=='bed')need('social',1);});
   if(follower?.name!==n&&!room?.abroad&&room?.id!=='hall')say('Can you come and find me?','可以來找我嗎？',my=>{const p=plan(n,now()).place,yes=!['school','bed'].includes(p)&&!kept.has(n)&&(hearts(n)>1||rel(n).trust>=6||dice('come',n,Math.floor(now()/60))>.3);if(send(n,my,yes?T.come:fill(T.busy,n,now()))&&yes)coming=n;});}
  if(!waiting)(hand.out?reply:row).append(typeRow(text=>{const found=check(text),i=closest(found.fix,lines.map(l=>[l[0]])),my=[text,'',S.life?{}:{fix:found.fix,why:found.why}];if(i>=0)lines[i][1](my);else{const kind=kindAfter(found.fix,box(n).findLast(m=>!m.me)?.en),bonus=['crisis','rude','askme'].includes(kind)?null:follow(n,found.fix,box(n))??extraReply(n,text,box(n));send(n,my,bonus??inTurn(n,kind,S.said??={}),kind==='crisis');if(kind!=='rude')need('social',2);}},'Write your own message'));
  if(!hand.out)row.append(button('← All messages','回訊息列表',()=>inbox(),'back'));
  const last=list.lastElementChild;setTimeout(()=>last&&last.scrollIntoView({block:'nearest'}),0);},hangUp);thread=n;badge();save();}
let coming=null;const hangUp=()=>{thread=null;if(!coming)return;const c=coming;coming=null;const g=guests.find(o=>o.name===c)||null;setTimeout(()=>join(c,g).then(()=>bubble(friend(c),VOICE[c].wave)),1000);};
/* She has walked in on a friend who told her where to find them, or who is waiting for her. What they say first belongs to those messages. */
let hello=null;
function meeting(){if(!room||room.house)return;const id=room.id,said=[];
 for(const g of guests){const r=reason(box(g.name),id,S.time.mode,now());if(!r||r.m.met)continue;r.m.met=r.m.done=true;said.push([g,r.how]);if(r.how!=='yes'||S.meet?.n!==g.name){closer(g.name,2);need('social',8);}g.mood='happy';}
 const m=S.meet,g=m?.place===id&&(guests.find(o=>o.name===m.n)||(follower?.name===m.n?follower:null));
 if(g){S.meet=null;closer(m.n,3);remember(m.n,'meet','the day we met '+(WHERE[m.place]?.[0]||'up'),`我們${WHERE[m.place]?.[1]||''}見面的那天`,2,1);need('social',12);need('fun',6);if(!said.some(x=>x[0]===g))said.unshift([g,'yes']);}
 if(!said.length)return;const [f,how]=said[0],l=f===follower?atLine(f.name,id)||VOICE[f.name].hi[0]:MEET[f.name][how],mine=hello={f,l};quiet=Math.max(quiet,25);save();hud();
 setTimeout(()=>{if(hello!==mine)return;hello=null;if(room?.id!==id||busy())return;if(!f.seat){f.pose='wave';f.poseT=2.5;f.dir=Math.sign(me.x-f.x)||f.dir;}remark(f,l);voice.say(f.name,l[0]);feel('happy');},1600);}
/* ---- Asterwick Academy ---- */
const COURSE={Grammar:['grammar','Grammar Academy','文法學院'],TOEIC:['toeic','TOEIC practice','多益練習'],IELTS:['ielts','IELTS practice','雅思練習'],Vocabulary:['vocab','Vocabulary','詞彙探索'],Speaking:['acting','Speaking studio','情緒口說'],Reading:['press','Press Lab','外刊閱讀']};
const classTime=()=>!weekend(now())&&!K.holiday(cal(now()))&&hour()>=9&&hour()<16;
const todays=()=>LESSONS[day(now())%LESSONS.length];
const course=k=>{const [v,en,zh]=COURSE[k],a=document.createElement('a');a.className='main link';a.href=`../#/${v}`;a.target='_top';a.innerHTML='<b></b><span></span>';a.firstChild.textContent=en;a.lastChild.textContent=zh+'（存檔會保留）';a.addEventListener('click',()=>sheet.close());return a;};
G.lessons=()=>sheet('On the board',classTime()?'今天的課，也可以挑別堂':'現在沒有老師上課，可以自己練習',b=>{b.classList.add('menu');if(S.miss.length)b.append(button(`Go over my mistakes (${S.miss.length})`,'再做一次答錯的題目',()=>{const list=S.miss.map(k=>{const [i,n]=k.split(':');return [lessonOf(i),+n];}).filter(([l,n])=>l?.qs[n]);quiz(null,shuffle(list).slice(0,8));}));
 if(!S.life)b.append(levelRow(()=>G.lessons()));const t=todays();for(const x of [t,...LESSONS.filter(l=>l!==t)]){const l=lessonAt(x,level()),r=S.school[l.id];b.append(button((x===t?'Today: ':'')+l.title,`${l.zh}・${l.tag}${r?`（最好 ${r.best}/4）`:''}`,()=>lesson(l),x===t?'main':''));}});
function lesson(l){sheet(l.title,l.zh,b=>{b.classList.add('case');const p=document.createElement('p'),z=document.createElement('p');p.className='en';z.className='zh';p.textContent=l.teach[0];z.textContent=l.teach[1];b.append(p,z,button('I’m ready. Four questions, please.','準備好了，來四題',()=>quiz(l,l.qs.map((_,i)=>[l,i])),'main'));});}
function quiz(l,list){let n=0,right=0;const step=()=>{if(n===list.length)return end();const [from,i]=list[n],x=from.qs[i],key=from.id+':'+i;
  sheet(l?l.title:'My mistakes',`第 ${n+1} 題，共 ${list.length} 題`,b=>{b.classList.add('case');const h=document.createElement('p');h.className='en';h.textContent=x.s;const row=document.createElement('div');row.className='choices';b.append(h,row);
   for(const a of shuffle([0,1,2]))row.append(button(x.a[a],'',e=>{const ok=a===x.ok;row.querySelectorAll('button').forEach(k=>{k.disabled=true;if(k.firstChild.textContent===x.a[x.ok])k.classList.add('yes');});if(!ok)e.currentTarget.classList.add('no');right+=ok;S.miss=S.miss.filter(k=>k!==key);if(!ok)S.miss.push(key);feel(ok?'happy':'wow',3);save();
     const y=document.createElement('p'),z=document.createElement('p');y.className='en why';y.textContent=(ok?'Correct. ':'Not quite. ')+x.why;z.className='zh';z.textContent=x.whyZh;const go=button(n+1<list.length?'Next question':'Finish',n+1<list.length?'下一題':'下課',()=>{n++;step();},'main');b.append(y,z,go);go.scrollIntoView({block:'nearest'});}));});};
 const end=()=>{if(l){const r=S.school[l.id]||{best:0,times:0};S.school[l.id]={best:Math.max(r.best,right),times:r.times+1};}need('fun',4);need('energy',-4);if(S.time.mode==='story')S.time.min+=30;save();hud();
  sheet(`${right} out of ${list.length}`,'小島的課堂紀錄',b=>{b.classList.add('menu');const p=document.createElement('p');p.className='en';p.textContent=right===list.length?'“Full marks. I shall tell everyone, quietly.”':right>=list.length/2?'“Good work. The ones you missed are the ones worth keeping.”':'“That’s what lessons are for. Shall we look at it again?”';const z=document.createElement('p');z.className='zh';z.textContent=right===list.length?'「全對。我會小聲告訴大家。」':right>=list.length/2?'「做得好。答錯的那幾題，才最值得記住。」':'「上課就是為了這個。要不要再看一次？」';b.append(p,z);if(right<list.length)b.append(button('Go over my mistakes','再做一次答錯的題目',()=>quiz(null,S.miss.slice(-8).map(k=>{const [i,q]=k.split(':');return [lessonOf(i),+q];}).filter(([l,q])=>l?.qs[q])),'main'));if(SITE&&l)b.append(course(l.tag));b.append(button('Pack up my things','收拾東西',()=>{sheet.close();pose('cheer',1.6);}));const t=document.createElement('p');t.className='zhalways';t.textContent='這裡的分數只屬於小島，不會算進網站的正式學習紀錄。';b.append(t);});};
 step();}
G.teacher=async()=>{if(!classTime()){const i=await ask('teacher',K.holiday(cal(now()))?'It’s the holidays, dear. The board is yours, if you’d like it.':weekend(now())?'It’s the weekend, dear. Even commas get a rest.':'Class is over for today, but the board is all yours.',K.holiday(cal(now()))?'學校放假了，親愛的。想用黑板的話就用吧。':weekend(now())?'今天是週末，親愛的。連逗號都放假。':'今天的課上完了，不過黑板借妳用。',[['Could I practise on my own?','我可以自己練習嗎？'],['See you next time!','下次見！']]);if(!i)G.lessons();return;}
 const t=todays(),i=await ask('teacher',`Good to see you, Chloe. Today it’s “${t.title}”. Take a seat?`,`很高興見到妳，Chloe。今天上「${t.zh}」。要入座嗎？`,[['Yes, I’m ready.','好，我準備好了。'],['What else do you teach?','您還教什麼？'],['I’m just saying hello.','我只是來打招呼。']]);if(i===0)lesson(lessonAt(t,level()));else if(i===1)G.lessons();else{await ask('teacher','Then hello to you too. Mind the globe on your way out.','那也跟妳問好。出去時小心地球儀。',undefined,'laugh');need('social',3);}};
G.courses=()=>sheet('Noticeboard',SITE?'網站裡的正式課程和練習':'學院公告',b=>{b.classList.add('menu');if(SITE)for(const k in COURSE)b.append(course(k));const p=document.createElement('p');p.className='zhalways';p.textContent=SITE?'這些頁面會用到妳原本的教材和學習紀錄。':'平日 9 點到 16 點有課。';b.append(p);});
/* ---- menu ---- */
/* ---- the book of payments: this island and the first map together ---- */
function moneyBook(){sheet('Money book','收支紀錄',b=>{b.classList.add('book');const l=S.ledger,when=d=>{const t=new Date(d);return `${t.getMonth()+1}/${t.getDate()} ${two(t.getHours())}:${two(t.getMinutes())}`;},line=(c,t)=>{const e=document.createElement(c);e.textContent=t;return e;},sum=f=>l.filter(x=>!x.open&&!x.moved&&f(x.n)).reduce((a,x)=>a+x.n,0);
 const top=document.createElement('p');top.className='total';top.append(line('b',`£${S.money}`),line('span',`收入 £${sum(n=>n>0)}　支出 £${-sum(n=>n<0)}`));b.append(top);if(S.bank.open)b.append(line('p',`銀行：存款 ${B.pounds(S.bank.pot)}，股票 ${B.pounds(B.worth(S.bank))}${S.bank.card?`，信用卡欠款 £${S.bank.card.owed}`:''}。刷卡的花費記在信用卡帳單。`)),b.lastChild.className='zhalways',b.append(button('Harbour Bank','打開銀行',()=>bank.open(),'main'));
 const ol=document.createElement('ol');for(const x of [...l].reverse()){const li=document.createElement('li'),w=document.createElement('div'),m=line('b',(x.open?'':x.n>0?'+':'−')+'£'+Math.abs(x.n));m.className=x.open?'':x.n>0?'in':'out';const z=line('span',x.zh);z.className='zhalways';w.append(line('strong',x.en),z,line('small',`${when(x.d)}　餘額 £${x.b}`));li.append(w,m);ol.append(li);}b.append(ol);});}
/* ---- how much English, and how ---- */
function englishSheet(){sheet('English','英文難度和學習方式',b=>{b.classList.add('menu','english');const again=()=>{save();hud();englishSheet();};
 b.append(levelRow(again),el('p','zhalways','難度會改變和十位朋友聊天、在店裡點東西、咖啡廳打工、學院的課，還有口說練習。任務、簡訊和看診維持原本的寫法。'));
 const life=button(S.life?'Pure life: on':'Pure life: off',S.life?'純生活模式開著：沒有查字標記、點餐問答和改錯提示。按一下關掉':'純生活模式：只想過日子的時候打開，不出題、不提醒學習',()=>{S.life=!S.life;again();});life.setAttribute('aria-pressed',S.life);b.append(life);
 b.append(el('h3','',`My words ${S.words.length}`));if(!S.words.length&&!S.slips.length)b.append(el('p','zhalways','對話裡有底線的字可以點，看意思再決定要不要收下。'));
 const ul=el('ul','kept');const line=(list,x,t,sub)=>{const li=el('li'),w=el('div'),k=button('Remove','移除',()=>{list.splice(list.indexOf(x),1);again();});w.append(el('strong','',t),el('span','zhalways',sub));li.append(w,k);ul.append(li);};
 for(const x of [...S.words].reverse())line(S.words,x,x.w,`${x.pos} ${x.zh}`);for(const x of [...S.slips].reverse())line(S.slips,x,x.fix,'原本寫：'+x.t);b.append(ul);
 if(SITE)b.append(el('p','zhalways','收下的字會進網站的「記憶寶庫」按間隔複習，改過的句子會進文法筆記。這裡移除只清掉小島的清單，網站收過的要在網站刪。'));if(SITE&&!S.life)b.append(course('Speaking'));});}
/* ---- how it looks ---- */
const look=()=>{document.documentElement.style.setProperty('--z',S.text||1);};look();
function viewSheet(){sheet('Display','文字大小、遠近、聲音和省電',b=>{b.classList.add('menu','english');const again=()=>{save();look();hud();viewSheet();},row=(t,l,k)=>{const g=el('div','three');b.append(el('h3','',t));for(const [en,zh,v] of l){const e=button(en,zh,()=>{S[k]=v;again();});e.setAttribute('aria-pressed',Math.abs((S[k]||0)-v)<.05);g.append(e);}b.append(g);};
 row('Text size',[['Normal','標準',1],['Large','大',1.2],['Extra large','特大',1.4]],'text');row('How close',[['Far','遠一點',.75],['Normal','標準',1],['Close','近一點',1.35]],'zoom');b.append(el('p','zhalways','在小島上用兩指或滑鼠滾輪也能拉近、拉遠。'));
 row('Friends’ voices',[['By themselves','自動說話',0],['When I tap 🔊','我按才說',1],['With my music','和別的音樂一起',2]],'voice');b.append(el('p','zhalways','朋友的聲音是 AI 語音，不是真人。「和別的音樂一起」是給手機正在放其他 App 音樂時用的：不會打斷音樂，但手機開靜音時會聽不到。'));
 const c=button(S.calm?'Save battery: on':'Save battery: off',S.calm?'省電開著，畫面比較不滑順。按一下關掉':'畫面更新少一半，手機比較不燙',()=>{S.calm=!S.calm;again();});c.setAttribute('aria-pressed',S.calm);b.append(el('h3','','Battery'),c);});}
function menu(){sheet('Menu','選單',b=>{b.classList.add('menu');const link=(h,en,zh,to=b)=>{const a=document.createElement('a');a.className='main link';a.href=h;a.target='_top';a.innerHTML='<b></b><span></span>';a.firstChild.textContent=en;a.lastChild.textContent=zh;a.addEventListener('click',()=>sheet.close());to.append(a);};if(SITE){if(!FRAMED)link('../#/home','Back to the study site','回學習網站');link('../#/review','Review my words','複習到期單字和錯題');b.append(button('The first English Island','原本英語島的手機、日記和地圖',()=>sheet('The first English Island','存檔都還在，隨時可以回去看',b=>{b.classList.add('menu');for(const [k,en,zh] of [['phone','Phone apps','手機：社群、訊息、音樂'],['diary','Diary','日記'],['calendar','Calendar','行事曆和聚會'],['homes','Friends’ homes','拜訪朋友家'],['career','Careers','職業和薪資'],['map','The first map','原本的地圖和每日劇情']])link('../#/home/'+k,en,zh,b);})));}
 b.append(button('English','難度、收下的字、純生活模式',()=>englishSheet()),button('Display','文字大小、遠近、聲音、省電',()=>viewSheet()),button('Money book','收支紀錄',()=>moneyBook()),button('Harbour Bank','存款、信用卡、股票（遊戲的錢）',()=>bank.open()),button('Friends','朋友、信任和一起的回憶',()=>friendsSheet()),button('Music','唱片和收藏，邊走邊聽',()=>G.listen()),button('Radio & TV','電臺、Podcast、歌曲試聽、YouTube',()=>G.air()),button('Say it aloud','跟讀和口說練習',()=>G.speak()),button('Clock','時間、日期和各城市時間',()=>timeSheet()),button('Start the island again','小島重新開始',()=>restart()));{const p=document.createElement('p');p.className='zhalways';p.textContent='鍵盤：WASD 或方向鍵走路，E、空白鍵或 Enter 做最近的事，Esc 關掉視窗。';b.append(p);}});}
function restart(){sheet('Start again?','會清掉錢、收支紀錄、好感度、衣服、訊息和明信片。收下的英文單字、生日和難度會留著。原本的地圖用同一份錢和好感度，也會重新開始。網站的學習紀錄不受影響。',b=>{b.classList.add('menu');b.append(button('Keep playing','繼續玩',()=>sheet.close(),'main'),...(S.album.length?[button('Back up my pictures first','先備份照片',()=>album())]:[]),button('Start again','重新開始',()=>{for(const a of S.album)photos.drop(a.id);kept.clear();{const {joined,zone:z,birthdays,level:lv,life,words,slips,text:ts,zoom:zm,calm}=S;S=fresh();S.bank=B.fresh();Object.assign(S,{zone:z,birthdays,level:lv,life,words,slips,text:ts,zoom:zm,calm});S.joined=joined||{d:Date.now(),cash:0};dated();book(S,0);}save();music.stop();air.off();follower=null;ride=null;room=null;film=null;guests=[];hall.clear();me.seat=me.bed=null;me.x=S.x;me.y=S.y;for(const f of folk)f.place='';settle(true);minute=-1;sheet.close();cover();hud();}));});}
/* ---- time passing ---- */
function hero(dt){
 if(me.moodT>0&&(me.moodT-=dt)<=0)me.mood='smile';if(me.moodT<=0){const n=S.need;me.mood=n.energy<20?'sleepy':n.food<20?'sad':'smile';}
 if(me.poseT>0&&(me.poseT-=dt)<=0)me.pose='stand';
 if(me.busy&&(me.busyT-=dt)<=0){me.busy='';me.after&&me.after();me.after=null;}
 if(me.bed){need('energy',dt*12);if((me.napT-=dt)<=0){stand();feel('happy');if(me.skip){const h=hour();skipTo(h>=21?nextAt(8):h<7?day(now())*1440+480:now()+120);}toast('That’s better. Good as new!',me.skip?`舒服多了！現在是 ${clock(now())}。`:'舒服多了，精神百倍！');}}
 if(edit){nudge(dt);return;}
 let dx=0,dy=0;if(!busy()&&!(me.busy&&!me.seat)){dx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);dy=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);if(stick&&(stick.dx||stick.dy)){dx=stick.dx;dy=stick.dy;}}
 const hand=dx||dy;if(hand){if(me.seat||me.bed){if(film)return;stand();hud();}me.path=[];me.then=null;if(me.pose!=='stand'&&!lock){me.pose='stand';me.poseT=0;}}
 else if(me.path.length&&!busy()){const [x,y]=me.path[0];dx=x-me.x;dy=y-me.y;if(Math.hypot(dx,dy)<(ride?14:7)){me.path.shift();if(!me.path.length){const f=me.then;me.then=null;if(f)f();}dx=dy=0;}}
 const L=Math.hypot(dx,dy),mag=hand?Math.min(1,L):1;me.moving=L>.05;
 if(me.moving){const px=me.x,py=me.y;dx/=L;dy/=L;const sp=(room?290:ride?390:185)*mag*(S.need.energy<12?.7:1)*dt;if(room){me.x=clamp(me.x+dx*sp,40,room.w-40);me.y=clamp(me.y+dy*sp*.6,room.lo,room.hi);}else{let ok=false;if(!blocked(me.x+dx*sp,me.y)){me.x+=dx*sp;ok=true;}if(!blocked(me.x,me.y+dy*sp*.92)){me.y+=dy*sp*.92;ok=true;}if(!ok&&me.path.length)me.path=[];}
  // Use the distance actually travelled, including wall slides and slow analogue input.
  const ax=me.x-px,ay=(me.y-py)/(room?.6:.92),travel=Math.hypot(ax,ay);
  me.moving=travel>0;
  if(me.moving){
   const height=466*(room?depth(me.y):.205);
   me.step+=travel/(height*.63);
   if(Math.abs(ax)>travel*.12)me.dir=Math.sign(ax);
   me.vert=Math.abs(ay)>Math.abs(ax)*1.3?Math.sign(ay):0;
  }}
 else if(!ride)me.vert=0;if(ride){ride.x=me.x;ride.y=me.y;}}
function others(dt){
 for(const f of [...folk,...guests]){if(f.sayT>0)f.sayT-=dt;if(f.poseT>0&&(f.poseT-=dt)<=0)f.pose='stand';if(f.moodT>0&&(f.moodT-=dt)<=0)f.mood='smile';}
 if(follower&&!follower.seat){const f=follower;f.vert=Math.abs(me.y-f.y)>Math.abs(me.x-f.x)*1.3?Math.sign(me.y-f.y):0;const gap=room?95:58,d=Math.hypot(me.x-f.x,me.y-f.y);f.moving=d>gap;if(f.moving){const sp=(room?285:ride?400:190)*dt;f.x+=(me.x-f.x)/d*sp;f.y+=(me.y-f.y)/d*sp;if(Math.abs(me.x-f.x)>4)f.dir=Math.sign(me.x-f.x);f.step+=dt*2.1;}}
 if(room)return;
 for(const f of folk){if(f===follower||f.where)continue;f.moving=false;if(f.path.length){const [x,y]=f.path[0],dx=x-f.x,dy=y-f.y,d=Math.hypot(dx,dy);if(Math.hypot(me.x-f.x,me.y-f.y)<62&&(f.wait=(f.wait||0)+dt)<2.5)continue;if(f.wait>2.5&&Math.hypot(me.x-f.x,me.y-f.y)>90)f.wait=0;if(d<6){f.path.shift();if(!f.path.length&&f.goal){f.where=f.goal;f.goal=null;}}else{const sp=70*dt;f.x+=dx/d*sp;f.y+=dy/d*sp;f.moving=true;f.vert=Math.abs(dy)>Math.abs(dx)*1.3?Math.sign(dy):0;f.step+=dt*1.4;if(Math.abs(dx)>3)f.dir=Math.sign(dx);}}
  else if(f.goal){f.where=f.goal;f.goal=null;}else if((f.rest-=dt)<0){f.rest=2+Math.random()*5;const far=Math.hypot(f.x-f.hx,f.y-f.hy)>190;for(let i=0;i<6;i++){const x=f.hx+(Math.random()*2-1)*(far?10:130),y=f.hy+(Math.random()*2-1)*(far?10:46);let ok=true;const n=Math.ceil(Math.hypot(x-f.x,y-f.y)/14);for(let k=1;k<=n&&ok;k++){const a=f.x+(x-f.x)*k/n,b=f.y+(y-f.y)*k/n;if(blocked(a,b)||(onRoad(a,b)&&!far))ok=false;}if(ok){f.path=[[x,y]];break;}}}}
 moveCars(dt,[me,...outside()]);}
let slow=0,saveT=0;
// Safari takes a few milliseconds to show one window what another has saved. An island left open beside the one being played must not save by itself in that moment, over a payment just made.
const inHand=()=>{try{return top.document.hasFocus();}catch{return document.hasFocus();}};
function tick(dt){t+=dt;if(lock>0)lock-=dt;if(flash>0)flash-=dt*1.6;if(fly){fly.u+=dt/(fly.rail?8:6);if(fly.u>=1){if(S.time.mode==='story')S.time.min+=fly.rail?40:60;const d=fly.done;fly=null;cover();hud();d();}return;}
 hero(dt);others(dt);chatting(dt);dayTick(dt);errandTick(dt);if(film){film.u+=dt/4.2;if(film.u>=film.f.shots.length)endFilm();}
 if((slow+=dt)>6){slow=0;if(!busy()){need('food',-1);need('energy',-.6);need('fun',-.8);need('social',-.6);}}
 if((saveT+=dt)>5){saveT=0;if(inHand()){if(!room){S.x=me.x;S.y=me.y;}save();}}
 const r=S.mission&&MISSIONS[S.mission.id].kind==='race';$('#clock').hidden=!r;if(r)$('#clock').textContent=Math.ceil(S.mission.left)+'s';actions();}
/* ---- the cottage ---- */
let edit=null; // {sel, x}: decorating; sel is the piece in hand, x is where the view is
const own=r=>S.house.items.filter(i=>i.r===r),grow=i=>GOODS[i.k][5]*(GOODS[i.k][6]==='wall'?1:depth(i.y)/.47),span=i=>{const [,,w,h]=frameSize(GOODS[i.k][0],GOODS[i.k][1]),s=grow(i);return [i.x-w*s/2,i.y-h*s,i.x+w*s/2,i.y];};
const USE={tea:i=>['Pour a cup of tea','倒杯茶',()=>G.give('tea')],smell:()=>['Smell the peonies','聞聞牡丹',()=>{feel('happy');need('fun',2);toast('They smell of June.','聞起來像六月。');}],read:()=>['Read a short mystery','讀一篇短推理',()=>G.mystery()],
 lamp:i=>[i.off?'Switch the lamp on':'Switch the lamp off',i.off?'開燈':'關燈',()=>{i.off=!i.off;save();G.furnish(room.id);hud();}],dress:()=>['Get changed','換衣服',()=>G.wardrobe()],piano:()=>['Play the piano','彈鋼琴',()=>G.piano()],water:()=>['Water the plant','澆水',()=>G.water()],time:()=>['Check the time','看時間',()=>timeSheet()],
 sleep:i=>['Go to bed','上床睡覺',it=>G.sleep(it)],diary:()=>['Write in my diary','寫英文日記',()=>G.diary()],music:()=>['Put a record on','放一張唱片',()=>G.listen()],stars:()=>['Look through the telescope','用望遠鏡看看',()=>G.look('telescope')],
 cat:()=>['Stroke Biscuit','摸摸 Biscuit',()=>{me.pose='work';me.poseT=1.6;feel('love');need('social',4);need('fun',5);toast(...pick([['Biscuit is purring like a tiny engine.','Biscuit 呼嚕呼嚕，像一台小引擎。'],['Biscuit opened one eye. That’s a yes.','Biscuit 睜開一隻眼睛，意思是可以。'],['Biscuit has sat on your homework.','Biscuit 坐在妳的作業上。']]));}],
 gift:()=>['Shake a present','搖搖看禮物',()=>{feel('wow');need('fun',4);toast(...pick([['It rattles. It’s definitely not socks.','會喀啦響，絕對不是襪子。'],['Not until Christmas morning!','聖誕節早上才能拆！']]));}]};
G.furnish=id=>{const p=P[id];p.items=[...p.fixed];const f=p.items.find(i=>i.id==='fire');if(f)f.acts=S.house.fire?[['Warm up by the fire','烤火取暖',()=>G.warm()],['Put the fire out','把火熄掉',()=>{S.house.fire=false;save();G.furnish(id);hud();}]]:[['Light the fire','點燃壁爐',()=>{S.house.fire=true;save();G.furnish(id);feel('happy');toast('That’s better. Instantly cosy.','好多了，馬上變溫馨。');hud();}]];
 for(const i of own(id)){const g=GOODS[i.k],m=g[7]||{},[l,t,r,b]=span(i);if(!m.seats&&!m.act)continue;const k=grow(i)/g[5],o={id:'own'+i.id,own:i,x:i.x,y:Math.min(b,640),w:r-l,box:[l,t,r,b],name:g[3],acts:[]};
  if(m.seats){o.seats=m.seats.map(d=>({x:i.x+d*k,y:i.y+16*k}));o.acts=[['Sit down','坐下',it=>G.sit(it)]];}else o.acts=[USE[m.act](i),...(m.act==='music'?[['Turn on the radio','聽電臺、Podcast 或看 YouTube',()=>G.air()]]:[])];p.items.push(o);}};
G.wash=()=>{lock=2.2;me.pose='work';me.poseT=2.2;need('fun',-2);toast('Scrub, rinse, dry. Done!','刷一刷、沖一沖、擦乾，完成！');setTimeout(()=>feel('happy'),2200);};
G.water=()=>{me.pose='work';me.poseT=1.8;feel('happy');need('fun',3);toast('A little drink for everyone.','每一盆都喝點水。');};
G.pick=()=>{const d=day(now());if(S.picked===d){toast('No ripe ones left. Try again tomorrow.','熟的都採完了，明天再來。');return;}if(S.hold){toast('Your hands are full. Eat that first.','手上還有東西，先吃掉吧。');return;}S.picked=d;need('fun',6);G.make('strawberries','Picking the reddest ones…','正在挑最紅的……');};
G.look=k=>{const n=phase()==='night';feel(n?'love':'happy');need('fun',4);toast(...(k==='telescope'?n?['There’s Orion! And… is that a satellite?','看到獵戶座了！那個是……人造衛星嗎？']:['A boat, two seagulls and somebody’s washing.','一艘船、兩隻海鷗，還有別人家晾的衣服。']:k==='balcony'?['Salt air, and somebody is frying onions.','海風鹹鹹的，還有人在炒洋蔥。']:n?['The lighthouse is blinking at me.','燈塔在對我眨眼睛。']:['You can see the lighthouse from here.','從這裡看得到燈塔。']));};
G.diary=()=>sheet('My diary','用英文寫一句今天的事就好，只存在這台裝置',b=>{b.classList.add('diary');const a=document.createElement('textarea');a.rows=3;a.maxLength=600;a.lang='en';a.placeholder='Today I…';a.setAttribute('aria-label','Diary entry');const l=document.createElement('div');const list=()=>{l.innerHTML='';S.diary.slice().reverse().forEach(d=>{const p=document.createElement('p'),s=document.createElement('small');s.textContent=d.at;p.append(s,d.en);l.append(p);});};
 b.append(a,button('Save this page','存起來',()=>{const v=a.value.trim();if(!v){a.focus();return;}S.diary.push({at:stamp(now()),en:v});S.diary=S.diary.slice(-60);save();a.value='';need('fun',4);list();},'main'),l);list();});
/* decorating: pick a piece up, put it somewhere else */
const thumb=k=>pic(112,92,q=>{const g=GOODS[k],im=img(g[0]),go=()=>icon(q,g[0],g[1],4,4,104,84);im.ok?go():im.ready.then(go);});
function editing(){const out=[{en:'Done',zh:'佈置好了',k:'done',fn:()=>{edit=null;G.furnish(room.id);save();hud();}},{en:'Shop for furniture',zh:'買家具',k:'buy',fn:shopping},{en:'Paint the walls',zh:'換牆壁顏色',k:'paint',fn:painting}].filter(o=>o.k!=='paint'||room.wall),i=edit.sel;
 if(i){const c=Math.floor(GOODS[i.k][4]/2);out.push({en:'Put it away',zh:'收進倉庫',k:'away'+i.id,fn:()=>{i.r='';edit.sel=null;save();}},{en:`Sell it  £${c}`,zh:'賣掉',k:'sell'+i.id,fn:()=>{S.house.items=S.house.items.filter(o=>o!==i);edit.sel=null;earn(c,`Sold: ${GOODS[i.k][2]}`,`賣掉${GOODS[i.k][3]}`);toast(`Sold for £${c}.`,`賣了 £${c}。`);}});}return out;}
function put(i){const b=bounds(i.k);i.r=room.id;i.x=clamp(cam.x,b[0],b[1]);i.y=GOODS[i.k][6]==='wall'?300:GOODS[i.k][6]==='rug'?620:560;edit={sel:i,x:cam.x};save();sheet.close();hud();toast('Drag it where you want it.','拖到妳喜歡的位置。');}
function shopping(){sheet('Furniture','買回家就能擺，賣掉退一半的錢',b=>{b.classList.add('goods');const kept=S.house.items.filter(i=>!i.r&&allowed(i.k,room.id));const row=(en,zh,l)=>{const h=document.createElement('h3');h.textContent=en;const s=document.createElement('span');s.className='zh';s.textContent=zh;h.append(s);const d=document.createElement('div');d.className='grid';d.append(...l);b.append(h,d);};
 if(kept.length)row('In storage','倉庫裡的',kept.map(i=>{const e=button(GOODS[i.k][2],GOODS[i.k][3],()=>put(i));e.prepend(thumb(i.k));return e;}));
 for(const [en,zh,l] of SHELVES){const can=l.filter(k=>allowed(k,room.id));if(can.length)row(en,zh,can.map(k=>{const g=GOODS[k],e=button(g[2],`${g[3]}　£${g[4]}`,()=>{if(!pay(g[4],g[2],g[3]))return;const i={id:S.house.n++,k,r:'',x:0,y:0};S.house.items.push(i);need('fun',6);feel('love');put(i);});e.prepend(thumb(k));if(S.money<g[4])e.classList.add('dear');return e;}));}});}
function painting(){sheet('Paint the walls','買過的顏色可以隨時換回來',b=>{b.classList.add('goods');const d=document.createElement('div');d.className='grid';for(const k in PAINTS){const c=PAINTS[k],has=S.house.paints.includes(k),e=button(c[0],c[1]+(has?'':`　£${c[2]}`),()=>{if(!has){if(!pay(c[2],`Paint: ${c[0]}`,`油漆：${c[1]}`))return;S.house.paints.push(k);}S.house.paint[room.id]=k;save();sheet.close();feel('happy');});const w=document.createElement('i');w.className='swatch';w.style.background=c[3]||'#f4e6cb';e.prepend(w);e.setAttribute('aria-pressed',(S.house.paint[room.id]||'cream')===k);d.append(e);}b.append(d);});}
const order=i=>GOODS[i.k][6]==='wall'?-3e3+i.id:GOODS[i.k][6]==='rug'?-2e3+i.y:i.y;
function grab(e){const [x,y]=toWorld(e.clientX,e.clientY),hit=i=>{const [l,t,r,b]=span(i);return x>l-10&&x<r+10&&y>t-10&&y<b+10;},l=own(room.id).sort((a,b)=>order(b)-order(a)),i=edit.sel&&hit(edit.sel)?edit.sel:l.find(hit)||null;edit.sel=i;edit.hand=e.pointerId;edit.off=i?[i.x-x,i.y-y]:null;edit.from=[e.clientX,edit.x];try{cv.setPointerCapture(e.pointerId);}catch{/* the finger has already lifted */}}
function drag(e){if(edit.hand!==e.pointerId)return;if(edit.sel&&edit.off){const [x,y]=toWorld(e.clientX,e.clientY),b=bounds(edit.sel.k);edit.sel.x=Math.round(clamp(x+edit.off[0],b[0],b[1]));edit.sel.y=Math.round(clamp(y+edit.off[1],b[2],b[3]));if(e.clientX<46)edit.x=cam.x-60;else if(e.clientX>vw-46)edit.x=cam.x+60;}else edit.x=edit.from[1]-(e.clientX-edit.from[0])/view().k;const w=vw/view().k/2;edit.x=clamp(edit.x,Math.min(w,room.w/2),Math.max(room.w-w,room.w/2));}
function drop(){if(edit.hand==null)return;edit.hand=null;edit.off=null;save();}
function nudge(dt){const i=edit.sel,dx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),dy=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);if(busy()||!dx&&!dy)return;if(!i){edit.x=clamp(edit.x+dx*420*dt,0,room.w);return;}const b=bounds(i.k);i.x=clamp(i.x+dx*180*dt,b[0],b[1]);i.y=clamp(i.y+dy*140*dt,b[2],b[3]);edit.x=i.x;save();}
/* painting the cottage: walls, then rugs, then everything that stands */
const washes=new Map();
function paintWall(q,p){const c=PAINTS[S.house.paint[p.id]]?.[3],im=p.wall&&img(p.wall);if(!c||!im?.ok)return;const k=p.wall+c;let w=washes.get(k);if(!w){if(washes.size>3)washes.clear();w=document.createElement('canvas');w.width=896;w.height=384;const x=w.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='source-in';x.fillStyle=c;x.fillRect(0,0,896,384);washes.set(k,w);}
 q.save();q.globalCompositeOperation='multiply';q.drawImage(w,0,0,p.w,720);q.scale(1,-1);q.drawImage(w,0,0,896,32,0,0,p.w,60);q.restore();}
function furniture(q,p,list){if(p.id==='home'&&S.house.fire)list.push({y:-4e3,d:()=>flames(q)});for(const i of own(p.id)){const g=GOODS[i.k],s=grow(i);list.push({y:order(i),d:()=>{const bed=me.bed?.own===i,[,,w]=frameSize(g[0],g[1]);if(g[6]==='floor')shadow(q,i.x,i.y-3,w*s*.46,7);q.save();if(i.k==='cat'){q.translate(i.x,i.y);q.scale(1,1+Math.sin(t*1.6)*.012);q.translate(-i.x,-i.y);}frame(q,bed?'bedsleep':g[0],g[1],i.x,i.y,s);q.restore();
   if(bed)for(let z=0;z<3;z++){const u=(t*.4+z/3)%1;q.globalAlpha=1-u;text(q,'z',i.x-w*s*.25+u*40,i.y-190-u*80,30+u*18,'#fff8e6');q.globalAlpha=1;}}});}
 if(edit?.sel&&edit.sel.r===p.id)list.push({y:9e3,d:()=>{const [l,tp,r,b]=span(edit.sel);q.save();q.strokeStyle='#fff8e6';q.lineWidth=7;q.beginPath();q.roundRect(l-8,tp-8,r-l+16,b-tp+16,14);q.stroke();q.strokeStyle='#2f6b4f';q.lineWidth=3;q.setLineDash([12,8]);q.lineDashOffset=-t*20;q.stroke();q.restore();}});}
function flames(q){q.save();q.beginPath();q.rect(938,300,140,134);q.clip();const r=q.createRadialGradient(1007,425,6,1007,420,105);r.addColorStop(0,'rgba(255,176,74,.85)');r.addColorStop(1,'rgba(190,70,20,0)');q.fillStyle=r;q.fillRect(930,300,155,140);for(const [x,w] of [[978,46],[1036,44],[1007,58]]){q.save();q.translate(x,430);q.rotate(x<1007?.12:x>1007?-.12:0);q.fillStyle='#6b4630';q.beginPath();q.roundRect(-w/2,-12,w,12,5);q.fill();q.restore();}
 [[980,56,15,'#e2702c'],[1033,60,15,'#e2702c'],[1007,86,20,'#ea8430'],[994,56,12,'#f7b548'],[1021,58,12,'#f7b548'],[1007,44,10,'#fdeaa4']].forEach(([x,h,w,c],n)=>{const H=h*(1+Math.sin(t*(6+n)+n*2)*.13),s=Math.sin(t*4+n)*5;q.globalAlpha=.9;q.fillStyle=c;q.beginPath();q.moveTo(x-w,422);q.bezierCurveTo(x-w*1.3,422-H*.5,x+s-4,422-H*.6,x+s,422-H);q.bezierCurveTo(x+s+4,422-H*.6,x+w*1.3,422-H*.5,x+w,422);q.closePath();q.fill();});q.restore();}
function glows(q,p){const n=phase()!=='day',spot=(x,y,r,a,c='255,196,110')=>{const o=q.createRadialGradient(x,y,4,x,y,r);o.addColorStop(0,`rgba(${c},${a})`);o.addColorStop(1,`rgba(${c},0)`);q.fillStyle=o;q.fillRect(x-r,y-r,r*2,r*2);};q.save();q.globalCompositeOperation='lighter';if(p.id==='home'&&S.house.fire)spot(1007,420,330,(n?.3:.12)+Math.sin(t*7)*.02);
 for(const i of own(p.id)){const s=grow(i);if(i.k==='lamp'&&!i.off)spot(i.x,i.y-215*s,230,n?.38:.12);if(i.k==='tree'){if(n)spot(i.x,i.y-150*s,200,.2);for(let k=0;k<14;k++){const a=Math.max(0,Math.sin(t*2.2+k*1.9));if(a<.2)continue;const h=.2+((k*37)%60)/100;spot(i.x+(((k*53)%100)/50-1)*95*s*(1-h),i.y-60*s-h*245*s,11,a*.7,'255,226,140');}}}q.restore();}
/* ---- the grocer's ---- */
const things=o=>Object.keys(o).filter(k=>o[k]>0),total=()=>things(S.basket).reduce((a,k)=>a+GOODS2[k][2]*S.basket[k],0),cap=s=>s[0].toUpperCase()+s.slice(1);
const snap=k=>pic(92,76,q=>{const [a,n]=bit(k),go=()=>icon(q,a,n,4,2,84,72);img(a).ok?go():img(a).ready.then(go);});
G.aisle=k=>{const [en,zh,l]=AISLES[k];sheet(en,zh+'：點一下放進籃子',b=>{b.classList.add('goods');const d=document.createElement('div'),f=document.createElement('p'),e2=document.createElement('div');d.className='grid';f.className='zhalways';e2.className='choices';
  const draw=()=>{for(const e of d.children){const n=S.basket[e.dataset.k]||0,g=GOODS2[e.dataset.k];e.querySelector('.zh').textContent=`${g[1]}　£${g[2]}`;e.setAttribute('aria-pressed',n>0);e.querySelector('i').textContent=n||'';}f.textContent=basketful()?`籃子裡：${things(S.basket).map(k=>GOODS2[k][1]+(S.basket[k]>1?` ×${S.basket[k]}`:'')).join('、')}。一共 £${total()}，到右邊櫃台結帳。`:'籃子是空的。';e2.hidden=!basketful();};
  for(const x of l){const e=button(cap(GOODS2[x][0]),GOODS2[x][1],()=>{S.basket[x]=Math.min(9,(S.basket[x]||0)+1);draw();});e.dataset.k=x;e.prepend(snap(x));const n=document.createElement('i');n.className='count';e.append(n);d.append(e);}
  e2.append(button('Put it all back','全部放回去',()=>{S.basket={};draw();}));b.append(d,f,e2);draw();});};
G.till=async()=>{if(!basketful()){await ask('grocer','Nothing in your basket yet, love. The leeks are lovely today.','籃子還是空的喔。今天的韭蔥很漂亮。');return;}
 const ks=things(S.basket),q=pick(ks.filter(k=>GOODS2[k][3])),n=basketful();let off=0,first=`Afternoon! ${n===1?'Just the one thing':n+' things'} today.`,fz=`午安！今天一共 ${n} 樣。`;
 if(q){const g=GOODS2[q],half=q==='eggs',noun=g[0].split(' ').slice(3).join(' '),opt=shuffle([half?g[3]+' eggs':`a ${g[3]} of ${noun}`,...g[4].map(w=>half?`${w} eggs`:`a ${w} of ${noun}`)].map((x,i)=>[cap(x)+'.',i?'':g[1],i===0])).map(([a,z,ok])=>[a,'',ok]);
  const i=await ask('grocer',`${first} My glasses are steamed up. What’s this one, love?`,`${fz}我的眼鏡起霧了，這個是什麼？（${g[1]}）`,opt);if(opt[i][2]){off=1;await ask('grocer','Spot on. That’s a pound off for being my eyes.','完全正確。妳當我的眼睛，便宜 £1。',undefined,'happy');}else await ask('grocer',`Ha! I’d say “${g[0]}”. But I like yours.`,`哈！我會說 ${g[0]}。不過妳的說法我喜歡。`,undefined,'laugh');}
 const cost=Math.max(1,total()-off),j=await ask('grocer',`That comes to £${cost}. Do you need a bag?`,`一共 £${cost}。需要袋子嗎？`,[['No, thanks. I’ve brought my own.','不用，謝謝，我自己有帶。'],['Yes, please.','好，謝謝。'],['Hang on, I’ve forgotten something.','等一下，我忘了拿東西。']]);if(j===2)return;if(!pay(cost,'Groceries','買菜'))return;
 for(const k of ks)S.larder[k]=(S.larder[k]||0)+S.basket[k];S.basket={};save();hud();need('social',3);feel('happy');await ask('grocer','Here’s your receipt. Mind how you go!','這是收據，路上小心！');const can=Object.keys(RECIPES).filter(r=>canCook(r,S.larder));toast(...(can.length?[`You can cook ${RECIPES[can[0]].en.toLowerCase()} at home now.`,`食材已送回家。現在可以做「${RECIPES[can[0]].zh}」了。`]:['Your shopping is in the larder at home.','買的東西都放進家裡的食材櫃了。']));};
G.grocer=async()=>{const i=await ask('grocer','What can I do for you?','需要什麼嗎？',[['What’s good today?','今天有什麼推薦的？'],['What do I need for a soup?','煮湯需要什麼？'],['Do you ever close?','您有打烊的時候嗎？']]);await ask('grocer',['Apples. Crisp as a winter morning. They’d make a proper crumble.','Leeks, potatoes, a bit of butter. Three things and a saucepan. My mother swore by it.','I closed once, in 1987. Didn’t care for it.'][i],['蘋果，脆得像冬天的早晨，做奶酥正好。','韭蔥、馬鈴薯、一點奶油。三樣東西加一個鍋子，我媽超信這一味。','1987 年關過一次，不喜歡。'][i],undefined,'laugh');need('social',4);};
/* ---- cooking ---- */
const shelfList=(b,ks,act)=>{const d=document.createElement('div');d.className='grid';for(const k of ks)d.append(act(k));b.append(d);};
G.larder=()=>sheet('The larder','家裡的食材，點能直接吃的就會拿出來',b=>{b.classList.add('goods');const ks=things(S.larder);if(!ks.length){const p=document.createElement('p');p.className='empty';p.textContent='現在是空的，到 Appleby’s 雜貨店買菜吧。';b.append(p);return;}
 shelfList(b,ks,k=>{const g=GOODS2[k],e=button(cap(g[0]),`${g[1]}　×${S.larder[k]}`,()=>{sheet.close();if(!S.hold)S.larder[k]--;G.give(k);});e.prepend(snap(k));if(!g[5])e.disabled=true;return e;});});
G.cook=()=>{if(S.hold)return G.give(S.hold);sheet('The recipe book','挑一道菜，食材齊了就能做',b=>{b.classList.add('goods');shelfList(b,Object.keys(RECIPES).sort((a,c)=>canCook(c,S.larder)-canCook(a,S.larder)),k=>{const r=RECIPES[k],miss=r.need.filter(n=>!S.larder[n]),e=button(r.en,miss.length?`${r.zh}　還缺：${miss.map(n=>GOODS2[n][1]).join('、')}`:`${r.zh}　可以做了${S.cooked[k]?`・做過 ${S.cooked[k]} 次`:''}`,()=>{if(miss.length){sheet.close();toast(`You still need ${miss.map(n=>GOODS2[n][0]).join(', ')}.`,`還缺${miss.map(n=>GOODS2[n][1]).join('、')}，到雜貨店買。`);return;}recipe(k);});e.prepend(snap(k));if(miss.length)e.classList.add('dear');return e;});});};
function recipe(k){const r=RECIPES[k];let n=0,slip=0;const odd=shuffle(SILLY);
 const step=()=>sheet(r.en,`第 ${n+1} 步，共 ${r.steps.length} 步：接下來該做什麼？`,b=>{b.classList.add('case');for(const [en,zh] of r.steps.slice(0,n)){const p=document.createElement('p'),z=document.createElement('p');p.className='en';p.textContent='✓ '+en;z.className='zh';z.textContent=zh;b.append(p,z);}const h=document.createElement('h3');h.textContent=n?'What comes next?':'Where do you start?';const row=document.createElement('div');row.className='choices';b.append(h,row);
  for(const [s,ok] of shuffle([[r.steps[n],1],[r.steps[n+1]||odd[5],0],[odd[n],0]]))row.append(button(s[0],'',e=>{if(!ok){slip++;feel('wow',2);e.currentTarget.classList.add('no');e.currentTarget.lastChild.textContent=s[1]+'（還不是時候）';e.currentTarget.disabled=true;return;}n++;feel('happy',2);n<r.steps.length?step():serve();}));h.scrollIntoView({block:'nearest'});});
 const serve=()=>{sheet.close();for(const x of r.need)S.larder[x]--;S.cooked[k]=(S.cooked[k]||0)+1;if(S.time.mode==='story')S.time.min+=30;need('fun',slip?6:14);need('energy',-4);save();G.make(k,slip?'Not quite by the book, but it smells good.':'Perfect, step by step. It smells amazing!',slip?`有 ${slip} 步搞混了，不過聞起來很香。`:'每一步都對，聞起來超香！');};step();}
/* ---- the wide shops: noticeboard, photo booth and Word Catch ---- */
G.notices=()=>{const n=NOTICES[S.notice%NOTICES.length];sheet('The noticeboard','讀一張告示，回答一題',b=>{b.classList.add('case');const h=document.createElement('h3'),p=document.createElement('p'),z=document.createElement('p'),q=document.createElement('h3'),qz=document.createElement('p'),r=document.createElement('div');h.textContent=n.t;p.className='en';p.textContent=n.en;z.className='zh';z.textContent=n.zh;q.textContent=n.q[0];qz.className='zh';qz.textContent=n.q[1];r.className='choices';b.append(h,p,z,q,qz,r);
  for(const a of shuffle(n.a))r.append(button(...a,e=>{const ok=a===n.a[0];e.currentTarget.classList.add(ok?'yes':'no');e.currentTarget.disabled=true;feel(ok?'happy':'wow',2);if(!ok)return;r.querySelectorAll('button').forEach(k=>k.disabled=true);S.notice++;need('fun',5);need('social',3);save();r.append(button('Read the next one','看下一張',()=>G.notices(),'main'));r.lastChild.scrollIntoView({block:'nearest'});}));});};
G.booth=()=>{if(!pay(3,'Photo booth','拍貼機'))return;const l=shuffle(BOOTH).slice(0,4),took=[];
 const shot=()=>sheet('Photo booth',`第 ${took.length+1} 張，共 4 張：看指示，選對表情`,b=>{b.classList.add('case');const [en,zh,want]=l[took.length],p=document.createElement('p'),z=document.createElement('p'),r=document.createElement('div');p.className='en';p.textContent=`“${en}”`;z.className='zh';z.textContent=zh;r.className='faces';b.append(p,z,r);
  for(const m of shuffle([want,...shuffle(FACES.filter(f=>f!==want&&!(want==='laugh'&&f==='happy'))).slice(0,3)])){const k=document.createElement('button'),c=document.createElement('canvas');k.type='button';k.setAttribute('aria-label',m);c.width=c.height=160;face(c,'Chloe',m);k.append(c);k.onclick=()=>{r.querySelectorAll('button').forEach(x=>{x.disabled=true;if(x.getAttribute('aria-label')===want)x.classList.add('yes');});if(m!==want)k.classList.add('no');flash=1;took.push([m,m===want]);setTimeout(()=>{if($('#sheet').hidden)return;took.length<4?shot():strip();},800);};r.append(k);}});
 const strip=async()=>{sheet.close();const c=document.createElement('canvas');c.width=720;c.height=470;const q=c.getContext('2d'),who=follower?.name,w=who?160:320;if(who)await img('p-'+who.toLowerCase()).ready;await img('faces').ready;q.fillStyle='#fffaf0';q.fillRect(0,0,720,470);took.forEach(([m],i)=>{const x=26+i%2*348,y=20+(i>>1)*225,f=document.createElement('canvas');f.width=w;f.height=205;q.fillStyle=['#f3c9cf','#cfe0ee','#f4e2b8','#d5e6cf'][i];q.fillRect(x,y,320,205);face(f,'Chloe',m);q.drawImage(f,x,y);if(who){face(f,who);q.drawImage(f,x+160,y);}});
  let url;try{url=c.toDataURL('image/jpeg',.85);}catch{earn(3,'Photo booth refund','拍貼機退款');toast('The machine jammed. Here’s your money back.','機器卡住了，錢退給妳。');return;}keep('booth',url);const right=took.filter(t=>t[1]).length;need('fun',6+right*2);if(who){need('social',6);closer(who,1);}feel('laugh');save();hud();album();toast(`${right} out of 4 poses right. The strip is in your album.`,`4 個表情對了 ${right} 個，照片收進相簿了。`);};shot();};
G.today=todays;G.phone=()=>inbox();
G.feed=()=>{me.pose='work';me.poseT=1.6;feel('happy');need('fun',2);toast('One pinch each. The big one always cheats.','一條一小撮。大的那條每次都偷吃。');};
G.smell=()=>{feel('happy');need('fun',2);toast('Tulips hardly smell at all. The flower seller winks.','鬱金香幾乎沒有味道。賣花的人眨了眨眼。');};
G.wish=()=>{if(pay(1,'A wish at the shrine','神社許願')){feel('love');pose('peace',2);need('fun',6);toast('Two bows, two claps, one wish.','鞠躬兩次、拍手兩次，許一個願。');}};
G.riddles=()=>{const x=RIDDLES[S.riddle%RIDDLES.length];sheet('The cabinet of riddles','讀謎題，猜是什麼',b=>{b.classList.add('case');const p=document.createElement('p'),z=document.createElement('p'),r=document.createElement('div');p.className='en';p.textContent=`“${x.q}”`;z.className='zh';z.textContent=x.zh;r.className='choices';b.append(p,z,r);
 for(const [a,ok] of shuffle(x.a.map((a,i)=>[a,!i])))r.append(button(...a,e=>{if(!ok){e.currentTarget.classList.add('no');e.currentTarget.disabled=true;feel('wow',2);return;}r.querySelectorAll('button').forEach(k=>k.disabled=true);e.currentTarget.classList.add('yes');S.riddle++;need('fun',5);feel('happy');save();
  const y=document.createElement('p'),w=document.createElement('p');y.className='en why';y.textContent=x.why;w.className='zh';w.textContent=x.whyZh;b.append(y,w,button('Another riddle','再來一題',()=>G.riddles(),'main'));b.lastChild.scrollIntoView({block:'nearest'});}));});};
G.sing=()=>{const [en,zh]=LINES[S.song%LINES.length],w=en.split(' ');let n=0;sheet('Open mic','照順序點單字，把這句歌詞唱完',b=>{b.classList.add('case');const p=document.createElement('p'),z=document.createElement('p'),r=document.createElement('div');p.className='en';p.textContent='♪ …';z.className='zh';z.textContent=zh;r.className='choices words';b.append(p,z,r);
 for(const x of shuffle(w))r.append(button(x,'',e=>{const k=e.currentTarget;if(x!==w[n]){k.classList.add('no');setTimeout(()=>k.classList.remove('no'),500);return;}k.disabled=true;k.classList.add('yes');n++;p.textContent='♪ '+w.slice(0,n).join(' ')+(n<w.length?' …':'.');
  if(n===w.length){S.song++;sheet.close();earn(2,'Singing for tips','唱歌的賞金');need('fun',9);need('energy',-3);feel('laugh');pose('cheer',3);react('cheer');save();toast(`“${en}.” Somebody drops £2 in your hat.`,'唱完了！有人在妳帽子裡放了 £2。');}}));});};
/* Follow the directions on a street map: one road straight ahead, three streets across it. */
G.streetMap=k=>{let n=0,right=0;const N=(CITIES[k]||{en:k}).en,next=()=>{const [what,wz]=shuffle(SIGHTS[k])[0],all=[];for(let t=0;t<3;t++)for(let s=0;s<2;s++)for(let e=0;e<2;e++)all.push([t,s,e]);const pins=shuffle(all).slice(0,4),go=pick([0,1,2,3]),[t,s,e]=pins[go];let slip=false;
 sheet(`A map of ${N}`,`照指示找地方（第 ${n+1} 題，共 3 題）`,b=>{b.classList.add('case');const p=document.createElement('p'),z=document.createElement('p'),r=document.createElement('div');p.className='en';p.textContent=`“Go straight on and take the ${TURNS[t][0]} ${SIDES[s][0]}. ${what[0].toUpperCase()+what.slice(1)} is ${ENDS[e][0]}.”`;z.className='zh';z.textContent=`一直往前走，在${TURNS[t][1]}路口${SIDES[s][1]}轉。${wz}${ENDS[e][1]}。`;
  const at=pins.map(([t,s,e])=>[210+(s?1:-1)*(e?160:52),232-t*82]),c=pic(420,320,q=>{q.fillStyle='#dfe8cf';q.fillRect(0,0,420,320);const road=(x,y,w,h)=>{q.fillStyle='#fffaf0';q.beginPath();q.roundRect(x,y,w,h,8);q.fill();q.strokeStyle='#cbb992';q.lineWidth=1.5;q.stroke();};for(const y of [246,164,82])road(20,y,380,24);road(196,20,28,290);for(const y of [246,164,82]){q.fillStyle='#fffaf0';q.fillRect(188,y+1.5,44,21);}
   poly(q,[[210,276],[222,302],[210,296],[198,302]],'#4f8a5b',2);at.forEach(([x,y],i)=>{oval(q,x,y,16,16,'#c8553d',2);text(q,'ABCD'[i],x,y+1,19,'#fffaf0');});});
  c.id='streets';c.style.cssText+='display:block;margin:0 auto 10px;border-radius:14px;max-width:100%;height:auto';c.dataset.go=go;r.className='choices four';const tap=i=>{const l=r.children;if(l[i].disabled)return;if(i!==go){slip=true;l[i].classList.add('no');l[i].disabled=true;feel('wow',2);return;}for(const x of l)x.disabled=true;l[i].classList.add('yes');n++;if(!slip)right++;setTimeout(()=>{if($('#sheet').hidden)return;n<3?next():end();},700);};
  c.onclick=ev=>{const q=c.getBoundingClientRect(),x=(ev.clientX-q.left)/q.width*420,y=(ev.clientY-q.top)/q.height*320,i=at.findIndex(a=>Math.hypot(a[0]-x,a[1]-y)<28);if(i>=0)tap(i);};pins.forEach((_,i)=>r.append(button('ABCD'[i],'',()=>tap(i))));b.append(p,z,c,r);});},
 end=()=>{sheet.close();need('fun',4+right*3);feel(right===3?'laugh':'happy');save();toast(right===3?'Three out of three. You could be a guide.':`You found all three, ${right} at the first try.`,right===3?'三題全對，妳可以當導遊了。':`三個都找到了，${right} 個一次就對。`);};next();};
G.arcade=()=>{if(!pay(1,'Arcade game','遊戲機'))return;let score=0,lives=3,raf=0,row=null,last=performance.now(),pause=0,over=false;
 sheet('Word Catch','看中文，在字掉到底之前點對的英文',b=>{b.classList.add('case');const W=Math.min(520,innerWidth-70),H=300,c=pic(W,H,()=>{}),q=c.getContext('2d');c.id='arcade';c.style.cssText+='display:block;margin:0 auto 12px;border-radius:14px;max-width:100%;touch-action:manipulation';const r=document.createElement('div');r.className='choices';b.append(c,r);
  const next=()=>{const w=pick(WORDS.filter(x=>x!==row?.w)),l=shuffle([w,...shuffle(WORDS.filter(x=>x!==w)).slice(0,2)]);row={w,l,y:50,hit:-1};c.dataset.lane=l.indexOf(w);r.innerHTML='';l.forEach((x,i)=>r.append(button(x[0],'',()=>go(i))));};
  const go=i=>{if(over||pause>0)return;row.hit=i;row.ok=i===+c.dataset.lane;row.ok?score++:lives--;pause=row.ok?.35:1.1;};
  c.onclick=e=>{const k=c.getBoundingClientRect();go(Math.max(0,Math.min(2,Math.floor((e.clientX-k.left)/k.width*3))));};
  const end=()=>{over=true;const best=score>S.arcade;if(best)S.arcade=score;need('fun',Math.min(18,4+score));feel(score>7?'laugh':'smile');save();r.innerHTML='';const p=document.createElement('p');p.className='en';p.textContent=`Game over. You caught ${score} word${score===1?'':'s'}.${best?' A new best!':` Your best is ${S.arcade}.`}`;r.append(p,button('Play again  £1','再玩一次',()=>{sheet.close();G.arcade();},'main'),button('That’s enough for now','先玩到這裡',()=>sheet.close()));};
  const draw=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;if(!c.isConnected)return;if(pause>0){pause-=dt;if(pause<=0)lives?next():end();}else if(!over){row.y+=dt*(34+score*3.2);if(row.y>H-34){lives--;row.hit=3;pause=1.1;}}
   q.fillStyle='#2b2140';q.fillRect(0,0,W,H);q.fillStyle='rgba(255,255,255,.05)';q.fillRect(W/3,40,W/3,H);text(q,row.w[1],W/2,21,24,'#ffe6a8','center','"Noto Sans TC",sans-serif',700);text(q,String(score),16,21,22,'#fff','left');text(q,'♥'.repeat(lives),W-14,21,20,'#ff8fa0','right');
   row.l.forEach((x,i)=>{const right=i===+c.dataset.lane,col=pause>0?right?'#9be8a5':i===row.hit?'#ff9a8f':'#8c82a8':over?'#8c82a8':'#fff',s=Math.min(24,W/3/(x[0].length*.56));text(q,x[0],W/6+i*W/3,row.y,s,col,'center');});
   if(over)return;raf=requestAnimationFrame(draw);};
  next();raf=requestAnimationFrame(draw);},()=>cancelAnimationFrame(raf));};
/* ---- the surgery ---- */
G.reception=async()=>{if(S.appt!=null){await ask('reception','Dr Moss is ready for you. Straight through.','Moss 醫生可以看診了，請直接進去。');return;}
 const c=AILMENTS[S.visits%AILMENTS.length],i=await ask('reception','Good morning. Do you have an appointment?','早安，有預約嗎？',[['No. Could I see the doctor today, please?','沒有，請問今天可以看醫生嗎？'],['I’m fine, thanks. Just looking around.','我沒事，只是看看。']]);if(i)return;
 await ask('Chloe',c.why[0],c.why[1],[['That’s why I don’t feel well.','所以我不太舒服。']],'sad');const o=shuffle(c.say.map((x,j)=>[...x,!j]));let k,miss=false;while(!o[k=await ask('reception','And what seems to be the problem?','哪裡不舒服呢？',o)][2]){miss=true;await ask('reception','Sorry, I didn’t quite catch that. Could you say it another way?','不好意思，我不太懂，可以換個方式說嗎？',undefined,'wow');}
 S.appt=S.visits%AILMENTS.length;S.slip=miss;save();await ask('reception','I’ve put you down. Dr Moss is free now, on the right.','幫妳登記好了。Moss 醫生現在有空，在右邊。');};
G.doctor=async()=>{if(S.appt==null){await ask('doctor','Hello! Pop over to reception first and they’ll put you on my list.','妳好！請先到櫃台掛號。');return;}
 const c=AILMENTS[S.appt];let good=!S.slip;const run=async(en,zh,l,no)=>{const o=shuffle(l.map((x,j)=>[x[0],'',!j,x[1]]));let i;while(!o[i=await ask('doctor',en,zh,o)][2]){good=false;await ask('doctor',no,o[i][3],undefined,'wow');}};
 await run(...c.ask,c.since,'Hm, let me check I’ve understood. Try again?');await ask('doctor',...c.tip,[['Thank you, doctor.','謝謝醫生。']]);
 const o=shuffle(c.so.map((x,j)=>[...x,!j]));let i;while(!o[i=await ask('Chloe',...c.q,o)][2]){good=false;await ask('doctor',c.tip[0],c.tip[1]);}
 S.appt=null;S.visits++;need('energy',good?30:18);need('fun',good?8:3);save();hud();feel('happy');toast(good?'Clear as a bell. You feel better already.':'You feel a bit better already.',(good?'說得很清楚，已經好多了。':'好一點了。')+'（這是小島的情境，不是醫療建議）');};
G.height=()=>{me.pose='stand';feel('happy',3);need('fun',2);toast('Exactly the same as last time. Stand up straight!','跟上次一模一樣。站直一點！');};
G.eyes=()=>{const L='CDEFGHKNOPRSUVZ',SW={C:'G',G:'C',D:'O',O:'D',E:'F',F:'E',H:'N',N:'H',P:'R',R:'P',U:'V',V:'U',K:'H',S:'Z',Z:'S'};let n=0,right=0;const row=()=>sheet('Eye test',`第 ${n+1} 行，共 3 行：讀出最小的那一行`,b=>{b.classList.add('case');const word=shuffle(L).slice(0,5),alt=i=>word.map((c,j)=>j===i?SW[c]:c).join(' '),i=Math.floor(Math.random()*5),ok=word.join(' ');const c=pic(300,150,q=>{q.fillStyle='#fffdf6';q.fillRect(0,0,300,150);text(q,shuffle(L).slice(0,3).join('  '),150,44,40-n*6);text(q,ok,150,108,20-n*5);});c.style.cssText+='display:block;margin:0 auto 14px;border-radius:10px;max-width:100%';const r=document.createElement('div');r.className='choices';b.append(c,r);
  for(const w of shuffle([ok,alt(i),alt((i+2)%5)]))r.append(button(w,'',e=>{const y=w===ok;right+=y;r.querySelectorAll('button').forEach(k=>{k.disabled=true;if(k.firstChild.textContent===ok)k.classList.add('yes');});if(!y)e.currentTarget.classList.add('no');setTimeout(()=>{if($('#sheet').hidden)return;if(++n<3)row();else{sheet.close();feel(right===3?'happy':'smile');need('fun',3);ask('doctor',right===3?'Eyes like a hawk. Off you go.':'Not bad at all. Try holding your book a little further away.',right===3?'眼睛跟老鷹一樣利，可以走了。':'還不錯。看書時拿遠一點試試。');}},900);}));});row();};
G.clock=()=>timeSheet();
/* ---- the train ---- */
G.railTicket=async()=>{if(S.rail){await ask('master',`You’ve got a ${S.rail} to Gull Bay already. The train’s waiting.`,`妳已經有去海鷗灣的${S.rail==='return'?'來回':'單程'}票了，火車在等妳。`);return;}
 if(await ask('master','Morning! Where would you like to go?','早安！要去哪裡？',[['To Gull Bay, please.','到海鷗灣，謝謝。'],['Nowhere just yet, thanks.','還沒有要去，謝謝。']]))return;
 const i=await ask('master','Single or return?','單程還是來回？',[[`A return, please.  £${FARE.return}`,'來回票，謝謝。'],[`A single, please.  £${FARE.single}`,'單程票，謝謝。回程再買。']]),k=i?'single':'return';if(!pay(FARE[k],'Train ticket','火車票'))return;S.rail=k;save();await ask('master','There you go. The train on the right, any seat you like. Keep hold of your ticket!','給妳。右邊那班，隨便坐。車票要留好！');};
function journey(en,zh,back){return new Promise(r=>{fly={u:0,en,zh,back,rail:true,done:r};hud();});}
G.train=async()=>{if(!S.rail){await ask('master','Hold on, love. You’ll need a ticket first. The window’s on the left.','等一下，要先買票喔。售票口在左邊。',[['Of course. Sorry!','對喔，抱歉！']]);return;}
 await journey('Next stop: Gull Bay','下一站：海鷗灣');if(S.rail==='single')S.rail=null;else S.rail='back';const [[en,zh],o]=ONBOARD[S.seen++%ONBOARD.length];save();room=P.bay;me.x=230;while(!o[await ask('master',en,zh,o)][2])await ask('master','Ha! Not quite. Listen once more.','哈！不太對，再聽一次。',undefined,'laugh');G.enter('bay');need('fun',12);feel('wow');};
G.trainHome=async()=>{if(await ask('master',S.rail?'Tickets, please! Ah, a return. Hop on.':`All aboard! No ticket? You can pay me, it’s £${FARE.single}.`,S.rail?'查票！啊，來回票，上車吧。':`上車囉！沒有票嗎？跟我買就好，£${FARE.single}。`,[[S.rail?'Thank you!':'Here you are.',S.rail?'謝謝！':'給您。'],['I’ll stay a little longer.','我再待一下。']]))return;
 if(!S.rail){if(S.money<FARE.single)await ask('master','Not enough? Go on, then. I didn’t see a thing.','錢不夠？上來吧，我什麼都沒看到。',undefined,'laugh');else pay(FARE.single,'Train ticket home','回程火車票');}S.rail=null;save();await journey('Heading home','回小島',true);G.enter('station',[1265,600]);toast('Back on the island.','回到小島了。');};
function paintRide(){const u=fly.u,k=Math.max(vh/768,vw/1300),im=img('ride'),w=1792*k,oy=(vh-768*k)*.6,p=fly.back?1-u:u;g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#bfe0ea';g.fillRect(0,0,vw,vh);g.imageSmoothingQuality='high';if(im.ok)g.drawImage(im,-(w-vw)*p,oy,w,768*k);
 const z=frameSize('train',0),s=k*.6,L=z[2]*s,dir=fly.back?-1:1,x=vw/2+dir*(u-.5)*Math.max(vw*.35,L*.7),y=oy+546*k+Math.sin(t*16)*.6;for(let i=0;i<7;i++){const a=(t*.7+i/7)%1;g.globalAlpha=(1-a)*.7;cloud(g,x+dir*(L*.43-a*L*.6),y-z[3]*s-6-a*70*k,(.18+a*.55)*k);}g.globalAlpha=1;frame(g,'train',0,x,y,s,fly.back);
 const n=phase();if(n!=='day'){g.fillStyle=n==='night'?'rgba(24,26,70,.45)':'rgba(214,110,60,.14)';g.fillRect(0,0,vw,vh);}const ink=n==='night'?'#fff':INK;text(g,fly.en,vw/2,vh*.17,Math.min(42,vw/11),ink);text(g,fly.zh,vw/2,vh*.17+36,20,ink);}
/* ---- by the sea ---- */
G.wheel=async()=>{if(!pay(4,'Big wheel','摩天輪'))return;cover();lock=2.4;need('fun',18);toast('Up and up. The whole bay fits in one hand.','越升越高，整個海灣一隻手就能遮住。');await wait(2400);cover();feel('laugh');if(follower){remark(follower,['Again. Let’s go again.','再一次，再坐一次。']);need('social',6);}};
G.catches=()=>sheet('My catch',`釣過 ${things(S.caught).length} 種，一共 ${CAUGHT_ALL.length} 種`,b=>{b.classList.add('goods');shelfList(b,CAUGHT_ALL,k=>{const n=S.caught[k]||0,e=button(n?cap(k==='tin'?'a rusty tin':k==='bottle'?'a message in a bottle':k==='boot'?'an old boot':k):'?',n?`×${n}`:'還沒釣到',()=>{});e.disabled=true;if(n)e.prepend(snap(k));return e;});});const CAUGHT_ALL=Object.keys(CATCH);
G.sellCatch=async()=>{const l=S.bucket;if(!l.length){await ask('maggie','Bucket’s empty, my lovely. Try the railing by the harbour.','桶子是空的喔，去港邊欄杆那裡試試。');return;}const c=l.reduce((a,k)=>a+CATCH[k][3],0);if(await ask('maggie',`Let’s see… ${l.length===1?'one':l.length} for me? I’ll give you £${c}.`,`我看看……${l.length} 隻？給妳 £${c}。`,[['It’s a deal.','成交。'],['I’ll hang on to them.','我先留著。']]))return;S.bucket=[];earn(c,'Fish sold to Maggie','把魚賣給 Maggie');feel('happy');need('social',3);};
G.fish=()=>{if(S.need.energy<8){toast('Too tired to fish. Have a sit-down first.','太累了，先坐下休息吧。');return;}
 sheet('Fishing','浮標沉下去的時候，馬上拉',b=>{b.classList.add('case');let state='wait',at=performance.now()+1800+Math.random()*3200,raf;const cw=Math.min(520,innerWidth-70),c=pic(cw,190,()=>{});c.style.cssText+='display:block;margin:0 auto 12px;border-radius:14px;max-width:100%';const q=c.getContext('2d'),p=document.createElement('p'),z=document.createElement('p');p.className='en';z.className='zh';const go=button('Pull!','拉！',()=>{if(state==='bite')land();else if(state==='wait')miss('Too soon! It got away.','太早了，跑掉了。');},'main'),row=document.createElement('div');row.className='choices';row.append(go);b.append(c,p,z,row);
  const say=(en,zh)=>{p.textContent=en;z.textContent=zh;};say('Wait for it…','等一下……');
  const again=()=>{row.innerHTML='';row.append(button('Cast again','再拋一次',()=>{sheet.close();G.fish();},'main'),button('That’s enough for now','先這樣',()=>sheet.close()));},miss=(en,zh)=>{state='done';say(en,zh);feel('wow',2);again();};
  function land(){state='done';let r=Math.random()*Object.values(CATCH).reduce((a,x)=>a+x[2],0),k=CAUGHT_ALL.find(k=>(r-=CATCH[k][2])<0)||'mackerel';const x=CATCH[k];S.caught[k]=(S.caught[k]||0)+1;need('energy',-3);need('fun',6);if(x[3]&&S.bucket.length<20)S.bucket.push(k);say(x[0],x[1]+(x[3]?`（放進桶子，可以賣給 Maggie £${x[3]}）`:''));state=k;feel(k==='boot'||k==='seaweed'?'laugh':'wow',3);if(k==='tin')earn(6,'A tin from the sea','海裡釣到的錢罐');save();again();if(k==='bottle')row.prepend(button('Read the message','讀讀看',()=>bottle(),'main'));}
  const draw=now=>{if($('#sheet').hidden||!c.isConnected){cancelAnimationFrame(raf);return;}if(state==='wait'&&now>at){state='bite';at=now+1500;say('Now! It’s pulling!','就是現在！有東西在拉！');}else if(state==='bite'&&now>at)miss('Too slow. It got away.','太慢了，跑掉了。');
   const T=now/1000;q.fillStyle='#8fd0dc';q.fillRect(0,0,cw,190);for(let i=0;i<5;i++){q.strokeStyle='rgba(255,255,255,.55)';q.lineWidth=2.5;q.beginPath();for(let X=0;X<=cw;X+=12)q.lineTo(X,70+i*26+Math.sin(X*.03+T*1.6+i*1.7)*4);q.stroke();}
   if(CATCH[state])icon(q,...bit(state),cw/2-80,14,160,160);else if(state!=='done'){const d=state==='bite'?26+Math.sin(T*26)*6:Math.sin(T*2.4)*4,X=cw/2,Y=96+d;q.strokeStyle='rgba(60,50,40,.7)';q.lineWidth=1.6;q.beginPath();q.moveTo(cw,0);q.quadraticCurveTo(cw*.75,Y-20,X,Y-22);q.stroke();q.save();q.beginPath();q.rect(0,0,cw,112);q.clip();oval(q,X,Y,13,17,'#d6493f',2.5);oval(q,X,Y-9,10,8,'#fffaf0',0);q.restore();q.strokeStyle='rgba(255,255,255,.9)';q.lineWidth=2;q.beginPath();q.ellipse(X,112,24+(state==='bite'?Math.sin(T*20)*8:2),6,0,0,7);q.stroke();}
   raf=requestAnimationFrame(draw);};raf=requestAnimationFrame(draw);});};
function bottle(){const x=BOTTLES[S.bottles%BOTTLES.length];sheet('A message in a bottle','瓶中信：猜猜看',b=>{b.classList.add('case');const p=document.createElement('p'),z=document.createElement('p'),row=document.createElement('div');p.className='en';z.className='zh';row.className='choices';p.textContent=x.t[0];z.textContent=x.t[1];b.append(p,z,row);for(const [a,ok] of shuffle(x.a.map((a,i)=>[a,!i])))row.append(button(...a,e=>{if(!ok){e.currentTarget.classList.add('no');e.currentTarget.disabled=true;feel('wow',2);return;}S.bottles++;need('fun',10);save();sheet.close();feel('laugh');pose('cheer',2);toast('Solved! You drop a reply back into the sea.','猜對了！妳寫了回信丟回海裡。');}));});}
/* ---- painting ---- */
const depth=y=>.45+.09*clamp((y-470)/230,-.2,1.1);
// Keep the contact points in the sprite's local coordinates as perspective changes.
function contact(q,f,s,sheet){
 const seated=!!f.seat;
 const toe=seated?({hoodie:33,dress:25,trench:25,coat:27,gown:22,pyjamas:32}[sheet]||0):0;
 function wash(x,y,w,h,alpha){
  q.save();q.translate(f.x+x*s,f.y+y*s);q.scale(w*s,h*s);
  const glow=q.createRadialGradient(0,0,0,0,0,1);
  glow.addColorStop(0,'rgba(54,32,25,'+alpha+')');glow.addColorStop(1,'rgba(54,32,25,0)');
  q.fillStyle=glow;q.fillRect(-1,-1,2,2);q.restore();
 }
 if(seated)wash(0,-166,98,21,.36);
 else wash(12,-6,130,27,.22);
 wash(toe,-3,!seated&&f.moving&&!f.vert?112:65,13,.38);
}
function person(q,f,s){const isMe=f===me;
 if(f.seat?.back){q.save();q.beginPath();q.rect(f.x-90,f.y-444,180,366);q.clip();frame(q,isMe?wearing():f.name,3,f.x,f.y+20,.47);q.restore();return;}
 if(f.seat?.hall){q.save();q.beginPath();q.rect(f.x-90,200,180,247);q.clip();frame(q,isMe?wearing():f.name,3,f.x,592,.52);q.restore();return;}
 if(isMe)contact(q,f,s,wearing());
 paintPerson(q,{sheet:isMe?wearing():f.name,x:f.x,y:f.y,s,t:t+(isMe?0:f.x*.01),step:f.step,dir:f.dir,vert:f.vert||0,moving:f.moving,seat:!!f.seat,eat:f.busy==='eat',shiftPose:f.shiftPose,item:f.eating,remaining:f.busyT,pose:f.pose,mood:isMe&&me.moodT>0?f.mood:''});
 const h=isMe&&S.hold;if(h&&!f.busy&&!(f.moving&&f.vert<0))food(q,h,f.x+(f.seat?0:f.dir*30*s/.5),f.y-(f.seat?92:98)*s/.5,58*s/.5);}
/* a painted thought bubble: Chloe's face when her mood changes, or what she is eating */
function thought(q,x,y,k,what){q.save();q.translate(x,y);q.scale(k,k);q.fillStyle='rgba(255,252,242,.96)';q.strokeStyle='rgba(110,85,60,.55)';q.lineWidth=2;q.beginPath();q.arc(0,-36,34,0,7);q.fill();q.stroke();for(const [a,b,r] of [[-14,6,6],[-20,18,3.5]]){q.beginPath();q.arc(a,b,r,0,7);q.fill();q.stroke();}
 q.beginPath();q.arc(0,-36,31,0,7);q.clip();if(FACES.includes(what))icon(q,'faces',FACES.indexOf(what),-34,-72,68,78);else food(q,what,0,-12,48);q.restore();}
function tag(q,f,h,k){q.save();q.translate(f.x,f.y-h);q.scale(k,k);let y=0;q.lineJoin='round';q.lineWidth=5;q.strokeStyle='rgba(58,40,30,.8)';q.font='700 17px "Alegreya Sans",sans-serif';q.textAlign='center';q.textBaseline='middle';q.strokeText(f.name,0,y);q.fillStyle='#fff8e8';q.fillText(f.name,0,y);y-=20;const m=room?.abroad?'':mark(f);if(m){const b=Math.sin(t*4)*4;oval(q,0,y-14+b,15,15,m==='!'?'#f6c75a':'#9ccf9b',2);text(q,m,0,y-13+b,22);y-=36;}
 if(f.sayT>0){q.scale(S.text||1,S.text||1);const wrap=(s,n)=>s.length<=n?[s]:(()=>{const i=s.lastIndexOf(' ',Math.ceil(s.length/2)+6);return i>0?[s.slice(0,i),s.slice(i+1)]:[s];})(),L=wrap(f.say,34),z=f.sayZh&&S.zh?[f.sayZh]:[];q.font='600 17px "Alegreya Sans","Noto Sans TC",sans-serif';const w=Math.max(...L.map(a=>q.measureText(a).width),...z.map(a=>a.length*13))+28,M=q.getTransform(),half=(w/2+8)*M.a,cx=q===g?clamp(M.e,Math.min(half,cv.width/2),Math.max(cv.width-half,cv.width/2)):M.e,sx=(cx-M.e)/M.a,hh=L.length*20+z.length*19+16;path(q,'rgba(255,252,242,.97)',c=>{c.roundRect(sx-w/2,y-hh-2,w,hh,12);},1.6,'rgba(110,85,60,.6)');poly(q,[[-7,y-3],[7,y-3],[0,y+7]],'rgba(255,252,242,.97)',0);L.forEach((a,i)=>text(q,a,sx,y-hh+17+i*20,17,INK,'center',undefined,600));z.forEach(a=>text(q,a,sx,y-12,13,'#7a6450','center',undefined,500));}q.restore();}
/* a table with its chairs: the chair behind you, the table in front. At a school desk you face the board, so it is the other way round. */
function seating(q,i,list){const {chair:[c,cs],table:[k,ks],front,back}=SETS[i.set];for(const s of i.seats)list.push({y:s.y+(back?.3:-1),d:()=>frame(q,'seating',c,s.x,s.y-(back?0:12),cs)});const y=i.seats[0].y+(back?-34:front);list.push({y,d:()=>{shadow(q,i.x,y,frameSize('seating',k)[2]*ks*.5,10);frame(q,'seating',k,i.x,y,ks);}});}
function paintRoom(q,s){const p=room,ph=phase(),im=img(p.img);if(im.ok){const h=im.naturalHeight*p.w/im.naturalWidth,c=(p.crop||0)*im.naturalWidth/p.w;q.drawImage(im,0,c,im.naturalWidth,im.naturalHeight-c,0,0,p.w,h-(p.crop||0));const e=im.naturalWidth/p.w;q.save();q.translate(0,720);q.scale(1,-1);q.drawImage(im,0,c+600*e,im.naturalWidth,120*e,0,-120,p.w,120.5);q.restore();q.save();q.scale(1,-1);q.drawImage(im,0,c,im.naturalWidth,60*e,0,0,p.w,60);q.restore();}
 if(p.paint)p.paint(q,t);
 if(p.house)paintWall(q,p);
 const list=[];if(p.house)furniture(q,p,list);for(const i of p.items){if(i.set)seating(q,i,list);if(i.mark)list.push({y:-1,d:()=>{q.strokeStyle='rgba(255,240,190,.95)';q.lineWidth=4;q.setLineDash([12,9]);q.beginPath();q.ellipse(i.x,668,58,14,0,0,7);q.stroke();q.setLineDash([]);text(q,'PHOTO',i.x,669,15,'#fffaf0');}});}
 for(const [who,x,y] of p.stand)list.push({y,d:()=>{shadow(q,x,y,46,9);const [a,i]=CREW[who];q.save();q.translate(x,y);q.scale(1,1+Math.sin(t*1.8+x)*.004);frame(q,a,i,0,0,depth(y),me.x<x&&who!=='tailor');q.restore();}});
 const all=[...guests,me.bed?null:follower].filter(Boolean);for(const f of all)list.push({y:f.y,d:()=>{if(!f.seat)shadow(q,f.x,f.y,40,8);person(q,f,depth(f.y));}});
 if(!me.bed) list.push({y:me.y+.1,d:()=>{if(edit)q.globalAlpha=.3;person(q,me,depth(me.y));q.globalAlpha=1;}});
 list.sort((a,b)=>a.y-b.y).forEach(o=>o.d());
 if(!p.dark&&ph!=='day'){q.fillStyle=ph==='night'?'rgba(24,26,70,.24)':'rgba(214,110,60,.09)';q.fillRect(0,-60,p.w,900);}
 for(const f of all)tag(q,f,f.seat?.hall?300:f.seat?.back?214:f.seat?232:248+(f.y-600)*.08,1.15);
 if(!me.bed&&!edit&&(me.moodT>0||me.busy)&&!me.seat?.hall)thought(q,me.x+(me.seat?64:58)*(me.x>p.w-120||me.seat&&all.some(f=>f.seat&&f.x>me.x&&f.x<me.x+170)?-1:1),me.y-(me.seat?206:226),1.15,me.busy?me.eating:me.mood);if(p.house)glows(q,p);if(p.dark&&film){q.fillStyle='rgba(8,4,14,.4)';q.fillRect(0,425,p.w,400);}}
function paintIsland(z){const ph=phase(),n=ph==='night',hw=vw/z/2,hh=vh/z/2;const v=[cam.x-hw,cam.y-hh,cam.x+hw,cam.y+hh],see=(x,y,m=230)=>x>v[0]-m&&x<v[2]+m&&y>v[1]-80&&y<v[3]+(m>200?470:m);
 g.imageSmoothingQuality='high';ground(g,v,t,n);const list=[];
 for(const b of BUILDINGS)if(see(b.x,b.y))list.push({y:b.y,d:()=>drawBuilding(g,b,t,n,me.y<b.y&&me.y>b.y-b.h-80&&Math.abs(me.x-b.x)<b.w/2+20)});
 for(const o of THINGS)if(see(o.x,o.y))list.push({y:o.y,d:()=>drawThing(g,o,t)});
 for(const c of cars)if(see(c.x,c.y))list.push({y:c.y+18,d:()=>drawCar(g,c,n)});
 for(const s of scooters)if(s!==ride&&see(s.x,s.y))list.push({y:s.y,d:()=>drawScooter(g,s.x,s.y,1,false)});
 const K=.205,seen=outside();for(const f of seen)if(see(f.x,f.y))list.push({y:f.y,d:()=>{if(!f.seat)shadow(g,f.x,f.y,17,5);person(g,f,K);}});
 list.push({y:me.y+.1,d:()=>{if(ride)drawScooter(g,me.x,me.y+(me.moving?Math.sin(t*26)*.7:0),me.dir,true,me.vert);else{person(g,me,K);}}});
 const m=S.mission,d=m&&MISSIONS[m.id];if(d?.spots)d.spots.forEach(([x,y],i)=>{if(m.got.includes(i)||!see(x,y,60))return;list.push({y,d:()=>{const b=Math.sin(t*3+i)*4;oval(g,x,y,24,9,'rgba(255,207,94,.6)',0);if(d.mark==='shell')food(g,'shell',x,y+b-2,40);else{oval(g,x-3,y-32+b,13,13,'rgba(225,243,248,.9)',3,'#7a5a3c');line(g,[[x+6,y-22+b],[x+16,y-10+b]],5);}}});});
 if(d?.kind==='chase'){const u=owl.u,x=u<1?owl.fx+(owl.x-owl.fx)*u:owl.x,y=(u<1?owl.fy+(owl.y-owl.fy)*u:owl.y),lift=u<1?Math.sin(u*3.14)*160+20:0,X=m.n>=3?me.x+24:x,Y=m.n>=3?me.y-44:y-lift;list.push({y:Y+(m.n>=3?90:lift+200*(u<1)),d:()=>{shadow(g,X,m.n>=3?me.y:y,14,5);const w=u<1?Math.sin(t*22)*20:0;for(const q of [-1,1])path(g,'#e8e2d6',c=>c.ellipse(X+q*15,Y-20-w*.4,u<1?18:7,14,q*.5,0,7),3);oval(g,X,Y-20,15,20,'#fffaf0',3);for(const q of [-6,6]){oval(g,X+q,Y-26,6,6,'#ffe39a',2);oval(g,X+q,Y-26,2.4,2.4,INK,0);}poly(g,[[X-3,Y-22],[X+3,Y-22],[X,Y-16]],'#e0a33c',2);}});}
 list.sort((a,b)=>a.y-b.y).forEach(o=>o.d());
 if(n||ph==='dusk'){g.fillStyle=n?'rgba(28,30,78,.36)':'rgba(214,110,60,.13)';g.fillRect(v[0],v[1],v[2]-v[0],v[3]-v[1]);if(n){g.globalCompositeOperation='lighter';for(const o of THINGS)if(o.kind==='lamp'&&see(o.x,o.y)){const r=g.createRadialGradient(o.x,o.y-120,4,o.x,o.y-60,150);r.addColorStop(0,'rgba(255,196,110,.42)');r.addColorStop(1,'rgba(255,190,100,0)');g.fillStyle=r;g.fillRect(o.x-160,o.y-230,320,330);}for(const b of BUILDINGS)if(!b.house&&see(b.x,b.y)){const r=g.createRadialGradient(b.x,b.y-40,10,b.x,b.y-30,190);r.addColorStop(0,'rgba(255,190,110,.34)');r.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=r;g.fillRect(b.x-200,b.y-230,400,400);}g.globalCompositeOperation='source-over';}}
 const lab=Math.max(.9,.95/z);for(const b of BUILDINGS)if(!b.house&&see(b.x,b.y)){g.font='700 19px "Alegreya",serif';const w=g.measureText(b.en).width+26,y=b.y-b.h-20;path(g,'rgba(255,251,238,.94)',c=>c.roundRect(b.x-w/2,y-15,w,30,15),1.5,'rgba(110,85,60,.5)');text(g,b.en,b.x,y+1,19,b.color,'center','"Alegreya",serif',700);}
 for(const f of seen)if(see(f.x,f.y,40))tag(g,f,f.seat?98:109,lab);if((me.moodT>0||me.busy)&&!ride)thought(g,me.x+30,me.y-96,.72*lab,me.busy?me.eating:me.mood);
 for(const b of BUILDINGS)if(!b.house&&see(b.x,b.y)&&Math.hypot(me.x-b.x,me.y-b.y)<430){const k=Math.sin(t*4)*4;const bx=doorX(b);poly(g,[[bx-11,b.y+14+k],[bx+11,b.y+14+k],[bx,b.y+k]],'#f6c75a',2);}
 if(me.path.length){const [x,y]=me.path.at(-1);path(g,null,c=>c.ellipse(x,y,15+Math.sin(t*6)*3,7,0,0,7),4,'#fff');}
 const a=target();if(a){const dx=a.x-me.x,dy=a.y-me.y,D=Math.hypot(dx,dy);if(D>150){const an=Math.atan2(dy,dx);g.save();g.translate(me.x+Math.cos(an)*92,me.y-48+Math.sin(an)*78);g.rotate(an);poly(g,[[24,0],[-12,-17],[-4,0],[-12,17]],'#f6c75a',2.5);g.restore();}}}
function paintFlight(){const u=fly.u,ph=phase();g.setTransform(dpr,0,0,dpr,0,0);sky(g,vw,vh,ph,t);const s=Math.min(1.5,vw/520);for(let i=0;i<9;i++){const x=((i*263-u*2600*(1+i%3*.4))%(vw+400)+vw+400)%(vw+400)-200;cloud(g,x,vh*(.12+i*.1),1+i%3*.8);}g.save();g.translate(vw/2,vh*.5+Math.sin(t*2)*10);g.rotate(-.12+u*.2);{const z=frameSize('bedplane',1),k=Math.min(.62*s,vw*.8/z[2]);frame(g,'bedplane',1,(z[4]-z[2]/2)*k,z[3]*k/2,k);}g.restore();text(g,fly.en==='Home'?'Flying home':`Flying to ${fly.en}`,vw/2,vh*.24,Math.min(44,vw/11),ph==='night'?'#fff':INK);text(g,fly.zh,vw/2,vh*.24+38,20,ph==='night'?'#fff':INK);const w=Math.min(420,vw*.7);line(g,[[vw/2-w/2,vh*.78],[vw/2+w/2,vh*.78]],8,'#fffaf0');oval(g,vw/2-w/2+w*u,vh*.78,12,12,'#d6493f');}
function view(){const near=clamp(S.zoom||1,.7,1.6);if(room){const k=(vw/vh>.9?(room.dark?vh/720:Math.max(vh/720,Math.min(vw/room.w,vh/540))):Math.min(vh/720,vw/420))*(room.dark?1:Math.max(1,near)),w=vw/k,x=w>=room.w?room.w/2:clamp(cam.x,w/2,room.w-w/2);return {k,x,top:720*k>vh?vh-720*k:(vh-720*k)*.4};}return {k:Math.max(vw/W,vh/H,Math.max(vw/1700,Math.min(vw/440,vh/740))*near)};}
function paint(){g.setTransform(1,0,0,1,0,0);if(fly){fly.rail?paintRide():paintFlight();return;}const v=view();
 if(room){cam.x+=((edit?edit.x:me.x)-cam.x)*.12;const k=v.k*dpr;g.imageSmoothingQuality='high';g.fillStyle='#2f2620';g.fillRect(0,0,cv.width,cv.height);g.setTransform(k,0,0,k,(vw/2-v.x*v.k)*dpr,v.top*dpr);paintRoom(g,k);if(me.path.length){const [x,y]=me.path[0];path(g,null,c=>c.ellipse(x,y,20+Math.sin(t*6)*4,7,0,0,7),4,'#fff');}}
 else{const hw=vw/v.k/2,hh=vh/v.k/2;cam.x+=(me.x-cam.x)*.14;cam.y+=(me.y-50-cam.y)*.14;cam.x=clamp(cam.x,Math.min(hw,W/2),Math.max(W-hw,W/2));cam.y=clamp(cam.y,Math.min(hh,H/2),Math.max(H-hh,H/2));const k=v.k*dpr;g.setTransform(k,0,0,k,(vw/2-cam.x*v.k)*dpr,(vh/2-cam.y*v.k)*dpr);paintIsland(v.k);}
 if(flash>0){g.setTransform(1,0,0,1,0,0);g.fillStyle=`rgba(255,255,255,${flash})`;g.fillRect(0,0,cv.width,cv.height);}}
/* ---- input ---- */
const keys={},keyOf=e=>/^Key[A-Z]$/.test(e.code)?e.code[3].toLowerCase():e.key.length===1?e.key.toLowerCase():e.key; // the key's place, so a Chinese input method can't swallow WASD
addEventListener('keydown',e=>{if(e.target.closest?.('textarea,input[type=text],input:not([type])'))return;if(e.target.closest?.('button,input')&&(e.key==='Enter'||e.key===' '))return;const k=keyOf(e);keys[k]=true;if(k.startsWith('Arrow')||k===' ')e.preventDefault();if((k==='e'||k==='Enter'||k===' ')&&near[0]&&!busy()){near[0].fn();nearKey='~';}if(k==='Escape')$('#sheet .x').click();});addEventListener('keyup',e=>{keys[keyOf(e)]=false;});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
const toWorld=(x,y)=>{const v=view();return room?[(x-vw/2)/v.k+v.x,(y-v.top)/v.k]:[(x-vw/2)/v.k+cam.x,(y-vh/2)/v.k+cam.y];};
const knob=$('#stick');
/* Two fingers bring the island closer or move it away; so does the wheel. */
const fingers=new Map();let pinch=null;const apart=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1]);},closerBy=v=>{S.zoom=clamp(v,.7,1.6);};
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size===2&&!edit){pinch={d:apart(),z:S.zoom||1};stick=null;knob.hidden=true;}},true);
cv.addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,[e.clientX,e.clientY]);if(pinch&&fingers.size>1)closerBy(pinch.z*apart()/Math.max(20,pinch.d));},true);
for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>{fingers.delete(e.pointerId);if(pinch&&!fingers.size){setTimeout(()=>{pinch=null;});save();}},true);
cv.addEventListener('wheel',e=>{if(fly||busy())return;e.preventDefault();closerBy((S.zoom||1)*Math.exp(-clamp(e.deltaY,-60,60)*.004));},{passive:false});
cv.addEventListener('pointerdown',e=>{if(fly||busy()||pinch)return;$('#emote').hidden=true;if(edit){grab(e);return;}stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,drag:false};try{cv.setPointerCapture(e.pointerId);}catch{/* the finger has already lifted */}});
cv.addEventListener('pointermove',e=>{if(edit){drag(e);return;}if(!stick||stick.id!==e.pointerId)return;const dx=e.clientX-stick.x,dy=e.clientY-stick.y,d=Math.hypot(dx,dy);if(!stick.drag&&d>14){stick.drag=true;knob.hidden=false;knob.style.left=stick.x+'px';knob.style.top=stick.y+'px';}if(stick.drag){const m=Math.min(d,52);stick.dx=dx/d*m/52;stick.dy=dy/d*m/52;knob.firstElementChild.style.transform=`translate(${dx/d*m}px,${dy/d*m}px)`;}});
const up=e=>{if(edit){drop();return;}if(!stick||stick.id!==e.pointerId)return;const s=stick;stick=null;knob.hidden=true;if(!s.drag&&e.type==='pointerup')tap(...toWorld(e.clientX,e.clientY));};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function tap(x,y){if(busy()||(film&&me.seat))return;
 if(room){const f=[...guests,follower].filter(Boolean).find(f=>Math.abs(x-f.x)<48&&y<f.y&&y>f.y-(f.seat?210:240));if(f)return goTo(f.x+(me.x<f.x?-80:80),f.seat?f.y+30:f.y,()=>talk(f));
  const it=room.items.filter(i=>x>i.box[0]-8&&x<i.box[2]+8&&y>i.box[1]&&y<i.box[3]+10).sort((a,b)=>a.w-b.w)[0];
  if(it)return goTo(it.seats?it.seats.map(s=>s.x).sort((a,b)=>Math.abs(a-x)-Math.abs(b-x))[0]:it.x,it.mark?664:it.y+44,()=>{if(it.go)it.go();else if(it.acts.length===1)it.acts[0][2](it);else sheet('What would you like to do?',it.name,b=>{b.classList.add('menu');for(const a of it.acts)b.append(button(a[0],a[1],()=>{sheet.close();a[2](it);},'main'));});});
  return goTo(x,y);}
 const f=outside().find(f=>Math.abs(x-f.x)<28&&y<f.y+8&&y>f.y-96);if(f)return goTo(f.x+(me.x<f.x?-46:46),f.y+4,()=>{if(Math.hypot(f.x-me.x,f.y-me.y)<130)talk(f);});
 const b=BUILDINGS.find(b=>!b.house&&Math.abs(x-b.x)<b.w/2&&y<b.y+6&&y>b.y-b.h-30);if(b)return goTo(doorX(b),b.y+30,()=>{if(Math.hypot(doorX(b)-me.x,b.y+30-me.y)<70)G.enter(b.id);});
 goTo(x,y);}
/* ---- page ---- */
const vv=window.visualViewport,lift=()=>document.documentElement.style.setProperty('--kb',vv?Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop))+'px':'0px');vv?.addEventListener('resize',lift);vv?.addEventListener('scroll',lift); // keep a talk above the on-screen keyboard
function size(){vw=innerWidth;vh=innerHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=vw*dpr;cv.height=vh*dpr;}
addEventListener('resize',size);size();
$('#talk .peek').onclick=()=>{$('#talk').classList.remove('hidezh');$('#talk .peek').hidden=true;};$('#zh').onclick=()=>{S.zh=!S.zh;save();hud();};$('#map').onclick=()=>{if(!busy())map();};$('#album').onclick=()=>{if(!busy())album();};$('#face').onclick=emote;$('#sheet .x').onclick=()=>sheet.close();$('#skip').onclick=()=>{if(fly)fly.u=1;};$('#hold').onclick=()=>{if(!busy()&&!ride&&!me.busy)eat();};
$('#phone').onclick=()=>{if(!busy())hand.home();};$('#money').onclick=()=>{if(!busy())moneyBook();};$('#time').onclick=()=>{if(!busy())timeSheet();};$('#menu').onclick=()=>{if(!busy())menu();};
let last=0;function loop(now){if(S.calm&&now-last<30){requestAnimationFrame(loop);return;}const dt=Math.min(.05,(now-last)/1000||0);last=now;if(!document.hidden&&!asleep){tick(dt);paint();}requestAnimationFrame(loop);}
/* ---- start: the things in view first, everything else quietly afterwards ---- */
outfitImage(wearing());
img('chloe-leisure');
img('chloe-shift');
const first=['grass','sand','cobble','water','buildings','academy','props','vehicles','shops','bankhouse',wearing(),'faces',...Object.keys(HOMES),'snacks'];let got=0;first.forEach(n=>img(n).ready.then(()=>{$('#load i').style.width=++got/first.length*100+'%';}));
/* Back to the room, the seat in the cinema and the friend she was with. */
function carryOn(){const a=S.at;settled=true;if(!a)return;const f=a.with&&HOMES[a.with]&&friend(a.with);
 if(a.room==='hall'&&S.ticket!=null||a.room&&a.room!=='hall'&&P[a.room]){const p=P[a.room],x=Number.isFinite(a.x)?clamp(a.x,40,p.w-40):p.start[0],y=Number.isFinite(a.y)?clamp(a.y,p.lo,p.hi):p.start[1];G.enter(a.room,[x,y]);if(f){guests=guests.filter(o=>o.name!==f.name);f.where=f.goal=null;f.path=[];f.seat=null;f.x=clamp(x-60,40,p.w-40);f.y=y;follower=f;}
  if(a.room==='hall'&&Number.isFinite(a.film)){const row=p.items.find(i=>i.seats);if(row){G.sit(row);if(film)film.u=Math.min(a.film,film.f.shots.length-.5);}}}
 else if(f){f.where=f.goal=null;f.path=[];f.x=me.x-50;f.y=me.y;follower=f;}
 cam.x=me.x;cam.y=me.y;hud();}
settle(true);load(first).then(async()=>{carryOn();face($('#face canvas'),'Chloe','happy');hud();$('#load').hidden=true;window.__ready=true;const n=mailTick();if(n)toast(`${n} new message${n>1?'s':''} on your phone.`,`手機有 ${n} 則新訊息。`);title('Chloe’s Island',matchMedia('(hover:hover) and (pointer:fine)').matches?'WASD 或方向鍵走路，E 做動作；點地上也能走':'點地上或拖曳都能走，走近就會出現能做的事');if(FRAMED)await new Promise(r=>{for(const n of ['pointerdown','keydown'])addEventListener(n,r,{once:true});}); // on the home page, fetch the rest once someone is really playing
 for(const n of ['sitting','sitting-wall','furniture','decor','beds','bedsleep','kitchen','attic','attic-wall','garden','seating','food','cafe','cinema','library','staff','crew','locals','teacher','school',...Object.keys(HOMES).map(n=>'p-'+n.toLowerCase()),'records','boutique','airport','hall','bedplane',...Object.keys(OUTFITS),'apron','film1','film2','london','newyork','paris','tokyo','market','vendors','treats','larder','station','clinic','bankers','bank','bay','catch','train','ride'])await warm(n);});
requestAnimationFrame(loop);
addEventListener('pagehide',save);
/* On the site's home page the island sits in a frame and sleeps while another page is open. */
let asleep=false;addEventListener('town:sleep',()=>{asleep=true;music.stop();air.sleep();booth.stop();for(const k in keys)keys[k]=false;stick=null;knob.hidden=true;save();});addEventListener('town:wake',()=>{asleep=false;last=performance.now();size();window.focus();});
/* The save is one record: if another tab or an older copy of this page has moved on, read it again rather than write over it. */
addEventListener('storage',e=>{if(e.key!==KEY&&e.key!==null)return;stale=true;if(!asleep&&document.hasFocus())location.reload();});
for(const n of ['focus','pointerdown','keydown','town:wake'])addEventListener(n,()=>{if(stale)location.reload();},true);addEventListener('pageshow',e=>{if(e.persisted){stale=true;location.reload();}});
// A handle for the automated checks of this trial.
window.__town={view,held,where:()=>S.at,duo:()=>duo,hush:s=>{quiet=s;},rel,remember,edit:()=>edit,screen:(x,y)=>{const v=view();return [(x-v.x)*v.k+vw/2,y*v.k+v.top];},now,skipTo,settle,mailTick,hold,cal:()=>cal(now()),city:cityTime,birthday,setTime:(m,base=K.dayNo(2026,11,2))=>{S.time={mode:'story',min:m,base};S.mail.story=m;settle(true);hud();},guests:()=>guests,follower:()=>follower,G,P,me,S:()=>S,room:()=>room,folk,cars,scooters,talk,startErrand,film:()=>film,fly:()=>fly,follow:n=>{const f=friend(n);f.where=null;f.goal=null;f.path=[];follower=f;},owl,tick,goTo,ride:()=>ride,busy};
