// Newspaper page parts for licensed articles, and the illustrated export shared with the magazine lessons.
// The engravings are ECU topic illustrations, never pictures of the reported event; every page says so.
export const ENGRAVING_NOTE='ECU 主題版畫（AI 繪製），不是新聞現場照片';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const BY_OUTLET={'Mongabay':'nature','KFF Health News':'health','The Hechinger Report':'school','Eurasianet':'eurasia','African Arguments':'africa','The Public Domain Review':'arts','Library of Congress':'archive','Library of Congress Folklife':'stage','Library of Congress Film & Sound':'stage','Library of Congress Newspapers & Comics':'archive','US National Archives':'archive','Wikipedia featured article':'archive','NASA':'space','EFF':'machine'};
// Outlets that cover everything are matched by headline.
const BY_WORD=[['health',/\b(asleep|sleep|health|hospital|disease|medic|doctor|vaccin|drug|cancer|virus|insur)/i],['school',/\b(school|student|teacher|universit|educat|classroom|learn)/i],['nature',/\b(climate|forest|river|ocean|sea|water|wildlife|species|farm|environment|carbon|ganges|heat|flood)/i],['space',/\b(space|moon|mars|planet|nasa|telescope|asteroid)/i],['stage',/\b(film|movie|music|song|theatre|theater|singer|cinema)/i],['arts',/\b(art|artist|book|novel|poet|poem|literature|museum|murder|detective)/i],['africa',/\b(africa|african|nigeria|kenya|sudan|ghana|ethiopia|uganda)/i],['archive',/\b(history|archive|war|century|congress)/i],['sport',/\b(marathon|tennis|football|olympic|sport)/i],['food',/\b(tea|coffee|food|cook|recipe|restaurant)/i],['shop',/\b(chocolate|light bulb|shop|price|market|econom|trade)/i],['machine',/\b(machine|computer|software|internet|online|digital|encrypt|three squares)/i],['city',/\b(map|london|train|railway|city)\b/i]];
export function engravingFor(outlet,title=''){
 const name=BY_OUTLET[outlet]||BY_WORD.find(([,re])=>re.test(title))?.[0]||'world';
 return './assets/engravings/'+name+'.webp';
}
export const paperDate=(d=new Date())=>d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
// Columns are balanced in short bands, so a long story never sends the reader back up a whole page.
export function storyBands(paragraphs,firstWords=150,bandWords=210){
 const bands=[[]];let words=0;
 paragraphs.forEach((p,i)=>{
  const n=p.split(/\s+/).length,limit=bands.length===1?firstWords:bandWords;
  if(words&&words+n/2>limit){bands.push([]);words=0;}
  bands.at(-1).push(i);words+=n;
 });
 return bands;
}
export const exportMenu=()=>'<details class="paper-export"><summary>匯出</summary><div><button type="button" class="btn sm" data-paper-export="pdf">列印或存成 PDF</button><button type="button" class="btn sm" data-paper-export="html">下載圖文檔</button><p class="small muted" role="status"></p></div></details>';

const PRINT_CSS=`.px{max-width:1000px;margin:0 auto;padding:28px;background:#f6f0e4;color:#1a1814;font:400 16px/1.6 "Source Serif 4","Noto Serif TC",Georgia,serif}
.px *{box-sizing:border-box}
.px-name{margin:0;text-align:center;font:700 52px/1.1 "UnifrakturCook","Old English Text MT","Playfair Display",Georgia,serif}
.px-mag .px-name{font-family:"Playfair Display",Georgia,serif;font-weight:900}
.px-date{margin:10px 0 18px;padding:7px 0;border-top:2px solid;border-bottom:1px solid;text-align:center;font:600 12px/1.4 Inter,"Noto Sans TC",sans-serif}
.px h1{margin:0 0 10px;font:900 38px/1.1 "Playfair Display","Noto Serif TC",Georgia,serif;text-wrap:balance}
.px-deck{margin:0 0 8px;font-size:18px}.px-by{margin:0 0 16px;font-size:13px}
.px figure{float:left;width:46%;margin:4px 22px 12px 0}.px figure img{display:block;width:100%;height:auto}
.px-paper figure img{mix-blend-mode:multiply}
.px figcaption{margin-top:5px;font:400 11px/1.45 Inter,"Noto Sans TC",sans-serif}
.px p{margin:0 0 .85em;orphans:3;widows:3}.px .px-sub{margin-top:1.1em;font-weight:700;break-after:avoid}
.px-first::first-letter{float:left;padding:.06em .1em 0 0;font-size:3.6em;font-weight:700;line-height:.8}
.px-story::after{content:"";display:block;clear:both}
.px hr{border:0;border-top:1px solid;margin:18px 0}.px a{color:inherit;overflow-wrap:anywhere}
.px-source{margin-top:20px;padding-top:12px;border-top:3px double;font:400 12.5px/1.6 Inter,"Noto Sans TC",sans-serif}
@media(max-width:620px){.px{padding:18px}.px-name{font-size:36px}.px h1{font-size:30px}.px figure{float:none;width:100%;margin:0 0 16px}}
@media print{@page{margin:13mm}.px{max-width:none;padding:0;background:none;font-size:10.5pt;line-height:1.45}.px-story{columns:2;column-gap:22px;column-rule:1px solid #9c9484}.px-story figure{float:none;width:100%;margin:0 0 12px}.px figure{break-inside:avoid}}`;

