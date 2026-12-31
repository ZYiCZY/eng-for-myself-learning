// Checks every ECU University Press volume: structure, answers, figures, citations and program output.
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {parseVolume,volumePages,volumePack,volumeWords} from '../js/press-format.js';
import {figureIds,figureSvg} from '../js/press-figures.js';
import {VOLUMES,TOPICS,LEVELS,pickVolumes} from '../js/university-press.js';
const dir=new URL('../books/press/',import.meta.url);
const drawn=[...(await readFile(new URL('../js/press-figures.js',import.meta.url),'utf8')).matchAll(/^ (\w+):\[/gm)].map(m=>m[1]);
assert.equal(new Set(drawn).size,drawn.length,'A figure id is used twice: '+drawn.filter((d,i)=>drawn.indexOf(d)!==i));
const files=(await readdir(dir)).filter(f=>f.endsWith('.txt')),usedFigures=new Set();
assert.deepEqual(files.map(f=>f.slice(0,-4)).sort(),VOLUMES.map(v=>v.slug).sort(),'Every volume is in the catalogue');
for(const t of TOPICS)assert(pickVolumes({topic:t}).length,'Empty subject '+t);
for(const [l] of LEVELS)assert(pickVolumes({level:l}).length,'Empty level '+l);
for(const v of VOLUMES)assert(v.topics.length&&v.topics.every(t=>TOPICS.includes(t))&&LEVELS.some(([l])=>l===v.level),'Shelf place of '+v.slug);
for(const file of files){
 const slug=file.slice(0,-4),book=parseVolume(await readFile(new URL(file,dir),'utf8')),at=label=>slug+' · '+label;
 for(const k of ['title','subtitle','level','subject','colour','intro'])assert(book[k],at('missing '+k));
 const listed=VOLUMES.find(v=>v.slug===slug);
 for(const k of ['title','subtitle','level','subject','colour'])assert.equal(listed[k],book[k],at('catalogue differs: '+k));
 // Full textbooks have eight chapters. Short books say how many they have; A1 and A2 books are in both languages.
 const short=!!listed.chapters,bilingual=/^A/.test(book.level);
 assert.equal(book.chapters.length,listed.chapters||8,at('chapters'));
 const pages=volumePages(book),length=volumeWords(book);
 if(short)assert(length>=(bilingual?1000:2000),at(length+' words is too short'));else assert(pages>=20&&pages<=60,at(pages+' pages, expected 20 to 60'));
 const cited=new Set(),known=new Set(book.refs.map(r=>r.n));
 assert.deepEqual([...known],book.refs.map((_,i)=>i+1),at('reference numbers'));
 for(const r of book.refs)if(r.url)assert(/^https:\/\//.test(r.url),at('reference link '+r.n));
 let programs=0,figures=0,cases=0;
 for(const c of book.chapters){
  const where=m=>at(c.title+' · '+m),of=type=>c.blocks.filter(b=>b.type===type);
  assert(c.goals.length>=2,where('goals'));
  for(const type of ['words','quiz','write'])assert.equal(of(type).length,1,where(type));
  for(const w of of('words')[0].items)for(const k of ['word','pos','en','zh','coll'])assert(w[k],where('word entry '+w.word));
  assert(of('quiz')[0].items.length>=(bilingual?3:4),where('questions'));
  assert(new Set(of('quiz')[0].items.map(q=>q.answer)).size>1,where('the right answer is always in the same place'));
  if(bilingual){assert(c.zh&&c.goalsZh.every(Boolean)&&of('write')[0].promptZh,where('Chinese'));for(const b of of('p'))assert(b.zh,where('no Chinese: '+b.text));for(const q of of('quiz')[0].items)assert(q.promptZh,where('no Chinese: '+q.prompt));}
  else for(const b of of('p'))assert(!/[㐀-鿿]/.test(b.text),where('Chinese in an English book: '+b.text.slice(0,40)));
  for(const q of of('quiz')[0].items){assert(q.options.length>=3&&q.answer>=0&&q.why,where('question '+q.prompt));assert.equal(new Set(q.options).size,q.options.length,where('repeated option'));}
  for(const b of c.blocks)for(const t of [b.text,...(b.lines||[]),...(b.rows||[]).flat()])if(t&&b.type!=='code')for(const m of t.matchAll(/\[(\d+)\]/g))cited.add(Number(m[1]));
  for(const b of of('figure')){figures++;usedFigures.add(b.id);assert(figureSvg(b.id,b.caption),where('figure '+b.id));}
  for(const b of of('table')){assert(b.rows.length,where('empty table'));for(const r of b.rows)assert.equal(r.length,b.head.length,where('table row '+r[0]));}
  cases+=of('case').length;
  c.blocks.forEach((b,i)=>{if(b.type!=='code'||b.lang!=='python')return;const expected=c.blocks[i+1];assert(expected?.lang==='output',where('program without output'));programs++;
   assert.equal(execFileSync('python3',['-c',b.text],{encoding:'utf8'}).trimEnd(),expected.text.trimEnd(),where('program output'));});
 }
 for(const n of cited)assert(known.has(n),at('citation ['+n+'] has no reference'));
 for(const n of known)assert(cited.has(n),at('reference ['+n+'] is never cited'));
 if(!short)assert(figures&&cases,at('needs figures and cases'));
 if(!short&&['資訊','科學'].includes(listed.topics[0]))assert(programs,at('needs programs'));
 if(!bilingual)assert(cases&&book.refs.length,at('needs cases and references'));
 assert.equal(volumePack(slug,book).books[0].chapters.length,book.chapters.length+(book.refs.length?1:0));
 console.log(slug+': '+pages+' pages, '+figures+' figures, '+cases+' cases, '+programs+' programs, '+book.refs.length+' references');
}
assert.deepEqual([...usedFigures].sort(),[...figureIds].sort(),'Unused figures');
