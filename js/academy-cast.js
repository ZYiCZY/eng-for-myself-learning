import {portraitArt} from './portrait-art.js?v=20261212-portraits1';
// V5.1 custom cast: presentation aliases only; chapter IDs and saved relations stay intact.
import {studioLog,saveStudio} from './studios.js?v=20261212-studios2';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const CAST=[
['Annabeth','安娜貝絲','策略與推理','#c6a56f','#777d83','#637a89','long'],
['Percy','波西','冒險與臨場反應','#242c31','#49816d','#245c70','short'],
['Hermione','赫敏','文法與證據','#795237','#765c43','#934e41','long'],
['Harry','哈利','直覺與勇氣','#242426','#567c64','#586d55','glasses'],
['Draco','德拉科','精準與毒舌','#dfd4b3','#828e94','#395c47','short'],
['Ron','羅恩','幽默與團隊合作','#a64c2a','#6488a3','#9a613e','short'],
['Luke','路克','實戰與探索','#c5a56d','#63839a','#765b46','short'],
['Chloe','克洛伊','觀察與魔法','#d4bd91','#748c77','#a48a48','bow'],
['Lucian','路西安','冷靜與推論','#292d35','#768090','#4d465e','short'],
['Cassian','卡西安','毒舌與可靠','#352e2d','#7c8890','#4d655b','short'],
['Theodore','西奧多','觀察與分析','#3e322d','#747e87','#485f55','short'],
['Clarisse','克蕾莎','戰鬥與執行','#6e4936','#78644e','#943f37','long'],
['Adrian','艾德里安','研究與支援','#493f34','#687b88','#61596b','short'],
['Jason','傑森','天空與領導','#c8b783','#638399','#61718c','short'],
['Fred','弗雷德','創意與惡作劇','#a64c2a','#795e4c','#965645','short'],
['George','喬治','機智與支援','#a64c2a','#795e4c','#82644d','short'],
['Rowan','Rowan 教授','時態與句構','#8b8d87','#798b81','#45604e','short'],
['Vale','Vale 教授','文法與證據','#544a40','#716d60','#505876','glasses'],
['Moss','Moss 教授','魔藥與假設語氣','#9a633e','#607d73','#6d5942','long']
];
const slots=['Iris','Theo','Mira'],defaults=['Annabeth','Percy','Hermione'],key='academy:cast';
export const COMPANIONS=CAST.filter(c=>!['Chloe','Rowan','Vale','Moss'].includes(c[0]));
export const PLAYER='Chloe';
export function castConfig(log=studioLog()){
 const names=log[key]?.names;
 if(!Array.isArray(names))return defaults.slice();const valid=[...new Set(names.filter(n=>COMPANIONS.some(c=>c[0]===n)))];return [...new Set([...valid,...defaults])].slice(0,3);
}
export function saveCast(names,save=saveStudio){
 if(!Array.isArray(names)||names.length!==3||new Set(names).size!==3||!names.every(n=>COMPANIONS.some(c=>c[0]===n)))return false;
 return save(key,{kind:'academy-cast',names});
}
export function changeCast(slot,name,log=studioLog(),save=saveStudio){
 const names=castConfig(log);
 if(!Number.isInteger(slot)||slot<0||slot>=names.length||!COMPANIONS.some(c=>c[0]===name))return false;
 const other=names.indexOf(name),old=names[slot];
 if(other>=0&&other!==slot)names[other]=old;
 names[slot]=name;
 return saveCast(names,save)?names:false;
}
export function aliasAcademy(html,log=studioLog()){
 const names=castConfig(log);
 return html.replace(/\b(Iris|Theo|Mira)\b/g,n=>names[slots.indexOf(n)]);
}
export function portrait(name){
 const updated=portraitArt(name);if(updated)return updated;
 const c=CAST.find(x=>x[0]===name);if(!c)return '';
 const [n,zh,role,hair,eye,coat,style]=c;
 const long=style==='long'||style==='bow';
 const brows=['Draco','Clarisse','Lucian','Theodore','Cassian'].includes(n)?'M38 53 L53 56 M67 56 L82 53':'M38 55 Q46 50 54 54 M66 54 Q74 50 82 55';
 const curl=n==='Hermione'||n==='Annabeth';
 const fringe=n==='Harry'||n==='Percy'||n==='Lucian'?'M27 48 Q21 18 50 16 Q73 5 94 29 L88 45 L77 35 L66 49 L59 33 L45 48 L36 36 Z':n==='Draco'?'M28 53 Q21 14 61 15 Q94 11 94 52 L84 34 Q61 43 39 33 Z':'M29 60 Q18 14 58 15 Q100 13 91 61 L82 43 Q70 49 57 34 Q47 51 31 48Z';
 return '<svg class="cast-portrait" data-character="'+e(n)+'" viewBox="0 0 120 144" role="img" aria-label="'+e(n)+' 原創風格化立繪"><rect width="120" height="144" rx="10" fill="#20372d"/><circle cx="60" cy="60" r="45" fill="#ad96645c"/><path d="M8 144 Q13 105 39 101 L81 101 Q110 105 112 144Z" fill="'+coat+'"/>'+(long?'<path d="M26 53 Q20 17 60 14 Q101 16 97 59 L101 114 Q81 123 72 105 L44 108 Q28 122 19 112Z" fill="'+hair+'"/>':'')+'<path d="M48 88 L48 109 L60 119 L72 109 L72 88" fill="#d3a98a"/><ellipse cx="60" cy="61" rx="29" ry="37" fill="#e6c3a4"/><path d="'+fringe+'" fill="'+hair+'"/>'+(curl?'<path d="M26 44 Q14 52 24 66 Q13 79 25 92 Q18 105 30 111 M93 44 Q106 52 96 66 Q108 79 95 93 Q102 105 90 112" stroke="'+hair+'" stroke-width="9" fill="none" stroke-linecap="round"/>':'')+'<path d="'+brows+'" stroke="#604b3f" stroke-width="1.8" fill="none"/><path d="M39 61 Q47 56 54 61 M66 61 Q73 56 81 61" fill="none" stroke="#493d35" stroke-width="1.6"/><ellipse cx="47" cy="62" rx="3.5" ry="4.3" fill="'+eye+'"/><ellipse cx="73" cy="62" rx="3.5" ry="4.3" fill="'+eye+'"/><path d="M60 65 L57 76 L63 76 M51 84 Q60 89 69 84" fill="none" stroke="#a87565" stroke-width="1.5" stroke-linecap="round"/><path d="M38 102 L60 119 L82 102 L72 128 L60 122 L48 128Z" fill="#eee3ca"/><path d="M57 121 L64 121 L67 144 L53 144Z" fill="#b59a66"/>'+(style==='glasses'?'<g stroke="#373b38" stroke-width="2" fill="none"><circle cx="47" cy="62" r="11"/><circle cx="73" cy="62" r="11"/><path d="M58 62 H62"/></g>':'')+(n==='Harry'?'<path d="M65 33 L61 40 L66 40 L62 47" stroke="#aa715f" fill="none" stroke-width="1.5"/>':'')+(n==='Luke'?'<path d="M84 51 L80 70" stroke="#b37f69" stroke-width="1.5"/>':'')+(n==='Fred'||n==='George'?'<g fill="#b78462"><circle cx="38" cy="72" r="1"/><circle cx="43" cy="75" r="1"/><circle cx="78" cy="72" r="1"/><circle cx="83" cy="75" r="1"/></g>':'')+(style==='bow'?'<path d="M79 22 L100 14 L96 34 L80 29 L65 35 L65 17Z" fill="#171d1c"/>':'')+'</svg>';
}
export function renderCast(log=studioLog()){
 const names=castConfig(log);
 return '<section class="card"><div class="eyebrow">CASTING ROOM · AU</div><h2>Chloe Windsor · 克洛伊·溫莎</h2><div class="row">'+portrait('Chloe')+'<div><strong>你就是 Chloe</strong><p>玩家固定為克洛伊，不能選自己當隊友。</p></div></div><h3>選擇你的三位隊友</h3><p>以熟悉的魔法世界與混血營角色作為學習 AU；保留既有劇情與通關，角色性格目前依原關卡情境改編。選擇後立即更新立繪並儲存；選到已在隊中的角色會交換位置。已開始的遠征保留開場隊伍，下次出發套用新配置。</p><div class="cast-grid">'+names.map((name,i)=>'<article class="scenario-tile cast-slot" data-slot="'+i+'"><div class="cast-preview" id="castPreview'+i+'">'+portrait(name)+'</div><strong>'+e(name)+'</strong><small>'+e(COMPANIONS.find(c=>c[0]===name)?.[2]||'')+'</small><label>隊友 '+(i+1)+'<select class="field" id="castSlot'+i+'">'+COMPANIONS.map(c=>'<option value="'+c[0]+'" '+(name===c[0]?'selected':'')+'>'+e(c[0]+' · '+c[1])+'</option>').join('')+'</select></label></article>').join('')+'</div><button type="button" class="btn primary" data-cast-save>確認隊伍</button><h3>教授群</h3><div class="cast-grid">'+CAST.filter(c=>['Rowan','Vale','Moss'].includes(c[0])).map(c=>'<article class="scenario-tile">'+portrait(c[0])+'<strong>'+e(c[1])+'</strong><small>'+e(c[2])+'</small></article>').join('')+'</div><p class="small muted">角色頭像採用統一電影感古典肖像插畫（3:4 輕量 WebP），全站 22 位角色皆已更新。</p></section>';
}
export function decorateAcademy(html,log=studioLog()){
 const out=aliasAcademy(html,log);
 return out.replace(/<div class="eyebrow">(Annabeth|Percy|Hermione|Harry|Draco|Ron|Luke|Chloe|Lucian|Cassian|Theodore|Clarisse|Adrian|Jason|Fred|George|Professor Rowan|Professor Vale|Professor Moss)<\/div>/g,(m,n)=>'<div class="vn-speaker">'+portrait(n.replace('Professor ',''))+m+'</div>');
}
