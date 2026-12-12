// Optional offline English-Chinese dictionary, separate from learning data.
const DB='ecu_bilingual_dictionary_v1', STORE='entries';
export const ECDICT_URL='https://raw.githubusercontent.com/skywind3000/ECDICT/master/ecdict.csv';
let converterPromise;
function db(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'word'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function get(key){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction(STORE,'readonly'),r=tx.objectStore(STORE).get(key);r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error);tx.oncomplete=()=>d.close();tx.onabort=()=>d.close();});}
export async function bilingualCount(){try{const d=await db();return await new Promise((resolve,reject)=>{const tx=d.transaction(STORE,'readonly'),r=tx.objectStore(STORE).count();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);tx.oncomplete=()=>d.close();});}catch{return 0;}}
export async function traditional(text){
  if(!text||!/[\u3400-\u9fff]/.test(text))return {text:text||'',converted:true};
  try{
    converterPromise ||= import('https://cdn.jsdelivr.net/npm/opencc-js@1.4.2/dist/esm/full.js').then(m=>(m.default||m).Converter({from:'cn',to:'twp'})).catch(e=>{converterPromise=null;throw e;});
    const convert=await Promise.race([converterPromise,new Promise((_,reject)=>setTimeout(()=>reject(new Error('conversion timeout')),3500))]);
    return {text:convert(text),converted:true};
  }catch{return {text,converted:false};}
}
export async function lookupBilingual(word){
  try{const key=String(word).trim().toLowerCase().replace(/\s+/g,' '), candidates=[key,key.replace(/ies$/,'y'),key.replace(/es$/,''),key.replace(/s$/,''),key.replace(/ed$/,''),key.replace(/d$/,''),key.replace(/ing$/,''),key.replace(/ing$/,'e')];
    for(const k of [...new Set(candidates)]){if(!k)continue;const r=await get(k);if(r){const t=r.traditional?{text:r.zh,converted:true}:await traditional(r.zh);return {...r,zh:t.text,source:'ECDICT 英漢字典（'+(r.traditional?'台灣繁體原檔':t.converted?'繁體轉換':'原始中文；繁轉暫不可用')+'）',matchedAs:k===key?'':k};}}
  }catch{}return null;
}
export function installBilingual(file,onStatus){
  return new Promise((resolve,reject)=>{
    if(typeof Worker==='undefined'){reject(new Error('此瀏覽器不支援背景安裝，請使用一般字典檔匯入。'));return;}
    const w=new Worker(new URL('./dict-worker.js?v=2',import.meta.url),{type:'module'});
    const finish=(fn,value)=>{w.terminate();fn(value);};
    w.onmessage=e=>{const m=e.data;if(m.type==='progress')onStatus?.(m.message);else if(m.type==='done')finish(resolve,m.count);else if(m.type==='error')finish(reject,new Error(m.message));};
    w.onerror=e=>finish(reject,new Error(e.message||'字典背景安裝失敗'));
    w.postMessage({file:file||null,url:ECDICT_URL});
  });
}
