// Prints every fixed text the site can read aloud with the narrator that has no recording yet: [{key,code,text}].
// Without this the page falls back to the voice built into the phone. Usage: node scripts/narration-lines.mjs [--missing] [--books=A1,A2,B1]
import {readFile,readdir} from 'node:fs/promises';
globalThis.localStorage??={getItem:()=>null,setItem(){},removeItem(){}};
const [{SEED_LESSONS},studios,scenario,skill,packs,tr,stories,novel,{matchAudio,matchNeuralAudio},{lineKey},{NEURAL_LINES},{parseVolume},{spoken}]=await Promise.all([
 '../js/seed.js','../js/studios.js','../js/scenario-missions.js','../js/skill-lab.js','../js/exam-packs.js','../js/toeic-reading.js','../js/interactive-stories.js','../js/visual-novel.js','../js/human-audio.js','../js/voice-key.js','../js/neural-lines-catalog.js','../js/press-format.js','../js/university-press.js'].map(f=>import(f)));
// The published site has a size limit, so the long books (B2 to C2) keep their sound in the voice-books branch; see js/book-lines-catalog.js.
export const BOOK_LEVELS=['A1','A2','B1'],OUTSIDE_LEVELS=['B2','C1','C2'];
const usable=t=>typeof t==='string'&&/[A-Za-z]/.test(t)&&!/[\u4e00-\u9fff]/.test(t);
export async function narration(levels=BOOK_LEVELS){
 const out=new Map(),add=(text,codes='gu')=>{if(!usable(text))return;const key=lineKey(text);if(key)for(const code of codes)out.set(code+key,{key,code,text:text.trim()});};
 const docs=items=>items.forEach(q=>(q.docs||[]).forEach(d=>add(d[1])));
 for(const l of SEED_LESSONS)for(const level of ['original','a2','b1'])studios.studioSentences(studios.studioText(l,level)).forEach(s=>add(s));
 for(const p of studios.OUTPUTS)add(p.prompt);
 for(const u of scenario.UNITS){add(u.audio);if(u.kind==='output')add(u.model);else if(!u.audio)(u.qs||[]).forEach(q=>add(q.stem));}
 for(const list of [skill.READING_SETS,packs.EXTRA_PACKS,packs.IELTS_READING,tr.TR6,tr.TR7])docs(Array.isArray(list)?list:Object.values(list).flat());
 for(const list of [skill.LISTEN,skill.DICTATION,packs.IELTS_LISTEN,packs.TOEFL_LISTEN])for(const q of list)add(q.transcript||q.expected);
 for(const c of stories.CASES)for(const x of c.evidence)add(x.line);
 for(const n of novel.NOVELS)for(const x of Object.values(n.nodes))x.lines.forEach(l=>add(l.line));
 const dir=new URL('../books/press/',import.meta.url);
 for(const f of (await readdir(dir)).filter(f=>f.endsWith('.txt'))){
  const book=parseVolume(await readFile(new URL(f,dir),'utf8'));if(!levels.includes(book.level))continue;
  for(const b of book.chapters.flatMap(c=>c.blocks)){
   if(b.type==='p')add(spoken(b.text),'g');(b.type==='key'||b.type==='case'?b.lines:[]).forEach(t=>add(spoken(t),'g'));
   if(b.type==='write')add(spoken(b.model),'g');if(b.type==='words')b.items.forEach(w=>add(w.word,'g'));
  }
 }
 return [...out.values()];
}
export const recorded=({key,code,text})=>{
 const accent=code==='u'?'en-US':'en-GB',asked=matchNeuralAudio(text,{accent}).items[0];
 return !!NEURAL_LINES[key]?.includes(code)||matchAudio(text,{accent}).items.length>0||asked?.accent===accent;
};
if(process.argv[1]===new URL(import.meta.url).pathname){
 const levels=process.argv.find(a=>a.startsWith('--books='))?.slice(8).split(',');
 const all=await narration(levels);console.log(JSON.stringify(process.argv.includes('--missing')?all.filter(x=>!recorded(x)):all));
}
