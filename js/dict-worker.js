// ECDICT (MIT): https://github.com/skywind3000/ECDICT ; see upstream LICENSE.
function* csvRows(text){let row=[],field='',quoted=false;for(let i=0;i<text.length;i++){const ch=text[i];if(ch==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}else if(!quoted&&ch===','){row.push(field);field='';}else if(!quoted&&ch==='\n'){row.push(field.replace(/\r$/,''));yield row;row=[];field='';}else field+=ch;}if(field||row.length){row.push(field.replace(/\r$/,''));yield row;}}
function progress(message){postMessage({type:'progress',message});}
function open(){return new Promise((resolve,reject)=>{const r=indexedDB.open('ecu_bilingual_dictionary_v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('entries',{keyPath:'word'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
self.onmessage=async e=>{try{
  progress(e.data.file?'讀取本機 ECDICT 檔案…':'下載 ECDICT 原始資料（首次可能數十 MB）…');
  let text;if(e.data.file)text=await e.data.file.text();else {const res=await fetch(e.data.url);if(!res.ok)throw Error('下載失敗 HTTP '+res.status);text=await res.text();}
  progress('整理高頻與考試詞彙…');
  const rows=csvRows(text.replace(/^\uFEFF/,''));const header=rows.next().value||[];const idx=Object.fromEntries(header.map((x,i)=>[x.trim().toLowerCase(),i]));if(!['word','definition','translation','frq','bnc'].every(k=>k in idx))throw Error('不是 ECDICT 原始 CSV 格式');
  const entries=new Map();let scanned=0;
  for(const r of rows){scanned++;const word=(r[idx.word]||'').trim().toLowerCase(),zh=(r[idx.translation]||'').replace(/\\n/g,'\n').trim(),en=(r[idx.definition]||'').replace(/\\n/g,'\n').trim();const a=Number(r[idx.frq]),b=Number(r[idx.bnc]),tag=r[idx.tag]||'';
    if(!word||!zh||word.length>60)continue;
    if(!((a>0&&a<=22000)||(b>0&&b<=22000)||/\b(ielts|toefl|gre|cet4|cet6)\b/i.test(tag)))continue;
    entries.set(word,{word,zh,en,pos:r[idx.pos]||'',phonetic:r[idx.phonetic]||'',source:'ECDICT',coll:'',example:''});
    if(scanned%100000===0)progress('已掃描 '+scanned.toLocaleString()+' 筆原始詞條…');
  }
  text='';if(!entries.size)throw Error('未找到符合條件的詞條。');progress('正在將 '+entries.size.toLocaleString()+' 筆英漢詞條安裝至本機…');
  const db=await open();await new Promise((resolve,reject)=>{const tx=db.transaction('entries','readwrite');const st=tx.objectStore('entries');for(const v of entries.values())st.put(v);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});db.close();postMessage({type:'done',count:entries.size});
}catch(err){postMessage({type:'error',message:err.message||'安裝失敗'});}};
