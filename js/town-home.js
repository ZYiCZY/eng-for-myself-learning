// The home page is the walking island (town/). It lives in one frame that stays loaded, asleep, while other pages are open.
import {dailyWordStatus} from './journey.js?v=20261229-words1';
import {kept} from '../town/js/shared.js?v=20261224-town12';
import {takeTown} from './town-review.js?v=20261224-ebc1';
import {WORDS_KEY} from './media-words.js';
import * as player from './music-player.js?v=20261217-voice2';
window.ecuMusic=player; // the island's record shop plays through the same player
const host=()=>document.getElementById('townHost');
const frame=()=>host()?.querySelector('iframe')||null;
const tell=name=>{try{frame()?.contentWindow?.dispatchEvent(new Event(name));}catch{/* still loading */}};
let strip=''; // the strip as it stands on the page
export const renderTownHome=store=>strip=stripHtml(store);
function stripHtml(store){
 if(kept().life)return '<section class="town-strip" id="dailyStudyShortcut"><button type="button" class="btn sm" data-town-menu aria-label="開啟全站選單">☰</button><p><strong>純生活模式</strong> <span>學習都在選單裡</span></p><button type="button" class="btn sm" data-town-full aria-label="小島全螢幕">⛶</button></section>';
 const s=dailyWordStatus(store);
 return '<section class="town-strip" id="dailyStudyShortcut"><button type="button" class="btn sm" data-town-menu aria-label="開啟全站選單">☰</button>'
  +'<p><strong>今日任務</strong> <span>新詞 '+s.learned+'/'+s.goal+' · 到期 '+s.due+'</span></p>'
  +'<button type="button" class="btn sm town-wide" data-entry="slang">💬 口語實戰</button><button type="button" class="btn sm town-wide" data-daily-deck>今天的單字</button><button type="button" class="btn sm town-wide" data-skill-start="part5">Part 5</button><button type="button" class="btn sm town-wide" data-skill-start="part7">Part 7</button>'
  +'<button type="button" class="btn sm primary" data-entry="learn">今日學習 →</button><button type="button" class="btn sm" data-town-full aria-label="小島全螢幕">⛶</button></section>';
}
// The backup page reads and writes the island's save, so the island is put away completely first.
let study=null;
export function mountTownHome(open,release=false,store=null){
 const h=host();if(!h)return;study=store;
 document.body.classList.toggle('town-home',open);if(!open)full(false);
 if(release){h.replaceChildren();h.hidden=true;return;}
 if(!open){if(!h.hidden)tell('town:sleep');h.hidden=true;return;}
 const waking=h.hidden;h.hidden=false;
 if(!frame()){const f=document.createElement('iframe');f.title='小島 Chloe’s Island';f.allow='autoplay; web-share; fullscreen; microphone; encrypted-media; picture-in-picture';f.src='./town/';h.append(f);return;}
 if(waking)tell('town:wake');
}
// The whole screen for the island. It used to be a page of its own, and leaving this page stops the music.
function full(on){document.body.classList.toggle('town-full',on);let b=document.querySelector('.town-small');if(on&&!b){b=document.createElement('button');b.type='button';b.className='btn sm town-small';b.textContent='✕';b.setAttribute('aria-label','離開小島全螢幕');b.onclick=()=>{full(false);document.querySelector('[data-town-full]')?.focus();};host().append(b);}if(!on)b?.remove();}
document.addEventListener('click',e=>{if(e.target.closest?.('[data-town-full]'))full(true);});
document.addEventListener('click',e=>{if(e.target.closest?.('[data-town-menu]'))document.getElementById('menuBtn')?.click();});
// The island is a page inside this one, so until it is clicked the arrow keys come here instead. Hand them over, first press included.
const WALK=/^(?:Arrow(?:Up|Down|Left|Right)|Key[WASDE])$/;
document.addEventListener('keydown',e=>{
 if(!WALK.test(e.code)||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
 if(!document.body.classList.contains('town-home')||document.querySelector('dialog[open],.sidebar.open,.app-shell[inert]'))return;
 if(e.target.closest?.('input,textarea,select,[contenteditable],[role=dialog],[role=slider]'))return;
 const f=frame(),w=f?.contentWindow;let to;try{to=w.__ready&&(w.document.activeElement||w.document.body);}catch{/* still loading */}
 if(!to)return;
 e.preventDefault();f.focus({preventScroll:true});w.focus();
 to.dispatchEvent(new w.KeyboardEvent('keydown',{key:e.key,code:e.code,repeat:e.repeat,bubbles:true,cancelable:true}));
});
// The island saves in its own frame; the strip above it follows what was kept and whether study is wanted at all.
let last='';
addEventListener('storage',e=>{
 if(e.key===WORDS_KEY){if(study)takeTown(study);return;}
 if(e.key!=='ecu_town_v1'||!study||!document.body.classList.contains('town-home'))return;
 const k=kept(),now=[k.words.length,k.slips.length,k.life].join();if(now===last)return;last=now;takeTown(study);
 // Only when it says something new: a button replaced under her finger would lose the press.
 const was=strip,at=document.querySelector('.town-strip');if(at&&renderTownHome(study)!==was)at.outerHTML=strip;
});
