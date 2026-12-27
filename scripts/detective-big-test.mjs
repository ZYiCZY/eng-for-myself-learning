// Big detective cases: each one can be finished, needs real work, and is fair. No screen: the rules are played directly.
import assert from 'node:assert/strict';
import {stat} from 'node:fs/promises';
import {BIG_CASES,bigKey,bigImage,bigLines,bigPercent,bigProgress,boardOf,challenge,evidenceOf,finalOpen,finalScore,learn,nextLead,placeOpen,plain,proofFits,starsForBig,topicsOf,unfound} from '../js/detective-big.js';
import {DETECTIVE_CASES} from '../js/detective-cases.js';
import {matchNeuralAudio,matchRecordedAudio} from '../js/human-audio.js';
import {characterVoice} from '../js/human-audio.js';
const file=p=>stat(new URL('../'+p.replace('./',''),import.meta.url));
const pair=(x,at)=>{assert(Array.isArray(x)&&x.length>=2,at);assert(/[A-Za-z]/.test(x[0])&&!/[\u4e00-\u9fff]/.test(x[0]),at+' English: '+x[0]);assert(/[\u4e00-\u9fff]/.test(x[1])||/^[A-Z][a-z]+$/.test(x[1]),at+' Chinese: '+x[1]);assert(!/—|→/.test(x[1]),at+' plain Chinese');};
assert.equal(BIG_CASES.length,3);assert.equal(new Set(BIG_CASES.map(c=>bigKey(c.id))).size,3);
for(const c of BIG_CASES){
 const at=c.id+': ',ev=Object.keys(c.ev),ids=new Set([...ev,...Object.entries(c.talk).flatMap(([w,l])=>l.flatMap(t=>['t:'+w+'.'+t.id,...(t.lie?['b:'+w+'.'+t.id]:[])])),...c.board.map(b=>'d:'+b.id),...c.events.map(e=>'e:'+e.id)]);
 const known=(l,w)=>{for(const x of l||[])assert(ids.has(x),at+w+' names '+x);};
 // Text and files
 assert(c.zh&&c.hook&&['uk','us'].includes(c.region)&&c.level&&c.minutes>=30,at+'details');
 for(const x of [...c.intro,...c.end,...c.events.flatMap(e=>[e.title,...e.text])])pair(x,at+'story');
 for(const id in c.ev){pair(c.ev[id],at+id);pair(c.ev[id].slice(2),at+id);}
 await file(bigImage(c));for(const id in c.places){await file('assets/mystery/scenes/'+c.places[id][2]+'.webp');for(const [e,x,y,w,h] of c.places[id][4]){assert(ev.includes(e),at+e);assert(x>=0&&y>=0&&w>=8&&h>=10&&x+w<=100&&y+h<=101,at+e+' lies on the picture');}}
 for(const id in c.places){const l=c.places[id][4];for(const a of l)for(const b of l)if(a!==b)assert(Math.abs(a[1]+a[3]/2-b[1]-b[3]/2)>(a[3]+b[3])/2-3||Math.abs(a[2]+a[4]/2-b[2]-b[4]/2)>(a[4]+b[4])/2-3,at+a[0]+' and '+b[0]+' overlap');}
 for(const id in c.places)known(c.places[id][3],id);
 assert.equal(Object.keys(c.people).length,5);assert.equal(new Set(Object.values(c.people).map(p=>p[2])).size,5);
 for(const w in c.talk){assert(c.people[w],at+w);for(const t of c.talk[w]){pair(t.q,at+t.id);pair(t.a,at+t.id);known(t.need,t.id);known(t.gives,t.id);if(t.lie){pair(t.lie.say,at+t.id);assert(t.lie.hint);known(t.lie.ev,t.id);known(t.lie.need,t.id);known(t.lie.gives,t.id);}}}
 for(const e of c.events){known(e.need,e.id);known(e.gives,e.id);}
 for(const b of c.board){pair(b.q,at+b.id);pair(b.why,at+b.id);assert(b.hint,at+b.id);known(b.need,b.id);known(b.gives,b.id);
  if(b.type==='word'){assert(b.answers.every(a=>a===plain(a)),at+b.id);assert(ev.includes(b.show));if(b.size)assert(b.answers.some(a=>a.length===b.size));}
  else if(b.type==='grid')assert(b.rows.length===5||b.rows.length===4&&b.cols.length===4,at+b.id);
  else{assert(b.options[b.answer]);known(b.proof.flat(),b.id);b.options.forEach(o=>assert(o[0]&&o[1]));assert(b.proof.length>=1);}}
 const wrongs=Object.keys(c.people).filter(w=>w!==c.final.qs[0].answer);assert.deepEqual(Object.keys(c.final.wrong).sort(),wrongs.sort(),at+'every wrong name has its own answer');
 assert(c.words.length>=6);for(const w of c.words)assert.equal(w.length,5);
 // Played from the first minute to the last, doing whatever is open; the rounds show how deep the case goes.
 let got=learn(c,[],...c.start),steps=0,rounds=0;
 const lies=Object.entries(c.talk).flatMap(([w,l])=>l.filter(t=>t.lie).map(t=>w+'.'+t.id));
 for(let more=true;more;rounds++){
  more=false;const before=[...got],lead=nextLead(c,got);assert(lead||finalOpen(c,got),at+'the player is never left without a next step');
  if(lead)assert(lead.free&&lead.steps.length>=2&&lead.steps.every(Boolean)&&!/undefined/.test(lead.steps.join()),at+lead.key);
  const add=(...x)=>{const n=learn(c,got,...x);if(n.length>got.length){got=n;more=true;steps++;}};
  for(const id in c.places)if(placeOpen(c,before,id))for(const s of unfound(c,before,id))add(s[0]);
  for(const w in c.talk)for(const t of topicsOf(c,before,w)){
   if(!got.includes('t:'+w+'.'+t.id))add('t:'+w+'.'+t.id,...(t.gives||[]));
   else if(t.lie&&!got.includes('b:'+w+'.'+t.id)){const e=t.lie.ev.find(x=>before.includes(x)&&challenge(t,before,x)==='right');if(e)add('b:'+w+'.'+t.id,...(t.lie.gives||[]));}
  }
  for(const b of boardOf(c,before))if(!got.includes('d:'+b.id)){if(b.proof){const p=b.proof.map(g=>g.find(x=>before.includes(x)));if(p.some(x=>!x))continue;assert(proofFits(b,p));}add('d:'+b.id,...(b.gives||[]));}
 }
 assert.deepEqual([...ids].filter(x=>!got.includes(x)),[],at+'everything can be reached');
 assert(finalOpen(c,got));assert.equal(bigPercent(c,got),100);assert.equal(nextLead(c,got).kind,'final');
 assert(rounds>=7,at+'only '+rounds+' rounds deep');assert(lies.length>=4&&c.board.length>=5&&evidenceOf(c,got).length>=22,at+'enough to do');
 // The answer cannot be given early: the last report stays shut until the main deductions are made.
 for(const n of c.final.need)assert(!finalOpen(c,got.filter(x=>x!==n)),at+n);
 // Guessing: a false sentence only breaks on its own evidence, and a right idea with the wrong evidence does not pass.
 for(const w in c.talk)for(const t of c.talk[w])for(const e of ev)assert.equal(!!challenge(t,got,e),!!t.lie?.ev.includes(e),at+t.id+' '+e);
 for(const b of c.board.filter(b=>b.proof))for(const e of ev)if(!b.proof.flat().includes(e))assert(!proofFits(b,[...b.proof.slice(1).map(g=>g[0]),e]),at+b.id);
 // The last report
 const right=Object.fromEntries(c.final.qs.map(q=>[q.id,q.ev?q.ev[0]:q.answer]));assert.equal(finalScore(c,right),5);
 for(const w of wrongs)assert.equal(finalScore(c,{...right,who:w}),4);assert.equal(finalScore(c,{}),0);
 const words=[...c.intro,...c.end,...c.events.flatMap(e=>e.text),...Object.values(c.ev).map(e=>[e[2]]),...Object.values(c.talk).flat().flatMap(t=>[t.q,t.a,...(t.lie?[t.lie.say]:[])]),...c.board.flatMap(b=>[b.q,b.why,...(b.options||[])])].reduce((n,x)=>n+x[0].split(/\s+/).length,0);
 // Voices
 const accent=c.region==='us'?'en-US':'en-GB',silent=bigLines(c).filter(([t])=>!matchNeuralAudio(t,{accent}).items.length&&!matchRecordedAudio(t,{accent}).items.length);
 if(!process.env.NO_VOICE)assert.deepEqual(silent.map(x=>x[0].slice(0,50)),[],at+'every play button has a voice');
 for(const [t,v] of bigLines(c)){assert(v[0].startsWith(accent),at+v);assert.equal(t.trim(),t);}
 console.log('ok   '+c.title+': '+words+' words, '+evidenceOf(c,got).length+' items, '+lies.length+' lies, '+c.board.length+' deductions, '+rounds+' rounds');
}
assert(BIG_CASES.flatMap(c=>Object.values(c.people)).every(p=>!characterVoice(p[0])),'New people do not borrow an existing character');
assert.deepEqual(bigProgress(BIG_CASES[0],{[bigKey('saltmarsh')]:{bGot:'x',bSeen:[1,'call'],bSlips:-4,gStars:9}}),{got:[],seen:['call'],slips:0,hints:0,hard:false,done:false,solved:false,stars:3,ace:false,note:''},'Damaged progress is safe');
assert.deepEqual([0,5,6,15,16].map(starsForBig),[3,3,2,2,1]);
assert(!DETECTIVE_CASES.some(c=>'detective:'+c.id===bigKey(c.id)));
console.log('Big detective cases: PASS');
