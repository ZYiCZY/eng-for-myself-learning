import {pauseMusic,mountLocalMusic,setExternalMusicMode,externalMusicMode,musicTracks,playTrack} from './music-player.js?v=20261217-voice2';
import {claimAudio,onAudioClaim} from './audio-arbiter.js';
export function mediaLink(raw,kind){
 const s=String(raw).trim();
 const m=/^https:\/\/([^/?#]+)(\/[^?#]*)?(?:\?([^#]*))?(?:#.*)?$/.exec(s);
 if(!m)return null;
 const host=m[1],path=m[2]||'/',params=Object.fromEntries((m[3]||'').split('&').map(x=>x.split('=')));
 if(kind==='youtube'){
 const id=host==='youtu.be'?path.split('/')[1]:['youtube.com','www.youtube.com','m.youtube.com'].includes(host)?params.v||(['shorts','embed','live'].includes(path.split('/')[1])?path.split('/')[2]:''):null;
 if(id===null)return null;
 const list=params.list||'';
 if(id&&!/^[A-Za-z0-9_-]{11}$/.test(id)||list&&!/^[A-Za-z0-9_-]{2,100}$/.test(list)||!id&&!list)return null;
 return {src:'https://www.youtube.com/embed/'+(id||'videoseries')+'?playsinline=1&enablejsapi=1'+(list?'&list='+list:''),url:id?'https://www.youtube.com/watch?v='+id+(list?'&list='+list:''):'https://www.youtube.com/playlist?list='+list};
 }
 if(kind==='apple'&&['music.apple.com','embed.music.apple.com'].includes(host)&&/^\/[a-z]{2}\/(album|playlist|song)\/(?:[^/]+\/)?[A-Za-z0-9_.-]+\/?$/i.test(path)){
 const suffix=path+(/^[0-9]+$/.test(params.i||'')?'?i='+params.i:'');return {src:'https://embed.music.apple.com'+suffix,url:'https://music.apple.com'+suffix};
 }return null;
}
export function mediaSearch(query,kind){
 const q=String(query||'').trim().slice(0,200);if(!q)return null;
 return (kind==='youtube'?'https://www.youtube.com/results?search_query=':'https://music.apple.com/tw/search?term=')+encodeURIComponent(q);
}
const key='ecu-pocket-media-v1';
export function mergeMedia(local,incoming){
 if(!Array.isArray(incoming)||incoming.length>200)throw Error('收藏格式不正確');
 const out=[],seen=new Set();
 for(const x of [...local,...incoming]){
 if(!x||!['apple','youtube'].includes(x.kind)||typeof x.url!=='string')continue;
 const m=mediaLink(x.url,x.kind);if(!m)continue;
 const k=x.kind+'|'+m.url;if(seen.has(k)||out.length>=200)continue;seen.add(k);
 out.push({kind:x.kind,url:m.url,title:typeof x.title==='string'?x.title.slice(0,120):''});
 }return out;
}
export function mergeListeningLinks(local,incoming,field){if(!Array.isArray(incoming)||incoming.length>500)throw Error('Invalid listening collection');const out=[],seen=new Set();for(const x of [...local,...incoming]){if(!x||typeof x[field]!=='string')continue;let u;try{u=new URL(x[field]);if(u.protocol!=='https:'||u.username||u.password)continue;}catch{continue;}if(seen.has(u.href)||out.length>=500)continue;seen.add(u.href);out.push({name:typeof x.name==='string'?x.name.slice(0,200):u.hostname,[field]:u.href});}return out;}
function load(){try{return JSON.parse(localStorage.getItem(key)||'[]').filter(x=>mediaLink(x.url,x.kind)).slice(0,200)}catch{return []}}
let floatingVideo=null;
function closeFloatingVideo(){floatingVideo?.remove();floatingVideo=null;}
function openFloatingVideo(raw){
 if(externalMusicMode())return false;
 const m=mediaLink(raw,'youtube');if(!m)return false;
 claimAudio('embed');pauseMusic();closeFloatingVideo();
 document.querySelectorAll('[data-pocket-media] iframe').forEach(f=>f.remove());
 document.querySelectorAll('[data-pocket-media] audio').forEach(a=>a.pause());
 const panel=document.createElement('aside');panel.setAttribute('aria-label','跨場景 YouTube 播放器');panel.style.cssText='position:fixed;right:12px;bottom:12px;z-index:9999;width:min(360px,calc(100vw - 24px));background:#202020;color:white;padding:8px;border-radius:12px;box-sizing:border-box;box-shadow:0 4px 20px #0006';
 const close=document.createElement('button');close.textContent='關閉影片';close.type='button';close.onclick=closeFloatingVideo;
 const frame=document.createElement('iframe');frame.src=m.src;frame.title='YouTube 官方跨場景播放器';frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.style.cssText='display:block;width:100%;aspect-ratio:16/9;min-height:200px;border:0';
 panel.append(close,frame);document.body.append(panel);floatingVideo=panel;return true;
}
onAudioClaim(kind=>{if(['radio','music','external','embed'].includes(kind))closeFloatingVideo();else if(kind==='voice'){try{floatingVideo?.querySelector('iframe')?.contentWindow?.postMessage(JSON.stringify({event:'command',func:'pauseVideo',args:[]}),'https://www.youtube.com');}catch{}}});
export function mountPocketMedia(root,kind){
 if(root.dataset.ready)return;root.dataset.ready='1';
 const unsubscribe=onAudioClaim(kind2=>{if(['radio','external','music'].includes(kind2))root.querySelectorAll('iframe').forEach(f=>f.remove());if(kind2==='voice')root.querySelectorAll('iframe').forEach(f=>{try{f.contentWindow?.postMessage(JSON.stringify({event:'command',func:'pauseVideo',args:[]}),'https://www.youtube.com');}catch{}});});
 const observer=new MutationObserver(()=>{if(!root.isConnected){root.querySelectorAll('iframe').forEach(f=>f.remove());root.querySelectorAll('audio').forEach(a=>{a.pause();a.removeAttribute('src');});unsubscribe();observer.disconnect();}});observer.observe(document.body,{childList:true,subtree:true});
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n};
 const input=el('input');input.className='field';input.type='url';input.placeholder=kind==='youtube'?'YouTube 影片或播放清單網址':'Apple Music 分享網址';input.setAttribute('aria-label','官方影音網址');input.style.cssText='width:100%;min-width:0;box-sizing:border-box';
 const search=el('input');search.className='field';search.placeholder=kind==='youtube'?'搜尋影片、MV、英文訪談':'搜尋歌曲、藝人、專輯';search.setAttribute('aria-label','搜尋官方影音');search.style.cssText='width:100%;min-width:0;box-sizing:border-box';
 const searchLink=el('a','前往官方搜尋 ↗');searchLink.target='_blank';searchLink.rel='noopener noreferrer';searchLink.className='btn';searchLink.href=kind==='youtube'?'https://www.youtube.com/':'https://music.apple.com/tw/browse';search.addEventListener('input',()=>{searchLink.href=mediaSearch(search.value,kind)|| (kind==='youtube'?'https://www.youtube.com/':'https://music.apple.com/tw/browse')});
 const name=el('input');name.className='field';name.maxLength=120;name.placeholder='自訂收藏名稱（選填）';name.setAttribute('aria-label','收藏名稱');name.style.cssText='width:100%;min-width:0;box-sizing:border-box';
 const status=el('p');status.setAttribute('role','status');const player=el('div'),list=el('div');
 const btn=(t,fn)=>{const b=el('button',t);b.type='button';b.className='btn';b.addEventListener('click',fn);return b};
 function alternate(query){const a=el('a','在 YouTube 搜尋完整歌曲 ↗');a.className='btn';a.target='_blank';a.rel='noopener noreferrer';a.href=mediaSearch(query,'youtube')||'https://www.youtube.com/';return a;}
 function play(raw){if(externalMusicMode()){status.textContent='請先關閉外部音樂模式，再使用站內播放器。';return;}const m=mediaLink(raw,kind);if(!m){status.textContent='請貼上有效官方 HTTPS 網址。';return}claimAudio('embed');pauseMusic();document.querySelectorAll('[data-pocket-media] audio').forEach(a=>a.pause());document.querySelectorAll('[data-pocket-media] iframe').forEach(x=>x.remove());input.value=m.url;player.replaceChildren();const frame=el('iframe');frame.title=kind==='youtube'?'YouTube 官方播放器':'Apple Music 官方播放器';frame.src=m.src;frame.style.cssText='width:100%;border:0;display:block;'+(kind==='youtube'?'aspect-ratio:16/9;min-height:200px':'height:450px');frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';const a=el('a',kind==='apple'?'在 Apple Music 播放完整歌曲 ↗':'在 YouTube 開啟 ↗');a.href=m.url;a.target='_blank';a.rel='noopener noreferrer';player.append(frame,a);if(kind==='apple'){let slug=new URL(m.url).pathname.split('/')[3]||'';try{slug=decodeURIComponent(slug);}catch{}slug=slug.replace(/-/g,' ');player.append(el('p','若只能試聽，請使用官方 App 完整播放（須符合訂閱授權），或搜尋 YouTube 官方版本。'),alternate(name.value.trim()||search.value.trim()||slug));}status.textContent='官方播放器載入中…';let loaded=false;frame.addEventListener('load',()=>{loaded=true;status.textContent='官方播放器已建立，播放依服務授權及網路而定。';});setTimeout(()=>{if(!loaded&&frame.isConnected)status.textContent='播放器載入較久或被瀏覽器阻擋，請檢查網路，或點「在官方服務開啟」用官方網站播放。';},12000);}
 function save(v){try{localStorage.setItem(key,JSON.stringify(v));draw();status.textContent='私人收藏已更新。'}catch{status.textContent='收藏未能保存。'}}
 function draw(){list.replaceChildren();for(const x of load().filter(x=>x.kind===kind)){const row=el('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:6px;overflow-wrap:anywhere';const title=el('span',x.title||x.url);title.style.width='100%';row.append(title,btn('播放',()=>{name.value=x.title||'';play(x.url)}),btn('重新命名',()=>{name.value=x.title||'';input.value=x.url;name.focus();status.textContent='修改名稱後按收藏網址即可更新。'}),btn('移除',()=>save(load().filter(y=>y.url!==x.url||y.kind!==kind))));if(kind==='apple'){const a=el('a','Apple Music ↗');a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';row.append(a,alternate(x.title||new URL(x.url).pathname.split('/')[3]?.replace(/-/g,' ')||''));}list.append(row)}}
 const externalButton=btn(externalMusicMode()?'關閉外部音樂模式':'開啟外部音樂模式',()=>{const on=!externalMusicMode();setExternalMusicMode(on);if(on){document.querySelectorAll('[data-pocket-media] iframe').forEach(x=>x.remove());document.querySelectorAll('[data-pocket-media] audio').forEach(x=>x.pause());}status.textContent=on?'外部音樂模式已開啟，設定會保存。可切到 Apple Music App 播放；NPC 語音及其他學習音訊仍可能影響外部播放。':'已關閉外部音樂模式，可手動播放站內音樂。';});externalButton.dataset.externalMusic='';externalButton.setAttribute('aria-pressed',String(externalMusicMode()));
 root.append(el('p',kind==='youtube'?'怎麼用（免費）：1) 在 YouTube 找到影片或播放清單，按「分享」複製連結；2) 貼到下面欄位，按「載入播放器」就能在這裡看；3) 想用自己的帳號（Premium、播放清單），請使用官方網站確認登入與 Premium 權益；嵌入播放器不保證支援帳號登入。ECU 不另外收費。':'怎麼用（免費）：1) 在 Apple Music 找到歌曲/專輯，按「分享」複製連結；2) 貼到下面欄位，按「載入播放器」；3) 未訂閱通常僅提供試聽；完整播放及登入取決於 Apple Music、地區與瀏覽器。若嵌入無法登入，請開啟官方服務。ECU 不另外收費。'),search,searchLink,el('p','搜尋會開啟官方網站；複製分享網址回來即可站內播放。'),input,name,btn('載入播放器',()=>play(input.value)),...(kind==='youtube'?[btn('跨場景可見播放器',()=>{status.textContent=openFloatingVideo(input.value)?'已開啟浮動影片，可切換站內場景。':'請確認網址及外部音樂模式。';})]:[]),btn('收藏網址',()=>{const m=mediaLink(input.value,kind);if(!m){status.textContent='請先輸入有效網址。';return}const v=load();if(!v.some(x=>x.url===m.url&&x.kind===kind)){if(v.length>=200){status.textContent='收藏已達上限。';return}v.push({url:m.url,kind,title:name.value.trim().slice(0,120)});}else{const x=v.find(x=>x.url===m.url&&x.kind===kind);x.title=name.value.trim().slice(0,120);}save(v)}),btn('關閉播放器',()=>{player.replaceChildren();status.textContent='播放器已關閉。'}),externalButton,status,player,el('h4','私人收藏'),list,btn('匯出影音收藏',()=>{const blob=new Blob([JSON.stringify({type:'ecu-media-favourites',version:1,items:load()},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download='ecu-media-favourites.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}),btn('匯入影音收藏',()=>{const file=el('input');file.type='file';file.accept='.json,application/json';file.onchange=async()=>{try{const selected=file.files[0];if(!selected||selected.size>1024*1024)throw Error();const data=JSON.parse(await selected.text());if(data.type!=='ecu-media-favourites'||data.version!==1)throw Error();save(mergeMedia(load(),data.items));}catch{status.textContent='無法匯入此收藏備份。';}};file.click();}));draw();if(kind==='apple'){const collection=el('section');root.append(collection);mountSongCollection(collection,play);const local=el('section');root.append(local);mountLocalMusic(local);local.addEventListener('click',e=>{if(e.target.textContent==='重新命名'&&!local.querySelector('[aria-label="播放清單名稱"]')?.value.trim())local.querySelector('[role=status]').textContent='請先輸入新的清單名稱，再按重新命名。';});const radio=el('section');root.append(radio);mountRadio(radio);}
}

let activeRadio=null;
export function mountRadio(root){
 if(root.dataset.radioReady)return;root.dataset.radioReady='1';
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n};
 const btn=(t,fn)=>{const b=el('button',t);b.type='button';b.className='btn';b.addEventListener('click',fn);return b};
 const store=(k,v)=>{try{v===undefined?0:localStorage.setItem(k,JSON.stringify(v));return JSON.parse(localStorage.getItem(k)||'[]')}catch{return[]}};
 root.append(el('h4','Island Radio & Podcasts'));
 root.append(el('p','電臺和 Podcast 都可以直接在這裡搜尋、收藏、播放，免費。播不出來通常是串流失效、地區限制或瀏覽器阻擋，換一台或點官方連結就好。'));
 const links=[['BBC Sounds','https://www.bbc.co.uk/sounds'],['NPR','https://www.npr.org/podcasts/'],['Apple Podcasts','https://podcasts.apple.com/tw/']];
 for(const [label,url] of links){const a=el('a',label+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.className='btn';root.append(a);}
 const audio=el('audio');audio.controls=true;audio.preload='none';audio.style.width='100%';
 const status=el('p');status.setAttribute('role','status');
 const speed=el('select');speed.setAttribute('aria-label','播放速度');
 for(const v of [0.75,1,1.25,1.5,2]){const o=el('option',v+'×');o.value=v;if(v===1)o.selected=true;speed.append(o);}
 speed.onchange=()=>audio.playbackRate=Number(speed.value);
 let currentKey='',lastSaved=0;let playGeneration=0;
 function savePosition(force=false){if(!currentKey||!Number.isFinite(audio.currentTime))return;const now=Date.now();if(!force&&now-lastSaved<5000)return;try{localStorage.setItem('ecu-pod-pos-'+currentKey,String(Math.floor(audio.currentTime)));lastSaved=now;}catch{status.textContent='播放進度無法保存，請檢查瀏覽器儲存空間。';}}
 function takeRadio(){if(activeRadio&&activeRadio!==audio)activeRadio.pause();activeRadio=audio;claimAudio('radio');pauseMusic();}
 function playUrl(url,label,key){
  if(externalMusicMode()){status.textContent='請先關閉外部音樂模式。';return;}
  let u;try{u=new URL(url);if(u.protocol!=='https:'||u.username||u.password)throw 0}catch{status.textContent='這個網址不能播（需要公開 HTTPS）。';return}
  savePosition(true);currentKey='';audio.pause();takeRadio();document.querySelectorAll('[data-pocket-media] iframe').forEach(x=>x.remove());
  const generation=++playGeneration;lastSaved=0;currentKey=key||'';audio.src=u.href;audio.playbackRate=Number(speed.value);
  let saved=0;try{if(currentKey)saved=Number(localStorage.getItem('ecu-pod-pos-'+currentKey)||0);}catch{}
  audio.onloadedmetadata=()=>{if(saved>5&&audio.duration&&saved<audio.duration-5){audio.currentTime=saved;status.textContent='從上次 '+Math.floor(saved/60)+' 分 '+Math.floor(saved%60)+' 秒繼續播：'+label;} };
  status.textContent='載入中：'+label+' …';
  audio.play().then(()=>{if(generation===playGeneration)status.textContent='播放中：'+label;}).catch(()=>{if(generation===playGeneration)status.textContent='還沒開始播：請按播放器上的播放鍵，或串流可能失效/被阻擋，換一台試試。';});
 }
 audio.addEventListener('play',takeRadio);
 const unsubscribe=onAudioClaim(k=>{if(k!=='radio'&&!audio.paused)audio.pause();});
 const flush=()=>savePosition(true);window.addEventListener('pagehide',flush);
 const observer=new MutationObserver(()=>{if(!root.isConnected){flush();audio.pause();audio.removeAttribute('src');audio.load();if(activeRadio===audio)activeRadio=null;unsubscribe();window.removeEventListener('pagehide',flush);observer.disconnect();}});observer.observe(document.body,{childList:true,subtree:true});
 audio.addEventListener('error',()=>{status.textContent='播不出來：串流可能失效、地區限制、CORS 阻擋或格式不支援。換一台，或用上方官方網站收聽。';});
 audio.addEventListener('timeupdate',()=>savePosition());audio.addEventListener('pause',()=>savePosition(true));audio.addEventListener('ended',()=>savePosition(true));
 // --- Radio Browser search ---
 root.append(el('h4','找電臺（Radio Browser）'));
 const q=el('input');q.className='field';q.placeholder='電臺名稱或關鍵字，例如 BBC、jazz、news';q.style.cssText='width:100%;box-sizing:border-box';
 const country=el('select');country.setAttribute('aria-label','國家');
 for(const [v,t] of [['','全部國家'],['GB','英國'],['US','美國'],['AU','澳洲'],['TW','台灣']]){const o=el('option',t);o.value=v;country.append(o);}
 const lang=el('select');lang.setAttribute('aria-label','語言');
 for(const [v,t] of [['','全部語言'],['english','英文'],['chinese','中文']]){const o=el('option',t);o.value=v;lang.append(o);}
 const genre=el('input');genre.className='field';genre.placeholder='類型，例如 news、jazz、classical（選填）';genre.style.cssText='width:100%;box-sizing:border-box';
 const results=el('div'),favList=el('div');
 const favKey='ecu-radio-fav-v1';
 function drawFavs(){favList.replaceChildren(el('h4','收藏的電臺'));const favs=store(favKey);if(!favs.length)favList.append(el('p','還沒有收藏，搜尋後按「收藏」。'));
  for(const f of favs){const row=el('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:6px';row.append(el('span',f.name),btn('播放',()=>playUrl(f.url,f.name)),btn('移除',()=>{store(favKey,store(favKey).filter(x=>x.url!==f.url));drawFavs();}));favList.append(row);}}
 async function searchRadio(){
  status.textContent='搜尋電臺中…';results.replaceChildren();
  const params=new URLSearchParams({limit:'60',hidebroken:'true',order:'clickcount',reverse:'true'});
  if(q.value.trim())params.set('name',q.value.trim());
  if(country.value)params.set('countrycode',country.value);
  if(lang.value)params.set('language',lang.value);
  if(genre.value.trim())params.set('tag',genre.value.trim().toLowerCase());
  try{
   let data=null;for(const host of ['de1.api.radio-browser.info','nl1.api.radio-browser.info','at1.api.radio-browser.info']){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),6000);try{const r=await fetch('https://'+host+'/json/stations/search?'+params,{signal:controller.signal});if(!r.ok)continue;const value=await r.json();if(Array.isArray(value)){data=value;break;}}catch{}finally{clearTimeout(timer);}}if(!data)throw Error('Radio directory unavailable');
   const list=data.filter(x=>x.url_resolved&&x.url_resolved.startsWith('https:')&&!/\.m3u8(\?|$)/i.test(x.url_resolved)&&['MP3','AAC','AAC+','OGG'].includes((x.codec||'').toUpperCase()));
   if(!list.length){status.textContent='找不到可播的電臺，換關鍵字或國家試試。';return}
   status.textContent='找到 '+list.length+' 台，點播放就能聽。';
   for(const st of list){const row=el('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:6px;overflow-wrap:anywhere';
    row.append(el('span',st.name+'（'+(st.country||'')+' '+(st.language||'')+'）'),
     btn('播放',()=>playUrl(st.url_resolved,st.name)),
     btn('收藏',()=>{const favs=store(favKey);if(!favs.some(x=>x.url===st.url_resolved)){favs.push({name:st.name,url:st.url_resolved});store(favKey,favs);}drawFavs();status.textContent='已收藏：'+st.name;}));
    results.append(row);}
  }catch{status.textContent='電臺搜尋失敗（網路或服務暫時不可用），稍後再試，或用上方官方連結。';}
 }
 root.append(q,country,lang,genre,btn('搜尋電臺',searchRadio),
  btn('英國英文電臺',()=>{country.value='GB';lang.value='english';q.value='';searchRadio();}),
  btn('美國英文電臺',()=>{country.value='US';lang.value='english';q.value='';searchRadio();}),
  btn('澳洲英文電臺',()=>{country.value='AU';lang.value='english';q.value='';searchRadio();}),
  results,favList);
 drawFavs();
 // --- Podcasts ---
 root.append(el('h4','找 Podcast'));
 const pq=el('input');pq.className='field';pq.placeholder='Podcast 名稱，例如 BBC Global News、6 Minute English';pq.style.cssText='width:100%;box-sizing:border-box';
 const presults=el('div'),episodes=el('div'),subs=el('div');
 const subKey='ecu-pod-sub-v1';
 const backupStatus=el('p');backupStatus.setAttribute('role','status');
 function readCollection(k){const v=JSON.parse(localStorage.getItem(k)||'[]');if(!Array.isArray(v))throw Error('Invalid local collection');return v;}
 root.append(el('h4','影音收藏備份中心'),el('p','備份官方影音連結、多來源歌曲、電臺收藏及 Podcast 訂閱；不包含音檔或帳號。還原歌曲後需重新綁定本機音檔。'),btn('匯出統一收藏',()=>{try{const data={type:'ecu-listening-collection',version:1,media:load(),radio:readCollection(favKey),podcasts:readCollection(subKey),songs:readSongs()};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download='ecu-listening-collection.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);backupStatus.textContent='已建立收藏備份。';}catch{backupStatus.textContent='備份失敗。';}}),btn('匯入統一收藏',()=>{const file=el('input');file.type='file';file.accept='.json,application/json';file.onchange=async()=>{let previous=null;try{const selected=file.files[0];if(!selected||selected.size>2*1024*1024)throw Error();const data=JSON.parse(await selected.text());if(data.type!=='ecu-listening-collection'||data.version!==1)throw Error();const next=[[key,mergeMedia(load(),data.media)],[favKey,mergeListeningLinks(readCollection(favKey),data.radio,'url')],[subKey,mergeListeningLinks(readCollection(subKey),data.podcasts,'feed')]];if(data.songs!==undefined){if(!Array.isArray(data.songs)||data.songs.length>200)throw Error('Invalid songs');const songs=readSongs(),seen=new Set(songs.map(x=>x.title+'|'+(x.artist||'')+'|'+(x.apple||'')+'|'+(x.youtube||'')));for(const x of data.songs){if(!x||typeof x.title!=='string')continue;const title=x.title.trim().slice(0,120),artist=typeof x.artist==='string'?x.artist.slice(0,120):'',apple=mediaLink(x.apple||'','apple')?.url||'',youtube=mediaLink(x.youtube||'','youtube')?.url||'';if(!title||(!apple&&!youtube)||songs.length>=200)continue;const k=[title,artist,apple,youtube].join('|');if(seen.has(k))continue;seen.add(k);songs.push({id:'restore-'+Date.now()+'-'+songs.length,title,artist,apple,youtube,localId:''});}next.push([songKey,songs]);}previous=next.map(([k])=>[k,localStorage.getItem(k)]);for(const [k,v] of next)localStorage.setItem(k,JSON.stringify(v));drawFavs();drawSubs();backupStatus.textContent='已合併收藏：影音 '+next[0][1].length+'、電臺 '+next[1][1].length+'、Podcast '+next[2][1].length+'。重新開啟影音收藏頁即可查看。';}catch{let restored=true;if(previous)for(const [k,v] of previous){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch{restored=false;}}backupStatus.textContent=restored?'匯入失敗，未完成合併。':'匯入失敗，部分資料可能已變更，請檢查收藏。';}};file.click();}),backupStatus);
 function drawSubs(){subs.replaceChildren(el('h4','訂閱的 Podcast'));const list=store(subKey);if(!list.length)subs.append(el('p','還沒有訂閱，搜尋後按「訂閱」。'));
  for(const s of list){const row=el('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:6px';row.append(el('span',s.name),btn('看集數',()=>loadFeed(s.feed,s.name)),btn('取消訂閱',()=>{store(subKey,store(subKey).filter(x=>x.feed!==s.feed));drawSubs();}));subs.append(row);}}
 async function loadFeed(feed,name){
  status.textContent='載入集數中：'+name+' …';episodes.replaceChildren();
  try{
   const r=await fetch(feed);if(!r.ok)throw 0;const text=await r.text();
   const doc=new DOMParser().parseFromString(text,'text/xml');
   const items=[...doc.querySelectorAll('item')].slice(0,30);
   if(!items.length)throw 0;
   episodes.append(el('h4',name+'（最新 '+items.length+' 集）'));
   for(const it of items){
    const title=it.querySelector('title')?.textContent||'未命名';
    const enc=it.querySelector('enclosure')?.getAttribute('url')||'';
    const row=el('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:6px;overflow-wrap:anywhere';
    row.append(el('span',title));const published=it.querySelector('pubDate')?.textContent;const date=published?new Date(published):null;if(date&&Number.isFinite(date.getTime()))row.append(el('small',date.toLocaleDateString()));const link=it.querySelector('link')?.textContent;try{const u=new URL(link);if(u.protocol==='https:'&&!u.username&&!u.password){const a=el('a','單集原文 ↗');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';row.append(a);}}catch{}if(enc.startsWith('https:')){try{const pos=Number(localStorage.getItem('ecu-pod-pos-'+encodeURIComponent(enc).slice(0,120))||0);if(pos>0)row.append(el('small','上次：'+Math.floor(pos/60)+' 分 '+Math.floor(pos%60)+' 秒'));}catch{}}
    if(enc.startsWith('https:'))row.append(btn('播放',()=>playUrl(enc,title,encodeURIComponent(enc).slice(0,120))));
    else row.append(el('span','（這集沒有可播音檔）'));
    episodes.append(row);
   }
   status.textContent='點播放就能聽，速度可調，會記住聽到哪。';
  }catch{status.textContent='這個 Podcast 的集數載入失敗（來源可能阻擋跨站讀取或已失效），換一個節目，或到 Apple Podcasts 收聽。';}
 }
 async function searchPod(){
  const term=pq.value.trim();if(!term){status.textContent='先輸入 Podcast 名稱。';return}
  status.textContent='搜尋 Podcast 中…';presults.replaceChildren();
  try{
   const r=await fetch('https://itunes.apple.com/search?media=podcast&limit=15&term='+encodeURIComponent(term));
   if(!r.ok)throw 0;const data=await r.json();
   const list=(data.results||[]).filter(x=>x.feedUrl&&x.feedUrl.startsWith('https:'));
   if(!list.length){status.textContent='找不到這個 Podcast，換關鍵字試試。';return}
   for(const p of list){const row=el('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:6px;overflow-wrap:anywhere';
    row.append(el('span',p.collectionName+'（'+(p.artistName||'')+'）'),
     btn('看集數',()=>loadFeed(p.feedUrl,p.collectionName)),
     btn('訂閱',()=>{const s=store(subKey);if(!s.some(x=>x.feed===p.feedUrl)){s.push({name:p.collectionName,feed:p.feedUrl});store(subKey,s);}drawSubs();status.textContent='已訂閱：'+p.collectionName;}));
    presults.append(row);}
   status.textContent='找到 '+list.length+' 個節目。';
  }catch{status.textContent='Podcast 搜尋失敗，稍後再試。';}
 }
 const rss=el('input');rss.type='url';rss.className='field';rss.placeholder='或貼上 Podcast RSS 網址';rss.style.cssText='width:100%;box-sizing:border-box';
 root.append(pq,btn('搜尋 Podcast',searchPod),presults,rss,btn('用 RSS 載入集數',()=>{const v=rss.value.trim();if(v.startsWith('https:'))loadFeed(v,'自訂 Podcast');else status.textContent='請貼上 https 開頭的 RSS 網址。';}),subs,episodes);
 drawSubs();
 root.append(el('p','播放速度'),speed,audio,status);
}

const songKey='ecu-song-sources-v1';
function readSongs(){try{const a=JSON.parse(localStorage.getItem(songKey)||'[]');return Array.isArray(a)?a.filter(x=>x&&typeof x.id==='string'&&typeof x.title==='string').slice(0,200):[];}catch{return [];}}
export function mountSongCollection(root,playApple){
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n;};
 const btn=(t,fn)=>{const b=el('button',t);b.type='button';b.className='btn';b.onclick=fn;return b;};
 const field=(label)=>{const n=el('input');n.className='field';n.placeholder=label;n.setAttribute('aria-label',label);n.style.cssText='width:100%;box-sizing:border-box';return n;};
 const title=field('歌曲名稱'),artist=field('歌手（選填）'),apple=field('Apple Music 分享網址'),youtube=field('YouTube 分享網址'),query=field('搜尋歌曲或歌手');
 const local=el('select');local.setAttribute('aria-label','本機音檔來源');local.style.maxWidth='100%';
 const status=el('p');status.setAttribute('role','status');const list=el('div'),video=el('div');let editing=null;
 function refreshLocal(){const old=local.value;local.replaceChildren();const none=el('option','不綁定本機音檔');none.value='';local.append(none);for(const t of musicTracks().filter(t=>t.file)){const o=el('option',t.title+' — '+t.composer);o.value=t.id;local.append(o);}local.value=old;if(local.selectedIndex<0)local.selectedIndex=0;}
 function save(rows){try{localStorage.setItem(songKey,JSON.stringify(rows));return true;}catch{status.textContent='儲存失敗，請檢查容量。';return false;}}
 function clear(){editing=null;for(const f of [title,artist,apple,youtube])f.value='';local.value='';}
 function link(url,label){const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.className='btn';return a;}
 function draw(){list.replaceChildren();const q=query.value.trim().toLowerCase();for(const x of readSongs().filter(x=>(x.title+' '+(x.artist||'')).toLowerCase().includes(q))){const row=el('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:6px;overflow-wrap:anywhere';const label=el('strong',x.title+(x.artist?' — '+x.artist:''));label.style.width='100%';row.append(label);
 const am=mediaLink(x.apple||'','apple'),yt=mediaLink(x.youtube||'','youtube');
 if(am)row.append(btn('Apple Music 試聽／授權播放',()=>{video.replaceChildren();playApple(am.url);}),link(am.url,'Apple Music App ↗'));
 if(yt)row.append(btn('YouTube 站內播放',()=>{if(externalMusicMode()){status.textContent='請先關閉外部音樂模式。';return;}claimAudio('embed');pauseMusic();document.querySelectorAll('[data-pocket-media] iframe').forEach(f=>f.remove());video.replaceChildren();const f=el('iframe');f.src=yt.src;f.title=x.title;f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.style.cssText='width:100%;aspect-ratio:16/9;min-height:200px;border:0';video.append(f,link(yt.url,'在 YouTube 開啟 ↗'));}),link(yt.url,'YouTube ↗'));
 if(x.localId)row.append(btn('本機完整播放',()=>{if(externalMusicMode()){status.textContent='請先關閉外部音樂模式。';return;}if(!musicTracks().some(t=>t.id===x.localId)){status.textContent='本機音檔不存在，請重新綁定。';return;}video.replaceChildren();playTrack(x.localId);}));
 row.append(link(mediaSearch(x.title+' '+(x.artist||''),'youtube'),'搜尋其他版本 ↗'),btn('編輯',()=>{editing=x.id;title.value=x.title;artist.value=x.artist||'';apple.value=x.apple||'';youtube.value=x.youtube||'';refreshLocal();local.value=x.localId||'';title.focus();}),btn('移除收藏',()=>{if(save(readSongs().filter(y=>y.id!==x.id)))draw();}));list.append(row);}}
 query.oninput=draw;refreshLocal();const unsubscribe=onAudioClaim(kind=>{if(kind==='radio'||kind==='external'||kind==='music')video.replaceChildren();});const observer=new MutationObserver(()=>{if(!root.isConnected){unsubscribe?.();observer.disconnect();}});observer.observe(document.body,{childList:true,subtree:true});
 const record=el('div');record.style.cssText='display:flex;align-items:center;gap:12px;padding:12px;border:1px solid currentColor;border-radius:12px;flex-wrap:wrap';const disc=el('div','♪');disc.setAttribute('aria-hidden','true');disc.style.cssText='width:64px;height:64px;border-radius:50%;background:repeating-radial-gradient(circle,#333 0 2px,#181818 3px 5px);color:white;display:grid;place-items:center';const now=el('span','選擇本機唱片');const pick=el('select');pick.setAttribute('aria-label','唱片選擇');function refreshRecords(){const old=pick.value;pick.replaceChildren();for(const t of musicTracks().filter(t=>t.file)){const o=el('option',t.title);o.value=t.id;pick.append(o);}if([...pick.options].some(o=>o.value===old))pick.value=old;}refreshRecords();record.append(disc,now,pick,btn('更新唱片櫃',()=>{refreshRecords();now.textContent=pick.options.length?'唱片櫃有 '+pick.options.length+' 張唱片':'唱片櫃是空的，請先匯入本機音檔';}),btn('播放唱片',()=>{const t=musicTracks().find(t=>t.id===pick.value&&t.file);if(!t){now.textContent='請先匯入本機音檔';return;}if(externalMusicMode()){now.textContent='請先關閉外部音樂模式';return;}playTrack(t.id);now.textContent='已選擇：'+t.title;}),btn('暫停唱片',()=>{pauseMusic();now.textContent='已要求暫停';}),btn('下一張唱片',()=>{if(!pick.options.length){now.textContent='唱片櫃是空的，請先匯入本機音檔';return;}pick.selectedIndex=(pick.selectedIndex+1)%pick.options.length;now.textContent='已選擇：'+(pick.selectedOptions[0]?.textContent||'');}),btn('上一張唱片',()=>{if(!pick.options.length){now.textContent='唱片櫃是空的，請先匯入本機音檔';return;}pick.selectedIndex=(pick.selectedIndex-1+pick.options.length)%pick.options.length;now.textContent='已選擇：'+(pick.selectedOptions[0]?.textContent||'');}));root.append(el('h4','Record Corner · 私人唱片角落'),record);root.append(el('h4','My Songs · 多來源歌曲收藏'),el('p','同一首歌可以綁定不同官方連結及已匯入的本機音檔，不會下載串流歌曲。'),title,artist,apple,youtube,local,btn('重新整理本機音檔選單',()=>{refreshLocal();status.textContent='本機音檔選單已更新，共 '+(local.options.length-1)+' 首。';}),btn('儲存歌曲',()=>{const name=title.value.trim().slice(0,120),am=mediaLink(apple.value,'apple'),yt=mediaLink(youtube.value,'youtube');if(!name||apple.value.trim()&&!am||youtube.value.trim()&&!yt||!am&&!yt&&!local.value){status.textContent='請輸入歌曲名稱及至少一個有效來源。';return;}const rows=readSongs();if(!editing&&rows.length>=200){status.textContent='收藏已達 200 首。';return;}const item={id:editing||'song-'+Date.now()+'-'+Math.random().toString(36).slice(2),title:name,artist:artist.value.trim().slice(0,120),apple:am?.url||'',youtube:yt?.url||'',localId:local.value};if(save([...rows.filter(x=>x.id!==item.id),item])){clear();draw();status.textContent='歌曲已儲存。';}}),btn('取消編輯',()=>{clear();status.textContent='已清空編輯欄位。';}),query,list,video,btn('關閉歌曲影片',()=>{const open=video.childElementCount>0;video.replaceChildren();status.textContent=open?'歌曲影片已關閉。':'目前沒有開啟的歌曲影片。';}),status);draw();
}
