// Astral research and knowledge tools. All records use the existing studio store.
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const add=(p,...n)=>{p.append(...n);return p};
const btn=(text,fn)=>{const n=el('button',text,'btn');n.type='button';n.onclick=async()=>{try{await fn(n)}catch(e){alert(e.message||String(e))}};return n};
const field=(tag='input')=>el(tag,null,'field');
const label=(text,input)=>add(el('label',null,'kn-label'),el('span',text),input);
const card=t=>add(el('section',null,'card kn-card'),el('h2',t));
const save=(id,value)=>{if(!saveStudio(id,value))throw Error('本機儲存失敗')};
const fold=(title)=>add(el('details',null,'card kn-card'),el('summary',title));
const download=(text,name)=>{const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'})),a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200)};
export function citationParts(m){
 const trim=v=>String(v??'').trim();
 const author=trim(m.author),year=trim(m.year)||'n.d.',title=trim(m.title).replace(/\.$/,'');
 const journal=trim(m.journal),volume=trim(m.volume),issue=trim(m.issue),pages=trim(m.pages);
 let doi=trim(m.doi).replace(/^https?:\/\/(?:dx\.)?doi\.org\//i,'').replace(/^doi:\s*/i,'');
 if(!author||!title||!journal)throw Error('請填寫作者、文章標題與期刊名稱。');
 if(year!=='n.d.'&&!/^\d{4}$/.test(year))throw Error('年份請填四位數或 n.d.。');
 if(issue&&!volume)throw Error('有期號時請確認卷號。');
 if(doi&&!/^10\.\d{4,9}\/\S+$/i.test(doi))throw Error('請確認 DOI 格式，例如 10.xxxx/xxxxx；沒有 DOI 可留白。');
 let url=doi?'https://doi.org/'+doi:trim(m.url);if(url&&!/^https?:\/\/[^\s]+$/i.test(url))throw Error('網址格式不正確。');
 return [{text:author.replace(/\.$/,'')+'. ('+year+'). '+title+'. '},{text:journal+(volume?', '+volume:''),italic:true},{text:(issue?'('+issue+')':'')+(pages?', '+pages:'')+'.'+(url?' '+url:'')}];
}
export const citationText=m=>citationParts(m).map(p=>p.text).join('');
export function mountCitation(parent,book,say){
 const panel=fold('APA 7 · 期刊論文引用管理');parent.append(panel);
 const key='citation:'+book.id,old=studioLog()[key]||{};
 const definitions=[['author','作者（已按 APA 排列，例如 Smith, J., & Lee, M.）'],['year','年份（或 n.d.）'],['title','文章標題（請自行確認 sentence case）'],['journal','期刊名稱'],['volume','卷號'],['issue','期號'],['pages','頁碼或 Article number'],['doi','DOI（如有）'],['url','無 DOI 時適用的公開網址（選填）']];
 const inputs={};const preview=el('p');preview.className='astral-citation';
 panel.append(el('p','以原始論文的書目資料為準。僅支援期刊文章，作者姓名與標題大小寫需人工核對。'));
 for(const [id,l] of definitions){const f=field();f.value=old[id]??(id==='title'?book.title:'');inputs[id]=f;panel.append(label(l,f))}
 const values=()=>Object.fromEntries(Object.entries(inputs).map(([id,f])=>[id,f.value.trim()]));
 function refresh(){preview.replaceChildren();try{for(const part of citationParts(values()))preview.append(el(part.italic?'em':'span',part.text))}catch(e){preview.textContent=e.message}}
 for(const f of Object.values(inputs))f.oninput=refresh;
 add(panel,preview,add(el('div',null,'kn-row'),btn('儲存引用',()=>{citationParts(values());save(key,{...values(),kind:'citation',bookId:book.id});say('引用已儲存')}),btn('複製 APA 文字',async()=>{await navigator.clipboard.writeText(citationText(values()));say('已複製純文字；貼入 Word 後確認斜體')}),btn('匯出引用文字',()=>download(citationText(values()),'reference.txt'))));refresh()
}
export function mountReferenceShelf(parent){const panel=fold('我的參考文獻 · 匯出');parent.append(panel);let content=el('div');panel.append(content);panel.ontoggle=()=>{if(!panel.open)return;content.replaceChildren();const rows=Object.entries(studioLog()).filter(([id,v])=>id.startsWith('citation:')&&!v.deleted).map(([id,v])=>{try{return {id,parts:citationParts(v),v}}catch{return null}}).filter(Boolean).sort((a,b)=>a.v.author.localeCompare(b.v.author)||String(a.v.year).localeCompare(String(b.v.year))||a.v.title.localeCompare(b.v.title));for(const row of rows){const p=el('p');p.className='astral-citation';for(const part of row.parts)p.append(el(part.italic?'em':'span',part.text));content.append(p)}if(!rows.length)content.append(el('p','尚未儲存引用。請選擇論文後建立。'));content.append(btn('匯出全部參考文獻 TXT',()=>download(rows.map(x=>x.parts.map(p=>p.text).join('')).join('\n\n'),'references-apa7.txt')))}}
const gates=[['Abstract','不看作者結論，寫出研究目的與研究對象。'],['Methodology','找出研究設計、樣本、測量工具或比較條件。'],['Results','記錄主要結果與數據；不要把相關性寫成因果。'],['Limitations','找出作者承認的限制與你注意到的其他限制。'],['Reviewer #2','寫一個可追問的研究問題，並提出改善方式。']];
export function mountPaperDungeon(parent,book,say){
 const panel=fold('Paper Dungeon · 論文閱讀地下城');parent.append(panel);const inner=el('div');panel.append(inner);
 const key='paper-dungeon:'+book.id;
 function render(){inner.replaceChildren();const data=studioLog()[key]||{},stages=data.stages||{},done=gates.filter((_,i)=>stages[i]?.checked).length;
 inner.append(el('p','五道關卡：精讀原文、提取證據、再由自己核對。'+done+' / '+gates.length+' 完成。'));
 const progress=el('progress');progress.max=gates.length;progress.value=done;inner.append(progress);
 for(let i=0;i<gates.length;i++){const [title,prompt]=gates[i],s=stages[i]||{};const section=el('details',null,'astral-dungeon-gate');section.open=i===Math.min(done,gates.length-1);section.append(el('summary',(s.checked?'✓ ':'')+(i+1)+'. '+title),el('p',prompt));const answer=field('textarea'),evidence=field('textarea');answer.rows=3;evidence.rows=3;answer.value=s.answer||'';evidence.value=s.evidence||'';const checked=el('input');checked.type='checkbox';checked.checked=!!s.checked;const persist=()=>{const now=studioLog()[key]?.stages||{};save(key,{kind:'paper-dungeon',bookId:book.id,stages:{...now,[i]:{answer:answer.value,evidence:evidence.value,checked:checked.checked&&!!answer.value.trim()&&!!evidence.value.trim()}}})};answer.onchange=persist;evidence.onchange=persist;checked.onchange=()=>{if(checked.checked&&(!answer.value.trim()||!evidence.value.trim())){checked.checked=false;say('請先寫回答及頁碼／原文證據。')}persist();render()};add(section,label('我的回答',answer),label('原文證據／頁碼',evidence),label('我已核對原文',checked),btn('儲存本關',()=>{persist();say('關卡筆記已儲存');render()}));inner.append(section)}
 inner.append(btn('匯出地下城筆記',()=>download(gates.map(([t],i)=>t+'\n'+(studioLog()[key]?.stages?.[i]?.answer||'')+'\nEvidence: '+(studioLog()[key]?.stages?.[i]?.evidence||'')).join('\n\n'),'paper-dungeon.txt')));if(done===gates.length)inner.append(el('p','五關完成。你已建立一份可回顧的論文精讀紀錄。'))}
 panel.ontoggle=()=>{if(panel.open)render()}
}
const SVG='http://www.w3.org/2000/svg';
const svg=(tag,attrs={})=>{const n=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n};
export function mountKnowledgeGraph(parent,cards,onFilter){
 const map=card('Knowledge Constellation · 知識星圖');parent.append(map);const groups=new Map();for(const [id,v] of cards){const name=v.category?.trim()||'未分類';if(!groups.has(name))groups.set(name,[]);groups.get(name).push([id,v])}
 if(!groups.size){map.append(el('p','建立第一張知識卡片，星圖就會開始成長。'));return map}
 const sorted=[...groups].sort((a,b)=>b[1].length-a[1].length),visible=sorted.slice(0,12),graphic=svg('svg',{viewBox:'0 0 640 440',role:'img','aria-label':'依實際知識卡片分類繪製的星圖',class:'astral-constellation'});
 graphic.append(svg('rect',{width:640,height:440,rx:22,fill:'#111e36'}));
 const palette=['#dfc28f','#9fcac8','#b7addd','#8faedc','#deb0bc','#b7d1a2'];
 for(let j=0;j<30;j++)graphic.append(svg('circle',{cx:(j*137+29)%620+10,cy:(j*79+19)%420+10,r:j%6===0?2:.8,fill:'#e8dfc7',opacity:.35}));
 visible.forEach(([name,rows],i)=>{const angle=2*Math.PI*i/visible.length-Math.PI/2,cx=320+226*Math.cos(angle),cy=220+155*Math.sin(angle),color=palette[i%palette.length],radius=Math.min(30,14+Math.sqrt(rows.length)*4);graphic.append(svg('line',{x1:320,y1:220,x2:cx,y2:cy,stroke:color,'stroke-opacity':.46,'stroke-dasharray':'4 5'}));const g=svg('g',{tabindex:0,role:'button','aria-label':name+' '+rows.length+' 張卡片'});g.style.cursor='pointer';g.append(svg('circle',{cx,cy,r:radius+5,fill:color,opacity:.18}),svg('circle',{cx,cy,r:radius,fill:color,stroke:'#f9ecd2','stroke-width':1.3}));const num=svg('text',{x:cx,y:cy+5,'text-anchor':'middle',fill:'#14243a','font-size':14,'font-weight':700});num.textContent=rows.length;const t=svg('text',{x:cx,y:cy+radius+19,'text-anchor':'middle',fill:'#f4e9d5','font-size':12});t.textContent=name.length>21?name.slice(0,19)+'…':name;g.append(num,t);g.addEventListener('click',()=>onFilter(name));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onFilter(name)}});graphic.append(g)});
 graphic.append(svg('circle',{cx:320,cy:220,r:42,fill:'#263d5b',stroke:'#dfc28f','stroke-width':2}));const center=svg('text',{x:320,y:217,'text-anchor':'middle',fill:'#f7e8ca','font-size':14});center.textContent='My Universe';const count=svg('text',{x:320,y:236,'text-anchor':'middle',fill:'#f7e8ca','font-size':13});count.textContent=cards.length+' cards';graphic.append(center,count);map.append(graphic);
 const controls=el('div',null,'kn-row');controls.append(btn('全部',()=>onFilter('')));for(const [name,rows] of sorted)controls.append(btn(name+' · '+rows.length,()=>onFilter(name)));map.append(controls,el('small','星圖顯示最多 12 個分類，所有分類仍可由下方按鈕篩選。連線表示分類，不推測文獻間的因果或引用關係。'));return map
}
