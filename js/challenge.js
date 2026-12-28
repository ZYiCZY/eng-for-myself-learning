// One small question, five ways to answer it: choose, put in order, find the mistake, spell it, or listen.
import {BANK} from './challenge-bank.js?v=20261228-stars1';
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
export const shuffle=a=>{const v=[...a];for(let i=v.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[v[i],v[j]]=[v[j],v[i]];}return v;};
const plain=s=>String(s||'').normalize('NFC').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ');
// Both spellings count: colour / color, organise / organize, centre / center, travelled / traveled.
const variant=s=>plain(s).replace(/our(?=$|s$|ed$|ing$|able$|ite$)/,'or').replace(/is(e|ed|es|ing|ation)$/,'iz$1').replace(/yse$/,'yze').replace(/tre$/,'ter').replace(/ll(?=ed$|ing$|er$)/,'l');
export const sameWord=(a,b)=>plain(a)!==''&&variant(a)===variant(b);
const wordsFor=vocab=>vocab.filter(w=>/^[a-z]{4,12}$/i.test(w.word||'')&&(w.en||w.zh)&&!plain(w.en).includes(plain(w.word)));
const urgent=w=>w.state?.seen&&w.state.dueAt<=Date.now()?3:w.state?.seen&&w.state.level<=1?2:1;
const blank=(text,word)=>String(text||'').replace(new RegExp('\\b'+word.replace(/[^a-z]/gi,'')+'\\b','gi'),'____');
// kind: fill, vocab, listen, error, order, type.  used: ids to keep away from while others remain.
export function makeQuestion(kind,level,vocab,used=[]){
 if(kind==='vocab'||kind==='type'){
  const all=wordsFor(vocab||[]),left=all.filter(w=>!used.includes(kind+'-'+w.word)),from=shuffle(left.length?left:all).slice(0,12).sort((a,b)=>urgent(b)-urgent(a)),w=from[0];
  if(!w||all.length<4)return makeQuestion('fill',level,vocab,used);
  const base={id:kind+'-'+w.word,kind,skill:'vocab',word:w.word,why:w.word+(w.pos?' ('+w.pos+')':'')+'：'+[w.zh,w.en].filter(Boolean).join(' · ')+(w.example?'\n'+w.example:'')};
  if(kind==='type'){const ex=blank(w.example,w.word);return {...base,zh:w.zh||'',en:w.en||'',example:ex.includes('____')?ex:''};}
  const others=shuffle(all.filter(x=>x.word!==w.word&&(x.en||x.zh)!==(w.en||w.zh))).slice(0,3),o=shuffle([w,...others]);
  return {...base,stem:w.word,options:o.map(x=>x.en||x.zh),answer:o.indexOf(w)};
 }
 const near=BANK[kind].filter(q=>q.level<=level&&q.level>=level-1),left=near.filter(q=>!used.includes(q.id)),now=left.filter(q=>q.level===level),q=pick(now.length&&(Math.random()<.75||now.length===left.length)?now:left.length?left:near);
 if(kind==='order'){let mix=shuffle(q.parts.map((_,i)=>i));if(mix.every((v,i)=>v===i))mix=[...mix.slice(1),mix[0]];return {...q,mix};}
 if(kind==='error')return {...q};
 const o=shuffle(q.options.map((_,i)=>i));
 return {...q,options:o.map(i=>q.options[i]),answer:o.indexOf(q.answer)};
}
export const freshAnswer=()=>({order:[],gone:[],pick:-1,text:'',letters:1});
const b=(k,html,cls,more='')=>'<button type="button" class="'+cls+'" data-ch="'+k+'" '+more+'>'+html+'</button>';
export const ASK={fill:'選出最適合的字。',vocab:'這個字是什麼意思？',listen:'按播放，聽完選出意思。',error:'這句話有一段寫錯了，點出來。',order:'依順序點，把句子排好。',type:'看提示，自己拼出這個字。'};
export function questionHtml(q,u,{graded=false,zh=true}={}){
 const off=graded?'disabled':'',opt=(o,i,en)=>b('pick','<span'+(en?' lang="en"':'')+'>'+esc(o)+'</span>','ch-opt'+(graded&&i===q.answer?' is-right':'')+(graded&&i===u.pick&&i!==q.answer?' is-wrong':'')+(u.gone.includes(i)?' is-gone':''),'data-i="'+i+'" '+(graded||u.gone.includes(i)?'disabled':''));
 let h='<p class="ch-ask">'+ASK[q.kind]+'</p>';
 if(q.kind==='fill')h+='<p class="ch-stem" lang="en">'+esc(q.stem)+'</p><div class="ch-opts">'+q.options.map((o,i)=>opt(o,i,true)).join('')+'</div>';
 if(q.kind==='vocab')h+='<p class="ch-stem is-word" lang="en">'+esc(q.stem)+' '+b('hear','🔊','ch-ear','data-text="'+esc(q.stem)+'" aria-label="朗讀這個字"')+'</p><div class="ch-opts">'+q.options.map((o,i)=>opt(o,i,/^[\x00-\x7f‘’“”–—]+$/.test(o))).join('')+'</div>';
 if(q.kind==='listen')h+='<div class="ch-listen">'+b('hear','▶ 播放','btn primary','data-text="'+esc(q.text)+'"')+(graded||u.shown?'<p class="ch-stem" lang="en">'+esc(q.text)+'</p>':b('show','聽不到聲音？看文字','ch-link'))+'</div><div class="ch-opts">'+q.options.map((o,i)=>opt(o,i,false)).join('')+'</div>';
 if(q.kind==='error')h+='<div class="ch-line" lang="en">'+q.parts.map((p,i)=>b('pick',esc(p),'ch-part'+(graded&&i===q.answer?' is-right':'')+(graded&&i===u.pick&&i!==q.answer?' is-wrong':'')+(u.gone.includes(i)?' is-gone':''),'data-i="'+i+'" '+(graded||u.gone.includes(i)?'disabled':''))).join(' ')+'</div>';
 if(q.kind==='order')h+=(zh?'<p class="ch-zh">'+esc(q.zh)+'</p>':'')+'<div class="ch-tray" lang="en">'+(u.order.length?u.order.map((i,n)=>b('untile',esc(q.parts[i]),'ch-tile is-in'+(graded?q.parts[i]===q.parts[n]?' is-right':' is-wrong':''),'data-i="'+n+'" '+off)).join(' '):'<i>句子會出現在這裡</i>')+'</div><div class="ch-tiles" lang="en">'+q.mix.filter(i=>!u.order.includes(i)).map(i=>b('tile',esc(q.parts[i]),'ch-tile','data-i="'+i+'" '+off)).join(' ')+'</div>'+(graded?'':'<div class="ch-send">'+b('send','送出','btn primary',u.order.length===q.parts.length?'':'disabled')+'</div>');
 if(q.kind==='type')h+='<div class="ch-clue">'+(q.zh?'<strong>'+esc(q.zh)+'</strong>':'')+(q.en?'<p lang="en">'+esc(q.en)+'</p>':'')+(q.example?'<p class="ch-example" lang="en">'+esc(graded?q.example:blank(q.example,q.word))+'</p>':'')+'</div><form class="ch-type" data-ch-form><label><span lang="en">'+esc(q.word.slice(0,u.letters))+' _'.repeat(Math.max(0,q.word.length-u.letters))+'</span> <small>'+q.word.length+' 個字母</small><input class="field" name="word" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="en" value="'+esc(u.text)+'" '+off+'></label>'+(graded?'':'<button class="btn primary">送出</button>')+'</form>';
 return '<div class="ch" data-kind="'+q.kind+'">'+h+'</div>';
}
// Returns undefined (not a question button), null (keep going) or true / false (answered).
export function answerWith(q,u,el){
 const k=el.dataset.ch,i=Number(el.dataset.i);
 if(k==='show'){u.shown=true;return null;}
 if(k==='tile'){if(!u.order.includes(i))u.order.push(i);return null;}
 if(k==='untile'){u.order.splice(i,1);return null;}
 if(k==='send')return u.order.length===q.parts.length&&u.order.every((v,n)=>q.parts[v]===q.parts[n]);
 if(k==='pick'){u.pick=i;return i===q.answer;}
}
export const answerText=(q,u,text)=>{u.text=String(text||'').slice(0,40);return plain(u.text)?sameWord(u.text,q.word):null;};
// A nudge that never gives the whole answer away.
export function nudge(q,u){
 if(q.kind==='order'){const good=u.order.findIndex((v,n)=>v!==n);u.order=u.order.slice(0,good<0?u.order.length:good);if(u.order.length<q.parts.length-1)u.order.push(u.order.length);return;}
 if(q.kind==='type'){u.letters=Math.min(q.word.length-1,u.letters+2);return;}
 const n=(q.options||q.parts).length,wrong=shuffle([...Array(n).keys()].filter(i=>i!==q.answer&&!u.gone.includes(i)));u.gone.push(...wrong.slice(0,Math.max(0,Math.min(2,wrong.length-1))));
}
export const reveal=q=>q.kind==='order'?q.parts.join(' '):q.kind==='error'?'改成：'+q.fix:q.kind==='type'?q.word:q.options[q.answer];
