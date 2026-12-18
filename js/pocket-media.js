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
 return {src:'https://www.youtube.com/embed/'+(id||'videoseries')+'?playsinline=1'+(list?'&list='+list:''),url:id?'https://www.youtube.com/watch?v='+id+(list?'&list='+list:''):'https://www.youtube.com/playlist?list='+list};
 }
 if(kind==='apple'&&['music.apple.com','embed.music.apple.com'].includes(host)&&/^\/[a-z]{2}\/(album|playlist|song)\/(?:[^/]+\/)?[A-Za-z0-9_.-]+\/?$/i.test(path)){
 const suffix=path+(/^[0-9]+$/.test(params.i||'')?'?i='+params.i:'');return {src:'https://embed.music.apple.com'+suffix,url:'https://music.apple.com'+suffix};
 }return null;
}
const key='ecu-pocket-media-v1';
function load(){try{return JSON.parse(localStorage.getItem(key)||'[]').filter(x=>mediaLink(x.url,x.kind)).slice(0,200)}catch{return []}}
export function mountPocketMedia(root,kind){
 if(root.dataset.ready)return;root.dataset.ready='1';
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n};
 const input=el('input');input.className='field';input.type='url';input.placeholder=kind==='youtube'?'YouTube 影片或播放清單網址':'Apple Music 分享網址';input.setAttribute('aria-label','官方影音網址');input.style.cssText='width:100%;min-width:0;box-sizing:border-box';
 const status=el('p');status.setAttribute('role','status');const player=el('div'),list=el('div');
 const btn=(t,fn)=>{const b=el('button',t);b.type='button';b.className='btn';b.addEventListener('click',fn);return b};
 function play(raw){const m=mediaLink(raw,kind);if(!m){status.textContent='請貼上有效官方 HTTPS 網址。';return}input.value=m.url;player.replaceChildren();const frame=el('iframe');frame.title=kind==='youtube'?'YouTube 官方播放器':'Apple Music 官方播放器';frame.src=m.src;frame.style.cssText='width:100%;border:0;display:block;'+(kind==='youtube'?'aspect-ratio:16/9;min-height:200px':'height:450px');frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';const a=el('a','在官方服務開啟');a.href=m.url;a.target='_blank';a.rel='noopener noreferrer';player.append(frame,a);status.textContent='官方播放器已建立，播放依服務授權及網路而定。';}
 function save(v){try{localStorage.setItem(key,JSON.stringify(v));draw();status.textContent='私人收藏已更新。'}catch{status.textContent='收藏未能保存。'}}
 function draw(){list.replaceChildren();for(const x of load().filter(x=>x.kind===kind)){const row=el('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:6px;overflow-wrap:anywhere';const title=el('span',x.url);title.style.width='100%';row.append(title,btn('播放',()=>play(x.url)),btn('移除',()=>save(load().filter(y=>y.url!==x.url||y.kind!==kind))));list.append(row)}}
 root.append(el('p',kind==='youtube'?'使用可見的官方影片播放器。':'完整播放取決於 Apple Music 登入及訂閱資格。'),input,btn('載入播放器',()=>play(input.value)),btn('收藏網址',()=>{const m=mediaLink(input.value,kind);if(!m){status.textContent='請先輸入有效網址。';return}const v=load();if(!v.some(x=>x.url===m.url&&x.kind===kind)){if(v.length>=200){status.textContent='收藏已達上限。';return}v.push({url:m.url,kind});}save(v)}),btn('關閉播放器',()=>{player.replaceChildren();status.textContent='播放器已關閉。'}),status,player,el('h4','私人收藏'),list);draw();
}
