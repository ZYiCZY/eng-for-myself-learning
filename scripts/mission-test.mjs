// The Story Quests without a browser: every mission can be played, every ending can be reached, and every line has a voice.
import assert from 'node:assert/strict';
import {existsSync,statSync} from 'node:fs';
globalThis.localStorage={m:{},getItem(k){return this.m[k]??null;},setItem(k,v){this.m[k]=String(v);},removeItem(k){delete this.m[k];}};
const {MISSIONS,VOICES,face,missionLines,readMissionLog,saveMissionLog}=await import('../js/missions.js'),R=await import('../js/mission-run.js'),{lineKey}=await import('../js/voice-key.js'),{NEURAL_LINES}=await import('../js/neural-lines-catalog.js');
const {matchAudio,matchRecordedAudio}=await import('../js/human-audio.js'),cjk=/[\u4e00-\u9fff]/,file=p=>new URL('../'+p.replace(/^\.\//,''),import.meta.url);
assert.deepEqual(MISSIONS.map(m=>m.id),['cafe','flight','office','flat','investigation','bridge']);
for(const id of ['cafe','office','investigation','bridge'])assert.ok(existsSync(file('assets/covers/quest-'+id+'.webp')));
let beats=0,asked=0,lines=0;const voiced=new Map();
for(const m of MISSIONS){
 assert.ok(existsSync(file('assets/missions/'+m.art+'.webp')),m.id);assert.ok(cjk.test(m.zh+m.teaser)&&!cjk.test(m.title));beats+=m.beats.length;
 assert.equal(new Set(m.endings.map(e=>e.id)).size,m.endings.length);assert.ok(m.endings.at(-1).when({m:{},f:{}}),m.id+' always ends');
 for(const e of m.endings)assert.ok(cjk.test(e.title+e.zh)&&!cjk.test(e.en)&&e.stars>=1&&e.stars<=3);
 const meters=new Set(m.meters.map(x=>x.id)),fits=x=>Object.keys(x||{}).every(k=>meters.has(k)),clues=new Set(Object.keys(m.clues||{})),given=new Set();
 assert.ok(fits(m.cost));
 for(const [n,b] of m.beats.entries()){
  const at=m.id+' '+n;if(b.kind)asked++;
  if(b.en)assert.ok(!cjk.test(b.en)&&cjk.test(b.zh),at);if(b.who)assert.ok(VOICES[b.who],at+' '+b.who);if(b.why)assert.ok(cjk.test(b.why),at);
  if(b.kind==='say'){assert.ok(b.options.length>=2&&b.options.some(x=>x.good===2),at);for(const x of b.options){assert.ok(VOICES[x.re[0]]&&!cjk.test(x.re[1])&&cjk.test(x.re[2])&&cjk.test(x.why),at);assert.ok(fits(x.fx),at);}}
  if(b.kind==='hear'){assert.equal(new Set(b.options).size,3,at);assert.ok(b.options[b.answer],at);}
  if(b.kind==='read')assert.ok(b.docs[b.answer[0]]?.[1][b.answer[1]],at);
  if(b.kind==='plan')for(const r of b.rows)assert.ok(r[1][r[2]]!==undefined&&new Set(r[1]).size===r[1].length,at);
  if(b.kind==='plan')assert.ok(b.rows.some((r,i)=>r[2]!==i),at+' answers run straight down');
  if(b.kind==='line')assert.ok(new Set(b.events).size===b.events.length&&b.events.length>=4,at);
  if(b.kind==='look')for(const s of b.spots){assert.ok(s[0]>4&&s[0]<96&&s[1]>5&&s[1]<95&&clues.has(s[4]),at);given.add(s[4]);}
  if(b.kind==='ask'){assert.ok(b.limit<b.list.length,at);for(const x of b.list){assert.ok(clues.has(x[2]),at);given.add(x[2]);}}
  if(b.kind==='press'){for(const c of b.clues)assert.ok(given.has(c),at+' '+c+' is never found');assert.ok(fits(b.fx)&&fits(b.lose),at);}
  if(b.q){const q=b.q;assert.ok(cjk.test(q.why)&&q.skill,at);if(q.kind==='order'){assert.deepEqual([...q.mix].sort(),q.parts.map((_,i)=>i),at);assert.notDeepEqual(q.mix,q.parts.map((_,i)=>i),at);}if(q.kind==='error')assert.ok(q.parts[q.answer]&&q.fix!==q.parts[q.answer],at);if(q.kind==='type')assert.ok(!new RegExp(q.word,'i').test(q.en)&&new RegExp('\\b'+q.word+'\\b','i').test(q.example),at);if(q.kind==='fill')assert.ok(q.options[q.answer]&&q.options.length===3,at);}
 }
 assert.deepEqual([...given].sort(),[...clues].sort(),m.id+' has a clue nobody can find');
 const model=m.output.model.toLowerCase().replace(/’/g,"'");for(const w of m.output.must)assert.ok(w.split('|').some(x=>model.includes(x)),m.id+' '+w);
 for(const w of m.words)assert.ok(w.length===5&&cjk.test(w[3])&&!cjk.test(w[2]+w[4]),w[0]);
 // Each sentence has one voice, in the accent of the place, and nothing older gets in front of it.
 for(const [text,voice,region] of missionLines(m)){
  const key=lineKey(text),code=region==='us'?'u':'g',id=code+key;if(voiced.has(id)){assert.equal(voiced.get(id),voice[0]+voice[1]+voice[2],'two voices for: '+text);continue;}
  voiced.set(id,voice.join(''));lines++;if(process.env.NO_AUDIO)continue;
  assert.ok(NEURAL_LINES[key]?.includes(code),text);assert.ok(statSync(file('assets/neural-audio/lines/'+(code==='u'?'us':'gb')+'/'+key+'.mp3')).size>3000,text);
  const accent=code==='u'?'en-US':'en-GB';assert.equal(matchAudio(text,{accent}).items.length+matchRecordedAudio(text,{accent}).items.length,0,text);
 }
}
for(const who of Object.keys(VOICES))if(!['Announcement','Spokesperson'].includes(who))assert.ok(existsSync(file(face(who))),who);
// Play: `skill` is how often the player gets things right; the best player must get the best ending, and all endings must turn up.
function play(m,skill,rnd){
 const run=R.settle(m,R.newRun(m,1+Math.floor(rnd()*1e6))),pick=a=>a[Math.floor(rnd()*a.length)],good=()=>rnd()<skill;let guard=0;
 while(!R.finished(m,run)){
  assert.ok(guard++<900,m.id+' is stuck at '+run.at);const b=R.beatOf(m,run),s=run.b;
  if(R.ready(b,run)){R.advance(m,run);continue;}
  if(b.kind==='say'){const best=b.options.flatMap((x,i)=>x.good===2?[i]:[]);R.act(m,run,{i:good()?pick(best):Math.floor(rnd()*b.options.length)});}
  else if(b.kind==='hear')R.act(m,run,{i:good()?b.answer:Math.floor(rnd()*3)});
  else if(b.kind==='read'){const d=Math.floor(rnd()*b.docs.length);R.act(m,run,{i:good()?b.answer.join('.'):d+'.'+Math.floor(rnd()*b.docs[d][1].length)});}
  else if(b.kind==='plan'){const g=good()||s.missed&&rnd()<.4;b.rows.forEach((r,k)=>R.act(m,run,{row:String(k),i:g?r[2]:Math.floor(rnd()*r[1].length)}));R.act(m,run,{});}
  else if(b.kind==='line')R.act(m,run,{i:good()?(s.put||[]).length:Math.floor(rnd()*b.events.length)});
  else if(b.kind==='look')R.act(m,run,{i:b.spots.findIndex((_,i)=>!s.seen?.includes(i))});
  else if(b.kind==='ask'){const later=m.beats.slice(run.at).filter(x=>x.kind==='press'),left=b.list.map((x,i)=>[x[2],i]).filter(x=>!s.asked?.includes(x[1])),need=left.filter(x=>later.some(p=>p.clues.includes(x[0])&&!p.clues.some(c=>run.clues.includes(c))));R.act(m,run,{i:(good()&&need.length?need[0]:pick(left))[1]});}
  else if(b.kind==='press'){const have=run.clues.filter(c=>b.clues.includes(c));R.act(m,run,{i:good()&&have.length?have[0]:rnd()<.4||!run.clues.length?'pass':pick(run.clues)});}
  else R.judge(m,run,good()||rnd()<.35);
  for(const x of m.meters)assert.ok(run.m[x.id]>=(x.min??0)&&run.m[x.id]<=x.max);
 }
 return [R.endingOf(m,run),run];
}
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
for(const m of MISSIONS){
 const seen={},rate=k=>{const c={};for(let i=0;i<1500;i++){const e=play(m,k,rnd)[0];seen[e.id]=(seen[e.id]||0)+1;c[e.stars]=(c[e.stars]||0)+1;}return [1,2,3].map(n=>Math.round((c[n]||0)/15)+'%').join(' / ');};
 const table=[1,.85,.6,0].map(k=>k*100+'%: '+rate(k));if(process.env.SHOW)console.log(m.id,'(1★ / 2★ / 3★)',table.join('  '),seen);
 for(const e of m.endings)assert.ok(seen[e.id],m.id+': nobody ever reached '+e.id);
 let top=0;for(let i=0;i<40;i++)top=Math.max(top,play(m,1,rnd)[0].stars);assert.equal(top,3,m.id+' best play');
 for(let i=0;i<100;i++)assert.ok(play(m,1,rnd)[0].stars>=2,m.id+' good play must not end badly');
}
// A saved game comes back where it was; one that no longer fits is dropped, and old records stay.
const m=MISSIONS[0],run=R.newRun(m,5);R.advance(m,run);R.advance(m,run);R.act(m,run,{i:1});const back=R.readRun(m,JSON.parse(JSON.stringify({...run,n:m.beats.length})));
assert.deepEqual([back.at,back.m,back.b,back.notes],[run.at,run.m,run.b,run.notes]);for(const bad of [null,{},{at:-1,n:m.beats.length},{at:2,n:3},'x'])assert.equal(R.readRun(m,bad),null);
localStorage.setItem('ecu_story_missions_v1',JSON.stringify({cafe:{completed:true,score:3,total:3,output:'My own words.'}}));saveMissionLog('cafe',{run:null,stars:2});assert.equal(readMissionLog().cafe.output,'My own words.');assert.equal(readMissionLog().cafe.completed,true);
const o=new Set();for(let i=1;i<40;i++)o.add(R.shuffled(3,i).join(''));assert.ok(o.size>=5);
console.log('Story Quests: '+MISSIONS.length+' missions, '+beats+' beats, '+asked+' things to do, '+MISSIONS.reduce((a,x)=>a+x.endings.length,0)+' endings, '+lines+' voiced lines.');
