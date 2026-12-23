// The island's timetable, messages and lessons: every friend has a full day, every line is filled in, every answer exists.
import assert from 'node:assert/strict';
import {NAMES10,TEXTS,WHERE,plan,today,fill,arriving,INDOOR,weekday,clock} from '../town/js/life.js';
import {LESSONS,everyLesson,lessonOf} from '../town/js/lessons.js';
import {VOICE} from '../town/js/voices.js';
assert.deepEqual([...NAMES10].sort(),Object.keys(VOICE).sort());assert.equal(weekday(5*1440),5);assert.equal(clock(9*60+5),'9:05');
for(const n of NAMES10)for(const d of [0,5]){const l=today(n,d*1440);assert.equal(l[0][0],0);l.forEach(([h,p],i)=>{assert(WHERE[p],n+' '+p);assert(!i||h>l[i-1][0],n+' hours in order');});for(let h=0;h<24;h++)assert(plan(n,(d*24+h)*60).until>h);}
for(const n of NAMES10){const T=TEXTS[n];for(const k of ['inv','yes','no','here','late','come','busy'])for(const s of fill(T[k],n,600))assert(s&&!/[{}]|undefined/.test(s),n+' '+k);assert(T.chat.length>1);for(const [m,...o] of T.chat){assert.equal(m.length,2);assert(o.length>1&&o.every(([a,b])=>a.length===2&&b.length===2));}}
let mail=0,senders=new Set();for(let h=0;h<24*28;h++){const m=arriving(h);assert.deepEqual(m,arriving(h));if(!m)continue;mail++;senders.add(m.n);assert(m.at>=h*60&&m.at<h*60+60);if(m.ask==='inv'){assert(INDOOR.includes(m.place));assert.equal(plan(m.n,m.at).place,m.place);assert(m.until*60>m.at+60);}}
assert(mail>28*3&&mail<28*10,'messages in four weeks: '+mail);assert(senders.size>=9,[...senders].join());
assert.equal(everyLesson().length,LESSONS.length*3);
for(const l of everyLesson()){assert.equal(lessonOf(l.id).title,l.title);assert(l.teach.length===2&&l.qs.length===4,l.id);for(const x of l.qs){assert(x.a.length===3&&new Set(x.a).size===3&&x.a[x.ok]&&x.why&&x.whyZh,l.id+': '+x.s);}}
console.log('Town data: '+NAMES10.length+' timetables, '+mail+' messages in 28 days, '+everyLesson().length+' lessons passed.');
// The cottage: every piece is on a shelf once, has art, a price, and the first house is allowed as it stands.
import {GOODS,SHELVES,PAINTS,firstHouse,tidy,allowed,VISIT} from '../town/js/house.js';
import {ATLAS} from '../town/js/atlas.js';
const shelf=SHELVES.flatMap(s=>s[2]);assert.deepEqual([...shelf].sort(),Object.keys(GOODS).sort());for(const k in GOODS){const g=GOODS[k];assert(ATLAS[g[0]][g[1]],k);assert(g[4]>0&&g[5]>0&&['floor','rug','wall'].includes(g[6]),k);if(g[7]?.act==='sleep')assert.deepEqual(ATLAS.bedsleep[g[1]].slice(2),ATLAS.beds[g[1]].slice(2),k);}
assert.deepEqual(tidy(firstHouse()),firstHouse());assert.deepEqual(tidy({items:'x'}),firstHouse());assert.equal(tidy({items:[{id:3,k:'nothing',r:'home',x:1,y:1},{id:4,k:'piano',r:'garden',x:1,y:1},{id:9,k:'piano',r:'',x:0,y:0}],paints:['navy','?'],paint:{home:'navy',moon:'navy'}}).items.length,1);assert(!allowed('piano','garden')&&allowed('bench','garden'));assert.deepEqual(Object.keys(VISIT).sort(),[...NAMES10].sort());assert(PAINTS.cream);
console.log('Cottage: '+shelf.length+' pieces, '+Object.keys(PAINTS).length+' colours passed.');
// Out and about: goods, recipes, the doctor, the train and the sea.
import {GOODS2,AISLES,RECIPES,SILLY,AILMENTS,ONBOARD,CATCH,BOTTLES,AT2,FAV2} from '../town/js/outings.js';
import {bit} from '../town/js/sprites.js';import {MISSIONS} from '../town/js/data.js';import {BUILDINGS} from '../town/js/island.js';
const painted=k=>{const [s,i]=bit(k);assert(ATLAS[s][i],k);};assert.deepEqual(Object.values(AISLES).flatMap(a=>a[2]).sort(),Object.keys(GOODS2).sort());for(const k in GOODS2){painted(k);assert(GOODS2[k][2]>0,k);if(GOODS2[k][3])assert(GOODS2[k][4].length===2&&!GOODS2[k][4].includes(GOODS2[k][3]),k);}
for(const k in RECIPES){painted(k);const r=RECIPES[k];assert(r.steps.length===5&&r.need.every(n=>GOODS2[n]),k);assert.equal(new Set(r.steps.map(s=>s[0])).size,5);}assert(SILLY.length>5);
for(const a of AILMENTS)for(const l of [a.say,a.since,a.so])assert(l.length===3&&new Set(l.map(x=>x[0])).size===3&&l.every(x=>x[1]),a.id);for(const [,o] of ONBOARD)assert.equal(o.filter(x=>x[2]).length,1);Object.keys(CATCH).forEach(painted);assert(BOTTLES.every(b=>b.a.length===3));
for(const n of NAMES10){assert(['market','station','bay','clinic'].every(p=>AT2[n][p]?.length===2),n);FAV2[n].forEach(painted);}assert.equal(new Set(Object.values(MISSIONS).map(m=>m.who)).size,10);for(const p of INDOOR)assert(p==='bay'||BUILDINGS.some(b=>b.id===p),p);
{const H=await import('../town/js/highstreet.js');for(const k in H.SHOPS2)for(const m of H.SHOPS2[k].menu){painted(m[0]);assert(m[3]>0,m[0]);}for(const n of NAMES10){assert.equal(H.THANKS[n].length,2);H.FAV3[n].forEach(painted);}
for(const n of H.NOTICES)assert(n.en&&n.zh&&n.q.length===2&&n.a.length===3&&new Set(n.a.map(a=>a[0])).size===3,n.t);assert.equal(new Set(H.WORDS.map(w=>w[0])).size,H.WORDS.length);assert.equal(new Set(H.WORDS.map(w=>w[1])).size,H.WORDS.length);const {FACES}=await import('../town/js/sprites.js');assert(H.BOOTH.every(b=>FACES.includes(b[2])));}
{const A=await import('../town/js/abroad.js');for(const k in A.SHOPS3)for(const m of A.SHOPS3[k].menu)painted(m[0]);for(const r of A.RIDDLES)assert(r.a.length===3&&new Set(r.a.map(a=>a[0])).size===3&&r.why&&r.whyZh,r.q);for(const [en,zh] of A.LINES)assert(zh&&en.split(' ').length>5,en);for(const k in A.SIGHTS)assert(A.SIGHTS[k].length>=3);for(const k in A.SETS)assert(ATLAS.seating[A.SETS[k].chair[0]]&&ATLAS.seating[A.SETS[k].table[0]],k);}
console.log('Outings: '+Object.keys(GOODS2).length+' groceries, '+Object.keys(RECIPES).length+' recipes, '+AILMENTS.length+' visits to the doctor passed.');
// The album backup: a ZIP goes out and comes back, damaged or foreign files change nothing.
{const {zip,unzip,crc,toBytes,toUrl}=await import('../town/js/photos.js');const {clean,fileName,unpack}=await import('../town/js/album.js');const E=new TextEncoder(),jpg=n=>Uint8Array.from({length:n},(_,i)=>[255,216,255][i]??i*7&255);
assert.equal(crc(E.encode('123456789')),0xcbf43926);assert.deepEqual(toBytes(toUrl(jpg(70001))),jpg(70001));assert.equal(toBytes('data:text/html;base64,AAAA'),null);
const pack=async f=>new Uint8Array(await zip(f).arrayBuffer()),list=[{id:'p2',k:'paris',d:'2026/12/23',file:'a.jpg',w:['Percy','Nobody'],note:'Hello',extra:1},{id:'p3',k:'bay',d:'',file:'b.jpg'},{id:'../x',k:'bay',file:'b.jpg'},{id:'p4',k:'bay',file:'c.jpg'}];
const good=await pack([['a.jpg',jpg(500)],['b.jpg',jpg(300)],['c.jpg',E.encode('<script>'.repeat(40))],['album.json',E.encode(JSON.stringify({type:'ecu-town-album',version:1,photos:list}))]]);const back=await unzip(good);assert.deepEqual(back.get('b.jpg'),jpg(300));assert.equal(back.size,4);
const hurt=good.slice();hurt[60]^=255;assert(!(await unzip(hurt)).has('a.jpg'),'a damaged picture is left out');await assert.rejects(unzip(E.encode('not a zip at all, sorry')));const mine=[];await assert.rejects(unpack(await pack([['x.txt',E.encode('x')]]),mine,NAMES10));assert.equal(mine.length,0);
assert.deepEqual(clean(list[0],NAMES10),{k:'paris',id:'p2',d:'2026/12/23',w:['Percy'],note:'Hello'});assert.equal(clean(list[2],NAMES10),null);assert.equal(fileName(list[0],0,'Paris'),'001 Paris 2026-12-23.jpg');
if(process.env.TOWN_ZIP)(await import('node:fs')).writeFileSync(process.env.TOWN_ZIP,good);console.log('Album: backup file passed.');}
// Orders in three steps, and what there is to say aloud.
{const V=await import('../town/js/service.js'),{LINES}=await import('../town/js/lines.js'),{QUESTIONS,heardWords}=await import('../town/js/speaking.js'),{existsSync}=await import('node:fs'),{CHARACTER_AUDIO}=await import('../js/character-voice-catalog.js');
const trays=JSON.stringify(V.TRAYS);for(const l of ['easy','normal','stretch']){assert(V.waysAt(l).length>1,l);assert(V.shiftAt(l).length>2,l);assert.equal(QUESTIONS[l].length,4);for(const [q,z,s,a,az,use] of QUESTIONS[l])assert(q&&z&&a&&az&&s>=30&&s<=60&&use.length===3,q);}for(const k of V.TRAYS)painted(k);assert(trays.length>10);
assert.deepEqual(Object.keys(LINES).sort(),[...NAMES10].sort());for(const n in LINES){assert.equal(LINES[n].map(l=>l[0]).join(''),'eennhh',n);for(const [,en,zh,tip,file] of LINES[n]){assert(zh&&tip,en);assert(existsSync(new URL('../assets/neural-audio/characters/'+file,import.meta.url)),file);assert(CHARACTER_AUDIO.some(a=>a.character===n&&a.text===en&&a.url.endsWith('/'+file)),n+' says it in their own voice: '+en);}}
assert.deepEqual(heardWords('Yeah, that works. See you then.','well yeah works see you').map(x=>x[1]),[true,false,true,true,true,false]);assert(heardWords('This is gonna be fun.','this is going to be fun').every(x=>x[1]));assert(heardWords('Hello there',"").every(x=>!x[1]));
console.log('Speaking: '+Object.values(LINES).flat().length+' lines, 12 questions passed.');}
