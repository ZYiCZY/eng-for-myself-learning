// The picture above every guild battle: the party on the left, the monster on the right, and what just happened between them.
import {creatureArt} from './creature-art.js?v=20261215-audio1';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SPRITES=new Set(['adrian','annabeth','cassian','chloe','clarisse','draco','fred','george','harry','hermione','jason','lucian','luke','percy','ron','theodore']);
const sprite=(n,i)=>{const id=String(n).toLowerCase();return SPRITES.has(id)?'<img class="bs-hero bs-hero-'+i+'" src="./assets/sprites/'+id+'.webp" alt="'+esc(n)+'" width="160" height="220">':'';};
// beat: {ok, dealt, taken} plays once; leave it out for a still picture.
export function battleScene({art='forest',foe,name='',hp,max,party=[],beat=null,fallen=false,label='',block=0,combo=0,foeClass=''}){
 const pct=Math.max(0,Math.min(100,100*hp/max));
 return '<div class="bs'+(beat?beat.ok?' is-hit':' is-hurt':'')+(beat?.ok&&combo>=3?' is-crit':'')+(fallen?' is-fallen':'')+'" style="--bs-art:url(./assets/guild/'+art+'.webp)"><div class="bs-foe-bar"><strong>'+esc(name)+'</strong><span><i style="width:'+pct+'%"></i></span><small>'+hp+' / '+max+'</small></div>'+(combo>=2?'<div class="bs-combo">'+combo+' 連擊</div>':'')+'<div class="bs-party">'+party.slice(0,3).map((n,i)=>sprite(n,i+1)).join('')+sprite('Chloe',0)+(block?'<span class="bs-block">🛡 '+block+'</span>':'')+(beat?.taken?'<b class="bs-num is-taken">−'+beat.taken+'</b>':'')+'</div><div class="bs-foe"><img class="'+foeClass+'" src="'+creatureArt(foe)+'" alt="'+esc(name)+'" width="640" height="420">'+(label?'<span class="bs-intent">'+esc(label)+'</span>':'')+(beat?.dealt?'<b class="bs-num">−'+beat.dealt+'</b>':'')+'</div>'+(beat?.ok?'<i class="bs-slash" aria-hidden="true"></i>':'')+'</div>';
}
