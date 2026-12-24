// The film shelf and the player: subtitles in one or two languages, line by line replay, speed, a script to read, and a place kept where she stopped.
import {FILMS,KINDS,filmOf,filmSources,filmPage,subtitleUrl,parseCues,cueAt,lineBefore,lengthText,subsText} from './film-library.js';
import {readFilms,changeFilms,changeFilm,filmEntry,markPiece,share,ENOUGH,PIECE} from './film-log.js';
const clock=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0');};
const percent=(id,f)=>Math.floor(share(filmEntry(id).seen,f.seconds)*100);
const cache=new Map();
async function cuesOf(f,lang){const url=subtitleUrl(f,lang);if(!url)return [];if(cache.has(url))return cache.get(url);
 const stop=new AbortController(),t=setTimeout(()=>stop.abort(),15000);try{const r=await fetch(url,{signal:stop.signal});if(!r.ok)throw Error(r.status);const l=parseCues(await r.text());if(!l.length)throw Error('empty');cache.set(url,l);return l;}finally{clearTimeout(t);}}
/* root: where it goes. say(p,text): how a line of English is written, so the island can make its words tappable.
   playing(video): called when a film starts to sound; returns false if it may not. finished(film): called once when nine tenths has been played.
   only: show this film and no shelf. pick(film): if given, the shelf sells this film instead of opening it. */
