// One purse, one set of friendships and one book of payments for the walking island and the first island map.
// The walking island's save holds them. The first map shows them as its own and hands back whatever changed.
export const TOWN_KEY='ecu_town_v1',STUDIO_KEY='ecu_studio_v1',FIRST='island:life:v1',KEEP=400;
export const FRIENDS=['Eddie','Ron','Percy','Hermione','Annabeth','Harry','Susie','Draco','Freddy','Luke'];
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),num=x=>Number.isFinite(x)?x:0;
const store=()=>{try{return globalThis.localStorage||null;}catch{return null;}};
const parse=raw=>{try{const v=JSON.parse(raw);return obj(v)?v:null;}catch{return null;}};
// What a new walking island begins with. `gift` in a save says the start has already been topped up to this.
export const PURSE=15000,OLD_PURSE=60,STOCK={milk:2,eggs:2,butter:1,cheese:1,apples:2,carrots:1,flour:2,sugar:1,pasta:1,bread:1};
const START=180; // what the first map gives a new player
/* ---- the book ---- */
const open=t=>{if(!Array.isArray(t.ledger))t.ledger=[{d:Date.now(),n:t.money,b:t.money,en:'In your purse when the book was opened',zh:'開始記帳時的餘額',at:'town',open:true}];};
export function book(t,n,en,zh,at='town'){
 open(t);n=Math.max(n,-t.money);if(!n)return 0;t.money+=n;
 t.ledger.push({d:Date.now(),n,b:t.money,en,zh,at});if(t.ledger.length>KEEP)t.ledger.splice(0,t.ledger.length-KEEP);return n;
}
// Saves from before the start was raised get the difference once, on top of whatever they have. Nothing is taken away.
export function topUp(t){
 if(t.gift)return 0;t.gift=1;open(t);const n=PURSE-OLD_PURSE;book(t,n,'The island now starts you with £15,000','起始金額改成 £15,000，補上差額');t.ledger.at(-1).moved=true;
 t.need={food:100,energy:100,fun:100,social:100};if(!Object.values(t.larder||{}).some(v=>v>0))t.larder={...STOCK};return n;
}
// Money and food that came with the island are not a sign that anybody has played.
export const asGiven=t=>[PURSE,OLD_PURSE].includes(t.money)&&(!t.larder||!Object.keys(t.larder).length||Object.keys({...STOCK,...t.larder}).every(k=>(t.larder[k]||0)===(STOCK[k]||0)));
/* ---- bringing the first map's money and friendships over, once ---- */
export const firstPlayed=s=>obj(s)&&((Number.isFinite(s.cash)&&s.cash!==START)||(Array.isArray(s.journal)&&s.journal.length>0)||Object.values(s.relations||{}).some(v=>num(v)>0));
// `ownWallet` is what the first map had before it joined, so an older backup of the island can never count the money twice.
const own=s=>obj(s?.ownWallet)?s.ownWallet:{cash:Number.isFinite(s?.cash)?s.cash:START,relations:obj(s?.relations)?s.relations:{}};
export function join(t,first){
 if(t.joined)return null;const o=firstPlayed(first)||obj(first?.ownWallet)?own(first):{cash:0,relations:{}};
 open(t);const cash=Math.max(0,num(o.cash));if(book(t,cash,'Brought over from the first island map','從原本的英語島搬過來','map'))t.ledger.at(-1).moved=true;
 t.bond={...t.bond};for(const n of FRIENDS)if(num(o.relations?.[n])>0)t.bond[n]=num(t.bond[n])+num(o.relations[n]);
 t.joined={d:Date.now(),cash};return t.joined;
}
/* ---- for the first map ---- */
let raw,town=null;
export function readTown(s=store()){if(!s)return null;let r=null;try{r=s.getItem(TOWN_KEY);}catch{}if(r!==raw){raw=r;const v=r&&parse(r);town=v&&obj(v.need)&&Number.isFinite(v.money)?v:null;}return town;}
export const readFirst=(s=store())=>{try{return parse(s?.getItem(STUDIO_KEY))?.[FIRST]||null;}catch{return null;}};
export function seen(saved,s=store()){ // what the first map should show: null means there is no walking island yet, so it keeps its own
 const t=readTown(s);if(!t)return null;const add=!t.joined&&(firstPlayed(saved)||obj(saved?.ownWallet))?own(saved):null,relations={};
 for(const n of FRIENDS){const v=num(t.bond?.[n])+num(add?.relations?.[n]);if(v>0)relations[n]=v;}
 return {cash:t.money+Math.max(0,num(add?.cash)),relations};
}
// Writes the change to the walking island. Returns a way to take it back, or false when it could not be saved.
export function handBack(state,s=store()){
 const now=readTown(s);if(!now)return ()=>{};
 const saved=readFirst(s),was=seen(saved,s),t=JSON.parse(JSON.stringify(now)),before=JSON.stringify(t);
 if(!obj(state.ownWallet))state.ownWallet=firstPlayed(saved)||obj(saved?.ownWallet)?own(saved):{cash:0,relations:{}};
 join(t,saved);
 const last=x=>x?.journal?.at?.(-1),label=JSON.stringify(last(state))!==JSON.stringify(last(saved))?last(state)?.text:''; // the diary line that came with this change
 book(t,Math.round(num(state.cash)-was.cash),'On the first island map',label||'原本的英語島','map');
 for(const n of FRIENDS){const d=num(state.relations?.[n])-num(was.relations[n]);if(d)(t.bond??={})[n]=Math.max(0,num(t.bond[n])+d);}
 const next=JSON.stringify(t);if(next===before)return ()=>{};const old=s.getItem(TOWN_KEY);
 try{s.setItem(TOWN_KEY,next);}catch{return false;}
 return ()=>{try{s.setItem(TOWN_KEY,old);}catch{}};
}
export const townMessages=(n,s=store())=>{const l=readTown(s)?.inbox?.[n];return Array.isArray(l)?l:[];};
export const firstMessages=(n,s=store())=>{const l=readFirst(s)?.privateThreads?.[n];return Array.isArray(l)?l.filter(h=>Array.isArray(h?.lines)):[];};
/* ---- the English side: words kept and lessons to go over ---- */
export const kept=(s=store())=>{const t=readTown(s),list=k=>Array.isArray(t?.[k])?t[k].filter(obj):[];return {words:list('words'),slips:list('slips'),miss:Array.isArray(t?.miss)?t.miss.filter(x=>typeof x==='string'):[],life:!!t?.life};};
// A question from the academy answered correctly on the review page leaves the island's list too.
export function mend(key,s=store()){const t=readTown(s);if(!t||!Array.isArray(t.miss)||!t.miss.includes(key))return true;try{s.setItem(TOWN_KEY,JSON.stringify({...t,miss:t.miss.filter(k=>k!==key)}));return true;}catch{return false;}}
