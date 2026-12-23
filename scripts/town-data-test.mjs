// The island's timetable, messages and lessons: every friend has a full day, every line is filled in, every answer exists.
import assert from 'node:assert/strict';
import {NAMES10,TEXTS,WHERE,plan,today,fill,arriving,INDOOR,weekday,clock} from '../town/js/life.js';
import {LESSONS} from '../town/js/lessons.js';
import {VOICE} from '../town/js/voices.js';
assert.deepEqual([...NAMES10].sort(),Object.keys(VOICE).sort());assert.equal(weekday(5*1440),5);assert.equal(clock(9*60+5),'9:05');
for(const n of NAMES10)for(const d of [0,5]){const l=today(n,d*1440);assert.equal(l[0][0],0);l.forEach(([h,p],i)=>{assert(WHERE[p],n+' '+p);assert(!i||h>l[i-1][0],n+' hours in order');});for(let h=0;h<24;h++)assert(plan(n,(d*24+h)*60).until>h);}
for(const n of NAMES10){const T=TEXTS[n];for(const k of ['inv','yes','no','here','late','come','busy'])for(const s of fill(T[k],n,600))assert(s&&!/[{}]|undefined/.test(s),n+' '+k);assert(T.chat.length>1);for(const [m,...o] of T.chat){assert.equal(m.length,2);assert(o.length>1&&o.every(([a,b])=>a.length===2&&b.length===2));}}
let mail=0,senders=new Set();for(let h=0;h<24*28;h++){const m=arriving(h);assert.deepEqual(m,arriving(h));if(!m)continue;mail++;senders.add(m.n);assert(m.at>=h*60&&m.at<h*60+60);if(m.ask==='inv'){assert(INDOOR.includes(m.place));assert.equal(plan(m.n,m.at).place,m.place);assert(m.until*60>m.at+60);}}
assert(mail>28*3&&mail<28*10,'messages in four weeks: '+mail);assert(senders.size>=9,[...senders].join());
for(const l of LESSONS){assert(l.teach.length===2&&l.qs.length===4,l.id);for(const x of l.qs){assert(x.a.length===3&&new Set(x.a).size===3&&x.a[x.ok]&&x.why&&x.whyZh,l.id+': '+x.s);}}
console.log('Town data: '+NAMES10.length+' timetables, '+mail+' messages in 28 days, '+LESSONS.length+' lessons passed.');
