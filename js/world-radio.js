// Real radio stations from around the world: a short list that was played before it was put here, a search of the public Radio Browser directory, and her favourites.
// The ♫ panel, the island and the phone keep one list of favourites. Every station is heard straight from its own public stream; nothing is copied or stored.
import {https} from './air-player.js';
export const FAVOURITES='ecu-radio-fav-v1';
/* id, name, what it is, stream, the station's own page. scripts/radio-live.mjs plays each of them in a browser. */
export const KINDS=[['news','新聞、談話'],['music','音樂'],['classical','古典']];
export const WORLD=[
 {id:'bbc-ws',kind:'news',name:'BBC World Service',about:'英國・國際新聞，英式英文',url:'https://stream.live.vc.bbcmedia.co.uk/bbc_world_service',home:'https://www.bbc.co.uk/sounds/play/live/bbc_world_service'},
 {id:'npr',kind:'news',name:'NPR',about:'美國・新聞和訪談，美式英文',url:'https://npr-ice.streamguys1.com/live.mp3',home:'https://www.npr.org/'},
 {id:'wnyc',kind:'news',name:'WNYC 93.9',about:'美國紐約・公共電臺',url:'https://fm939.wnyc.org/wnycfm',home:'https://www.wnyc.org/'},
 {id:'kqed',kind:'news',name:'KQED',about:'美國舊金山・公共電臺',url:'https://streams.kqed.org/kqedradio',home:'https://www.kqed.org/radio'},
 {id:'rnz',kind:'news',name:'RNZ National',about:'紐西蘭・新聞和生活',url:'https://stream-ice.radionz.co.nz/national.mp3',home:'https://www.rnz.co.nz/national'},
 {id:'rte',kind:'news',name:'RTÉ Radio 1',about:'愛爾蘭・新聞和訪談',url:'https://icecast.rte.ie/radio1',home:'https://www.rte.ie/radio/radio1/'},
 {id:'lbc',kind:'news',name:'LBC UK',about:'英國・聽眾打電話聊時事',url:'https://media-ice.musicradio.com/LBCUKMP3',home:'https://www.lbc.co.uk/'},
 {id:'icrt',kind:'music',name:'ICRT FM100',about:'臺灣・英語主持和流行音樂',url:'https://n27a-eu.rcs.revma.com/nkdfurztxp3vv',home:'https://www.icrt.com.tw/'},
 {id:'kexp',kind:'music',name:'KEXP 90.3',about:'美國西雅圖・獨立音樂',url:'https://kexp.streamguys1.com/kexp160.aac',home:'https://www.kexp.org/'},
 {id:'paradise',kind:'music',name:'Radio Paradise',about:'美國・搖滾到世界音樂，沒有廣告',url:'https://stream.radioparadise.com/mp3-128',home:'https://radioparadise.com/'},
 {id:'kcrw',kind:'music',name:'KCRW Eclectic24',about:'美國洛杉磯・整天選歌',url:'https://streams.kcrw.com/e24_mp3',home:'https://www.kcrw.com/'},
 {id:'classicfm',kind:'classical',name:'Classic FM',about:'英國・古典音樂，英式主持',url:'https://media-ice.musicradio.com/ClassicFMMP3',home:'https://www.classicfm.com/'},
 {id:'wqxr',kind:'classical',name:'WQXR',about:'美國紐約・古典音樂',url:'https://stream.wqxr.org/wqxr',home:'https://www.wqxr.org/'}
];
export const COUNTRIES=[['GB','英國'],['US','美國'],['AU','澳洲'],['CA','加拿大'],['IE','愛爾蘭'],['TW','臺灣']];
const PLAYS=['MP3','AAC','AAC+','OGG'];
/* The directory runs on several servers; the next one is asked when one does not answer. */
export async function findStations(name='',country='',language='english'){
 const q=new URLSearchParams({limit:'40',hidebroken:'true',order:'clickcount',reverse:'true'});if(name)q.set('name',name);if(country)q.set('countrycode',country);if(language)q.set('language',language);
 for(const h of ['de1','nl1','at1']){const c=new AbortController(),t=setTimeout(()=>c.abort(),6000);
  try{const r=await fetch(`https://${h}.api.radio-browser.info/json/stations/search?${q}`,{signal:c.signal});if(!r.ok)throw Error(r.status);const l=await r.json();
   if(Array.isArray(l)){const seen=new Set();return l.map(x=>({name:String(x.name||'').trim()||'Radio',url:https(x.url_resolved),codec:String(x.codec||'').toUpperCase(),country:x.country||'',tags:String(x.tags||'').split(',').filter(Boolean).slice(0,2).join('、')})).filter(x=>x.url&&!/\.m3u8(\?|$)/i.test(x.url)&&PLAYS.includes(x.codec)&&!seen.has(x.name)&&seen.add(x.name)).slice(0,20);}}
  catch{/* the next server */}finally{clearTimeout(t);}}
 throw Error('radio');}
