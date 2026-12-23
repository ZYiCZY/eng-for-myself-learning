// Checks the exam line: structure of every subject, and the arithmetic behind the calculated answers.
import assert from 'node:assert/strict';
import {readdir} from 'node:fs/promises';
import {SUBJECTS} from '../js/exam-line-data.js';
import {BOX_DAYS,answered,isDue,today,plusDays} from '../js/exam-line.js';
import {VOLUMES} from '../js/university-press.js';
const slugs=new Set(VOLUMES.map(v=>v.slug)),files=new Set(await readdir(new URL('../books/press/',import.meta.url)));
assert.equal(new Set(SUBJECTS.map(s=>s.id)).size,8);
let total=0;
for(const s of SUBJECTS){
 assert(s.books.length&&s.books.every(b=>slugs.has(b)&&files.has(b+'.txt')),s.id+' books');
 assert(s.notes.length>=5&&s.notes.every(([h,l])=>h&&l.length),s.id+' notes');
 assert(s.terms.length>=10&&s.terms.every(t=>t.length===2&&t.every(Boolean)),s.id+' terms');
 assert(s.questions.length>=12,s.id+' questions');
 for(const [q,right,wrong,why] of s.questions){assert(q&&right&&why,s.id+' '+q);assert.equal(wrong.length,3,q);assert.equal(new Set([right,...wrong]).size,4,'repeated option: '+q);}
 assert.equal(new Set(s.questions.map(q=>q[0])).size,s.questions.length);total+=s.questions.length;
}
const answer=(id,n)=>SUBJECTS.find(s=>s.id===id).questions[n][1],is=(id,n,v)=>assert.equal(answer(id,n),String(v),id+' '+n);
// Computer science
is('cs',0,'−'+(256-0b11110110));is('cs',1,0x3B);is('cs',5,Math.round((.9*5+.1*105)*10)/10+' ns');is('cs',6,5+20-1);is('cs',13,30/50*100+'%');
// Data structures
{const s=[];for(const t of '5 3 2 * + 4 -'.split(' ')){if(/\d/.test(t))s.push(+t);else{const b=s.pop(),a=s.pop();s.push(t==='*'?a*b:t==='+'?a+b:a-b);}}is('ds',0,s[0]);}
{const t=Array(7);let at;for(const k of [10,17,3]){at=k%7;while(t[at]!==undefined)at=(at+1)%7;t[at]=k;}is('ds',2,at);}
{const add=(n,k)=>n?(k<n.k?{...n,l:add(n.l,k)}:{...n,r:add(n.r,k)}):{k},post=n=>n?[...post(n.l),...post(n.r),n.k]:[];is('ds',3,post([50,30,70,20,40,60].reduce(add,null)).join(' '));}
// Statistics
is('stat',1,Math.round((.5+.4-.2)*10)/10);assert(Math.abs(.01*.9/(.01*.9+.99*.09)-.0917)<.001);is('stat',3,Math.sqrt(100*.25));is('stat',6,(50-1.96).toFixed(2)+' 到 '+(50+1.96).toFixed(2));is('stat',10,.8*5/2);is('stat',11,.36);
// Networks
is('net',0,2**6-2);is('net',1,'192.168.5.'+(77&~31));is('net',11,2*8/8+' 秒');
// Operating systems
{const wait=l=>{let t=0,w=0;for(const x of l){w+=t;t+=x;}return w;};assert.equal(wait([1,3,6]),5);is('os',1,wait([6,3,1])/3);}
is('os',5,'頁 '+Math.floor(8200/4096)+'，位移 '+8200%4096);
{let f=[],miss=0;for(const p of [1,2,3,1,4,2]){if(f.includes(p))f=f.filter(x=>x!==p);else{miss++;if(f.length===3)f.shift();}f.push(p);}is('os',6,miss);}
is('os',8,Math.round(.9*110+.1*210)+' ns');
// Algorithms
{const best=Array(6).fill(0);for(const [w,v] of [[2,3],[3,4],[4,5]])for(let c=5;c>=w;c--)best[c]=Math.max(best[c],best[c-w]+v);is('algo',6,best[5]);}
{const lcs=(a,b)=>!a||!b?0:a[0]===b[0]?1+lcs(a.slice(1),b.slice(1)):Math.max(lcs(a.slice(1),b),lcs(a,b.slice(1)));is('algo',7,lcs('ABCBD','ACBD'));}
{const up={},find=x=>up[x]?find(up[x]):x;let sum=0;for(const [a,b,w] of [['A','B',1],['B','C',2],['A','C',3],['C','D',4],['B','D',5]]){const x=find(a),y=find(b);if(x!==y){up[x]=y;sum+=w;}}is('algo',9,sum);}
// Spaced repetition: right answers move on only when due; a wrong one starts again.
const d='2027-03-01';let r=answered(null,true,d);
assert.deepEqual([r.box,r.due],[1,plusDays(d,BOX_DAYS[1])]);assert(!isDue(r,d));
assert.equal(answered(r,true,d).box,1,'Practice before the date does not move a question on');
r=answered(r,true,r.due);assert.equal(r.box,2);r=answered(r,false,d);assert.deepEqual([r.box,r.due],[0,plusDays(d,1)]);
assert.equal(plusDays('2027-12-31',1),'2028-01-01');assert.match(today(),/^\d{4}-\d\d-\d\d$/);
console.log('Exam line: '+SUBJECTS.length+' subjects, '+total+' questions');
