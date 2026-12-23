// The album: every picture with who was there, where and when; save one, back up the lot, and bring them back.
import * as photos from './photos.js';
export const MAX=300,PAGE=24;
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'',mb=n=>n<1e5?'不到 0.1 MB':(n/1e6).toFixed(1)+' MB';
const jpeg=b=>b&&b.length>100&&b[0]===255&&b[1]===216&&b[2]===255;
/* One line of the album as it may be trusted: the file could have come from anywhere. */
export const clean=(a,people)=>{const id=str(a?.id,40);if(!/^p[\w-]+$/.test(id)||!str(a.k,20))return null;const o={k:str(a.k,20),id,d:str(a.d,20)};const w=Array.isArray(a.w)?people.filter(n=>a.w.includes(n)):[];if(w.length)o.w=w;for(const [f,n] of [['at',40],['ev',60],['note',300]])if(str(a[f],n))o[f]=str(a[f],n);return o;};
/* Names inside the backup: number, place and date, with nothing a computer dislikes. */
export const fileName=(a,i,place)=>`${String(i+1).padStart(3,'0')} ${place} ${(a.d||'').replace(/\//g,'-')}`.replace(/[^\w \-\u4e00-\u9fff]/g,'').trim()+'.jpg';
export async function pack(album,place){const files=[],list=[];for(const [i,a] of album.entries()){const b=photos.toBytes(await photos.get(a.id));if(!b)continue;const file=fileName(a,i,place(a.k).en);files.push([file,b]);list.push({...a,file,place:place(a.k).en});}
 if(!files.length)return null;files.push(['album.json',new TextEncoder().encode(JSON.stringify({type:'ecu-town-album',version:1,made:new Date().toISOString(),photos:list},null,1))]);return {blob:photos.zip(files),n:list.length,missing:album.length-list.length};}
/* Puts back what is missing and leaves everything already here alone. */
export async function unpack(bytes,album,people){const files=await photos.unzip(bytes),j=files.get('album.json');if(!j)throw Error('no album');const data=JSON.parse(new TextDecoder().decode(j));if(data?.type!=='ecu-town-album'||!Array.isArray(data.photos))throw Error('no album');
 const r={added:0,refilled:0,same:0,failed:0,full:0};for(const x of data.photos.slice(0,2000)){const a=clean(x,people),b=files.get(str(x?.file,200));if(!a||!jpeg(b)||b.length>5e6){r.failed++;continue;}
  const here=album.some(y=>y.id===a.id);if(here&&await photos.get(a.id)){r.same++;continue;}if(!here&&album.length>=MAX){r.full++;continue;}
  if(!await photos.put(a.id,photos.toUrl(b))){await photos.drop(a.id);r.failed++;continue;}
  if(here)r.refilled++;else{album.push(a);r.added++;}}
 const inside=new Set(data.photos.map(x=>x?.id));r.all=album.every(a=>inside.has(a.id));
 album.sort((a,b)=>(+b.id.slice(1).split('-')[0]||0)-(+a.id.slice(1).split('-')[0]||0));return r;}
