// Takes a shelf book out of the site with its cover and pictures: an EPUB for book apps, or a printed / PDF copy.
// Everything is built in this browser; no book is uploaded.
import {chapterLabels} from './novel-chapters.js?v=20261215-audio1';
import {bookIdentity} from './book-identity.js?v=20261215-audio1';
import {safeSource} from './library-pack.js?v=20261223-mystery1';
import {ENGRAVING_NOTE,engravingFor,printSheet,saveFile} from './newspaper.js?v=20261224-read2';
import {loadPictures} from './book-pictures.js?v=20261223-book1';
import {VOLUMES} from './university-press.js?v=20261225-press12';
import {parseVolume} from './press-format.js?v=20261225-press10';
import {figureSvg} from './press-figures.js?v=20261225-press12';
import {zip} from '../town/js/photos.js';

// Control characters are not allowed in EPUB pages, even escaped.
const esc=v=>String(v??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TYPES={'image/jpeg':'jpg','image/png':'png','image/gif':'gif','image/webp':'webp'};
const paragraphs=text=>String(text||'').split(/\n+/).map(p=>p.trim()).filter(Boolean);
const same=(a,b)=>a.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')===b.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
const p=text=>'<p>'+esc(text)+'</p>';
const outside=(url,label)=>'<a href="'+esc(url)+'">'+esc(label)+'</a>';

const CSS=`.bx{color:#1c1a17;font-family:"Source Serif 4","Noto Serif TC",Georgia,serif;line-height:1.6}
.bx h1,.bx h2,.bx h3{line-height:1.25;break-after:avoid}.bx h1{margin:1.6em 0 1em;font-size:1.7em}.bx h2{margin:1.6em 0 .5em;font-size:1.25em}.bx h3{margin:.2em 0 .5em;font-size:1.1em}
.bx p{margin:0 0 .85em;orphans:2;widows:2}.bx a{color:inherit;overflow-wrap:anywhere}
.bx figure{margin:1.4em 0;text-align:center;break-inside:avoid}.bx figure img{max-width:100%;height:auto}.bx figure svg{display:block;width:100%;max-width:480px;height:auto;margin:0 auto .5em}
.bx figcaption,.bx .bx-note{font:.85em/1.5 system-ui,sans-serif;color:#5b564e}
.bx-cover{text-align:center}.bx-cover img{max-width:100%;max-height:95vh}
.bx table{width:100%;border-collapse:collapse;text-align:left;font-size:.92em}.bx th,.bx td{padding:.4em .6em .4em 0;border-bottom:1px solid #b9b2a4;vertical-align:top}
.bx pre{padding:.8em;border:1px solid #b9b2a4;font:.82em/1.5 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere}
.bx aside,.bx .bx-case{margin:1.4em 0;padding:.8em 1em;border:1px solid #b9b2a4}
.bx svg text{fill:#1c1a17;font:12.5px system-ui,sans-serif}.bx svg .b{font-weight:600}.bx svg .s{font-size:11px;fill:#5b564e}.bx svg .on{fill:#fff;font-weight:600}.bx svg text.on~text.on{font-weight:500}
.bx svg .box{fill:#f1ece1;stroke:#b9b2a4}.bx svg .fill{fill:var(--press,#1d4d3b)}.bx svg .soft{fill:#b9b2a4}
.bx svg path,.bx svg .lane,.bx svg .ring,.bx svg .ringline{fill:none;stroke:#5b564e;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.bx svg .lane,.bx svg .ringline{stroke:#b9b2a4}.bx svg path.accent{stroke:var(--press,#1d4d3b);stroke-width:3}.bx svg path.faint{stroke:#b9b2a4;stroke-width:3}.bx svg path.dash{stroke-dasharray:4 5}.bx svg .ring.end{stroke-width:3.5}.bx svg .dot,.bx svg .hot{fill:var(--press,#1d4d3b)}`;

const load=async url=>{const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw Error('下載失敗（'+r.status+'）');return r;};
const canvasBlob=(c,type)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('封面沒有做成')),type,.9));
// Many book apps only show a JPEG or PNG cover on their shelf.
async function coverBlob(data){
 const blob=await(await fetch(data)).blob();if(blob.type!=='image/webp')return blob;
 const img=new Image();img.src=data;await img.decode();
 const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);return canvasBlob(c,'image/jpeg');
}
// A plain jacket with the title and author, for books that came without a cover.
async function jacket(title,author,colour='#1d4d3b'){
 const c=document.createElement('canvas'),x=c.getContext('2d');c.width=800;c.height=1200;
 x.fillStyle=colour;x.fillRect(0,0,800,1200);x.fillStyle='#0003';x.fillRect(0,0,34,1200);x.strokeStyle='#ffffff80';x.lineWidth=3;x.strokeRect(80,60,660,1080);
 x.fillStyle='#fff';x.textAlign='center';
 const write=(text,y,size,max)=>{
  let lines;for(;;size-=4){x.font='600 '+size+'px Georgia,"Noto Serif TC",serif';lines=[''];for(const w of text.split(/(?<=\s)|(?=[\u3400-\u9fff])/)){if(lines.at(-1)&&x.measureText(lines.at(-1)+w).width>580)lines.push('');lines[lines.length-1]+=w;}if(size<=28||lines.length<=max&&lines.every(l=>x.measureText(l).width<=600))break;}
  lines.slice(0,max).forEach((l,i)=>x.fillText(l.trim(),410,y+i*size*1.2));
 };
 write(title,330,84,6);write(author,980,38,2);return canvasBlob(c,'image/jpeg');
}

