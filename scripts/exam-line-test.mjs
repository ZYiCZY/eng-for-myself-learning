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
// Second set (weighted towards the topics that come up most often)
const show=a=>'['+a.join(', ')+']',index=(id,start)=>{const i=SUBJECTS.find(s=>s.id===id).questions.findIndex(q=>q[0].startsWith(start));assert(i>=0,id+' '+start);return i;},at=(id,start,v)=>is(id,index(id,start),v);
{const f=n=>n<2?n:f(n-1)+2*f(n-2);at('cs','f(0)',f(5));}
at('cs','十進位 26.375',(26.375).toString(2));at('cs','4 顆 2 TB',(4-1)*2+' TB');assert.equal(0xF7&0x0F,7);
{const h=n=>n?n.h:0,mk=(k,l,r)=>({k,l,r,h:1+Math.max(h(l),h(r))}),right=n=>mk(n.l.k,n.l.l,mk(n.k,n.l.r,n.r)),left=n=>mk(n.r.k,mk(n.k,n.l,n.r.l),n.r.r);
 const add=(n,k)=>{if(!n)return mk(k,null,null);n=k<n.k?mk(n.k,add(n.l,k),n.r):mk(n.k,n.l,add(n.r,k));const b=h(n.l)-h(n.r);
  if(b>1)return right(k<n.l.k?n:mk(n.k,left(n.l),n.r));if(b<-1)return left(k>n.r.k?n:mk(n.k,n.l,right(n.r)));return n;};
 at('ds','AVL 樹依序插入 10、30、20',[10,30,20].reduce(add,null).k);at('ds','AVL 樹依序插入 50',[50,30,70,20,40,10].reduce(add,null).k);}
at('ds','陣列 A[10][8]',1000+(3*8+5)*4);at('ds','環狀佇列',(6+5)%8);
{const down=(a,i)=>{for(;;){let m=i;for(const c of [2*i+1,2*i+2])if(c<a.length&&a[c]>a[m])m=c;if(m===i)return;[a[i],a[m]]=[a[m],a[i]];i=m;}};
 const a=[3,9,2,7,10];for(let i=1;i>=0;i--)down(a,i);at('ds','把 [3, 9',show(a));}
{const t=Array(11);let pos;for(const k of [22,33]){pos=k%11;while(t[pos]!==undefined)pos=(pos+1+k%9)%11;t[pos]=k;}at('ds','表長 11',pos);}
{const out=[],ops=[],rank={'＋':1,'−':1,'×':2,'÷':2};for(const c of '(A＋B)×C−D÷E'){if(/[A-E]/.test(c))out.push(c);else if(c==='(')ops.push(c);else if(c===')'){while(ops.at(-1)!=='(')out.push(ops.pop());ops.pop();}else{while(rank[ops.at(-1)]>=rank[c])out.push(ops.pop());ops.push(c);}}
 at('ds','(A＋B)',[...out,...ops.reverse()].join(' '));}
at('mis','網站本月',50/2000*100+'%');at('mis','廣告花了',6000/15+' 元');at('mis','月初有',40/1000*100+'%');
at('stat','公正骰子',21/6);{const x=[2,4,6],m=4;at('stat','樣本資料 2',x.reduce((s,v)=>s+(v-m)**2,0)/(x.length-1));}at('stat','H₀','t＝'+(54-50)/(8/Math.sqrt(16))+'，自由度 '+(16-1));
at('net','/22',2**10-2);{const m=(~0<<12)>>>0;at('net','/20',[24,16,8,0].map(b=>m>>>b&255).join('.'));}
{const n=ip=>ip.split('.').reduce((s,x)=>s*256+ +x,0),net=ip=>Math.floor(n(ip)/2**11),q=SUBJECTS.find(s=>s.id==='net').questions[index('net','主機 172.16.9.10')];assert.equal(net(q[1]),net('172.16.9.10'));for(const w of q[2])assert.notEqual(net(w),net('172.16.9.10'));}
at('net','TCP 慢啟動',2**4+' MSS');
at('os','程式連續',2**3);
{const need={A:6,B:2,C:5},have={A:3,B:2,C:2},orders=['ABC','ACB','BAC','BCA','CAB','CBA'].filter(o=>{let free=10-7;for(const p of o){if(need[p]>free)return false;free+=have[p];}return true;});assert.equal(orders.length,1);at('os','某資源',[...orders[0]].join(' → '));}
{const left={A:7,B:3},end={};for(let t=0;t<10;t++){const p=t>=2&&left.B&&left.B<left.A?'B':left.A?'A':'B';if(!--left[p])end[p]=t+1;}at('os','A 在 0 到達',((end.A-0-7)+(end.B-2-3))/2);}
{const q=[['A',5],['B',3],['C',1]],end={};let t=0;while(q.length){const [p,n]=q.shift(),run=Math.min(2,n);t+=run;if(n>run)q.push([p,n-run]);else end[p]=t;}at('os','A、B、C 同時',end.C);}
{const f=[];let miss=0;for(const p of [1,2,3,1,4,1])if(!f.includes(p)){miss++;if(f.length===3)f.shift();f.push(p);}at('os','3 個頁框、FIFO',miss);}
at('os','TLB 有 64',64*4+' KB');at('os','磁碟 8 GB',2**33/2**12/8/1024+' KB');
{const a=[5,1,4,2];for(let i=0;i<3;i++)if(a[i]>a[i+1])[a[i],a[i+1]]=[a[i+1],a[i]];at('algo','氣泡排序',show(a));}
at('algo','在 1,000',Math.floor(Math.log2(1000))+1);at('algo','河內塔',2**5-1);
{const d={S:0,A:Infinity,B:Infinity,C:Infinity};for(let i=0;i<3;i++)for(const [a,b,w] of [['S','A',4],['S','B',1],['B','A',2],['A','C',1],['B','C',6]])d[b]=Math.min(d[b],d[a]+w);at('algo','有向邊',d.C);}
{const w=n=>n<2?1:w(n-1)+w(n-2);at('algo','每次可走',w(6));}at('algo','只靠',Math.log2(32));
{const up={},find=x=>up[x]?find(up[x]):x;for(const [a,b] of ['AB','BC','DE'])if(find(a)!==find(b))up[find(a)]=find(b);at('algo','無向圖有 A',new Set([...'ABCDEF'].map(find)).size);}
// Existing records are keyed by position, so the first 101 questions must stay where they were.
assert.deepEqual([['cs',13,'模型抓出'],['ds',11,'只用佇列'],['mis',11,'依波特五力'],['stat',12,'想知道「性別」'],['net',11,'8 Mbps'],['os',11,'RR 排程'],['db',12,'當機後讀日誌'],['algo',12,'下列函數']].filter(([id,n,start])=>index(id,start)!==n),[]);
// Spaced repetition: right answers move on only when due; a wrong one starts again.
const d='2027-03-01';let r=answered(null,true,d);
assert.deepEqual([r.box,r.due],[1,plusDays(d,BOX_DAYS[1])]);assert(!isDue(r,d));
assert.equal(answered(r,true,d).box,1,'Practice before the date does not move a question on');
r=answered(r,true,r.due);assert.equal(r.box,2);r=answered(r,false,d);assert.deepEqual([r.box,r.due],[0,plusDays(d,1)]);
assert.equal(plusDays('2027-12-31',1),'2028-01-01');assert.match(today(),/^\d{4}-\d\d-\d\d$/);
console.log('Exam line: '+SUBJECTS.length+' subjects, '+total+' questions');
