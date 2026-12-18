import {pauseMusic,mountLocalMusic} from './music-player.js?v=20261217-voice2';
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
function load(){try{return JSON.parse(localStorage.getItem(key)||'[]').filter(x=>mediaLink(x.url,x.kind)).slice(0,200)}catch{return []}}
export function mountPocketMedia(root,kind){
 if(root.dataset.ready)return;root.dataset.ready='1';
 onAudioClaim(kind2=>{if(kind2==='voice')root.querySelectorAll('iframe').forEach(f=>{try{f.contentWindow?.postMessage(JSON.stringify({event:'command',func:'pauseVideo',args:[]}),'https://www.youtube.com');}catch{}});});
 new MutationObserver(()=>{if(!root.isConnected){root.querySelectorAll('iframe').forEach(f=>f.remove());root.querySelectorAll('audio').forEach(a=>{a.pause();a.removeAttribute('src');});}}).observe(document.body,{childList:true,subtree:true});
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n};
 const input=el('input');input.className='field';input.type='url';input.placeholder=kind==='youtube'?'YouTube 影片或播放清單網址':'Apple Music 分享網址';input.setAttribute('aria-label','官方影音網址');input.style.cssText='width:100%;min-width:0;box-sizing:border-box';
 const search=el('input');search.className='field';search.placeholder=kind==='youtube'?'搜尋影片、MV、英文訪談':'搜尋歌曲、藝人、專輯';search.setAttribute('aria-label','搜尋官方影音');search.style.cssText='width:100%;min-width:0;box-sizing:border-box';
 const searchLink=el('a','前往官方搜尋 ↗');searchLink.target='_blank';searchLink.rel='noopener noreferrer';searchLink.className='btn';searchLink.href=kind==='youtube'?'https://www.youtube.com/':'https://music.apple.com/tw/browse';search.addEventListener('input',()=>{searchLink.href=mediaSearch(search.value,kind)|| (kind==='youtube'?'https://www.youtube.com/':'https://music.apple.com/tw/browse')});
 const name=el('input');name.className='field';name.maxLength=120;name.placeholder='自訂收藏名稱（選填）';name.setAttribute('aria-label','收藏名稱');name.style.cssText='width:100%;min-width:0;box-sizing:border-box';
 const status=el('p');status.setAttribute('role','status');const player=el('div'),list=el('div');
 const btn=(t,fn)=>{const b=el('button',t);b.type='button';b.className='btn';b.addEventListener('click',fn);return b};
 function play(raw){const m=mediaLink(raw,kind);if(!m){status.textContent='請貼上有效官方 HTTPS 網址。';return}claimAudio('embed');pauseMusic();document.querySelectorAll('[data-pocket-media] audio').forEach(a=>a.pause());document.querySelectorAll('[data-pocket-media] iframe').forEach(x=>x.remove());input.value=m.url;player.replaceChildren();const frame=el('iframe');frame.title=kind==='youtube'?'YouTube 官方播放器':'Apple Music 官方播放器';frame.src=m.src;frame.style.cssText='width:100%;border:0;display:block;'+(kind==='youtube'?'aspect-ratio:16/9;min-height:200px':'height:450px');frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';const a=el('a','在官方服務開啟');a.href=m.url;a.target='_blank';a.rel='noopener noreferrer';player.append(frame,a);status.textContent='官方播放器載入中…';let loaded=false;frame.addEventListener('load',()=>{loaded=true;status.textContent='官方播放器已建立，播放依服務授權及網路而定。';});setTimeout(()=>{if(!loaded&&frame.isConnected)status.textContent='播放器載入較久或被瀏覽器阻擋，請檢查網路，或點「在官方服務開啟」用官方網站播放。';},12000);}
 function save(v){try{localStorage.setItem(key,JSON.stringify(v));draw();status.textContent='私人收藏已更新。'}catch{status.textContent='收藏未能保存。'}}
 function draw(){list.replaceChildren();for(const x of load().filter(x=>x.kind===kind)){const row=el('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:6px;overflow-wrap:anywhere';const title=el('span',x.title||x.url);title.style.width='100%';row.append(title,btn('播放',()=>{name.value=x.title||'';play(x.url)}),btn('重新命名',()=>{name.value=x.title||'';input.value=x.url;name.focus();status.textContent='修改名稱後按收藏網址即可更新。'}),btn('移除',()=>save(load().filter(y=>y.url!==x.url||y.kind!==kind))));list.append(row)}}
 root.append(el('p',kind==='youtube'?'使用可見的官方影片播放器。':'完整播放取決於 Apple Music 登入及訂閱資格。'),search,searchLink,el('p','搜尋會開啟官方網站；複製分享網址回來即可站內播放。'),input,name,btn('載入播放器',()=>play(input.value)),btn('收藏網址',()=>{const m=mediaLink(input.value,kind);if(!m){status.textContent='請先輸入有效網址。';return}const v=load();if(!v.some(x=>x.url===m.url&&x.kind===kind)){if(v.length>=200){status.textContent='收藏已達上限。';return}v.push({url:m.url,kind,title:name.value.trim().slice(0,120)});}else{const x=v.find(x=>x.url===m.url&&x.kind===kind);x.title=name.value.trim().slice(0,120);}save(v)}),btn('關閉播放器',()=>{player.replaceChildren();status.textContent='播放器已關閉。'}),status,player,el('h4','私人收藏'),list,btn('匯出影音收藏',()=>{const blob=new Blob([JSON.stringify({type:'ecu-media-favourites',version:1,items:load()},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download='ecu-media-favourites.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}),btn('匯入影音收藏',()=>{const file=el('input');file.type='file';file.accept='.json,application/json';file.onchange=async()=>{try{const selected=file.files[0];if(!selected||selected.size>1024*1024)throw Error();const data=JSON.parse(await selected.text());if(data.type!=='ecu-media-favourites'||data.version!==1)throw Error();save(mergeMedia(load(),data.items));}catch{status.textContent='無法匯入此收藏備份。';}};file.click();}));draw();if(kind==='apple'){const local=el('section');root.append(local);mountLocalMusic(local);const radio=el('section');root.append(radio);mountRadio(radio);}
}

export function mountRadio(root){
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n};
 const h=el('h4','Island Radio & Podcasts'),note=el('p','使用官方電臺及 Podcast 網站探索節目，或貼上合法公開的 HTTPS 音訊串流網址。部分串流可能因地區或格式無法播放。');
 const links=[['BBC Sounds','https://www.bbc.co.uk/sounds'],['NPR','https://www.npr.org/podcasts/'],['Radio Browser','https://www.radio-browser.info/'],['Apple Podcasts','https://podcasts.apple.com/tw/']];
 root.append(h,note);for(const [label,url] of links){const a=el('a',label+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.className='btn';root.append(a);}
 const input=el('input');input.type='url';input.className='field';input.placeholder='公開 HTTPS 音訊網址';input.setAttribute('aria-label','電臺或 Podcast 音訊網址');input.style.cssText='width:100%;min-width:0;box-sizing:border-box';
 const audio=el('audio');audio.controls=true;audio.preload='none';audio.style.width='100%';const status=el('p');status.setAttribute('role','status');
 const play=el('button','載入音訊');play.type='button';play.className='btn';play.onclick=()=>{let u;try{u=new URL(input.value.trim());if(u.protocol!=='https:'||u.username||u.password)throw Error();}catch{status.textContent='請輸入公開 HTTPS 音訊網址。';return;}claimAudio('radio');pauseMusic();document.querySelectorAll('[data-pocket-media] iframe').forEach(x=>x.remove());audio.src=u.href;status.textContent='已設定音訊來源，請按播放器播放。';};
 audio.addEventListener('play',()=>{claimAudio('radio');pauseMusic();});onAudioClaim(kind2=>{if(kind2!=='radio'&&!audio.paused)audio.pause();});audio.addEventListener('error',()=>{status.textContent='音訊無法播放：來源可能失效、地區限制、CORS 阻擋或格式不支援。請換一個公開串流，或用上方官方電臺／Podcast 網站收聽。';});root.append(input,play,audio,status);
}