export function mountFilms(root,{say=(p,t)=>{p.textContent=t;},playing=()=>true,finished=()=>{},only=null,pick=null}={}){
 const doc=root.ownerDocument,el=(tag,cls='',text='')=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 const press=(text,fn,cls='fm-btn')=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b;};
 let video=null,stop=()=>{};
 function cover(f){const c=el('div','fm-cover');c.dataset.kind=f.kind;c.append(el('b','',f.title),el('span','',String(f.year)));c.setAttribute('aria-hidden','true');return c;}
 function shelf(){stop();stop=()=>{};video=null;const grid=el('div','fm-grid');
  for(const f of FILMS){const e=filmEntry(f.id),p=percent(f.id,f),text=el('span','fm-text'),b=el('button','fm-card');b.type='button';b.dataset.film=f.id;b.onclick=()=>pick?pick(f):open(f);
   text.append(el('b','',(e.fav?'♥ ':'')+f.title),el('span','',`${f.zh}（${f.year}）`),el('span','',`${KINDS[f.kind][1]}．${lengthText(f.seconds)}`),el('span','',`${subsText(f)}．${f.speech}`));
   if(e.done.length)text.append(el('i','fm-tag','看完了'+(e.stars?' '+'★'.repeat(e.stars):'')));else if(p||e.at>30)text.append(el('i','fm-tag',`看到 ${clock(e.at)}，共看過 ${p}%`));b.append(cover(f),text);grid.append(b);}
  root.replaceChildren(grid,el('p','fm-small','都是整部的真電影，可以合法免費看：老片在美國是公共領域，動畫短片是創用 CC 授權。影片從維基共享資源串流，要連網路，長片會用不少流量。'));
 }
 function open(f){
  stop();let en=[],zh=[],e=filmEntry(f.id),now=-2,nowZh=-2,last=null,saved=0,dead=false,done=share(e.seen,f.seconds)>=ENOUGH&&e.done.length>0;
  const look=readFilms().look,box=el('div','fm-watch'),stage=el('div','fm-stage'),v=video=el('video'),subs=el('div','fm-subs'),line=el('p','fm-en'),lineZh=el('p','fm-zh'),note=el('p','fm-note');
  v.controls=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='metadata';v.volume=look.volume;v.muted=look.muted;v.setAttribute('aria-label',f.title);note.setAttribute('role','status');
  const tell=t=>{if(note.textContent!==t)note.textContent=t;};
  let start=e.at>30&&e.at<f.seconds-30?e.at:0;
  // The browser goes down the list of versions by itself. When none is left (Commons turns people away when it is busy) say why. Chrome passes over a kind it cannot play without an `error`, and says `waiting` even then, so the state is what counts.
  const none=()=>!dead&&v.networkState===3,sorry=()=>{if(none())tell('影片現在讀不到。可能是網路，或維基共享資源暫時太忙。等一兩分鐘再按「重新載入」。');};
  function load(low,from,go=false){v.replaceChildren(...filmSources(f,low).map(s=>{const x=el('source');x.src=s.src;x.type=s.type;x.addEventListener('error',()=>setTimeout(sorry,50));return x;}));v.load();v.playbackRate=v.defaultPlaybackRate=readFilms().look.rate;v.addEventListener('loadedmetadata',()=>{if(from)v.currentTime=from;if(go)void v.play().catch(()=>{});},{once:true});}
  /* ---- subtitles ---- */
  // The browser's own full screen shows only the picture, so the same lines are also handed to it as a caption track.
  let track=null;const full=on=>{if(track)track.mode=on&&readFilms().look.sub!=='off'?'showing':'hidden';};
  function captions(){const C=doc.defaultView.VTTCue;if(!C||!v.addTextTrack)return;const mode=readFilms().look.sub;if(track)for(const c of [...track.cues||[]])track.removeCue(c);else track=v.addTextTrack('captions',f.title,'en');track.mode='hidden';
   for(const c of mode==='zh'&&zh.length?zh:en){const other=mode==='both'?zh[cueAt(zh,(c.a+c.b)/2)]?.text:'';track.addCue(new C(c.a,c.b,c.text+(other?'\n'+other:'')));}full(doc.fullscreenElement===v);}
  function draw(force){const t=v.currentTime,mode=readFilms().look.sub,i=cueAt(en,t),j=cueAt(zh,t);
   if(force||i!==now){now=i;const text=i<0||mode==='zh'||mode==='off'?'':en[i].text.replace(/\n/g,' ');line.textContent='';if(text)say(line,text);mark();}
   if(force||j!==nowZh){nowZh=j;const text=j<0||mode==='en'||mode==='off'?'':zh[j].text.replace(/\n/g,' ');if(lineZh.textContent!==text)lineZh.textContent=text;}}
  const list=()=>en.length?en:zh,to=i=>{const l=list();if(!l[i])return;v.currentTime=Math.max(0,l[i].a-.15);void v.play().catch(()=>{});};
  const bar=el('div','fm-bar'),again=press('↺ 重聽這句',()=>to(Math.max(0,lineBefore(list(),v.currentTime)))),prev=press('← 上一句',()=>to(Math.max(0,lineBefore(list(),v.currentTime)-1))),next=press('下一句 →',()=>to(lineBefore(list(),v.currentTime)+1));
  const choose=(name,opts,val,fn)=>{const l=el('label','fm-pick',name),s=el('select');for(const [x,t] of opts){const o=el('option','',t);o.value=x;s.append(o);}s.value=String(val);s.onchange=()=>fn(s.value);l.append(s);return l;};
  const hasEn=!!f.subs.en,hasZh=!!f.subs.zh,modes=hasEn&&hasZh?[['both','中英'],['en','英文'],['zh','中文'],['off','不看字幕']]:hasEn?[['en','英文'],['off','不看字幕']]:null;
  const shown=modes?.some(([x])=>x===look.sub)?look.sub:look.sub==='off'?'off':'en';
  if(modes)bar.append(choose('字幕',modes,shown,x=>{changeFilms(o=>o.look.sub=x);draw(true);captions();}),prev,again,next);else bar.append(press('↺ 倒回 10 秒',()=>{v.currentTime=Math.max(0,v.currentTime-10);}));
  bar.append(choose('速度',[[.5,'0.5×'],[.75,'0.75×'],[1,'1×'],[1.25,'1.25×'],[1.5,'1.5×']],look.rate,x=>{changeFilms(o=>o.look.rate=+x);v.playbackRate=v.defaultPlaybackRate=+x;}));
  if(f.sizes.length>1)bar.append(choose('畫質',[['0','一般'],['1','省流量']],look.low?1:0,x=>{changeFilms(o=>o.look.low=x==='1');load(x==='1',v.currentTime||start,!v.paused);}));
  bar.append(press('重新載入',()=>{tell('');load(readFilms().look.low,v.currentTime||start,true);}));
  if(start)tell(`從上次的 ${clock(start)} 接著看。`);
  /* ---- the script ---- */
  const script=el('details','fm-script'),rows=el('div','fm-lines');script.append(el('summary','','整部的字幕，按一句就從那裡看'),rows);let filled=false;
  const mark=()=>{if(!script.open||!filled)return;const old=rows.querySelector('.on'),k=lineBefore(list(),v.currentTime),x=rows.children[k];if(old===x)return;old?.classList.remove('on');x?.classList.add('on');};
  script.ontoggle=()=>{if(!script.open)return;if(!filled&&list().length){filled=true;rows.append(...list().map((c,i)=>{const b=press('',()=>to(i),'fm-line');b.append(el('small','',clock(c.a)),el('span','',c.text.replace(/\n/g,' ')));return b;}));}mark();const x=rows.querySelector('.on');if(x)rows.scrollTop=x.offsetTop-rows.offsetTop-60;};
  /* ---- what she thought of it ---- */
  const mine=el('div','fm-mine'),stars=el('div','fm-stars'),fav=press('',()=>{changeFilm(f.id,x=>x.fav=!x.fav);opinion();}),seen=el('span','fm-small'),text=el('textarea');stars.setAttribute('role','group');stars.setAttribute('aria-label','幫這部電影打分數');
  text.rows=2;text.maxLength=2000;text.placeholder='寫點感想，中文英文都可以（只存在這台裝置）';text.setAttribute('aria-label','觀影感想');text.value=e.note;text.onchange=()=>{if(!changeFilm(f.id,x=>x.note=text.value.trim()))tell('瀏覽器空間不足，感想沒存到。');};
  function opinion(){const x=filmEntry(f.id);stars.replaceChildren(...[1,2,3,4,5].map(n=>{const b=press(n<=x.stars?'★':'☆',()=>{changeFilm(f.id,y=>y.stars=y.stars===n?0:n);opinion();},'fm-star');b.setAttribute('aria-label',n+' 顆星');b.setAttribute('aria-pressed',n<=x.stars);return b;}));fav.textContent=x.fav?'♥ 已收藏':'♡ 收藏';fav.setAttribute('aria-pressed',x.fav);progress();}
  function progress(){const x=filmEntry(f.id),t=x.done.length?`看完了（${new Date(x.done.at(-1)).toLocaleDateString('zh-TW')}）`:`真正播過 ${percent(f.id,f)}%，播過九成才算看完`;if(seen.textContent!==t)seen.textContent=t;}
  const restart=press('從頭看',()=>{changeFilm(f.id,x=>{x.at=0;if(x.done.length)x.seen='';});done=false;start=0;tell('');if(v.readyState)v.currentTime=0;else load(readFilms().look.low,0);void v.play().catch(()=>{});progress();});
  mine.append(stars,fav,restart,seen,text);
  /* ---- keeping her place ---- */
  const keep=()=>{const t=v.currentTime;if(dead||!v.readyState||(t<1&&start))return;saved=Date.now();changeFilm(f.id,x=>{x.at=v.ended?0:t;});};
  v.addEventListener('play',()=>{if(playing(v)===false){v.pause();tell('外部音樂模式開著。到網站手機的音樂 App 關閉後再播。');return;}tell('');});
  v.addEventListener('timeupdate',()=>{const t=v.currentTime;draw(false);mark();
   // Only seconds that really went by count; a jump along the bar does not.
   if(!v.paused&&last!==null&&t>last&&t-last<2.5){const i=Math.floor(t/PIECE);if(Math.floor(last/PIECE)!==i||!saved)changeFilm(f.id,x=>{x.seen=markPiece(x.seen,Math.floor(last/PIECE));x.seen=markPiece(x.seen,i);}),progress();
    if(!done&&share(filmEntry(f.id).seen,f.seconds)>=ENOUGH){done=true;changeFilm(f.id,x=>{x.done.push(Date.now());});progress();finished(f);}}
   last=t;if(!v.paused&&Date.now()-saved>5000)keep();});
  v.addEventListener('seeking',()=>{last=null;});v.addEventListener('seeked',()=>{draw(true);});v.addEventListener('pause',keep);v.addEventListener('ended',keep);
  v.addEventListener('volumechange',()=>changeFilms(o=>{o.look.volume=v.volume;o.look.muted=v.muted;}));
  v.addEventListener('waiting',()=>{if(none())sorry();else tell('載入中……');});v.addEventListener('playing',()=>tell(''));
  const screen=()=>full(doc.fullscreenElement===v);doc.addEventListener('fullscreenchange',screen);v.addEventListener('webkitbeginfullscreen',()=>full(true));v.addEventListener('webkitendfullscreen',()=>full(false));
  const hide=()=>{if(doc.hidden)keep();},leave=()=>keep(),win=doc.defaultView;doc.addEventListener('visibilitychange',hide);win.addEventListener('pagehide',leave);
  stop=()=>{keep();dead=true;v.pause();v.replaceChildren();v.removeAttribute('src');v.load();doc.removeEventListener('fullscreenchange',screen);doc.removeEventListener('visibilitychange',hide);win.removeEventListener('pagehide',leave);};
  /* ---- the page ---- */
  const about=el('details','fm-about'),link=el('a','','影片來源和授權：維基共享資源 ↗');link.href=filmPage(f);link.target='_blank';link.rel='noopener noreferrer';const story=el('p');say(story,f.about[0]);
  about.append(el('summary','','關於這部電影'),story,el('p','',f.about[1]),el('p','fm-small',`導演：${f.by}．演出：${f.cast}．${f.speech}．${f.rights[1]}`),link);
  subs.append(line,lineZh);stage.append(v);if(modes)stage.append(subs);
  const head=el('div','fm-head');if(!only)head.append(press('← 所有電影',shelf));const name=el('div');name.append(el('b','',f.title),el('span','',`${f.zh}（${f.year}）．${lengthText(f.seconds)}`));head.append(name);
  box.append(head,stage,note,bar);if(!modes)box.append(el('p','fm-small',f.silent?'這部是默片，英文都在畫面的字卡上，看不懂就按暫停。':'這部沒有字幕檔，適合練純聽力。'));if(modes)box.append(script);box.append(mine,about);root.replaceChildren(box);opinion();load(look.low,start);
  for(const [lang,put] of [['en',l=>en=l],['zh',l=>zh=l]])if(f.subs[lang])cuesOf(f,lang).then(l=>{if(dead)return;put(l);draw(true);captions();}).catch(()=>{if(!dead&&!v.error&&!none())tell((lang==='en'?'英文':'中文')+'字幕現在抓不到，影片還是可以看。');});
 }
 const f=only&&filmOf(only);if(f)open(f);else shelf();
 return {video:()=>video,pause:()=>video?.pause(),stop:()=>{stop();stop=()=>{};}};
}
