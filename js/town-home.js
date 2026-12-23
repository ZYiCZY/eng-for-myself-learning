// The home page is the walking island (town/). It lives in one frame that stays loaded, asleep, while other pages are open.
import {dailyWordStatus} from './journey.js?v=20261217-rc5.4';
import {kept} from '../town/js/shared.js?v=20261224-town12';
import {takeTown} from './town-review.js?v=20261224-ebc1';
import {WORDS_KEY} from './media-words.js';
import * as player from './music-player.js?v=20261217-voice2';
window.ecuMusic=player; // the island's record shop plays through the same player
const host=()=>document.getElementById('townHost');
const frame=()=>host()?.querySelector('iframe')||null;
const tell=name=>{try{frame()?.contentWindow?.dispatchEvent(new Event(name));}catch{/* still loading */}};
export function renderTownHome(store){
 if(kept().life)return '<section class="town-strip" id="dailyStudyShortcut"><button type="button" class="btn sm" data-town-menu aria-label="開啟全站選單">☰</button><p><strong>純生活模式</strong> <span>學習都在選單裡</span></p><a class="btn sm" href="./town/" aria-label="小島全螢幕">⛶</a></section>';
 const s=dailyWordStatus(store);
 return '<section class="town-strip" id="dailyStudyShortcut"><button type="button" class="btn sm" data-town-menu aria-label="開啟全站選單">☰</button>'
  +'<p><strong>今日任務</strong> <span>新詞 '+s.learned+'/'+s.goal+' · 到期 '+s.due+'</span></p>'
  +'<button type="button" class="btn sm town-wide" data-daily-deck>混合詞卡</button><button type="button" class="btn sm town-wide" data-skill-start="part5">Part 5</button><button type="button" class="btn sm town-wide" data-skill-start="part7">Part 7</button>'
  +'<button type="button" class="btn sm primary" data-entry="learn">今日學習 →</button><a class="btn sm" href="./town/" aria-label="小島全螢幕">⛶</a></section>';
}
// The backup page reads and writes the island's save, so the island is put away completely first.
let study=null;
export function mountTownHome(open,release=false,store=null){
 const h=host();if(!h)return;study=store;
 document.body.classList.toggle('town-home',open);
 if(release){h.replaceChildren();h.hidden=true;return;}
 if(!open){if(!h.hidden)tell('town:sleep');h.hidden=true;return;}
 const waking=h.hidden;h.hidden=false;
 if(!frame()){const f=document.createElement('iframe');f.title='小島 Chloe’s Island';f.allow='autoplay; web-share; fullscreen; microphone; encrypted-media; picture-in-picture';f.src='./town/';h.append(f);return;}
 if(waking)tell('town:wake');
}
document.addEventListener('click',e=>{if(e.target.closest?.('[data-town-menu]'))document.getElementById('menuBtn')?.click();});
// The island saves in its own frame; the strip above it follows what was kept and whether study is wanted at all.
let last='';
addEventListener('storage',e=>{
 if(e.key===WORDS_KEY){if(study)takeTown(study);return;}
 if(e.key!=='ecu_town_v1'||!study||!document.body.classList.contains('town-home'))return;
 const k=kept(),now=[k.words.length,k.slips.length,k.life].join();if(now===last)return;last=now;takeTown(study);
 const strip=document.querySelector('.town-strip');if(strip)strip.outerHTML=renderTownHome(study);
});
