// The home page is the walking island (town/). It lives in one frame that stays loaded, asleep, while other pages are open.
import {dailyWordStatus} from './journey.js?v=20261217-rc5.4';
const host=()=>document.getElementById('townHost');
const frame=()=>host()?.querySelector('iframe')||null;
const tell=name=>{try{frame()?.contentWindow?.dispatchEvent(new Event(name));}catch{/* still loading */}};
export function renderTownHome(store){
 const s=dailyWordStatus(store);
 return '<section class="town-strip" id="dailyStudyShortcut"><button type="button" class="btn sm" data-town-menu aria-label="開啟全站選單">☰</button>'
  +'<p><strong>今日任務</strong> <span>新詞 '+s.learned+'/'+s.goal+' · 到期 '+s.due+'</span></p>'
  +'<button type="button" class="btn sm town-wide" data-daily-deck>混合詞卡</button><button type="button" class="btn sm town-wide" data-skill-start="part5">Part 5</button><button type="button" class="btn sm town-wide" data-skill-start="part7">Part 7</button>'
  +'<button type="button" class="btn sm primary" data-entry="learn">今日學習 →</button><a class="btn sm" href="./town/" aria-label="小島全螢幕">⛶</a></section>';
}
// The backup page reads and writes the island's save, so the island is put away completely first.
export function mountTownHome(open,release=false){
 const h=host();if(!h)return;
 document.body.classList.toggle('town-home',open);
 if(release){h.replaceChildren();h.hidden=true;return;}
 if(!open){if(!h.hidden)tell('town:sleep');h.hidden=true;return;}
 const waking=h.hidden;h.hidden=false;
 if(!frame()){const f=document.createElement('iframe');f.title='小島 Chloe’s Island';f.allow='autoplay; web-share; fullscreen';f.src='./town/';h.append(f);return;}
 if(waking)tell('town:wake');
}
document.addEventListener('click',e=>{if(e.target.closest?.('[data-town-menu]'))document.getElementById('menuBtn')?.click();});
