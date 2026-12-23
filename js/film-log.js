// What she has watched: where each film was left, which parts were really played, ratings, notes, favourites and ticket stubs. Words go to media-words.js.
// Every change reads the saved copy first, so two open tabs do not undo each other. Nothing leaves this device.
export const FILM_KEY='ecu_films_v1',PIECE=10,STUBS=300;
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),safe=k=>typeof k==='string'&&/^[a-z0-9-]{1,60}$/.test(k),num=x=>Number.isFinite(x)&&x>=0?x:0;
const box=()=>{try{return globalThis.localStorage||null;}catch{return null;}};
const LOOK={sub:'both',rate:1,low:false,volume:1,muted:false};
function entry(e){e=obj(e)?e:{};return {at:num(e.at),seen:typeof e.seen==='string'&&/^[0-9a-f]*$/.test(e.seen)?e.seen.slice(0,1200):'',done:(Array.isArray(e.done)?e.done:[]).filter(Number.isFinite).slice(-50),stars:Math.min(5,Math.round(num(e.stars))),note:typeof e.note==='string'?e.note.slice(0,2000):'',fav:e.fav===true,d:num(e.d)};}
export function tidyFilms(v){
 v=obj(v)?v:{};const films={};for(const [k,e] of Object.entries(obj(v.films)?v.films:{}))if(safe(k))films[k]=entry(e);
 const l=obj(v.look)?v.look:{};
 return {v:1,films,stubs:(Array.isArray(v.stubs)?v.stubs:[]).filter(s=>obj(s)&&safe(s.film)&&typeof s.id==='string').slice(-STUBS).map(s=>({id:s.id.slice(0,40),film:s.film,d:num(s.d),seat:String(s.seat||'').slice(0,4),with:typeof s.with==='string'?s.with.slice(0,40):''})),
  look:{sub:['both','en','zh','off'].includes(l.sub)?l.sub:LOOK.sub,rate:[.5,.75,1,1.25,1.5].includes(l.rate)?l.rate:1,low:l.low===true,volume:Number.isFinite(l.volume)?Math.min(1,Math.max(0,l.volume)):1,muted:l.muted===true}};
}
export function readFilms(s=box()){try{return tidyFilms(JSON.parse(s?.getItem(FILM_KEY)||'{}'));}catch{return tidyFilms({});}}
export function changeFilms(change,s=box()){const v=readFilms(s);change(v);try{s.setItem(FILM_KEY,JSON.stringify(tidyFilms(v)));return true;}catch{return false;}}
export const filmEntry=(id,v=readFilms())=>v.films[id]||entry();
export const changeFilm=(id,change,s=box())=>changeFilms(v=>{const e=v.films[id]=v.films[id]||entry();change(e);e.d=Date.now();},s);
/* ---- which ten-second pieces have been played: one bit each, four to a letter ---- */
export function markPiece(seen,i){const k=i>>2,a=seen.padEnd(k+1,'0').split('');a[k]=(parseInt(a[k],16)|1<<(i&3)).toString(16);return a.join('');}
export const pieces=seen=>{let n=0;for(const c of seen)for(let v=parseInt(c,16);v;v&=v-1)n++;return n;};
export const share=(seen,seconds)=>Math.min(1,pieces(seen)/Math.max(1,Math.ceil(seconds/PIECE)));
export const ENOUGH=.9; // a film counts as watched when nine tenths of it has really been played
const joinSeen=(a,b)=>{let out='';for(let i=0;i<Math.max(a.length,b.length);i++)out+=(parseInt(a[i]||'0',16)|parseInt(b[i]||'0',16)).toString(16);return out;};
/* ---- backups: both devices' records are kept; where they differ, this device's own rating and note win ---- */
export function mergeFilms(mine,theirs){
 const a=tidyFilms(mine),b=tidyFilms(theirs),has=new Set(a.stubs.map(s=>s.id));
 for(const [k,e] of Object.entries(b.films)){const m=a.films[k];if(!m){a.films[k]=e;continue;}
  a.films[k]={at:m.d>=e.d?m.at:e.at,seen:joinSeen(m.seen,e.seen),done:[...new Set([...m.done,...e.done])].sort((x,y)=>x-y),stars:m.stars||e.stars,note:m.note||e.note,fav:m.fav||e.fav,d:Math.max(m.d,e.d)};}
 a.stubs=[...a.stubs,...b.stubs.filter(s=>!has.has(s.id))].sort((x,y)=>x.d-y.d);
 return tidyFilms(a);
}