// Textbooks are read from the original volume, which has the figures and tables the plain shelf copy leaves out.
function volumeChapters(book){
 const chapters=book.chapters.map((c,n)=>{let figure=0,table=0;
  const block=b=>{switch(b.type){
   case 'section':return '<h2>'+esc(b.title)+'</h2>';
   case 'p':return p(b.text)+(b.zh?'<p class="bx-note" xml:lang="zh-Hant" lang="zh-Hant">'+esc(b.zh)+'</p>':'');
   case 'figure':return '<figure>'+figureSvg(b.id,b.caption).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replaceAll('var(--surface)','#fff')+'<figcaption>Figure '+(n+1)+'.'+(++figure)+' '+esc(b.caption)+'</figcaption></figure>';
   case 'table':return '<p class="bx-note">Table '+(n+1)+'.'+(++table)+' '+esc(b.caption)+'</p><table><thead><tr>'+b.head.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+b.rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
   case 'code':return '<pre>'+esc(b.text)+'</pre>';
   case 'key':return '<aside><p><b>Key idea</b></p>'+b.lines.map(p).join('')+'</aside>';
   case 'case':return '<div class="bx-case"><p class="bx-note">Case · 虛構案例</p><h3>'+esc(b.title)+'</h3>'+b.lines.map(p).join('')+'</div>';
   case 'words':return '<h2>Vocabulary</h2>'+b.items.map(w=>'<p><b>'+esc(w.word)+'</b> '+esc(w.pos)+'　'+esc(w.zh)+'<br/>'+esc(w.en)+'</p>').join('');
   default:return '';
  }};
  return {title:c.title,body:()=>c.blocks.map(block).join('\n')};
 });
 if(book.refs.length)chapters.push({title:'References',body:()=>book.refs.map(r=>'<p>['+r.n+'] '+esc(r.text)+(safeSource(r.url)?' '+outside(r.url,r.url):'')+'</p>').join('')});
 return chapters;
}
// pictures: name -> Blob. Each chapter body is written with src(name), so one text serves both the EPUB and the printed copy.
export async function bookParts(book){
 const {title,author}=bookIdentity(book),pictures=new Map(),volume=VOLUMES.find(v=>'ecu-press-'+v.slug===book.id),article=/^article-/.test(book.id);
 let chapters;
 if(volume)chapters=volumeChapters(parseVolume(await(await load('./books/press/'+volume.slug+'.txt')).text()));
 else{
  const stored=await loadPictures(book.id).catch(()=>new Map());
  if(article)pictures.set('engraving',await(await load(engravingFor(author.split(' · ').at(-1),title))).blob());
  chapters=chapterLabels(book).map((label,i)=>{
   const c=book.chapters[i],list=paragraphs(c.text),figures=(c.figures||[]).filter(f=>TYPES[stored.get(f[1])?.type]);
   for(const f of figures)pictures.set(f[1],stored.get(f[1]));
   // Imported chapters usually start with their own heading; it is not printed twice.
   const from=list.length&&same(list[0],label.label)?1:0;
   return {title:label.label,body:src=>{
    const show=at=>figures.filter(f=>f[0]===at||at===from&&f[0]<from).map(f=>'<figure><img src="'+src(f[1])+'" alt="'+esc(f[2])+'"/></figure>').join('');
    const linked=(t,n)=>{let out='',last=0;for(const [,end,url] of (c.links||[]).filter(l=>l[0]===n).sort((a,b)=>a[1]-b[1])){if(end<last||end>t.length)continue;out+=esc(t.slice(last,end))+outside(url,'↗');last=end;}return '<p>'+out+esc(t.slice(last))+'</p>';};
    return (article&&!i?'<figure><img src="'+src('engraving')+'" alt=""/><figcaption>'+ENGRAVING_NOTE+'</figcaption></figure>':'')+list.map((t,n)=>n<from?'':show(n)+linked(t,n)).join('\n')+show(list.length);
   }};
  });
 }
 const url=safeSource(book.sourceUrl),licence=safeSource(book.licenceUrl),own=!volume&&!url&&/^book_/.test(book.id);
 const about='<p>'+esc(title)+'<br/>'+esc(author)+'</p>'+(url?'<p>來源：'+outside(url,url)+'</p>':'')+(book.licence?'<p>授權：'+(licence?outside(licence,book.licence):esc(book.licence))+'</p>':'')+(own?'<p>這是你自己匯入的書，請只留作個人閱讀。</p>':'')+'<p>由 ECU 英語學習平台轉換格式，文字沒有改寫。</p>';
 chapters.push({title:'關於這個檔案',body:()=>about});
 const cover=/^data:image\/(?:jpeg|png|webp);base64,/.test(book.coverData||'')?await coverBlob(book.coverData):await jacket(title,author,volume?.colour);
 return {id:book.id,title,author,cover,chapters,pictures,colour:volume?.colour||'#1d4d3b',language:/[\u3400-\u9fff]/.test(paragraphs(book.chapters[0]?.text).slice(0,5).join(''))?'zh-Hant':'en'};
}
export async function makeEpub(b){
 const files=[],E=new TextEncoder(),bytes=async blob=>new Uint8Array(await blob.arrayBuffer()),add=(name,text)=>files.push([name,E.encode(text)]);
 const page=(title,body)=>'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="'+b.language+'" lang="'+b.language+'"><head><title>'+esc(title)+'</title><link rel="stylesheet" type="text/css" href="style.css"/></head><body class="bx">'+body+'</body></html>';
 const cover='cover.'+TYPES[b.cover.type],names=new Map([...b.pictures].map(([key,blob],i)=>[key,'picture-'+(i+1)+'.'+TYPES[blob.type]]));
 const items=[['cover-image',cover,b.cover.type,'cover-image'],['cover','cover.xhtml','application/xhtml+xml',''],['nav','nav.xhtml','application/xhtml+xml','nav'],['css','style.css','text/css','']];
 add('mimetype','application/epub+zip');
 add('META-INF/container.xml','<?xml version="1.0" encoding="UTF-8"?>\n<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>');
 files.push(['OEBPS/'+cover,await bytes(b.cover)]);
 // Book apps differ on CSS variables, so the book's colour is written out.
 add('OEBPS/style.css',CSS.replaceAll('var(--press,#1d4d3b)',b.colour));
 add('OEBPS/cover.xhtml',page(b.title,'<div class="bx-cover"><img src="'+cover+'" alt="'+esc(b.title)+'"/></div>'));
 add('OEBPS/nav.xhtml',page(b.title,'<nav epub:type="toc" id="toc"><h1>Contents</h1><ol>'+b.chapters.map((c,i)=>'<li><a href="chapter-'+(i+1)+'.xhtml">'+esc(c.title)+'</a></li>').join('')+'</ol></nav>'));
 for(const [key,blob] of b.pictures){files.push(['OEBPS/'+names.get(key),await bytes(blob)]);items.push([names.get(key).replace('.','-'),names.get(key),blob.type,'']);}
 b.chapters.forEach((c,i)=>{const body=c.body(key=>names.get(key)),file='chapter-'+(i+1);add('OEBPS/'+file+'.xhtml',page(c.title,'<h1>'+esc(c.title)+'</h1>'+body));items.push([file,file+'.xhtml','application/xhtml+xml',body.includes('<svg')?'svg':'']);});
 add('OEBPS/book.opf','<?xml version="1.0" encoding="UTF-8"?>\n<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id" xml:lang="'+b.language+'"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">urn:ecu:'+esc(encodeURIComponent(b.id))+'</dc:identifier><dc:title>'+esc(b.title)+'</dc:title><dc:creator>'+esc(b.author)+'</dc:creator><dc:language>'+b.language+'</dc:language><meta property="dcterms:modified">'+new Date().toISOString().slice(0,19)+'Z</meta><meta name="cover" content="cover-image"/></metadata><manifest>'
  +items.map(([id,href,type,props])=>'<item id="'+id+'" href="'+href+'" media-type="'+type+'"'+(props?' properties="'+props+'"':'')+'/>').join('')+'</manifest><spine><itemref idref="cover"/><itemref idref="nav"/>'+b.chapters.map((_,i)=>'<itemref idref="chapter-'+(i+1)+'"/>').join('')+'</spine></package>');
 return new Blob([zip(files)],{type:'application/epub+zip'});
}
export async function exportBook(book,kind){
 const b=await bookParts(book),missing=book.format==='epub'&&!b.pictures.size?'如果原書有插圖，重新匯入同一個 EPUB 就會補上，進度不變。':'';
 if(kind==='epub'){saveFile(await makeEpub(b),b.title,'.epub');return '已下載。在 iPhone 或 iPad 點開檔案，就能加入「書籍」App。'+missing;}
 const urls=new Map([...b.pictures,['cover',b.cover]].map(([key,blob])=>[key,URL.createObjectURL(blob)]));
 const html='<div class="bx" lang="'+b.language+'" style="--press:'+b.colour+'"><div class="bx-cover"><img src="'+urls.get('cover')+'" alt=""></div><section><h1>'+esc(b.title)+'</h1><p>'+esc(b.author)+'</p><ol>'+b.chapters.map(c=>'<li>'+esc(c.title)+'</li>').join('')+'</ol></section>'+b.chapters.map(c=>'<section><h1>'+esc(c.title)+'</h1>'+c.body(key=>urls.get(key))+'</section>').join('')+'</div>';
 await printSheet(CSS+'@media print{@page{margin:15mm}.bx{font-size:11pt}.bx section{break-before:page}.bx h1{margin-top:0}.bx-cover img{width:auto;height:235mm;max-height:none;object-fit:contain}}',html,()=>urls.forEach(u=>URL.revokeObjectURL(u)));
 return '在列印畫面選「儲存為 PDF」就能存檔。'+missing;
}
