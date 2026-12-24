// Turns the original reading bank into question objects, and picks what the learner has seen least.
import {PART5_ROWS,PART6_SETS,PART7_SETS} from './toeic-reading-data.js?v=20261224-toeic1';
const FAMILY={main:'main',detail:'detail',cross:'update',number:'quantity',time:'time',infer:'infer',vocab:'word',insert:'insert'};
const SKILL={main:'主旨與目的',detail:'細節定位',cross:'跨篇定位',number:'數量與費用',time:'日期辨析',infer:'推論',vocab:'文中字義',insert:'句子插入'};
export const NEW_FAMILIES={main:'主旨與目的',infer:'推論與說話用意',word:'文中字義',insert:'句子插入'};
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>13;h=Math.imul(h,1540483477);return (h^h>>>15)>>>0;};
// Same place every time, so an unfinished paper reads the same after a reload.
function arrange(id,[right,...wrong]){
 const all=[right,...wrong];
 if(all.every(x=>/^\[\d\]$/.test(x)))all.sort();
 else if(all.every(x=>/^\$?[\d,.]+$/.test(x)))all.sort((a,b)=>Number(a.replace(/[$,]/g,''))-Number(b.replace(/[$,]/g,'')));
 else{all.shift();const h=hash(id);all.sort((a,b)=>hash(id+a)-hash(id+b));all.splice(h%4,0,right);}
 return {options:all,answer:all.indexOf(right)};
}
export const TR5=PART5_ROWS.map(([id,stem,a,b,c,d,why,skill])=>({id:'tr5-'+id,stem,...arrange('tr5-'+id,[a,b,c,d]),why,skill}));
export const TR6=PART6_SETS.map(s=>({id:s.id,title:s.title,docs:s.docs,items:s.qs.map((row,i)=>{
 const sentence=row[0]==='S',[a,b,c,d,why,skill]=sentence?row.slice(1):row,id='tr6-'+s.id+'-'+(i+1);
 return {id,stem:'('+(i+1)+') '+(sentence?'Which sentence best fits here?':'______'),...arrange(id,[a,b,c,d]),why,skill};
})}));
export const TR7=PART7_SETS.map(s=>({id:s.id,title:s.title,docs:s.docs,items:s.qs.map(([type,stem,a,b,c,d,why,quotes],i)=>{
 const id='tr7-'+s.id+'-'+(i+1);
 return {id,stem,...arrange(id,[a,b,c,d]),why,skill:SKILL[type],family:FAMILY[type],evidence:quotes.map(t=>[s.docs.findIndex(x=>x[1].includes(t)),t])};
})}));

export const shuffle=a=>{const v=[...a];for(let i=v.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[v[i],v[j]]=[v[j],v[i]];}return v;};
// When each question was last answered in any mode, or last put on a timed paper. 0 = never.
export function lastSeen(history={},shown={}){
 const at=new Map(Object.entries(shown||{}).filter(x=>Number.isFinite(x[1])));
 for(const r of Object.values(history||{})){const t=Date.parse(r?.at);if(typeof r?.questionId==='string'&&Number.isFinite(t))at.set(r.questionId,Math.max(at.get(r.questionId)||0,t));}
 return id=>at.get(id)||0;
}
export const setSeen=(set,seen)=>Math.max(...set.items.map(q=>seen(q.id)));
export const leastSeen=(sets,seen)=>shuffle(sets).sort((a,b)=>setSeen(a,seen)-setSeen(b,seen));
// Two questions that test the same thing with the same answer feel like the same question.
const twin=q=>/^(neither|each|none|both)\b|^_+ of the/i.test(q.stem)?'of-the':q.options[q.answer].toLowerCase();
export function pickPart5(bank,n,seen){
 const pool=shuffle(bank).sort((a,b)=>seen(a.id)-seen(b.id)),out=[],twins=new Set(),skills={},limit=Math.ceil(n/4);
 for(const q of pool){if(out.length===n)break;const t=twin(q);if(twins.has(t)||(skills[q.skill]||0)>=limit)continue;out.push(q);twins.add(t);skills[q.skill]=(skills[q.skill]||0)+1;}
 for(const q of pool){if(out.length===n)break;if(!out.includes(q))out.push(q);}
 return shuffle(out);
}
// First combination, in the given order, whose questions add up to exactly n.
export function fill(sets,n){
 if(n===0)return [];
 for(let i=0;i<sets.length;i++){const size=sets[i].items.length;if(size>n)continue;const rest=fill(sets.slice(i+1),n-size);if(rest)return [sets[i],...rest];}
 return null;
}
