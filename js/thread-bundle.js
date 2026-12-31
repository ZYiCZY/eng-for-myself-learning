// Pictures and ZIP files of the private threads. Pure checking over bytes: no storage, no page, and nothing is read from the network.
import {unzipSync,zipSync} from './vendor/fflate-0.8.4.js';
import {PackError,TYPES,decode,parseJson,readPack} from './thread-pack.js?v=20261231-hearts1';
export const BUNDLE='ecu.thread-bundle';
export const MEDIA={zip:30*1024*1024,open:100*1024*1024,image:10*1024*1024,pixels:40e6,photo:40*1024*1024,side:2048};
const MB=n=>(n/1048576).toFixed(1)+' MB';
const refuse=(...list)=>{throw new PackError(list);};

// What the bytes themselves say. The name and the declared type of a file are only claims.
export function sniff(b){
 const v=new DataView(b.buffer,b.byteOffset,b.byteLength),is=(at,s)=>[...s].every((c,i)=>b[at+i]===c.charCodeAt(0));
 if(b.length>=24&&v.getUint32(0)===0x89504e47&&v.getUint32(4)===0x0d0a1a0a&&is(12,'IHDR'))return {type:'image/png',width:v.getUint32(16),height:v.getUint32(20)};
 if(b.length>=30&&is(0,'RIFF')&&is(8,'WEBP')){
  if(is(12,'VP8X'))return {type:'image/webp',width:1+(b[24]|b[25]<<8|b[26]<<16),height:1+(b[27]|b[28]<<8|b[29]<<16)};
  if(is(12,'VP8L')){const n=v.getUint32(21,true);return {type:'image/webp',width:1+(n&0x3fff),height:1+(n>>>14&0x3fff)};}
  if(is(12,'VP8 '))return {type:'image/webp',width:v.getUint16(26,true)&0x3fff,height:v.getUint16(28,true)&0x3fff};
  return null;
 }
 if(b.length>4&&b[0]===0xff&&b[1]===0xd8&&b[2]===0xff){
  for(let i=2;i+9<b.length;){
   if(b[i]!==0xff)return null;const m=b[i+1];if(m===0xff){i++;continue;}
   if(m>=0xc0&&m<=0xcf&&m!==0xc4&&m!==0xc8&&m!==0xcc)return {type:'image/jpeg',width:v.getUint16(i+7),height:v.getUint16(i+5)};
   if(m===0xd8||m===0x01||m>=0xd0&&m<=0xd7){i+=2;continue;}
   const n=v.getUint16(i+2);if(n<2)return null;i+=2+n;
  }
 }
 return null;
}
// Before anything is decoded: a small file may still open into a picture too big to hold.
export function checkImage(bytes,name,{type,max=MEDIA.image}={}){
 if(bytes.length>max)refuse(name+'：'+MB(bytes.length)+'，每張最多 '+Math.round(max/1048576)+' MB。');
 const info=sniff(bytes);if(!info)refuse(name+'：不是 JPEG、PNG 或 WebP 圖片。');
 if(type&&info.type!==type)refuse(name+'：內容其實是 '+info.type+'，和寫的 '+type+' 不一樣。');
 if(!info.width||!info.height)refuse(name+'：圖片沒有尺寸，可能壞了。');
 if(info.width*info.height>MEDIA.pixels)refuse(name+'：'+info.width+' × '+info.height+' 太大，每張最多 4000 萬像素。');
 return info;
}
export async function sha(bytes){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');}

// Every name is looked at before anything is unpacked, and nothing is unpacked past the size it declares.
export function openZip(bytes,{zip=MEDIA.zip,open=MEDIA.open,allow}){
 if(bytes.length>zip)refuse('ZIP 有 '+MB(bytes.length)+'，最多 '+Math.round(zip/1048576)+' MB。');
 const seen=new Set();let total=0;
 const filter=f=>{
  const n=f.name;
  if(n.endsWith('/')&&!f.originalSize&&!/(^|\/)\.\.?\/|^\/|\\/.test(n)||/^__MACOSX\//.test(n)||/(^|\/)\.DS_Store$/.test(n))return false;
  if(/^\/|\\|^[a-z]:|(^|\/)\.\.?(\/|$)|[\u0000-\u001f]/i.test(n))refuse('ZIP 裡有不安全的路徑：'+n.slice(0,80));
  if(seen.has(n.toLowerCase()))refuse('ZIP 裡有重複的檔案：'+n.slice(0,80));seen.add(n.toLowerCase());
  if(!allow(n))refuse('ZIP 裡有不該出現的檔案：'+n.slice(0,80));
  total+=f.originalSize;if(total>open)refuse('ZIP 解開後超過 '+Math.round(open/1048576)+' MB。');
  return true;
 };
 try{return unzipSync(bytes,{filter});}
 catch(e){if(e instanceof PackError)throw e;refuse('這個 ZIP 打不開，可能沒有下載完整或有加密。');}
}
const json=(files,name)=>{if(!files[name])refuse('ZIP 裡少了 '+name+'，它要放在最外層，不要包在資料夾裡。');return parseJson(decode(files[name]));};
// Which kind of ZIP it is, before the limits for that kind are applied.
export function peek(bytes){
 try{const f=unzipSync(bytes,{filter:f=>f.name==='manifest.json'&&f.originalSize<1e5});return f['manifest.json']?parseJson(decode(f['manifest.json']))?.format:'';}catch{return '';}
}
export const isZip=b=>b.length>3&&b[0]===0x50&&b[1]===0x4b;
export const manifestOf=(files)=>{const m=json(files,'manifest.json');if(!m||typeof m!=='object')refuse('manifest.json 的內容不對。');return m;};
export function readBundle(bytes){
 const files=openZip(bytes,{allow:n=>/^(manifest|threads)\.json$/.test(n)||/^assets\/[^/]+$/.test(n)});
 const m=manifestOf(files),wrong=[];
 if(m.format!==BUNDLE)wrong.push('manifest.json 的 format 要是 "'+BUNDLE+'"');if(m.schemaVersion!==2)wrong.push('manifest.json 的 schemaVersion 要是 2');if(m.threadsFile!=='threads.json')wrong.push('manifest.json 的 threadsFile 要是 "threads.json"');
 if(wrong.length)refuse(...wrong);
 const source=files['threads.json']?decode(files['threads.json']):refuse('ZIP 裡少了 threads.json。'),pack=readPack(parseJson(source));
 return {pack,source,images:matchImages(pack,new Map(Object.entries(files).filter(([n])=>n.startsWith('assets/'))),{exact:true})};
}
// Each declared picture finds its bytes. `have` are the assets this device already keeps for the same pack.
export function matchImages(pack,found,{exact=false,have={}}={}){
 const list=[],out=new Map(),used=new Set();
 for(const a of pack.assets){
  const bytes=found.get(a.path)||(!exact&&found.get(a.path.split('/').pop()));
  if(bytes){used.add(bytes);try{out.set(a.id,{bytes,...checkImage(bytes,a.path,{type:a.mimeType})});}catch(e){list.push(...e.list);}}
  else if(!have[a.id])list.push('少了圖片 '+a.path);
 }
 for(const [name,b] of found)if(!used.has(b))list.push('多出內容包沒有提到的圖片：'+name);
 if(list.length)throw new PackError(list.slice(0,12),list.length);
 return out;
}
// Pictures are packed already, so they are only stored; text is made smaller.
export function writeZip(files){
 const made={};for(const [n,b] of Object.entries(files))made[n]=typeof b==='string'?[new TextEncoder().encode(b),{level:6}]:[new Uint8Array(b),{level:0}];
 return zipSync(made,{mtime:new Date()});
}
export const writeBundle=(source,images)=>writeZip({'manifest.json':JSON.stringify({format:BUNDLE,schemaVersion:2,threadsFile:'threads.json'},null,1),'threads.json':source,...images});
export const extension=type=>TYPES[type][0];
