// The page for ECU's own stations and television, used by the island's Radio & TV and by the small player on every page.
import {PROGRAMMES,SHOWS,VIEWS,PARTS,runOf,onNow,lineAt,levelOf,minutesOf,artOf,videoOf,programme} from './ecu-radio.js?v=20261225-own1';
import {keepMediaWord,hasMediaWord} from './media-words.js';
const make=doc=>(tag,cls='',text='')=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
const write=(n,t)=>{if(n.textContent!==t)n.textContent=t;};
function press(el,cls,fn,...inside){const b=el('button',cls);b.type='button';b.onclick=fn;b.append(...inside);return b;}
/* What was said, its translation, the words worth keeping and one question to think about. No score is kept. */
function words(el,id,from){
 const p=PARTS[id],box=el('div','er-words');
 const zh=el('p','er-zh',p.zh);zh.hidden=true;
 const t=press(el,'er-small',()=>{zh.hidden=!zh.hidden;t.textContent=zh.hidden?'看中文':'收起中文';t.setAttribute('aria-expanded',!zh.hidden);},'看中文');t.setAttribute('aria-expanded','false');
 const answer=el('p','er-answer',p.ask[1]);answer.hidden=true;
 const ask=el('div','er-ask'),show=press(el,'er-small',()=>{answer.hidden=!answer.hidden;show.textContent=answer.hidden?'看參考答案':'收起答案';},'看參考答案');ask.append(el('b','',p.ask[0]),show,answer);
 const list=el('ul','er-vocab');
 for(const [w,pos,mean] of p.words){const li=el('li'),text=el('span','',''),note=()=>{const on=hasMediaWord(w);k.textContent=on?'已收下':'收進複習';k.disabled=on;};text.append(el('b','',w),' '+mean);
  const k=press(el,'er-small',()=>{const line=p.lines.find(([,s])=>s.toLowerCase().includes(w.toLowerCase()));if(keepMediaWord({w,pos,zh:mean,ex:line?line[1]:'',from}))note();else k.textContent='空間不足，沒存到';},'');note();li.append(text,k);list.append(li);}
 box.append(t,zh);if(p.words.length)box.append(list);box.append(ask);
 if(p.note)box.append(el('p','er-from',p.note));
 if(p.sources){const s=el('p','er-from','來源：');for(const [name,url] of p.sources){const a=el('a','',name+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';s.append(a,' ');}box.append(s);}
 return box;
}
const tag=(el,p)=>p.date?el('i','er-tag',p.date.replaceAll('-','/')+' 的節目'):null;
/* player: the shared one from air-player.js. hour: the time of day she is in. before: called when something is about to play. */
export function mountStations(root,{player,hour=new Date().getHours(),before=()=>{}}){
 const el=make(root.ownerDocument);let level='',open=null,shown='',update=()=>{};
 const heard=p=>{const n=player.heard?.(p.id)||0;return n<runOf(p).length?n:0;}; // where she got to last time
 const start=(p,at=0,from)=>{before();player.playRun(p.id,runOf(p),at,from);};
 function list(){open=null;shown='';const grid=el('div','er-grid'),best=onNow(hour);
  for(const p of [best,...PROGRAMMES.filter(x=>x!==best)]){const text=el('span','er-name');text.append(el('b','',p.station),el('span','',p.title),el('small','',p.zh),el('i','er-tag',(p.episodes.length>1?p.episodes.length+' 集．':'')+'約 '+minutesOf(p)+' 分鐘．'+levelOf(p).join('、')));if(heard(p))text.append(el('i','er-tag','接著上次聽'));if(p===best)text.append(el('i','er-tag','這個時段推薦'));
   const img=el('img');img.src=artOf(p);img.alt='';img.loading='lazy';const c=press(el,'er-card',()=>{const r=player.state().run;if(r?.programme!==p.id)start(p,heard(p));page(p);},img,text);c.dataset.programme=p.id;c.dataset.level=levelOf(p).join(' ');grid.append(c);}
  const pick=el('div','er-levels');pick.setAttribute('role','group');pick.setAttribute('aria-label','依難度篩選');
  for(const l of ['',...new Set(PROGRAMMES.flatMap(levelOf))].sort()){const b=press(el,'er-small',()=>{level=l;sift();},l||'全部難度');b.dataset.level=l;pick.append(b);}
  const sift=()=>{for(const b of pick.children)b.setAttribute('aria-pressed',b.dataset.level===level);for(const c of grid.children)c.hidden=!!level&&!c.dataset.level.split(' ').includes(level);};sift();
  root.replaceChildren(pick,grid,el('p','er-from','ECU 自己的電臺，主持人是 AI 聲音，電臺和人物都是虛構的。每臺的節目和歌都不一樣，播完最後一集就停；下次打開會接著上次聽。「從頭聽到尾」是把各臺的錄音接成一整段。歌和唱片行是同一份。'));
  update=()=>{const r=player.state().run;grid.querySelectorAll('.er-card').forEach(c=>{const on=c.dataset.programme===r?.programme;c.classList.toggle('on',on);c.setAttribute('aria-current',on);});};update();}
 function page(p){open=p;shown='';const run=runOf(p),head=el('div','er-head'),img=el('img'),name=el('div','er-name'),steps=el('div','er-eps'),keys=[],talk=el('div','er-talk');
  img.src=artOf(p);img.alt='';name.append(el('b','',p.station),el('span','',p.title),el('small','',p.zh));head.append(img,name);
  const lists=p.episodes.map((e,i)=>{const box=el('section','er-ep'),ol=el('ol','er-steps'),h=el('div','er-name');h.append(el('b','',(p.episodes.length>1?(i+1)+'. ':'')+e.title),el('small','',e.zh));if(e.date)h.append(tag(el,e));box.append(h,ol);steps.append(box);return ol;});
  run.forEach((x,i)=>{const b=press(el,'er-step',()=>{const s=player.state();if(s.run?.programme===p.id&&s.run.step===i)player.toggle();else start(p,i);},el('b','',(x.part?'🎙 ':'♫ ')+x.title),el('small','',x.part?(x.part.fiction?'虛構的小島新聞':x.sub):x.sub));const li=el('li');li.append(b);keys.push(b);lists[x.ep].append(li);});
  root.replaceChildren(press(el,'er-small er-back',list,'← 所有電臺'),head,steps);
  update=()=>{const s=player.state(),mine=s.run?.programme===p.id,at=mine?s.run.step:-1,x=run[at];
   keys.forEach((b,i)=>{const on=i===at;b.classList.toggle('on',on);b.classList.toggle('playing',on&&s.playing);b.setAttribute('aria-current',on);});
   const key=x?.part?x.id:'';if(key!==shown){shown=key;talk.replaceChildren();if(key){keys[at].parentElement.append(talk);const lines=el('div','er-lines');x.part.lines.forEach(([a,t])=>{const b=press(el,'er-line',()=>start(p,at,a),t);b.setAttribute('aria-label','從這句開始聽：'+t);lines.append(b);});talk.append(lines,words(el,key,p.station));}}
   if(key){const n=lineAt(x.part,s.at);talk.querySelectorAll('.er-line').forEach((b,i)=>b.classList.toggle('on',i===n));}};update();}
 const unwatch=player.watch(()=>{if(!root.isConnected){stop();return;}update();}),timer=setInterval(()=>{if(!root.isConnected){stop();return;}if(open)update();},300);
 function stop(){unwatch();clearInterval(timer);}
 const r=programme(player.state().run?.programme);if(r)page(r);else list();return stop;
}
export function mountShows(root,watch){
 const el=make(root.ownerDocument),grid=el('div','er-grid');
 const card=s=>{const img=el('img'),text=el('span','er-name');img.src=artOf(s);img.alt='';img.loading='lazy';text.append(el('b','',s.title),el('span','',s.loop?'安靜的畫面．循環播放':s.channel+'．'+s.seconds+' 秒短片'),el('small','',s.zh));if(s.date)text.append(tag(el,s));const c=press(el,'er-card wide',()=>watch(s),img,text);c.dataset.show=s.id;return c;};
 const quiet=el('div','er-grid');grid.append(...SHOWS.map(card));quiet.append(...VIEWS.map(card));
 root.append(grid,el('strong','','Quiet views 安靜的畫面'),quiet,el('p','er-from','ECU 電視：AI 製作的短片，短片是慢慢移動的海報，配上電臺主持人的聲音；安靜的畫面是短短一段一直循環，不是電影。'));
}
/* One of ECU's own videos, with the words under the picture. */
export function makeShow(doc,s){
 const el=make(doc),box=el('div','er-show'),v=el('video');v.src=videoOf(s);v.poster=artOf(s);v.controls=true;v.playsInline=true;v.preload='metadata';v.setAttribute('playsinline','');v.setAttribute('aria-label',s.title);
 if(s.loop){v.loop=v.muted=true;v.volume=.6;}
 const note=el('p','er-note');note.setAttribute('role','status');v.addEventListener('error',()=>write(note,'影片讀不到。檢查網路後關掉再開一次。'));v.addEventListener('playing',()=>write(note,''));box.append(v,note);
 if(s.loop)box.append(el('p','','先靜音播放，可以邊看邊聽電臺。想聽雨聲、火聲或火車聲，按影片上的喇叭。'));
 if(s.part){const p=PARTS[s.part],line=el('p','er-now'),more=el('details'),sum=el('summary','','逐字稿、中文和單字'),lines=el('div','er-lines');
  p.lines.forEach(([a,t])=>lines.append(press(el,'er-line',()=>{v.currentTime=a;void v.play().catch(()=>{});},t)));more.append(sum,lines,words(el,s.part,'ECU 電視：'+s.title));
  const say=()=>{const n=lineAt(p,v.currentTime);write(line,n<0?'':p.lines[n][1]);[...lines.children].forEach((b,i)=>b.classList.toggle('on',i===n));};v.addEventListener('timeupdate',say);v.addEventListener('seeked',say);say();box.append(line,more);}
 return {box,video:v};
}
