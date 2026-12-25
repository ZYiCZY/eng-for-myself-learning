// The newspaper (open-knowledge.html) opens on top of the page instead of replacing it. A browser stops every sound when it leaves a page, and phones do not let the next page start one by itself, so the page that owns the music has to stay.
// The address becomes #/paper, or #/paper/books for another of its tabs, and only this page keeps history (Safari loses its way when Back lands on a step taken inside a frame): Back closes the paper, and a reload opens it again. open-knowledge.html still works on its own for shared links and new tabs.
const HASH='#/paper',PAGE='open-knowledge.html',OPEN='paper-open';
let layer=null,frame=null,under=null,opener=null,title='',slept=null;
const FIRST='#daily-news',address=tab=>tab&&tab!==FIRST?HASH+'/'+tab.slice(1):HASH;
const isPaper=()=>location.hash===HASH||location.hash.startsWith(HASH+'/');
const wanted=()=>/^[a-z-]+$/.test(location.hash.slice(HASH.length+1))?'#'+location.hash.slice(HASH.length+1):FIRST;
const shown=()=>!!layer&&!layer.hidden;
const island=name=>{try{document.querySelector('#townHost iframe')?.contentWindow?.dispatchEvent(new Event(name));}catch{/* still loading */}};
const page=()=>{try{return frame?.contentDocument||null;}catch{return null;}};
function show(tab){
 if(!layer){layer=document.createElement('div');layer.id='paperLayer';layer.hidden=true;frame=document.createElement('iframe');frame.title='The Island Courier 島嶼日報';frame.allow='autoplay; web-share; clipboard-write';frame.src='./'+PAGE+(tab===FIRST?'':tab);layer.append(frame);document.body.append(layer);}
 else{try{const at=frame.contentWindow.location;if(at.pathname.endsWith('/'+PAGE)&&(at.hash||FIRST)!==tab)at.replace(at.pathname+tab);page().documentElement.dataset.theme=localStorage.getItem('ecu_theme_hint')||'light';}catch{/* still loading */}}
 if(shown())return;
 window.dispatchEvent(new Event('ecu:paper-open'));document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 opener=document.activeElement;title=document.title;document.title='The Island Courier · ECU 島嶼日報';
 slept=document.body.classList.contains('town-home');if(slept)island('town:sleep');
 layer.hidden=false;document.body.classList.add(OPEN);const shell=document.querySelector('.app-shell');if(shell)shell.inert=true;frame.focus();
}
function hide(){
 if(!shown())return;
 layer.hidden=true;document.body.classList.remove(OPEN);document.title=title;const shell=document.querySelector('.app-shell');if(shell)shell.inert=false;
 if(slept)island('town:wake');if(opener?.isConnected)opener.focus?.({preventScroll:true});opener=null;
}
export function openPaper(tab=''){
 if(!isPaper())under=location.href;
 if(location.hash!==address(tab))history.pushState(null,'',address(tab));
 show(wanted());
}
/* What the newspaper itself may ask for. */
window.ecuPaper={
 open:openPaper,close:hide,
 // Go to a page of the site; a book or article asked for in session storage is opened once that page is there.
 leave(hash){location.hash=hash;setTimeout(()=>window.dispatchEvent(new Event('ecu:open-request')),0);},
 music(button){window.ecuMini?.(button);},
 buttons:()=>shown()?[...page()?.querySelectorAll('[data-mini-open]')||[]]:[]
};
// These run before the site's own router (this file is imported first). Coming back to the page underneath needs no new drawing: it never went away.
let same='';
function moved(e){
 if(isPaper()){if(!shown())under=null;show(wanted());e.stopImmediatePropagation();return;}
 if(!shown()){if(e.type==='hashchange'&&same===location.href)e.stopImmediatePropagation();same='';return;}
 hide();if(location.href===under){same=location.href;e.stopImmediatePropagation();}under=null;
}
addEventListener('popstate',moved);addEventListener('hashchange',moved);
document.addEventListener('click',e=>{
 const a=e.target.closest?.('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download'))return;
 const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.search||!u.pathname.endsWith('/'+PAGE))return;
 e.preventDefault();openPaper(u.hash);
});
if(isPaper())addEventListener('ecu:ready',()=>show(wanted()),{once:true});