/* On a phone or tablet the share sheet can save to Photos or Files; elsewhere it is an ordinary download. */
async function hand(blob,name){const f=new File([blob],name,{type:blob.type});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return 'shared';}catch(e){if(e.name==='AbortError')return 'cancelled';}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return 'downloaded';}
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
export function makeAlbum({S,save,sheet,button,toast,place,people}){
 let who='',shown=PAGE;
 const row=()=>el('div','tools');
 async function backup(e){const k=e.currentTarget;k.disabled=true;k.lastChild.textContent='正在打包……';try{const z=await pack(S().album,place);if(!z){toast('There are no pictures to back up on this device.','這台裝置上沒有可以備份的照片。');return;}const d=new Date(),two=n=>String(n).padStart(2,'0'),r=await hand(z.blob,`Chloes-Island-album-${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}.zip`);
   if(r!=='cancelled'){S().backed=Date.now();save();toast(`${z.n} picture${z.n>1?'s':''} packed.`,`已打包 ${z.n} 張${z.missing?`，另外 ${z.missing} 張的檔案不在這台裝置上`:''}。請確認檔案已經存好。`);}}catch{toast('The backup could not be made.','備份沒有做成，請再試一次。');}finally{k.disabled=false;k.lastChild.textContent='整本備份（ZIP）';if(k.isConnected)notes(k.closest('.body'));}}
 async function restore(f){if(!f)return;try{if(f.size>4e8)throw Error('big');const r=await unpack(new Uint8Array(await f.arrayBuffer()),S().album,people);if(r.all)S().backed=Date.now();save();who='';open();const l=[`加回 ${r.added+r.refilled} 張`];if(r.same)l.push(`${r.same} 張本來就在`);if(r.full)l.push(`${r.full} 張放不下（上限 ${MAX} 張）`);if(r.failed)l.push(`${r.failed} 張讀不了或存不進去`);toast(`${r.added+r.refilled} picture${r.added+r.refilled===1?'':'s'} put back.`,l.join('，')+'。');}
  catch{toast('That isn’t an album from this island.','這個檔案不是小島的相簿備份，相簿沒有變動。');}}
 function notes(b){const n=b?.querySelector('.albumnotes');if(!n)return;n.innerHTML='';const A=S().album,lost=A.filter(a=>photos.unsaved.has(a.id)).length,fresh=A.filter(a=>(+a.id.slice(1).split('-')[0]||0)>(S().backed||0)).length;
  if(lost)n.append(el('p','warn',`有 ${lost} 張照片存不進這台裝置（空間不足或無痕模式），離開網頁就會消失。請先按「整本備份」。`));
  if(A.length>=MAX)n.append(el('p','warn',`相簿滿了（${MAX} 張）。先備份，再刪掉幾張，才能拍新的。`));
  if(A.length)n.append(el('p','zhalways',`${A.length} 張。`+(!S().backed?'還沒有備份過。':fresh?`上次備份後多了 ${fresh} 張。`:'都備份過了。')+'照片只存在這台裝置，不在網站的 JSON 備份裡。'));}
 function open(){sheet('Postcards','我的相簿',b=>{b.classList.add('album');const A=S().album,top=row(),pick=el('input');pick.type='file';pick.accept='.zip,application/zip';pick.hidden=true;pick.onchange=()=>{restore(pick.files[0]);pick.value='';};
  if(A.length)top.append(button('Back up the album','整本備份（ZIP）',backup,'main'));top.append(button('Restore from a backup','從備份還原',()=>pick.click()),pick);b.append(top,el('div','albumnotes'));notes(b);
  if(!A.length){b.append(el('p','empty','還沒有明信片。搭飛機或火車出去玩，站到黃色標記就能拍照。'));return;}
  const faces=people.filter(n=>A.some(a=>a.w?.includes(n)));if(!faces.includes(who))who='';if(faces.length){const r=row();for(const n of ['',...faces]){const k=button(n||'Everyone',n?'':'全部',()=>{who=n;shown=PAGE;open();});k.setAttribute('aria-pressed',n===who);r.append(k);}b.append(r);}
  const list=A.filter(a=>!who||a.w?.includes(who));for(const a of list.slice(0,shown)){const f=el('button','photo'),i=new Image(),c=place(a.k);f.type='button';i.alt=`${c.en} ${a.d}`;photos.get(a.id).then(u=>{if(u)i.src=u;else i.replaceWith(el('span','gone','這台裝置上沒有這張照片，可以從備份還原。'));});f.append(i,el('b','',`${c.en}  ${a.d}`));if(a.w?.length)f.append(el('span','','with '+a.w.join(', ')));f.onclick=()=>one(a);b.append(f);}
  if(list.length>shown){const k=button('Show more','再看更多',()=>{shown+=PAGE;open();});k.classList.add('wide');b.append(k);}});}
 function one(a){const c=place(a.k);sheet(c.en,c.zh,b=>{b.classList.add('onephoto');const i=new Image(),facts=el('p','zhalways',[a.d,a.at,a.ev].filter(Boolean).join('　')),t=el('textarea');i.alt=c.en;let url=null;const tools=row(),get=button('Save this picture','存這張照片',async()=>{if(!url)return;const r=await hand(new Blob([photos.toBytes(url)],{type:'image/jpeg'}),fileName(a,S().album.indexOf(a),c.en));if(r==='downloaded')toast('Saved to your downloads.','已經下載。');},'main');get.disabled=true;
   photos.get(a.id).then(async u=>{url=u;if(!u){i.replaceWith(el('span','gone','這台裝置上沒有這張照片，可以從備份還原。'));return;}i.src=u;get.disabled=false;facts.textContent+='　'+mb(photos.toBytes(u)?.length||0);});
   t.rows=2;t.maxLength=300;t.value=a.note||'';t.placeholder='Write something on the back… 寫一句英文當作紀念';t.setAttribute('aria-label','Write on the back 在背面寫字');t.onchange=()=>{const v=t.value.trim();if(v)a.note=v;else delete a.note;save();};
   const gone=button('Delete','刪除',()=>{if(gone.dataset.sure){photos.drop(a.id);S().album.splice(S().album.indexOf(a),1);save();open();toast('Picture deleted.','照片刪掉了。');return;}gone.dataset.sure=1;gone.classList.add('no');gone.firstChild.textContent='Delete for good?';gone.lastChild.textContent='再按一次就刪除';});
   tools.append(get,button('Back to the album','回相簿',()=>open()),gone);b.append(i);if(a.w?.length)b.append(el('p','en','With '+a.w.join(' and ')+'.'));b.append(facts,t,tools);});}
 return {open,backup,async keep(k,url,more={}){const A=S().album;if(A.length>=MAX){toast('Your album is full.',`相簿滿了（${MAX} 張），這張沒有存。先備份再刪掉幾張吧。`);return false;}const id='p'+Date.now(),a=clean({k,id,d:new Date().toLocaleDateString('zh-TW'),...more},people);photos.settleIn();const done=photos.put(id,url);A.unshift(a);save();const ok=await done;if(!ok)notes(document.querySelector('#sheet .body.album'));return ok;}};
}
