// Local-only ZIP handling. Never extract paths onto the filesystem.
const MB=1048576;
export function splitAssets(rows){
 const parts=[],large=[];let batch=[],bytes=0;
 for(const row of rows){
  if(!Number.isSafeInteger(row.size)||row.size<1||row.size>150*MB){large.push(row);continue;}
  if(bytes+row.size>150*MB||batch.length>=1000){parts.push(batch);batch=[];bytes=0;}
  batch.push(row);bytes+=row.size;
 }
 if(batch.length)parts.push(batch);
 return {parts,large};
}
export async function readZip(file,music=false){
 const cap=(music?150:10)*MB;
 if(file.size>cap+MB)throw Error('壓縮檔太大，請拆成較小的 ZIP。');
 const Zip=(await import('https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm')).default;
 const zip=await Zip.loadAsync(file);
 return unpack(Object.values(zip.files),music,cap);
}
export async function unpack(entries,music,cap){
 const types={mp3:'mpeg',m4a:'mp4',aac:'aac',wav:'wav',ogg:'ogg',opus:'opus',flac:'flac',webm:'webm'};
 const items=entries.filter(x=>!x.dir&&!/(^|\/)(?:__MACOSX|\.)/.test(x.name));
 const selected=items.filter(x=>music?Object.hasOwn(types,x.name.split('.').pop().toLowerCase()):/\.json$/i.test(x.name));
 if(!selected.length)throw Error(music?'找不到支援的音檔。':'找不到教材 JSON。請先選擇正確的 ZIP 類型。');
 const most=music?1000:100; // as many songs as splitAssets puts in one download
 if(selected.length>most)throw Error('每包最多 '+most+' 個符合的檔案。');
 let total=0;
 for(const entry of selected){
  const n=entry._data?.uncompressedSize;
  if(!Number.isSafeInteger(n)||n<1||n>100*MB||(total+=n)>cap)throw Error('檔案為空或解壓後超過容量限制，請分包。');
 }
 const files=[],lessons=[];
 for(const entry of selected){
  const name=entry.name.split('/').pop(),bytes=await bounded(entry,entry._data.uncompressedSize);
  if(music){
   files.push(new File([bytes],name,{type:'audio/'+types[name.split('.').pop().toLowerCase()],lastModified:/^ecu-time=[0-9]{1,15}$/.test(entry.comment)?Number(entry.comment.slice(9)):entry.date.getTime()}));
  }else{
   let data;
   try{data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{throw Error(name+' 無法解析為 UTF-8 JSON。');}
   if(Array.isArray(data?.lessons)&&data.lessons.length)lessons.push(...data.lessons);
   else if(data?.id&&!data.exportType)lessons.push(data);
   else throw Error(name+' 不是 ECU 教材，請將備份或其他 JSON 分開匯入。');
  }
 }
 return {files,ignored:items.length-selected.length,text:music?'':JSON.stringify({schemaVersion:'2.0',lessons})};
}
function bounded(entry,size){
 return new Promise((resolve,reject)=>{
  const bytes=new Uint8Array(size);let offset=0;
  const stream=entry.internalStream('uint8array');
  stream.on('data',chunk=>{
   if(offset+chunk.length>size){stream.pause();reject(Error('ZIP 內容超出宣告大小。'));return;}
   bytes.set(chunk,offset);offset+=chunk.length;
  }).on('error',reject).on('end',()=>offset===size?resolve(bytes):reject(Error('ZIP 內容不完整。'))).resume();
 });
}

// Preserve original timestamps for the music metadata importer's exact file match.
export async function musicArchive(files){
 const Zip=(await import('https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm')).default;
 const zip=new Zip();
 for(const [i,file] of files.entries()){
  if(/[\\/]/.test(file.name))throw Error('檔名含有路徑符號，請單獨保存。');
  zip.file('tracks/'+i+'/'+file.name,file,{comment:'ecu-time='+file.lastModified});
 }
 return zip.generateAsync({type:'blob',compression:'STORE'});
}
export function musicDownloads(root,library){
 const button=document.createElement('button'),list=document.createElement('div');
 button.type='button';button.className='btn';button.textContent='整理音檔 ZIP 下載清單';
 list.setAttribute('aria-live','polite');
 root.append(button,list);
 button.onclick=async()=>{
  await library.ready();
  const {parts}=splitAssets(library.songs('local').map(t=>t.file));
  list.textContent=parts.length?'請逐包下載並另存音樂資料 JSON。':'目前沒有私人音檔。';
  const stamp=Date.now();
  parts.forEach((part,i)=>{
   const b=document.createElement('button'),note=document.createElement('span');
   b.type='button';b.className='btn';b.textContent='第 '+(i+1)+' / '+parts.length+' 包 · '+part.length+' 首';
   b.onclick=async()=>{
    if(button.disabled)return;
    button.disabled=b.disabled=true;note.textContent='建立中…';
    try{
     const blob=await musicArchive(part),a=document.createElement('a');
     a.href=URL.createObjectURL(blob);a.download='ecu-music-'+stamp+'-'+(i+1)+'.zip';
     a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
     note.textContent='已請求下載，請確認檔案。';
    }catch(e){note.textContent='建立失敗。'+e.message;}
    finally{button.disabled=b.disabled=false;}
   };
   list.append(b,note);
  });
 };
}
