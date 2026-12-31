// Content Studio: a general prompt the person takes to any AI, which hands back a pack for the private side of Threads Library.
// No AI is called from here and no key is asked for. What is typed stays on this page: it is not stored and not sent.
import {replyPrompt} from './thread-forum.js?v=20261231-steady3';
export const PROMPT='./data/content-studio-prompt.md',FORMAT_DOC='./docs/THREAD_PACK_FORMAT.md',FILE='ECU_Content_Studio_Master_Prompt.md';
export const MODES=[
 {id:'fiction',icon:'🎭',name:'Fiction & Fandom',zh:'虛構連載、同人與 AU',kind:'虛構連載',focus:'用固定角色、世界線和伏筆做成可以追的連載。',eg:'例如：自創偶像劇的粉絲論壇、推理小說讀者的線索串'},
 {id:'interests',icon:'🌍',name:'Real-world Interests',zh:'真實的興趣與嗜好',kind:'真實知識',focus:'從我的興趣出發，事實要先查證並註明來源和日期，網友留言標明為模擬。',eg:'例如：咖啡沖煮、倫敦地鐵、老電影、貓咪行為'},
 {id:'debate',icon:'⚖️',name:'Knowledge & Debate',zh:'知識與辯論',kind:'真實知識',focus:'深度辯論：呈現不同立場與證據，分開事實、推測和意見，來源要能查證，網友留言標明為模擬。',eg:'例如：AI 能不能當證人、遠距工作值不值得、博物館該不該歸還文物'},
 {id:'life',icon:'🧳',name:'Life & Simulation',zh:'生活情境模擬',kind:'情境模擬',focus:'做成有任務、限制和不同選擇的生活情境，並清楚標明是模擬，不是真實事件。',eg:'例如：在曼徹斯特租房子、第一天上班、跟房東談押金'},
];
export const MEDIA=['只要文字','留照片空位，我自己放（JSON）','我會附上圖片，請做成 ZIP'],PARTS=['不需要','每篇留一個讓我接話的地方，但不要替我發言'];
export const LEVELS=['A1','A2','B1','B1–B2','B2','B2–C1','C1','C2'],ACCENTS=['英式英文','美式英文','英式和美式混合'];
export const LIMITS={threads:[1,500],comments:[0,1000]};
const part=(text,name)=>{const m=new RegExp('^## '+name+'.*$','m').exec(text);if(!m)return '';const rest=text.slice(m.index+m[0].length),end=rest.search(/^## /m);return (end<0?rest:rest.slice(0,end)).replace(/\n+---\s*$/,'').trim();};
// The later rules of the file say they win over the earlier ones, so they belong to the prompt and are never left out.
export function splitPrompt(raw){
 const text=raw.replace(/\r\n?/g,'\n'),main=part(text,'可複製的完整指令'),again=part(text,'使用者快速續寫提示'),newer=text.match(/^## v[\d.]+ 補充規範.*$/m)?.[0];
 if(!main||!again)throw Error('提示檔案的格式不對');return {full:main+(newer?'\n\n'+newer+'\n\n'+part(text,newer.slice(3).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')):''),again};
}
// What the importer on this site takes today, straight from its own description, so an AI is not left to guess which of the drafts above is in use.
export function siteFormat(doc){const text=doc.replace(/\r\n?/g,'\n');return ['## ECU 網站目前實際支援的格式（與前文不同時，以這段為準）',part(text,'目前支援的版本'),'### 欄位',part(text,'欄位').replace(/^###/gm,'####'),'### 限制與匯入規則',part(text,'限制與匯入規則')].join('\n\n');}
// Only what was filled in is added, after the prompt and never in place of any of it.
export function settings(v={}){
 const line=(name,x)=>{const t=String(x??'').trim();return t?['- '+name+'：'+t.replace(/\s*\n\s*/g,'；')]:[];},mode=MODES.find(m=>m.id===v.mode);
 const count=(key,name,unit)=>{const t=String(v[key]??'').trim();return t&&!wrongCount(key,t)?['- '+name+'：'+Number(t)+' '+unit]:[];};
 return [...line('興趣與主題',v.interests),...(mode?['- 模式：'+mode.kind+'（'+mode.name+'）。'+mode.focus+'主題不受這個模式限制。']:[]),...line('英文程度',v.level),...line('英文語域',v.accent),...line('圖片',v.media),...line('讓我參與討論',v.part),...line('學習目標',v.goal),...count('threads','每卷篇數','篇'),...count('comments','每篇留言數','則左右'),...line('限制與不想看到的內容',v.limits)];
}
export function wrongCount(key,value){const t=String(value??'').trim(),[min,max]=LIMITS[key];return t&&(!/^\d+$/.test(t)||Number(t)<min||Number(t)>max)?'要是 '+min+' 到 '+max+' 的整數，先不放進提示。':'';}
export function buildPrompt(full,v){const list=settings(v);return list.length?full+'\n\n---\n\n## 我的設定\n\n'+list.join('\n')+'\n\n沒有列出的項目，請提出合理的預設並標記，或一次簡短問我。上面的規劃、確認和驗收流程都要照做。':full;}
export const exampleOf=doc=>doc.match(/```json\n([\s\S]+?)\n```/)?.[1]||'';

const $=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const add=(p,...n)=>{p.append(...n.filter(Boolean));return p;};
const row=(...n)=>add($('div',null,'kn-row'),...n);
const labelled=(text,el)=>add($('label',null,'kn-label'),$('span',text),el);
const CSS=`.cs-modes{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0}.cs-mode{display:grid;gap:4px;text-align:left;padding:14px;border:1px solid var(--line-strong);border-radius:14px;background:var(--surface);color:var(--ink);font:inherit;cursor:pointer;min-width:0;overflow-wrap:anywhere}.cs-mode[aria-pressed=true]{border-color:var(--brand);background:var(--brand-soft);box-shadow:inset 0 0 0 1px var(--brand)}.cs-mode small{color:var(--muted)}
.cs-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0 14px}.cs-wide{grid-column:1/-1}#knowledgeRoot textarea.cs-preview{height:340px;font-size:15px;line-height:1.6;resize:vertical}.cs-steps{padding-left:22px;line-height:1.8}.cs-steps li{margin-bottom:6px}.cs-wrong{color:var(--bad)}.cs-again{white-space:pre-wrap;overflow-wrap:anywhere}.cs-code{max-height:320px;overflow:auto;font-size:13px;white-space:pre;background:var(--surface-alt);padding:12px;border-radius:10px;max-width:100%;box-sizing:border-box}
.cs-status:empty{display:none}.cs-status{position:sticky;top:72px;z-index:6;background:var(--surface);border:1px solid var(--line-strong);border-radius:12px;padding:10px 14px;box-shadow:0 6px 20px rgba(0,0,0,.16);overflow-wrap:anywhere}`;
function download(text,name,type){const u=URL.createObjectURL(new Blob([text],{type})),a=$('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);}
const file=async path=>{const r=await fetch(path);if(!r.ok)throw Error('HTTP '+r.status);return r.text();};
// Kept only while the site is open, so going to import and coming back does not empty the form.
const kept={values:{},edited:null};

export async function mountContentStudio(root,openPrivate,openActivity=openPrivate){
 if(!document.getElementById('contentStudioStyle')){const s=$('style',CSS);s.id='contentStudioStyle';document.head.append(s);}
 const status=$('p','','cs-status');status.setAttribute('role','status');let fade=0;
 const say=t=>{clearTimeout(fade);status.textContent=t;fade=setTimeout(()=>{status.textContent='';},8000);};
 const btn=(text,fn,cls='')=>{const b=$('button',text,'btn '+cls);b.type='button';b.onclick=fn;return b;};
 const intro=add($('section',null,'card kn-card'),$('h2','Content Studio · 自己做論壇教材'),$('p','複製一份提示，貼給你平常用的 AI（ChatGPT、Claude、Gemini 都可以），請它把你的興趣做成英文討論串，再匯入 ECU。這裡不會呼叫 AI，也不用 API Key。'),
  add($('ol',null,'cs-steps'),$('li','設定興趣：在下面填想看的東西，每一欄都可以跳過。'),$('li','貼給 AI：它會先規劃母檔（故事設定或知識大綱）和各卷大綱。'),$('li','確認規劃：看過大綱，覺得可以再請它繼續。'),$('li','生成 JSON：請它交付可下載的 .json 檔和更新後的母檔。'),$('li','回 ECU 匯入：到「私人」區選那個 .json 檔，有圖片的選 .zip 檔。')),row(btn('去私人區匯入',openPrivate,'primary')));
 const notes=add($('section',null,'card kn-card'),$('h2','使用前先知道'),add($('ul',null,'cs-steps'),
  $('li','母檔留在自己手上，不要匯入論壇；裡面有劇透。續寫時把最新的母檔和上一批 JSON 一起附給 AI。'),$('li','真實知識請自己再查證，AI 可能會寫錯；模擬的內容要有標示。'),$('li','你貼給外部 AI 的內容，會照那家公司的資料政策處理。不想讓它看到的事情就不要貼。'),
  $('li','這一頁填的設定不會儲存，也不會送出；關掉網站就沒了。'),$('li','匯入的內容只存在這個瀏覽器，沒有加密。清除網站資料可能會遺失，請匯出備份。')));
 const main=$('div');root.replaceChildren(status,intro,main,notes);main.append(add($('section',null,'card kn-card'),$('p','正在讀取提示…')));
 // Read before anything can be pressed: Safari only allows copying straight from the tap.
 let raw,parts,doc,site;
 try{[raw,doc]=await Promise.all([file(PROMPT),file(FORMAT_DOC)]);parts=splitPrompt(raw);site=siteFormat(doc);parts.full+='\n\n---\n\n'+site;}
 catch{main.replaceChildren(add($('section',null,'card kn-card'),$('h2','現在讀不到提示'),$('p','請確認網路後再試一次。'),btn('再試一次',()=>mountContentStudio(root,openPrivate,openActivity),'primary')));return;}
 const copy=(text,done)=>async()=>{
  try{await navigator.clipboard.writeText(text());say(done);return;}catch{/* older way below */}
  const t=$('textarea');t.value=text();t.readOnly=true;t.style.cssText='position:fixed;top:0;opacity:0';document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy');}catch{/* not here */}t.remove();
  say(ok?done:'這個瀏覽器不讓網站複製，請改用下載。');
 };

 const v=kept.values,make=$('section',null,'card kn-card'),modes=$('div',null,'cs-modes'),fields=$('div',null,'cs-fields'),preview=$('textarea',null,'field cs-preview'),stale=add($('div'));modes.setAttribute('role','group');modes.setAttribute('aria-label','模式');
 const text=()=>preview.value;
 const redo=()=>{kept.edited=null;stale.replaceChildren();preview.value=buildPrompt(parts.full,v);};
 // Changing a field never throws away what was typed into the preview.
 const changed=()=>{if(kept.edited===null){redo();preview.scrollTop=preview.scrollHeight;return;}if(!stale.childElementCount)add(stale,$('p','你改過下面的預覽，所以新的設定還沒放進去。','small'),btn('依設定重新產生（會蓋掉你改的字）',redo,'sm'));};
 const field=(key,name,el,wide)=>{el.className='field';el.value=v[key]||'';el.oninput=()=>{v[key]=el.value;changed();};const box=labelled(name,el);if(wide)box.classList.add('cs-wide');fields.append(box);return box;};
 const area=(key,name,eg)=>{const a=$('textarea');a.rows=2;a.placeholder=eg;return [a,field(key,name,a,true)];};
 const [interests]=area('interests','興趣與想看的主題',MODES.find(m=>m.id===v.mode)?.eg||'例如：偵探小說、烘焙、足球、太空');
 const pick=(key,name,options)=>{const s=$('select');for(const o of ['',...options]){const n=$('option',o||'不指定');n.value=o;s.append(n);}field(key,name,s);};
 for(const m of MODES){const b=add($('button',null,'cs-mode'),$('strong',m.icon+' '+m.name),$('small',m.zh));b.type='button';b.dataset.mode=m.id;b.setAttribute('aria-pressed',String(v.mode===m.id));
  b.onclick=()=>{v.mode=v.mode===m.id?'':m.id;for(const x of modes.children)x.setAttribute('aria-pressed',String(x.dataset.mode===v.mode));interests.placeholder=(MODES.find(x=>x.id===v.mode)||{}).eg||'例如：偵探小說、烘焙、足球、太空';changed();};modes.append(b);}
 pick('level','英文程度（CEFR）',LEVELS);pick('accent','英文語域',ACCENTS);
 const number=(key,name)=>{const i=$('input');i.type='text';i.inputMode='numeric';i.placeholder='不填就用預設';const box=field(key,name,i),wrong=$('small','','cs-wrong'),check=()=>{wrong.textContent=wrongCount(key,i.value);};wrong.setAttribute('aria-live','polite');box.append(wrong);i.addEventListener('input',check);check();};
 pick('media','圖片',MEDIA);pick('part','讓我參與討論',PARTS);
 number('threads','每卷篇數（預設 12）');number('comments','每篇留言數（預設 8–15）');
 area('goal','學習目標','例如：生活對話、多益、看懂英文論壇');area('limits','限制與不想看到的內容','例如：不要恐怖情節、不要真人緋聞');
 preview.setAttribute('aria-label','提示預覽，可以修改');preview.oninput=()=>{kept.edited=preview.value;};if(kept.edited===null)redo();else preview.value=kept.edited;
 add(make,$('h2','做一份自己的提示'),$('p','模式只會加上寫法建議，不會限制主題。再按一次可以取消。','small muted'),modes,fields,$('h3','完整提示預覽'),stale,labelled('可以直接修改',preview),
  row(btn('複製這份提示',copy(text,'已複製，貼到你的 AI 就可以開始。'),'primary'),btn('下載這份（.md）',()=>{download(text(),'ECU_My_Content_Prompt.md','text/markdown');say('已下載你的提示。');}),btn('全部清空',()=>{kept.values={};kept.edited=null;mountContentStudio(root,openPrivate,openActivity);})));
 const plain=add($('section',null,'card kn-card'),$('h2','通用提示與續寫'),$('p','不想填設定，就直接拿通用版，AI 會自己問你。'),row(btn('複製通用提示',copy(()=>parts.full,'已複製通用提示。'),'primary'),btn('下載通用提示（.md）',()=>{download(raw.trimEnd()+'\n\n---\n\n'+site+'\n',FILE,'text/markdown');say('已下載通用提示。');})),
  $('h3','快速續寫'),$('p','做完一批想繼續時用。記得附上最新的母檔和上一批 JSON。','small muted'),$('p',parts.again,'cs-again'),row(btn('複製續寫提示',copy(()=>parts.again,'已複製續寫提示。'))));
 const answer=add($('section',null,'card kn-card'),$('h2','請 AI 扮演網友回覆我'),$('p','在私人論壇發文或留言後，到「我的活動」勾選，按「帶去給 AI 回覆」，那裡會把這份提示和你選的內容放在一起。AI 給的 JSON 也在同一頁匯入，會標示為 AI 模擬。'),row(btn('去我的活動',openActivity,'primary'),btn('複製回覆生成提示',copy(()=>replyPrompt(null),'已複製。最後一行要換成你匯出的 JSON。'))));
 const sample=exampleOf(doc),spec=add($('section',null,'card kn-card'),$('h2','JSON 格式與範例'),$('p','AI 做出來的檔案匯不進來時，把格式說明和畫面上的錯誤一起貼給它，請它修正。同一包修改後，revision 要加 1。'));
 const fold=$('details');add(fold,$('summary','看範例'),add($('pre',null,'cs-code'),$('code',sample)));add(spec,row(btn('複製格式說明',copy(()=>doc,'已複製格式說明。')),btn('下載範例 JSON',()=>{download(sample,'ecu-thread-pack-example.json','application/json');say('已下載範例，可以拿來試匯入。');})),fold);
 main.replaceChildren(make,plain,answer,spec);
}
