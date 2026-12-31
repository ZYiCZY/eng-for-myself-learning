// Small pieces the private pages share. Text goes in through textContent only.
import {MEDIA,checkImage} from './thread-bundle.js?v=20261231-steady3';
import {PackError} from './thread-pack.js?v=20261231-steady3';
import {readBlob} from './thread-vault.js?v=20261231-steady3';
export const $=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
export const add=(p,...n)=>{p.append(...n.filter(Boolean));return p;};
export const row=(...n)=>add($('div',null,'kn-row'),...n);
export const labelled=(text,el)=>add($('label',null,'kn-label'),$('span',text),el);
export const day=()=>new Date().toLocaleDateString('sv');
export const when=t=>t?new Date(t).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
export const size=n=>n>=1073741824?(n/1073741824).toFixed(1)+' GB':n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
export const cut=(s,n=80)=>s.length>n?s.slice(0,n)+'…':s;
export function download(data,name,type='application/json'){const u=URL.createObjectURL(new Blob([data],{type})),a=$('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);}
export const fileName=(id,end)=>(id.replace(/[^\p{L}\p{N}._-]+/gu,'-').slice(0,80)||'thread-pack')+end;
export async function copy(text){
 try{await navigator.clipboard.writeText(text);return true;}catch{/* older way below */}
 const t=$('textarea');t.value=text;t.readOnly=true;t.style.cssText='position:fixed;top:0;opacity:0';document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy');}catch{/* not here */}t.remove();
 if(!ok)throw Error('這個瀏覽器不讓網站複製，請改用下載。');return true;
}

// ---- Pictures. Each address made for a stored picture is given back when the page that showed it is gone.
const urls=new Map(),sizes=new Map();
export async function urlOf(key){
 if(!urls.has(key))urls.set(key,readBlob(key).then(b=>{if(!b)throw Error('gone');if(b.width&&b.height)sizes.set(key,b);return URL.createObjectURL(new Blob([b.data],{type:b.type}));}).catch(e=>{urls.delete(key);throw e;}));
 return urls.get(key);
}
export function forgetPictures(){for(const p of urls.values())p.then(u=>URL.revokeObjectURL(u),()=>{});urls.clear();}
// The shape is known before the picture is there, so what stands below does not move when it comes.
export function picture(key,alt,known){
 const i=$('img');i.alt=alt||'';i.loading='lazy';i.decoding='async';const z=known||sizes.get(key);if(z?.width&&z.height)i.style.aspectRatio=z.width+' / '+z.height;
 urlOf(key).then(u=>{i.src=u;},()=>{i.replaceWith($('span','這張圖片讀不出來','small muted'));});return i;
}
async function decodes(bytes,type,name){
 const u=URL.createObjectURL(new Blob([bytes],{type})),i=new Image();
 try{i.src=u;await i.decode();if(!i.naturalWidth)throw 0;return i;}catch{throw new PackError([name+'：圖片打不開，檔案可能壞了。']);}finally{setTimeout(()=>URL.revokeObjectURL(u),0);}
}
export async function checkDecodes(images){for(const [name,b] of images)await decodes(b.bytes,b.type,name);}
// Photos from a phone are large and may carry the place they were taken. They are drawn again at screen size, which leaves both behind.
export async function preparePhoto(file){
 if(file.size>MEDIA.photo)throw Error(file.name+'：'+size(file.size)+'，每張最多 40 MB。');
 const bytes=new Uint8Array(await file.arrayBuffer()),info=checkImage(bytes,file.name,{max:MEDIA.photo}),img=await decodes(bytes,info.type,file.name);
 const w=img.naturalWidth,h=img.naturalHeight,scale=Math.min(1,MEDIA.side/Math.max(w,h));
 if(scale===1&&info.type!=='image/jpeg')return {name:file.name,bytes,...checkImage(bytes,file.name)};
 const c=$('canvas');c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);
 const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.86));if(!blob)throw Error(file.name+'：這張圖片處理不了，請換一張。');
 const out=new Uint8Array(await blob.arrayBuffer());return {name:file.name,bytes:out,...checkImage(out,file.name)};
}
export async function preparePhotos(files){const out=[];for(const f of files)out.push(await preparePhoto(f));return out;}
// A picker that also takes files dropped on it.
export function photoPicker(text,onFiles,cls='sm'){
 const input=$('input');input.type='file';input.multiple=true;input.accept='image/jpeg,image/png,image/webp';input.className='tp-file';
 const l=add($('label',null,'btn '+cls+' tp-pick'),$('span',text),input);input.onchange=()=>{const f=[...input.files];input.value='';if(f.length)onFiles(f);};
 return l;
}
export function dropZone(el,onFiles){
 el.addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files')){e.preventDefault();el.classList.add('is-drop');}});
 el.addEventListener('dragleave',e=>{if(!el.contains(e.relatedTarget))el.classList.remove('is-drop');});
 el.addEventListener('drop',e=>{const f=[...e.dataTransfer.files];el.classList.remove('is-drop');if(!f.length)return;e.preventDefault();e.stopPropagation();onFiles(f);});
}
