// The rules of a Story Quest, without any screen: where the player is, what an answer changes, and which ending it leads to.
import {freshAnswer} from './challenge.js?v=20261228-stars1';
export const newRun=(m,seed=Math.floor(Math.random()*1e9)+1)=>({at:0,seed,m:Object.fromEntries(m.meters.map(x=>[x.id,x.start])),f:{},clues:[],notes:[],right:0,asked:0,b:{}});
export function shuffled(n,seed){
 let h=(seed%2147483646)+1;const next=()=>h=h*16807%2147483647,a=[...Array(n).keys()];next();
 for(let i=n-1;i>0;i--){const j=next()%(i+1);[a[i],a[j]]=[a[j],a[i]];}
 return a;
}
export const orderOf=(run,n)=>shuffled(n,run.seed+run.at*7919);
export function change(m,run,fx={}){for(const [k,v] of Object.entries(fx)){const x=m.meters.find(y=>y.id===k);if(x)run.m[k]=Math.max(x.min??0,Math.min(x.max,run.m[k]+v));}}
export const beatOf=(m,run)=>m.beats[run.at];
// Moves past beats this playthrough does not see.
export function settle(m,run){while(run.at<m.beats.length&&m.beats[run.at].when&&!m.beats[run.at].when({m:run.m,f:run.f}))run.at++;return run;}
export function advance(m,run){run.at++;run.b={};return settle(m,run);}
export const finished=(m,run)=>run.at>=m.beats.length;
export const endingOf=(m,run)=>m.endings.find(e=>e.when({m:run.m,f:run.f}));
const graded=b=>['hear','read','plan','line','q'].includes(b.kind);
export const ready=(b,run)=>!b.kind?true:b.kind==='look'?(run.b.seen||[]).length===b.spots.length:b.kind==='ask'?(run.b.asked||[]).length>=b.limit:!!run.b.done;
// A mistake costs something, but the same question never costs more than twice.
const slip=(m,run)=>{run.b.missed=(run.b.missed||0)+1;if(run.b.missed<3)change(m,run,m.cost);};
const done=(run,b)=>{run.b.done=true;if(graded(b)){run.asked++;if(!run.b.missed)run.right++;}};
const gain=(run,id)=>{if(id&&!run.clues.includes(id))run.clues.push(id);};
// Every move the player can make. Returns true (good), false (a mistake), or null (nothing to judge).
export function act(m,run,move){
 const b=beatOf(m,run);if(!b||run.b.done)return null;const i=Number(move.i);
 if(b.kind==='say'){const x=b.options[i];if(!x)return null;run.b.pick=i;change(m,run,x.fx);if(x.set)run.f[x.set]=true;run.b.done=true;run.asked++;if(x.good===2)run.right++;else run.notes.push([run.at,i]);return x.good===2;}
 if(b.kind==='hear'){if(!b.options[i]||run.b.gone?.includes(i))return null;if(i===b.answer){run.b.pick=i;done(run,b);return true;}run.b.gone=[...run.b.gone||[],i];slip(m,run);return false;}
 if(b.kind==='read'){const id=move.i,ok=id===b.answer.join('.');if(!/^\d+\.\d+$/.test(id)||run.b.gone?.includes(id))return null;if(ok){run.b.pick=id;done(run,b);return true;}run.b.gone=[...run.b.gone||[],id];slip(m,run);return false;}
 if(b.kind==='plan'){
  if(move.row!==undefined){run.b.set={...run.b.set,[move.row]:i};delete run.b.hits;return null;}
  const set=run.b.set||{};if(!b.rows.every((_,k)=>set[k]!==undefined))return null;
  const hits=b.rows.filter((r,k)=>set[k]===r[2]).length;run.b.hits=hits;if(hits===b.rows.length){done(run,b);return true;}slip(m,run);return false;
 }
 if(b.kind==='line'){const n=(run.b.put||[]).length;if(!b.events[i]||run.b.put?.includes(i))return null;if(i===n){run.b.put=[...run.b.put||[],i];delete run.b.bad;if(n+1===b.events.length){done(run,b);return true;}return null;}run.b.bad=i;slip(m,run);return false;}
 if(b.kind==='look'){const x=b.spots[i];if(!x)return null;run.b.now=i;if(!run.b.seen?.includes(i))run.b.seen=[...run.b.seen||[],i];gain(run,x[4]);return null;}
 if(b.kind==='ask'){const x=b.list[i];if(!x||run.b.asked?.includes(i)||(run.b.asked||[]).length>=b.limit)return null;run.b.now=i;run.b.asked=[...run.b.asked||[],i];gain(run,x[2]);return null;}
 if(b.kind==='press'){
  if(move.i==='pass'){run.b.pick='pass';run.b.done=true;run.asked++;run.notes.push([run.at,'pass']);return false;}
  if(!run.clues.includes(move.i)||run.b.gone?.includes(move.i))return null;
  if(b.clues.includes(move.i)){run.b.pick=move.i;run.b.done=true;run.asked++;if(!run.b.missed)run.right++;change(m,run,b.fx);if(b.set)run.f[b.set]=true;return true;}
  run.b.gone=[...run.b.gone||[],move.i];run.b.missed=(run.b.missed||0)+1;if(run.b.missed<3)change(m,run,b.lose||m.cost);return false;
 }
 return null;
}
// The site's small questions keep their own state in run.b.u; the screen judges them and reports here.
export const small=run=>run.b.u||(run.b.u=freshAnswer());
export function judge(m,run,ok){const b=beatOf(m,run);if(run.b.done)return;if(ok)done(run,b);else{run.b.wrong=true;slip(m,run);}}
// A saved game only counts if it still fits the mission as it is written now.
export function readRun(m,v){
 if(!v||typeof v!=='object'||!Number.isInteger(v.at)||v.at<0||v.at>m.beats.length||v.n!==m.beats.length)return null;
 const r=newRun(m,Number(v.seed)||1),list=x=>Array.isArray(x)?x:[];
 for(const x of m.meters)if(Number.isFinite(v.m?.[x.id]))r.m[x.id]=Math.max(x.min??0,Math.min(x.max,v.m[x.id]));
 r.at=v.at;r.f=v.f&&typeof v.f==='object'?{...v.f}:{};r.clues=list(v.clues).filter(id=>m.clues?.[id]);r.notes=list(v.notes).filter(x=>Array.isArray(x)&&m.beats[x[0]]);
 r.right=Math.max(0,Number(v.right)||0);r.asked=Math.max(r.right,Number(v.asked)||0);r.b=v.b&&typeof v.b==='object'?v.b:{};return settle(m,r);
}
