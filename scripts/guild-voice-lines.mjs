// Prints {key: sentence} for every narrated line of the Night Bureau and the guild that has no recording yet.
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
const {NIGHT_CASES,EPILOGUE}=await import('../js/night-cases.js'),{BANK}=await import('../js/challenge-bank.js'),{QUESTS}=await import('../js/place-quests.js');
const {aliasAcademy}=await import('../js/academy-cast.js'),{lineKey}=await import('../js/voice-key.js'),{NEURAL_LINES}=await import('../js/neural-lines-catalog.js');
const {PLACES}=await import('../js/two-worlds.js'),out=new Set([...BANK.listen.map(q=>q.text),...PLACES.map(p=>p.line)]);
for(const q of Object.values(QUESTS))for(const b of q.beats)if(b.q?.kind==='listen')out.add(b.q.text);
for(const c of NIGHT_CASES){
 for(const x of [...c.open,...c.close])out.add(x[1]);
 for(const f of c.find)out.add(f.ask[0]);
 for(const v of Object.values(c.evidence))out.add(v[2]);
 for(const t of c.talks){out.add(t.after[1]);for(const l of t.lines)out.add(l[0]+' '+l[2]);}
 for(const s of c.sort)out.add(s[0]);
 for(const w of c.words)out.add(w[0]);
 out.add(c.piece[0]);
 for(const r of c.puzzle.rounds){if(r.en)out.add(r.en);if(r.rule){out.add(r.rule[0]);out.add(r.now[0]);}if(r.hint)out.add(r.hint[0]);if(r.clues)r.clues.forEach(x=>out.add(x[0]));}
 if(c.puzzle.done)out.add(c.puzzle.done[0]);
}
for(const x of EPILOGUE.open)out.add(x[1]);out.add(EPILOGUE.letter.map(p=>p[0]).join(' '));
const lines={};for(const t of out){const said=aliasAcademy(t),key=lineKey(said);if(key&&!NEURAL_LINES[key]?.includes?.('g'))lines[key]=said;}
console.log(JSON.stringify(lines));
