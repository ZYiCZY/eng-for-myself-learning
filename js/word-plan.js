// Which words to practise now, and one question about each. Nothing here touches the page, so scripts/word-review-test.mjs can check it.
import {isStarted,stepOf} from './store.js?v=20261229-words1';
import {sameWord} from './challenge.js?v=20261228-stars1';
import {WORD_SCENES} from './word-scenes.js?v=20261229-words1';
export const REVIEW_CAP=30,BACKLOG=40;
export const shuffle=a=>{const v=[...a];for(let i=v.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[v[i],v[j]]=[v[j],v[i]];}return v;};
// due: longest overdue first. fresh: words the learner saved come before words from the lessons.
// With a long queue of old words, no new ones are added unless the learner asks (more).
export function planWords(vocab,{remaining=10,more=false,cap=REVIEW_CAP,now=Date.now()}={}){
 const usable=vocab.filter(w=>w.word&&w.zh),due=usable.filter(w=>isStarted(w.state)&&w.state.dueAt<=now).sort((a,b)=>a.state.dueAt-b.state.dueAt);
 const paused=due.length>BACKLOG&&!more,waiting=usable.filter(w=>!isStarted(w.state)),saved=waiting.filter(w=>w.state?.seen);
 const fresh=paused?[]:[...shuffle(saved),...shuffle(waiting.filter(w=>!w.state?.seen))].slice(0,Math.max(0,remaining));
 return {due:due.slice(0,cap),fresh,paused,dueTotal:due.length,saved:saved.length,waiting:waiting.length};
}
const escRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const patterns=new Map();
// The word itself, the forms the lesson lists, and the regular endings.
export function wordPattern(w){
 const key=w.word+'|'+(w.forms||[]).join(),had=patterns.get(key);if(had)return had;
 const word=w.word.trim(),out=[word,...(w.forms||[])].filter(Boolean).map(escRe);
 if(/^[a-z]{3,}$/i.test(word)){
  const stem=word.replace(/e$/i,'');out.push(stem+(/e$/i.test(word)?'(?:es|ed|ing)':'(?:s|es|ed|ing)'));
  if(/[^aeiou]y$/i.test(word))out.push(word.slice(0,-1)+'(?:ies|ied)');
  if(/[^aeiou][aeiou][bdgklmnprt]$/i.test(word))out.push(word+word.at(-1)+'(?:ed|ing)');
 }
 const re=new RegExp('(?<![\\w’\'-])(?:'+[...new Set(out)].sort((a,b)=>b.length-a.length).join('|')+')(?![\\w-])','i');
 patterns.set(key,re);return re;
}
export const GAP='_____';
// A sentence with the word taken out, or null when the word is not in it.
export function cloze(text,w){
 const s=String(text||'').replace(/\s+/g,' ').trim(),m=s.match(wordPattern(w));if(!m)return null;
 const all=new RegExp(wordPattern(w).source,'gi');
 return {text:s,gap:s.replace(all,GAP),form:m[0]};
}
const SENTENCE=/[^.!?…]+(?:[.!?…]+["'”’)]*|$)/g;
// Sentences from the learner's own books, only from the part that has been read. Nothing is saved or sent anywhere.
export function bookScenes(words,books,progress=()=>-1){
 const found=new Map(),want=words.filter(w=>!found.has(w.key));
 for(const b of books||[]){
  const last=b.currentChapter||0;
  (b.chapters||[]).slice(0,last+1).forEach((c,ch)=>{
   let text=String(c?.text||'');if(!text)return;
   if(ch===last){const at=progress(b,ch);text=text.split(/\n+/).map(p=>p.trim()).filter(Boolean).slice(0,Math.max(0,at+1)).join('\n');}
   for(const w of want){
    if(found.has(w.key))continue;const m=text.match(wordPattern(w));if(!m)continue;
    const from=Math.max(0,m.index-400),near=text.slice(from,m.index+400).replace(/\s+/g,' ');
    const hit=(near.match(SENTENCE)||[]).map(x=>x.trim()).find(x=>wordPattern(w).test(x)&&x.length>=25&&x.length<=220&&/^["'“‘(]?[A-Z]/.test(x)&&/[.!?…]["'”’)]*$/.test(x));
    if(hit)found.set(w.key,{text:hit,from:'你讀過的《'+(b.title||'書')+'》'});
   }
  });
 }
 return found;
}
// The most familiar sentence first: a book already read, then a sentence kept while reading, then an island friend, then the lesson.
export function sceneFor(w,books){
 const own=(w.examples||[]).find(x=>/^小說/.test(x.source||'')&&cloze(x.text,w)),town=WORD_SCENES[w.key];
 const list=[books?.get(w.key),own&&{text:own.text,from:/^小說｜(.+)/.test(own.source)?'你從《'+own.source.slice(3)+'》收下的句子':'你收下的句子'},town&&{text:town[1],from:'小島上的 '+town[0]},...(w.examples||[]).map(x=>({text:x.text,from:'教材 '+(x.source||'')})),w.example&&{text:w.example,from:'教材例句'}];
 for(const x of list){const c=x&&cloze(x.text,w);if(c)return {...c,from:x.from};}
 return null;
}
// Early on: choose. Later: write it. The kind changes from one meeting to the next.
export function kindFor(state){
 const step=stepOf(state),turn=(state?.reviewCount||0)%2;
 if(step<=1)return turn?'listen':'cloze';
 if(step===2)return turn?'fill':'listen';
 return turn?'spell':'fill';
}
const zhParts=s=>String(s||'').split(/[、，,；;／/（）()\s]+/).map(x=>x.replace(/[的地]$/,'')).filter(Boolean);
const clash=(a,b)=>{const x=zhParts(a.zh),y=zhParts(b.zh);return x.some(p=>y.some(q=>p===q||p.length>1&&q.includes(p)||q.length>1&&p.includes(q)));};
const kindOfWord=w=>String(w.pos||'').match(/adj|adv|n|v/)?.[0]||'';
export function wrongOnes(w,vocab,n=3){
 const ok=vocab.filter(x=>x.key!==w.key&&x.zh&&x.word&&!clash(x,w)),out=[];
 for(const x of [...shuffle(ok.filter(x=>kindOfWord(x)===kindOfWord(w))),...shuffle(ok)]){if(out.length===n)break;if(!out.some(o=>o.key===x.key||clash(o,x)))out.push(x);}
 return out;
}
// kind: mean (word → meaning), listen (sound → meaning), cloze (choose for a sentence), fill (write into a sentence), spell (meaning → word)
export function askWord(w,vocab,kind,books){
 const scene=sceneFor(w,books);if(['cloze','fill'].includes(kind)&&!scene)kind=kind==='fill'?'spell':'mean';
 const q={kind,key:w.key,word:w.word,zh:w.zh,en:w.en||'',pos:w.pos||'',ipa:w.ipa||'',scene};
 if(kind==='fill'||kind==='spell')return q;
 const all=shuffle([w,...wrongOnes(w,vocab)]);
 return {...q,options:all.map(x=>kind==='cloze'?x.word:x.zh),answer:all.indexOf(w)};
}
export const typed=q=>q.kind==='fill'||q.kind==='spell';
const tidy=s=>String(s||'').normalize('NFC').toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
function oneOff(a,b){
 if(a===b||Math.abs(a.length-b.length)>1)return false;
 let i=0;while(i<a.length&&a[i]===b[i])i++;
 let j=0;while(j<a.length-i&&j<b.length-i&&a.at(-1-j)===b.at(-1-j))j++;
 const x=a.length-i-j,y=b.length-i-j;return x<=1&&y<=1||x===2&&y===2&&a[i]===b[i+1]&&a[i+1]===b[i];
}
// right, near (one letter out in a longer word: look again), wrong, or empty
export function checkTyped(q,text){
 const t=tidy(text);if(!t)return 'empty';
 const good=[q.word,q.kind==='fill'?q.scene?.form:''].filter(Boolean);
 if(good.some(g=>sameWord(t,g)))return 'right';
 return good.some(g=>g.length>4&&oneOff(t,tidy(g)))?'near':'wrong';
}
export const hintFor=q=>{const a=q.kind==='fill'?q.scene.form:q.word;return a.slice(0,Math.max(1,Math.ceil(a.length/3)))+'…（'+a.length+' 個字元）';};

// Nothing due and nothing new: go over words already on the calendar. A right answer does not move their dates.
export const extraWords=(vocab,n=10)=>shuffle(vocab.filter(w=>isStarted(w.state))).slice(0,n);

/* One sitting. A new word is shown, asked by choosing, and later in the same sitting written from memory; only then is it on the calendar.
   A word that was missed comes back three questions later, until it is right. */
export function newSitting(id,{due=[],fresh=[],extra=[]},label=''){
 const queue=[],d=due.map(w=>({key:w.key,phase:'due'})),f=fresh.map(w=>({key:w.key,phase:'meet'}));
 queue.push(...extra.map(w=>({key:w.key,phase:'extra'})));
 while(d.length||f.length){queue.push(...d.splice(0,2));if(f.length)queue.push(f.shift());}
 return {id,label,queue,total:queue.length,finished:[],missed:[],answered:0,right:0,q:null,result:null,undo:null};
}
export const later=(s,item,gap)=>{s.queue.splice(Math.min(s.queue.length,gap),0,item);};
export const kindOf=(item,state)=>item.phase==='first'?(item.key.length%2?'listen':'mean'):item.phase==='learn'?'spell':item.phase==='again'?(item.from||'mean'):item.phase==='extra'||item.phase==='due'?kindFor(state):'mean';