export function favourites(){try{const l=JSON.parse(localStorage.getItem(FAVOURITES)||'[]');return Array.isArray(l)?l.filter(x=>x&&typeof x==='object'&&https(x.url)):[];}catch{return [];}}
export const isFavourite=url=>favourites().some(x=>https(x.url)===https(url));
/* true: kept or taken off. false: the browser had no room. */
export function toggleFavourite({name,url}){const l=favourites(),had=isFavourite(url);try{localStorage.setItem(FAVOURITES,JSON.stringify(had?l.filter(x=>https(x.url)!==https(url)):[...l,{name,url}]));return true;}catch{return false;}}

const el=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
const btn=(text,fn,cls='')=>{const b=el('button','btn sm ml-btn'+(cls?' '+cls:''),text);b.type='button';b.onclick=fn;return b;};
let view='',asked=''; // stays where she left it while the page is open
/* Opens the page on the list that holds this station. */
export const showStation=({url})=>{const u=https(url);view=WORLD.some(w=>https(w.url)===u)?'':isFavourite(u)?'fav':view;};
/* The page of the ♫ panel. It looks like "My music" (music-library.css). */
export function mountWorldRadio(root,{player}){
 root.classList.add('ml','wr');let turn=0,found=[];
 const chips=el('div','ml-chips'),form=el('form','ml-row'),q=el('input','ml-field'),go=btn('找',null,'primary'),status=el('p','ml-note'),list=el('ul','ml-list');
 chips.setAttribute('role','group');chips.setAttribute('aria-label','電臺類型');status.setAttribute('role','status');q.type='search';q.maxLength=80;q.placeholder='找全世界的英語電臺';q.setAttribute('aria-label','搜尋電臺名稱');q.value=asked;go.type='submit';form.append(q,go);
 const say=t=>{status.textContent=t;};
 async function look(name,country){const me=++turn;found=[];list.replaceChildren();say('找電臺中……');
  try{const l=await findStations(name,country);if(me!==turn)return;found=l.map(x=>({name:x.name,url:x.url,about:[x.country,x.tags].filter(Boolean).join('・')}));say(l.length?'找到 '+l.length+' 個。會不會通由電臺自己決定。':'找不到，換個字試試。');}
  catch{if(me!==turn)return;say('電臺目錄現在連不上，等一下再試。上面的推薦和收藏可以直接播。');}rows();}
 form.onsubmit=e=>{e.preventDefault();const v=q.value.trim();if(!v)return;q.blur();asked=v;view='find';draw();void look(v,'');};
 const pick=v=>{view=v;turn++;say('');draw();if(v.startsWith('at:'))void look('',v.slice(3));};
 function draw(){const at=chips.scrollLeft;chips.replaceChildren(...[['','推薦'],['fav','♥ 收藏'],...KINDS,...COUNTRIES.map(([k,n])=>['at:'+k,n])].map(([v,n])=>{const b=btn(n,()=>pick(v),'ml-chip');b.setAttribute('aria-pressed',view===v);return b;}));chips.scrollLeft=at;rows();}
 function rows(){const l=view==='fav'?favourites():view==='find'||view.startsWith('at:')?found:WORLD.filter(x=>!view||x.kind===view);
  list.replaceChildren(...l.map(row));if(!l.length&&view==='fav')list.append(el('li','ml-note','還沒有收藏的電臺。按電臺旁邊的 ♡ 就會收在這裡，和英語島、站內手機是同一份。'));update();}
 function row(x){const known=WORLD.find(w=>https(w.url)===https(x.url)),li=el('li','ml-song'),b=el('button','ml-play'),on=isFavourite(x.url),name=x.name||'Radio';b.type='button';b.append(el('b','',name),el('span','',x.about||known?.about||'收藏的電臺'));li.dataset.url=https(x.url);
  b.onclick=()=>{const s=player.state();if(s.playing&&s.now?.url===https(x.url))player.pause();else player.play(x.url,name,'radio');update();};
  const h=btn(on?'♥':'♡',()=>{if(!toggleFavourite({name,url:x.url})){say('瀏覽器空間不足，沒有存到收藏。');return;}rows();},'ml-icon');h.setAttribute('aria-label',(on?'移除 ':'收藏 ')+name);h.setAttribute('aria-pressed',on);li.append(b,h);return li;}
 function update(){const s=player.state();list.querySelectorAll('.ml-song').forEach(li=>{const on=li.dataset.url===s.now?.url&&!s.run;li.classList.toggle('on',on);li.classList.toggle('playing',on&&s.playing);li.firstChild.setAttribute('aria-current',on);});}
 root.append(form,chips,status,list,el('p','ml-note','都是電臺自己的直播，免費。播不出來多半是電臺暫停或限制地區，換一個就好。搜尋用的是 Radio Browser 公開目錄。'));draw();if(view==='find')void look(asked,'');else if(view.startsWith('at:'))void look('',view.slice(3));
 return {update};
}
