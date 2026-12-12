// Chapter labels and reading progress. Never change the underlying chapter indices.
const tidy=x=>String(x??'').replace(/\s+/g,' ').trim();
const norm=x=>tidy(x).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const explicit=/^(?:(?:chapter|chap\.?|part|book|section)\s+(?:\d+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)(?:\b|$)|prologue\b|epilogue\b|第.{1,12}[章節回部])/i;
const front=/^(?:cover|title\s*page|title|copyright|dedication|contents|table of contents|publisher(?:'s note)?|also by|frontispiece|版權|目錄|封面|獻詞)(?:\b|$)/i;
const back=/^(?:acknowledg[e]?ments|about the author|author(?:'s|’s) note|bibliography|index|appendix|glossary|致謝|作者介紹)(?:\b|$)/i;
const part=/^(?:part|book)\s+(?:\d+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten)(?:\b|$)/i;
export function chapterKind(book,i){
 const override=book.chapterKinds?.[i];if(['body','front','part','back'].includes(override))return override;
 if(Number.isInteger(book.bodyStart)&&i<book.bodyStart)return 'front';
 if(book.format==='pdf')return 'body';
 const c=book.chapters[i]||{},t=tidy(c.tocTitle||c.headingTitle||c.title),first=tidy(c.text?.split(/\n/)[0]);
 if(part.test(t)&&t.length<60)return 'part';
 if((front.test(t)&&t.length<100)||/^copyright\b/i.test(first))return 'front';
 if(back.test(t)&&t.length<100)return 'back';return 'body';
}
export function chapterLabels(book){
 const cs=book.chapters||[], names=cs.map(c=>tidy(c.tocTitle||c.headingTitle||c.title)),counts=new Map();
 for(const n of names)counts.set(norm(n),(counts.get(norm(n))||0)+1);
 let body=0;
 return cs.map((c,i)=>{
 const kind=chapterKind(book,i);if(kind==='body')body++;
 const original=names[i],first=(c.text||'').split(/\n+/).map(tidy).filter(Boolean).slice(0,5);
 const detected=first.find(x=>x.length<=110&&explicit.test(x)&&!part.test(x));
 const generic=!original||norm(original)===norm(book.sourceTitle||book.title)||norm(original)===norm(book.sourceAuthor||book.author)||counts.get(norm(original))>1;
 let label=tidy(book.chapterNames?.[i]);
 if(!label){if(!generic)label=original;else if(detected)label=detected;else if(kind==='body')label=(book.format==='pdf'?'頁面區段 ':'閱讀區段 ')+body;else label=original||'區段 '+(i+1);}
 const tag=kind==='body'?'正文 '+body:({front:'前置頁',part:'分部',back:'附錄'})[kind];
 return {label,tag,kind,index:i,original,bodyNo:kind==='body'?body:null};
 });
}
export function readingProgress(book,ch,para,log){
 const cs=book.chapters||[];let total=0,before=0,done=0,bodyCount=0,doneCount=0,local=0;
 cs.forEach((c,i)=>{if(chapterKind(book,i)!=='body')return;const ps=(c.text||'').split(/\n+/).map(tidy).filter(Boolean),len=ps.reduce((n,p)=>n+p.length,0);total+=len;bodyCount++;if(log['novel-study:'+book.id+':'+i]?.completed===true){done+=len;doneCount++;}if(i<ch)before+=len;if(i===ch){const current=ps.slice(0,Math.max(0,para||0)).reduce((n,p)=>n+p.length,0);before+=current;local=len?Math.round(current/len*100):0;}});
 return {position:total?Math.min(100,Math.round(before/total*100)):0,local,completed:doneCount,total:bodyCount,pct:total?Math.round(done/total*100):0};
}
export function resolveEpubPath(baseFile,href){
 const path=String(href||'').split('#')[0].split('?')[0];if(!path)return baseFile;
 if(/^(?:[a-z]+:|\/\/)/i.test(path))return '';
 const parts=(path.startsWith('/')?path.slice(1):baseFile.slice(0,baseFile.lastIndexOf('/')+1)+path).split('/'),out=[];
 for(let seg of parts){try{seg=decodeURIComponent(seg);}catch{}if(!seg||seg==='.')continue;if(seg==='..')out.pop();else out.push(seg);}return out.join('/');
}
