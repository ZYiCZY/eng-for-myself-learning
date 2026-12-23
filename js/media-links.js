// Which web addresses the official YouTube and Apple Music players accept. Used by the phone and by the island.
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
