// What the player did today, for the guild's daily board. Each deed is counted where it really happens.
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
import {loadGameProfile,saveGameProfile} from './game.js?v=20261215-audio1';
const KEY='guild:today';
// [id, icon, title, what to do, deed, how many, gold, xp]
export const BOUNTIES=[
 ['words','🗡','Word Hunter · 單字獵人','今天答對 12 題','right',12,40,30],
 ['chain','🔗','Unbroken · 連擊','一場戰鬥裡連續答對 5 題','combo',5,45,35],
 ['order','🧩','Sentence Smith · 造句工匠','拼對 4 個句子','order',4,40,30],
 ['ears','👂','Good Ears · 順風耳','聽對 3 句英文','listen',3,40,30],
 ['spell','✍','Rune Writer · 符文書寫者','拼對 4 個單字','type',4,40,30],
 ['error','🔍','Fault Finder · 抓錯高手','抓出 4 個文法錯誤','error',4,40,30],
 ['down','🪜','Going Down · 往下走','在無盡階梯走過 5 個房間','room',5,50,40],
 ['win','⚔','Monster Slayer · 討伐','打贏 3 場戰鬥','win',3,50,40],
 ['place','🗺','Errand · 跑腿委託','完成一個地點任務','place',1,45,35],
 ['case','🕯','Night Shift · 夜班','在夜間調查局結案一次','case',1,60,50]
];
export const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
// The same three for the whole day, never two alike.
export function todaysBounties(day=dayKey()){
 let h=7;for(const c of day)h=(h*31+c.charCodeAt(0))>>>0;
 const pool=[...BOUNTIES],out=[];for(let i=0;i<3;i++){h=(h*1103515245+12345)>>>0;out.push(pool.splice((h>>>8)%pool.length,1)[0]);}
 return out;
}
export function deedsToday(log=studioLog(),day=dayKey()){const v=log[KEY];return v?.day===day?{day,count:v.count&&typeof v.count==='object'?v.count:{},claimed:Array.isArray(v.claimed)?v.claimed:[]}:{day,count:{},claimed:[]};}
export function bumpDeed(deed,n=1){const t=deedsToday();t.count={...t.count,[deed]:deed==='combo'?Math.max(t.count.combo||0,n):(t.count[deed]||0)+n};return saveStudio(KEY,{kind:'guild-day',...t});}
export function claimBounty(id){
 const t=deedsToday(),b=todaysBounties().find(x=>x[0]===id);
 if(!b||t.claimed.includes(id)||(t.count[b[4]]||0)<b[5])return false;
 if(!saveStudio(KEY,{kind:'guild-day',...t,claimed:[...t.claimed,id]}))return false;
 const p=loadGameProfile();p.gold=(p.gold||0)+b[6];p.xp=(p.xp||0)+b[7];
 if(!saveGameProfile(p)){saveStudio(KEY,{kind:'guild-day',...t});return false;}
 return {gold:b[6],xp:b[7]};
}