// Keeps the words exactly as published and the links the story had; tappable words become plain words.
function inline(node){
 let out='';
 for(const n of node.childNodes){
  if(n.nodeType===3)out+=esc(n.data);
  else if(n.nodeType===1&&n.tagName==='A'&&/^https?:/.test(n.href))out+='<a href="'+esc(n.href)+'">'+(inline(n)||'↗')+'</a>';
  else if(n.nodeType===1)out+=inline(n);
 }
 return out;
}
const words=(root,sel)=>root.querySelector(sel)?.textContent.trim()||'';
function sourceLines(root,sel){return [...root.querySelectorAll(sel)].map(n=>'<p>'+inline(n)+'</p>').join('');}
export function paperDocument(root,imageSrc){
 const mag=root.classList.contains('press-feature'),title=words(root,mag?'h1':'#readerChapterTitle');
 const story=[...root.querySelectorAll(mag?'.lesson-reader-text>*':'#novelReaderText .reader-paragraph')].map(n=>{
  if(n.tagName==='HR')return '<hr>';
  const cls=n.matches('.pf-opening,.news-first')?' class="px-first"':n.matches('.news-subhead')?' class="px-sub"':'';
  return '<p'+cls+'>'+inline(n.querySelector('p')||n)+'</p>';
 }).join('\n');
 const html='<article class="px '+(mag?'px-mag':'px-paper')+'" lang="en"><p class="px-name">'+(mag?'Island Review':'The Island Courier')+'</p><p class="px-date">'+esc(paperDate())+' · '+esc(words(root,mag?'.pf-kicker':'.news-outlet'))+'</p><h1>'+esc(title)+'</h1>'
  +(mag&&words(root,'.pf-deck')?'<p class="px-deck">'+esc(words(root,'.pf-deck'))+'</p>':'')+'<p class="px-by">'+esc(words(root,mag?'.pf-byline':'.news-byline'))+'</p>'
  +'<div class="px-story">'+(imageSrc?'<figure><img src="'+esc(imageSrc)+'" alt=""><figcaption>'+(mag?'插畫：ECU 外刊研究室':ENGRAVING_NOTE)+'</figcaption></figure>':'')+story+'</div>'
  +'<footer class="px-source">'+sourceLines(root,mag?'[data-press-source]':'.reader-source')+'<p>由 ECU 英語學習平台排版匯出。</p></footer></article>';
 return {title,html};
}
async function embed(url){
 const r=await fetch(url);if(!r.ok)throw Error('插圖下載失敗（'+r.status+'）');const blob=await r.blob();
 return new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=()=>no(Error('插圖讀取失敗'));f.readAsDataURL(blob);});
}
export function saveFile(blob,title,ending){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(title.replace(/[\\/:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim().slice(0,120)||'article')+ending;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
// Prints only this sheet; the page itself stays as it is.
export async function printSheet(css,html,after=()=>{}){
 document.getElementById('paperPrint')?.remove();
 const box=document.createElement('div');box.id='paperPrint';box.innerHTML='<style>#paperPrint{display:none}@media print{body>*:not(#paperPrint){display:none!important}#paperPrint{display:block}html,body{height:auto!important;overflow:visible!important;background:#fff!important}}'+css+'</style>'+html;
 document.body.append(box);
 await Promise.all([...box.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));
 addEventListener('afterprint',()=>{box.remove();after();},{once:true});
 window.print();
}
async function exportPage(root,kind){
 const picture=root.querySelector('.news-figure img,.pf-cover img'),image=picture?await embed(picture.src):'',{title,html}=paperDocument(root,image);
 if(kind==='html'){
  const fonts='https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Noto+Serif+TC:wght@600&family=Playfair+Display:wght@900&family=Source+Serif+4:wght@400;700&family=UnifrakturCook:wght@700&display=swap';
  const page='<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><link rel="stylesheet" href="'+esc(fonts)+'"><style>body{margin:0;background:#f6f0e4}'+PRINT_CSS+'</style></head><body>'+html+'</body></html>';
  saveFile(new Blob([page],{type:'text/html'}),title,'.html');return '已下載，插圖已放進檔案裡。';
 }
 await printSheet(PRINT_CSS,html);return '在列印畫面選「儲存為 PDF」就能存檔。';
}
document.addEventListener('click',async e=>{
 const b=e.target.closest?.('[data-paper-export]');if(!b)return;
 const root=b.closest('.news-page')||document.querySelector('.press-feature'),status=b.parentElement.querySelector('[role=status]');if(!root)return;
 b.disabled=true;status.textContent='正在排版…';
 try{status.textContent=await exportPage(root,b.dataset.paperExport);}catch(err){status.textContent='匯出沒有成功：'+err.message;}finally{b.disabled=false;}
});
