// Plain-text format of the ECU University Press volumes in books/press/*.txt.
// One paragraph per line; the same parser is used by the page and by scripts/press-books-test.mjs.
const cells=line=>line.split(' | ').map(c=>c.trim());
// Easy readers carry their Chinese on the same line: "English || 中文".
const pair=line=>{const [text,zh='']=line.split(' || ');return {text:text.trim(),zh:zh.trim()};};
export function parseVolume(source){
 const lines=String(source).replace(/\r/g,'').split('\n'),book={chapters:[],refs:[]};
 let i=0,chapter=null;
 const fail=message=>{throw Error('第 '+(i+1)+' 行：'+message);};
 // Reads up to @end, leaving i on the @end line.
 const block=()=>{const out=[];while(++i<lines.length&&lines[i].trim()!=='@end')if(lines[i].trim())out.push(lines[i].trim());if(i>=lines.length)fail('缺少 @end');return out;};
 for(;i<lines.length;i++){
  const line=lines[i].trim();
  if(!line)continue;
  if(!chapter&&!line.startsWith('# ')){const m=/^([a-z]+): (.+)$/.exec(line);if(!m)fail('書籍資料格式不正確');book[m[1]]=m[2];continue;}
  if(line.startsWith('# ')){const t=pair(line.slice(2));chapter={title:t.text,zh:t.zh,goals:[],goalsZh:[],blocks:[]};book.chapters.push(chapter);continue;}
  const add=(type,data)=>chapter.blocks.push({type,...data});
  if(line.startsWith('> ')){const t=pair(line.slice(2));chapter.goals.push(t.text);chapter.goalsZh.push(t.zh);}
  else if(line.startsWith('## '))add('section',{title:line.slice(3)});
  else if(line.startsWith('```')){
   const lang=line.slice(3),code=[];
   while(++i<lines.length&&lines[i].trim()!=='```')code.push(lines[i]);
   if(i>=lines.length)fail('程式碼沒有結束');
   add('code',{lang,text:code.join('\n')});
  }
  else if(line.startsWith('@fig ')){const [id,caption]=cells(line.slice(5));add('figure',{id,caption});}
  else if(line.startsWith('@table ')){const caption=line.slice(7),rows=block().map(cells);add('table',{caption,head:rows[0],rows:rows.slice(1)});}
  else if(line==='@key')add('key',{lines:block()});
  else if(line.startsWith('@case '))add('case',{title:line.slice(6),lines:block()});
  else if(line==='@words')add('words',{items:block().map(row=>{const [word,pos,en,zh,coll]=cells(row);return {word,pos,en,zh,coll};})});
  else if(line==='@quiz'){
   const items=[];
   for(const row of block()){
    const mark=row[0],text=row.slice(2),q=items.at(-1);
    if(mark==='?'){const t=pair(text);items.push({prompt:t.text,promptZh:t.zh,options:[],answer:-1,why:''});}
    else if(!q)fail('題目格式不正確');
    else if(mark==='+'||mark==='-'){if(mark==='+'){if(q.answer>=0)fail('題目有兩個正解');q.answer=q.options.length;}q.options.push(text);}
    else if(mark==='=')q.why=text;
    else fail('題目格式不正確');
   }
   add('quiz',{items});
  }
  else if(line.startsWith('@write ')){const t=pair(line.slice(7));add('write',{prompt:t.text,promptZh:t.zh,model:block().join('\n')});}
  else if(line==='@refs')book.refs=block().map(row=>{const [body,url='']=cells(row),m=/^\[(\d+)\] (.+)$/.exec(body);if(!m)fail('參考文獻格式不正確');return {n:Number(m[1]),text:m[2],url};});
  else if(line.startsWith('@'))fail('不認得的標記 '+line);
  else add('p',pair(line));
 }
 return book;
}
// English words a reader works through, for the page estimate (about 300 words a page).
export function volumeWords(book){
 const count=t=>(String(t).match(/[A-Za-z][A-Za-z'’-]*/g)||[]).length;
 let n=0;
 for(const c of book.chapters)for(const b of c.blocks){
  if(b.text&&b.type!=='code')n+=count(b.text);
  if(b.lines)n+=count(b.lines.join(' '));
  if(b.type==='table')n+=count([b.head,...b.rows].flat().join(' '));
  if(b.type==='words')n+=count(b.items.map(w=>w.word+' '+w.en+' '+w.coll).join(' '));
  if(b.type==='quiz')n+=count(b.items.map(q=>q.prompt+' '+q.options.join(' ')).join(' '));
  if(b.type==='write')n+=count(b.prompt+' '+b.model);
 }
 return n;
}
export const volumePages=book=>Math.max(1,Math.round(volumeWords(book)/300));
// The same volume as ordinary book text, for the reader's own shelf.
export function volumePack(slug,book){
 const text=b=>b.type==='p'?b.text:b.type==='section'?b.title:b.type==='figure'?'Figure. '+b.caption:b.type==='key'?'Key idea. '+b.lines.join(' '):b.type==='case'?[b.title,...b.lines].join('\n\n'):b.type==='table'?[b.caption,...b.rows.map(r=>r.map((c,i)=>b.head[i]+': '+c).join('. ')+'.')].join('\n\n'):b.type==='code'?b.text:'';
 const chapters=book.chapters.map(c=>({title:c.title,text:c.blocks.map(text).filter(Boolean).join('\n\n')}));
 if(book.refs.length)chapters.push({title:'References',text:book.refs.map(r=>'['+r.n+'] '+r.text+(r.url?' '+r.url:'')).join('\n\n')});
 return {format:'ecu-library-pack',version:1,books:[{id:'ecu-press-'+slug,title:book.title,author:'ECU University Press',category:'study',chapters}]};
}
