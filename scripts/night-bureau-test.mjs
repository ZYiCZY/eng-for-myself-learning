// Every night can be solved, and every contradiction points at evidence the player really finds.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
globalThis.localStorage={m:{},getItem(k){return this.m[k]??null;},setItem(k,v){this.m[k]=String(v);},removeItem(k){delete this.m[k];}};
const {NIGHT_CASES,EPILOGUE}=await import('../js/night-cases.js');
const {STEPS,rankFor,mix,encode,nightState}=await import('../js/night-bureau.js');
const {CASES}=await import('../js/interactive-stories.js');
const both=(p,what)=>{assert.ok(Array.isArray(p)&&p[0]&&p[1],what+' needs English and Chinese');assert.ok(!/[\u4e00-\u9fff]/.test(p[0]),what+' English has Chinese in it');assert.ok(/[\u4e00-\u9fff]/.test(p[1]),what+' Chinese is missing');};
assert.equal(NIGHT_CASES.length,5);
assert.equal(new Set(NIGHT_CASES.map(c=>c.puzzle.type)).size,5,'each night has its own kind of puzzle');
for(const c of NIGHT_CASES){
 const at=c.id+': ';
 assert.ok(existsSync(new URL('../assets/night/'+c.img+'.webp',import.meta.url)),at+'picture');
 assert.equal(CASES.find(x=>x.id===c.id)?.qs.length,3,at+'final questions');
 for(const x of [...c.open,...c.close])both([x[1],x[2]],at+'line by '+x[0]);
 assert.equal(c.find.length,Object.keys(c.evidence).length,at+'all evidence can be found');
 for(const f of c.find){assert.ok(c.evidence[f.k],at+f.k);both(f.ask,at+'riddle');both([c.evidence[f.k][2],c.evidence[f.k][3]],at+f.k);assert.ok(f.x>=0&&f.y>=0&&f.x+f.w<=100&&f.y+f.h<=100,at+f.k+' is inside the picture');}
 // On a 340px wide scene a target is at least 44px, and two targets must not cover each other's centre.
 const box=f=>{const W=340,H=W*2/3,w=Math.max(44,f.w*W/100),h=Math.max(44,f.h*H/100),x=(f.x+f.w/2)*W/100,y=(f.y+f.h/2)*H/100;return {x,y,l:x-w/2,r:x+w/2,t:y-h/2,b:y+h/2};};
 for(const a of c.find)for(const b of c.find)if(a!==b){const p=box(a),q=box(b);assert.ok(!(p.x>q.l&&p.x<q.r&&p.y>q.t&&p.y<q.b),at+a.k+' is hidden by '+b.k);}
 assert.equal(c.talks.length,2);
 for(const t of c.talks){assert.ok(t.lines[t.lie],at+'lie');for(const k of [t.proof,...(t.also||[])])assert.ok(c.evidence[k],at+'proof '+k);both(t.why,at+'why');for(const l of t.lines){both(l,at+'statement');both([l[2],l[3]],at+'press');}}
 const p=c.puzzle;both(p.intro,at+'puzzle');assert.ok(p.rounds.length*(p.type==='strips'||p.type==='map'?2:1)>=3,at+'puzzle length');
 for(const r of p.rounds){
  if(p.type==='clock'){const [h,m]=r.at.split(':').map(Number),t=h*60+m;assert.ok(t>=660&&t<=720&&t%5===0,at+r.at+' can be set');}
  if(p.type==='strips'){assert.ok(r.lines.length>=4);r.lines.forEach(l=>both(l,at+'strip'));assert.equal(new Set(r.lines.map(l=>l[0])).size,r.lines.length);}
  if(p.type==='brew'||p.type==='cipher'){assert.ok(r.opts[r.a],at+'answer');assert.equal(new Set(r.opts.map(o=>o[0])).size,r.opts.length);}
  if(p.type==='cipher'){assert.ok(r.shift>0&&r.shift<26);assert.equal(encode(encode(r.plain,r.shift),-r.shift),r.plain);}
  if(p.type==='map'){assert.equal(r.people.length,new Set(Object.values(r.at)).size,at+'one person in each room');for(const n of r.people)assert.ok(r.rooms[r.at[n]],at+n);}
 }
 assert.ok(new Set(c.sort.map(x=>x[2])).size===3,at+'all three verdicts appear');
 c.sort.forEach(x=>{both(x,at+'claim');assert.ok(x[3]);});both(c.piece,at+'piece');
 for(let i=0;i<9;i++)if(p.type==='strips')for(const r of p.rounds){const m=mix(r.lines.length,i);assert.deepEqual([...m].sort((a,b)=>a-b),r.lines.map((_,i)=>i));assert.notDeepEqual(m,r.lines.map((_,i)=>i));}
}
EPILOGUE.letter.forEach(p=>both(p,'letter'));
assert.deepEqual([0,1,2,4,5,8,9].map(rankFor),['S','S','A','A','B','B','C']);
assert.equal(nightState('midnight',{'night:midnight':{step:'x',found:['nope'],slips:-3,rank:'Z'}}).step,-1);
assert.equal(STEPS.length,8);
console.log('Night Bureau: 5 nights solvable, evidence and answers line up.');
