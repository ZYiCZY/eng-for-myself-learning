// The Nine Stars without a browser: every question is answerable, every picture exists, and every line is spoken in the right voice.
import assert from 'node:assert/strict';
import {existsSync,statSync} from 'node:fs';
globalThis.localStorage={m:{},getItem(k){return this.m[k]??null;},setItem(k,v){this.m[k]=String(v);},removeItem(k){delete this.m[k];}};
const {CHAPTERS,PROLOGUE,storyLines}=await import('../js/map-story.js'),{QUESTS}=await import('../js/place-quests.js'),{NODES,REGIONS}=await import('../js/world-atlas.js');
const {chapterState,chapterOpen,starsFound,chapterKey}=await import('../js/star-progress.js'),{characterVoice}=await import('../js/human-audio.js'),{CHARACTER_AUDIO}=await import('../js/character-voice-catalog.js'),{CHARACTER_RECORDINGS}=await import('../js/character-recordings.js'),{normLine}=await import('../js/voice-key.js');
const {SKILLS}=await import('../js/skill-lab.js').catch(()=>({})),cjk=/[\u4e00-\u9fff]/,file=p=>new URL('../'+p,import.meta.url);
assert.equal(CHAPTERS.length,9);assert.deepEqual(CHAPTERS.map(c=>c.id).sort(),NODES.map(n=>n.id).sort());assert.ok(existsSync(file('assets/guild/map-world.webp')));
assert.equal(CHAPTERS.slice(0,8).map(c=>c.word).join(' '),'We were never lost only waiting for you');
let asked=0;const kinds={};
for(const c of CHAPTERS){
 assert.ok(existsSync(file('assets/guild/map-'+c.id+'.webp')),c.id);assert.equal(c.spots.length,3);
 for(const s of c.spots){
  assert.ok(s.x>5&&s.x<95&&s.y>5&&s.y<92,c.id+' '+s.label);const qs=s.beats.filter(b=>b.q);assert.equal(qs.length,2,c.id+' '+s.label);assert.ok(s.beats[0].who);
  for(const {q} of qs){
   asked++;kinds[q.kind]=(kinds[q.kind]||0)+1;assert.ok(cjk.test(q.why)&&q.skill,q.stem);
   if(q.options){assert.equal(q.options.length,3);assert.equal(new Set(q.options).size,3);assert.ok(q.options[q.answer]);}
   if(q.kind==='order'){assert.deepEqual([...q.mix].sort(),q.parts.map((_,i)=>i));assert.notDeepEqual(q.mix,q.parts.map((_,i)=>i));assert.equal(new Set(q.parts).size,q.parts.length);}
   if(q.kind==='error')assert.ok(q.parts[q.answer]&&q.fix!==q.parts[q.answer]);
   if(q.kind==='type'){assert.ok(!new RegExp(q.word,'i').test(q.en),q.word);assert.ok(new RegExp('\\b'+q.word+'\\b','i').test(q.example));}
  }
 }
 for(const b of [...c.open,...c.close,...c.spots.flatMap(s=>s.beats)])if(b.who){assert.ok(cjk.test(b.zh)&&!cjk.test(b.en),b.en);assert.ok(existsSync(file('assets/sprites/'+b.who.toLowerCase()+'.webp')),b.who);}
}
assert.equal(asked,54);for(const k of ['fill','listen','error','order','type'])assert.ok(kinds[k]>=6,k+' '+kinds[k]);
// Everyone but Chloe (whose lines are the player's own) speaks in the voice that was approved for them.
let spoken=0;const lines=[...PROLOGUE,...storyLines(),...Object.values(QUESTS).flatMap(q=>q.beats)].filter(b=>b.who&&b.who!=='Chloe');
for(const {who,en} of lines){
 if(Object.hasOwn(CHARACTER_RECORDINGS,who)){assert.ok(!storyLines().some(x=>x.who===who),who+' has a chosen recording, so new lines need recording first');continue;}
 const p=characterVoice(who),x=CHARACTER_AUDIO.find(x=>x.character===who&&x.voice===p.voice&&x.speed===p.speed&&x.accent===p.accent&&!x.expression&&normLine(x.text)===normLine(en));
 assert.ok(x,who+': '+en);assert.ok(statSync(file(x.url)).size>4000,x.url);spoken++;
}
// One star opens the next place, and nothing in storage can break the page.
assert.ok(chapterOpen('castle',{})&&!chapterOpen('forest',{})&&!chapterOpen('nowhere',{}));
const log={[chapterKey('castle')]:{done:true,stars:9,spots:[{at:99,slips:-3},null,'x']}};assert.ok(chapterOpen('forest',log)&&!chapterOpen('tower',log));assert.equal(starsFound(log),1);
const s=chapterState('castle',log);assert.equal(s.stars,3);assert.equal(s.spots[0].at,CHAPTERS[0].spots[0].beats.length-1);assert.equal(s.spots[0].slips,0);
assert.ok(REGIONS.length===3);console.log('Nine Stars: 9 chapters, '+asked+' questions, '+spoken+' spoken lines in the approved voices.');
