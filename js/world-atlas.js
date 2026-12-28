// V6.1 world atlas. Every destination links to an existing real activity; no geographic claims.
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
import {castConfig,portrait} from './academy-cast.js?v=20261215-audio1';
import {PLACES} from './two-worlds.js?v=20261228-stars1';
import {MONSTERS,loadGameProfile} from './game.js?v=20261215-audio1';
import {BOSSES,expeditionProfile,expeditionState} from './expedition.js?v=20261228-stars1';
import {creatureArt} from './creature-art.js?v=20261215-audio1';
import {CHAPTERS} from './map-story.js?v=20261228-stars1';
import {chapterState,chapterOpen,starsFound} from './star-progress.js?v=20261228-stars1';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const b=(a,t,k='')=>'<button type="button" class="btn '+k+'" '+a+'>'+e(t)+'</button>';
const KEY='world:atlas';
export const REGIONS=[
{id:'hogwarts',title:'霍格沃茲',en:'Hogwarts',desc:'城堡、古籍、咒語與森林',places:['great-hall','library','dungeons'],bosses:['chronos','sphinx'],dungeon:'grammar'},
{id:'camp',title:'混血營',en:'Camp Half-Blood',desc:'森林、海岸、營地與神諭',places:['training','athena','hermes'],bosses:['hydra','oracle'],dungeon:'toeic'},
{id:'frontier',title:'未知之境',en:'The Frontier',desc:'迷宮、山脈與語言泰坦的試煉',places:[],bosses:['specter','titan'],dungeon:'mixed'}
];
export const NODES=[
{id:'castle',region:'hogwarts',label:'城堡',en:'Castle',x:21,y:14,places:['great-hall','library','dungeons'],monsters:[],bosses:[]},
{id:'forest',region:'hogwarts',label:'禁林',en:'Forbidden Forest',x:18,y:31,places:[],monsters:['slime','wisp','raven'],bosses:[]},
{id:'tower',region:'hogwarts',label:'鐘塔與金庫',en:'Clocktower',x:81,y:16,places:[],monsters:['mimic'],bosses:['chronos','sphinx']},
{id:'camp',region:'camp',label:'混血營',en:'Camp',x:55,y:34,places:['training','athena','hermes'],monsters:[],bosses:[]},
{id:'woods',region:'camp',label:'營地森林',en:'Camp Woods',x:20,y:54,places:[],monsters:['wolf','gargoyle'],bosses:['oracle']},
{id:'coast',region:'camp',label:'海岸洞穴',en:'Coast',x:88,y:31,places:[],monsters:['siren'],bosses:['hydra']},
{id:'labyrinth',region:'frontier',label:'地下迷宮',en:'Labyrinth',x:69,y:58,places:[],monsters:['minotaur'],bosses:['specter']},
{id:'mountains',region:'frontier',label:'星穹山脈',en:'Starfall Peaks',x:21,y:79,places:[],monsters:['dragon','chimera'],bosses:[]},
{id:'temple',region:'frontier',label:'熔岩神殿',en:'Titan Temple',x:81,y:79,places:[],monsters:['phoenix'],bosses:['titan']}
];
export function atlasState(log=studioLog()){const v=log[KEY]||{};return {node:NODES.some(n=>n.id===v.node)?v.node:'castle',visited:Array.isArray(v.visited)?v.visited.filter(x=>NODES.some(n=>n.id===x)):[]};}
export function selectAtlasNode(id,log=studioLog(),save=saveStudio){if(!NODES.some(n=>n.id===id))return false;const old=atlasState(log);return save(KEY,{kind:'world-atlas',node:id,visited:[...new Set([...old.visited,id])]});}
// The trail follows the story, not the list above.
const TRAIL=CHAPTERS.map(c=>NODES.find(n=>n.id===c.id));
let walkedFrom='';
const road=(from,to)=>{const mx=(from.x+to.x)/2+(to.y-from.y)*.12,my=(from.y+to.y)/2*1.5+(from.x-to.x)*.12;return 'M'+from.x+' '+from.y*1.5+'Q'+mx+' '+my+' '+to.x+' '+to.y*1.5;};
export function renderAtlas(log=studioLog(),gameProfile=loadGameProfile()){
 const state=atlasState(log),node=NODES.find(n=>n.id===state.node),region=REGIONS.find(r=>r.id===node.region),raid=expeditionProfile(log),active=expeditionState(log);
 const found=starsFound(log),chapters=CHAPTERS.map(c=>({c,s:chapterState(c.id,log),open:chapterOpen(c.id,log)})),now=chapters.find(x=>!x.s.done),mine=chapters.find(x=>x.c.id===node.id);
 const unlockedTitan=BOSSES.filter(x=>x.id!=='titan'&&raid.wins[x.id]).length>=3,from=NODES.find(n=>n.id===walkedFrom)||node;walkedFrom=node.id;
 const pins=TRAIL.map((n,i)=>{const {s,open}=chapters[i],go=n.id===node.id&&open;return (open?'':'<i class="wm-fog" style="left:'+n.x+'%;top:'+n.y+'%" aria-hidden="true"></i>')+'<button type="button" class="wm-pin'+(n.id===node.id?' is-here':'')+(s.done?' is-done':open?' is-open':' is-shut')+'" style="left:'+n.x+'%;top:'+n.y+'%" data-place="'+n.id+'" '+(go?'data-star-chapter':'data-atlas-node')+'="'+n.id+'" aria-pressed="'+(n.id===node.id)+'" aria-label="第 '+(i+1)+' 站 '+e(n.label)+(go?'，再點一次開始':s.done?'，已找到星星':open?'，可以前往':'，故事還沒走到這裡')+'"><b aria-hidden="true">'+(s.done?'★':i+1)+'</b><span>'+(go?(s.done?'重溫':s.opened?'繼續':'開始')+' →':e(n.label))+'</span></button>';}).join('');
 const roads=TRAIL.slice(1).map((n,i)=>'<path class="'+(chapters[i].s.done?'is-walked':'')+'" d="'+road(TRAIL[i],n)+'"/>').join('');
 const npcs=node.places.map(id=>PLACES.find(p=>p.id===id)).filter(Boolean).map(p=>'<article class="atlas-encounter"><div class="atlas-npc">'+portrait(p.comp)+'</div><div><strong>'+e(p.title)+'</strong><small>'+e(p.comp)+' 的小差事'+(log['place-quest:'+p.id]?.done?' · ✓ 已完成':'')+'</small></div>'+b('data-travel-world="'+p.world+'" data-travel-place="'+p.id+'"','幫忙')+'</article>').join('');
 const ordinary=node.monsters.map(id=>MONSTERS.find(m=>m.id===id)).filter(Boolean).map(m=>'<article class="atlas-encounter"><img src="'+creatureArt(m.id)+'" alt="" loading="lazy"><div><strong>'+e(m.name)+'</strong><small>HP '+m.maxHp+' · '+m.questions+' 回合 · '+e(m.detail||'自由試煉')+'</small></div>'+b('data-atlas-encounter="'+m.id+'"','挑戰')+'</article>').join('');
 const bosses=node.bosses.map(id=>BOSSES.find(m=>m.id===id)).filter(Boolean).map(m=>'<article class="atlas-encounter is-boss"><img src="'+creatureArt(m.id)+'" alt="" loading="lazy"><div><strong>'+e(m.name)+'</strong><small>Boss · HP '+m.hp+' · 勝利 '+(raid.wins[m.id]||0)+' 次</small></div>'+b('data-atlas-boss="'+m.id+'" '+(m.id==='titan'&&!unlockedTitan?'disabled':''),m.id==='titan'&&!unlockedTitan?'先打贏三個 Boss':'遠征')+'</article>').join('');
 const c=mine.c,num=CHAPTERS.indexOf(c)+1,seen=mine.s.spots.filter(x=>x.done).length;
 const story='<article class="wm-story"><img src="./assets/guild/map-'+c.id+'.webp" alt="" width="1200" height="800"><div><small>第 '+num+' 章 · <span lang="en">'+e(c.en)+'</span></small><h2>'+e(node.label)+'：'+e(c.title)+'</h2><p>'+(mine.s.done?'已找到這裡的星星 '+'★'.repeat(mine.s.stars)+'☆'.repeat(3-mine.s.stars):mine.open?(mine.s.opened?'查到一半，三個地方看了 '+seen+' 個。':'這裡有一顆星。大約 5 到 10 分鐘。'):'故事還沒走到這裡，先去「'+e(NODES.find(n=>n.id===now.c.id).label)+'」。')+'</p>'+(mine.open?b('data-star-chapter="'+c.id+'"',mine.s.done?'重溫這一章':mine.s.opened?'繼續找星星 →':'開始找星星 →','primary'):b('data-atlas-node="'+now.c.id+'"','帶我去下一站','primary'))+'</div></article>';
 return '<section class="wm"><header class="wm-head"><div><small lang="en">THE NINE STARS</small><h1>消失的九顆星</h1></div><p class="wm-words" lang="en" aria-label="星星上的字">'+CHAPTERS.slice(0,8).map((x,i)=>'<span class="'+(chapters[i].s.done?'on':'')+'">'+(chapters[i].s.done?x.word+(i===3?',':i===7?'.':''):'＿')+'</span>').join(' ')+'</p><p class="small">找到 '+found+'／9 顆。每顆星上都刻著一個字。</p></header>'+
 '<div class="wm-cols"><div class="wm-map" role="group" aria-label="冒險世界地圖"><img src="./assets/guild/map-world.webp" alt="手繪的冒險世界：城堡、鐘塔、森林、營地、海灣、巨橡樹、迷宮、雪山與熔岩神殿" width="1024" height="1536"><svg viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true">'+roads+'</svg>'+pins+'<img class="wm-me" src="./assets/sprites/chloe.webp" alt="" style="--x:'+node.x+'%;--y:'+node.y+'%;--fx:'+from.x+'%;--fy:'+from.y+'%"></div>'+
 '<div class="wm-side">'+story+(npcs||ordinary||bosses?'<section class="card atlas-destination"><h3>這裡還有</h3><div class="atlas-encounters">'+npcs+ordinary+bosses+'</div></section>':'')+(node.id==='castle'?'<p>'+b('data-academy-mode="courses"','前往正式文法課程')+'</p>':'')+'<div class="row">'+b('data-party-config','更換隊友')+(active&&!active.done?b('data-expedition-resume','繼續未完成遠征','primary'):'')+'</div></div></div></section>';
}
