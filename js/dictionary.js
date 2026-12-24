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

// Bundled dictionary: the website fetches the required shard automatically, then caches its entries.
// Raw GitHub is a fallback if Pages has not published an Actions-generated file yet.
const bundledBases=[new URL('../dict/generated/',import.meta.url).href,'https://raw.githubusercontent.com/ZYiCZY/eng-for-myself-learning/main/dict/generated/'];
let bundlePromise=null,bundleAt=0;
const shardPromises=new Map();
async function jsonAt(base,path,wait=6000){const c=new AbortController(),timer=setTimeout(()=>c.abort(),wait);try{const r=await fetch(base+path,{signal:c.signal});if(!r.ok)throw Error('HTTP '+r.status);return await r.json();}finally{clearTimeout(timer);}}
export async function bundledDictionary(){
 if(bundlePromise&&Date.now()-bundleAt<60000)return bundlePromise;
 bundleAt=Date.now();bundlePromise=(async()=>{for(const base of bundledBases){try{const m=await jsonAt(base,'manifest.json');if(m.version===1&&m.wordCount>0&&Array.isArray(m.shards))return {...m,base};}catch{}}bundlePromise=null;return null;})();return bundlePromise;
}
function shardKey(w){const p=w.slice(0,2);return /^[a-z]{1,2}$/.test(p)?p:'_other';}
async function bundledShard(m,id){
 if(!m?.shards.includes(id))return null;
 const key=m.base+id;
 if(!shardPromises.has(key)){if(shardPromises.size>=12)shardPromises.delete(shardPromises.keys().next().value);shardPromises.set(key,jsonAt(m.base,id+'.json',30000).catch(()=>{shardPromises.delete(key);return null;}));}
 return shardPromises.get(key);
}
// False when the word's part of the dictionary could not be fetched, so "no such word" is never claimed while offline.
export async function dictionaryReachable(word){const m=await bundledDictionary();if(!m)return false;const id=shardKey(String(word).trim().toLowerCase());return !m.shards.includes(id)||!!(await bundledShard(m,id));}
async function cacheBundled(entry){try{const d=await db();await new Promise((ok,bad)=>{const tx=d.transaction(STORE,'readwrite'),st=tx.objectStore(STORE),req=st.get(entry.word);req.onsuccess=()=>{if(!req.result)st.put(entry);};tx.oncomplete=ok;tx.onabort=()=>bad(tx.error);tx.onerror=()=>bad(tx.error);});d.close();}catch{}}

export async function lookupBilingual(word){
  try{const key=String(word).trim().toLowerCase().replace(/\s+/g,' '), candidates=[key,key.replace(/ies$/,'y'),key.replace(/es$/,''),key.replace(/s$/,''),key.replace(/ed$/,''),key.replace(/d$/,''),key.replace(/ing$/,''),key.replace(/ing$/,'e')];
    const keys=[...new Set(candidates)].filter(Boolean);
    // Exact locally available entries are instantaneous; no download required for previous lookups.
    let exact;try{exact=await get(key);}catch{}
    if(exact){const t=exact.traditional?{text:exact.zh,converted:true}:await traditional(exact.zh);return {...exact,zh:t.text,source:'ECDICT 本機英漢字典（'+(t.converted?'繁體':'原始中文')+'）',matchedAs:''};}
    const m=await bundledDictionary();
    if(m){for(const k of keys){const shard=await bundledShard(m,shardKey(k)),v=shard&&Object.prototype.hasOwnProperty.call(shard,k)?shard[k]:null;if(Array.isArray(v)&&v[0]){const result={word:k,zh:v[0],en:v[1]||'',pos:v[2]||'',phonetic:v[3]||'',traditional:true,source:'ECDICT 內建繁體字典',matchedAs:k===key?'':k};await cacheBundled(result);return result;}}}
    for(const k of keys.slice(1)){let r;try{r=await get(k);}catch{}if(r){const t=r.traditional?{text:r.zh,converted:true}:await traditional(r.zh);return {...r,zh:t.text,source:'ECDICT 本機英漢字典（'+(t.converted?'繁體':'原始中文')+'）',matchedAs:k};}}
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

export async function installFullOffline(onStatus){
 const m=await bundledDictionary();if(!m)throw Error('目前無法取得內建字典資料');
 const d=await db();let done=0,total=0;
 try{
  for(const id of m.shards){
   const shard=await bundledShard(m,id);if(!shard)throw Error('分批下載中斷；已保存的詞條不會刪除，再次下載可繼續補齊。');
   const rows=Object.entries(shard);
   for(let i=0;i<rows.length;i+=1000){
    const batch=rows.slice(i,i+1000);
    await new Promise((resolve,reject)=>{const tx=d.transaction(STORE,'readwrite'),st=tx.objectStore(STORE);for(const [word,v] of batch){if(!Array.isArray(v)||!v[0])continue;const req=st.get(word);req.onsuccess=()=>{const old=req.result;if(old?.traditional&&old.zh){st.put({...old,zh:old.zh===v[0]?old.zh:old.zh.includes(v[0])?old.zh:old.zh+'\n\n'+v[0],en:old.en||v[1]||'',pos:old.pos||v[2]||'',phonetic:old.phonetic||v[3]||''});}else{st.put({word,zh:v[0],en:v[1]||'',pos:v[2]||'',phonetic:v[3]||'',traditional:true,source:'ECDICT 內建繁體字典'});}};}tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('儲存空間不足'));tx.onerror=()=>reject(tx.error||Error('儲存失敗'));});
    total+=batch.length;
   }done++;onStatus?.('已儲存 '+total.toLocaleString()+' / '+m.wordCount.toLocaleString()+' 詞條 · '+done+'/'+m.shards.length+' 批');
  }
  return total;
 }finally{d.close();}
}
