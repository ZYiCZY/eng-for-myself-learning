// Chloe's phone: a real-looking handset around the island's own pages. While it is out, every page opened from it (messages, records, bank…) is drawn on its screen.
// main.js owns what the apps do. This file owns the case, the status bar, the home screen and the way back.
const SPOT=['messages','music','photos','map','friends','calendar','clock','radio','bank','wallet','diary','words','speaking','school','settings','study']; // their places in art/phone-icons.webp, left to right, top to bottom
const write=(e,t)=>{if(e.textContent!==t)e.textContent=t;};
export function makeHandset({el,sheet,close,facts,apps,today,letter}){
 const box=document.querySelector('#sheet'),card=box.querySelector('.card'),head=box.querySelector('header'),shutter=head.querySelector('.x');
 let out=false,back=null,timer=0;
 const btn=(cls,label,fn)=>{const b=el('button',cls);b.type='button';b.setAttribute('aria-label',label);b.onclick=fn;return b;};
 /* the status bar: island time, what is playing, and Chloe's own energy as the battery */
 const bar=el('div','bar'),time=el('b'),notch=btn('notch','正在播放，打開播放頁',()=>facts().playing?.open()),tune=el('span'),right=el('div','right'),power=el('span'),cell=el('u'),fill=el('i');
 cell.append(fill);right.append(power,cell);right.setAttribute('role','img');notch.append(tune);bar.append(time,notch,right);
 const chevron=btn('up','上一頁',()=>(back||home)()),swipe=btn('homebar','回手機主畫面',()=>card.classList.contains('home')?close():home());
 head.prepend(chevron);card.prepend(bar);card.append(swipe);
 let from=null;swipe.addEventListener('pointerdown',e=>{from=e.clientY;});swipe.addEventListener('pointermove',e=>{if(from!==null&&from-e.clientY>28){from=null;swipe.click();}});for(const n of ['pointerup','pointercancel'])swipe.addEventListener(n,()=>{from=null;});
 box.addEventListener('click',e=>{if(out&&e.target===box)close();}); // a tap beside the phone puts it away
 function refresh(){if(!out)return;const f=facts();write(time,f.time);write(power,String(Math.round(f.energy)));fill.style.width=Math.max(4,f.energy)+'%';cell.dataset.low=f.energy<25;right.setAttribute('aria-label',`電量就是 Chloe 的精力：${Math.round(f.energy)}`);
  const p=f.playing;notch.classList.toggle('on',!!p);notch.disabled=!p;write(tune,p?'♫ '+p.title:'');
  const big=card.querySelector('.face b');if(big){write(big,f.time);write(card.querySelector('.face span'),f.date);const n=card.querySelector('.playing');n.hidden=!p;if(p)write(n.querySelector('b'),p.title);}
  for(const e of card.querySelectorAll('.app[data-k=messages] em')){write(e,String(f.unread));e.hidden=!f.unread;}}
 const icon=(k,en,zh,go)=>{const b=btn('app',`${en}　${zh}`,go),i=SPOT.indexOf(k),pic=el('i'),t=el('b','',en),z=el('span','zh',zh),n=el('em');b.dataset.k=k;pic.style.backgroundPosition=`${i%4*100/3}% ${Math.floor(i/4)*100/3}%`;n.hidden=true;pic.append(n);b.append(pic,t,z);return b;};
 const slip=(cls,small,big,zh,go)=>{const b=btn(cls,`${big}　${zh}`,go);b.append(el('small','',small),el('b','',big),el('span','zh',zh));return b;};
 function home(){out=true;back=null;sheet('Phone','手機',b=>{b.classList.add('screen');const face=el('div','face');face.append(el('b'),el('span'));
   const cards=el('div','cards'),m=letter(),t=today(),n=slip('playing','Now playing','','正在播放',()=>facts().playing?.open());n.hidden=true;if(m)cards.append(slip('letter',m.small,m.en,m.zh,m.go));if(t)cards.append(slip('next',t.small,t.en,t.zh,t.go));cards.append(n);
   const grid=el('div','grid4'),dock=el('div','dock'),l=apps();for(const a of l)(a[4]?dock:grid).append(icon(...a));
   const all=el('div','apps');all.append(cards,grid);b.append(face,all,dock);});
  card.classList.add('home');refresh();}
 return {home,refresh,
  /* takes the phone out straight at one of its pages, with the way back still leading to the home screen */
  open(page){out=true;page();},
  /* called by sheet() for every page: is this one on the phone's screen? */
  page(){box.classList.toggle('hand',out);card.classList.remove('home');back=null;clearInterval(timer);if(out){timer=setInterval(refresh,1000);refresh();}},
  away(){out=false;back=null;clearInterval(timer);box.classList.remove('hand');card.classList.remove('home');},
  backTo(f){if(out)back=f;},get out(){return out;}};}
