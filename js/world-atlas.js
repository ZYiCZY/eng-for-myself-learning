// V6.1 world atlas. Every destination links to an existing real activity; no geographic claims.
import {studioLog,saveStudio} from './studios.js?v=20261212-studios2';
import {castConfig,portrait} from './academy-cast.js?v=20261212-portraits1';
import {PLACES} from './two-worlds.js?v=20261212-portraits1';
import {MONSTERS,loadGameProfile} from './game.js?v=20261212-v61';
import {BOSSES,expeditionProfile,expeditionState} from './expedition.js?v=20261212-portraits1';
import {creatureArt} from './creature-art.js?v=20261212-v61';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const b=(a,t,k='')=>'<button type="button" class="btn '+k+'" '+a+'>'+e(t)+'</button>';
const KEY='world:atlas';
export const REGIONS=[
{id:'hogwarts',title:'霍格沃茲',en:'Hogwarts',desc:'城堡、古籍、咒語與森林',places:['great-hall','library','dungeons'],bosses:['chronos','sphinx'],dungeon:'grammar'},
{id:'camp',title:'混血營',en:'Camp Half-Blood',desc:'森林、海岸、營地與神諭',places:['training','athena','hermes'],bosses:['hydra','oracle'],dungeon:'toeic'},
{id:'frontier',title:'未知之境',en:'The Frontier',desc:'迷宮、山脈與語言泰坦的試煉',places:[],bosses:['specter','titan'],dungeon:'mixed'}
];
export const NODES=[
{id:'castle',region:'hogwarts',label:'城堡',en:'Castle',x:22,y:25,places:['great-hall','library','dungeons'],monsters:[],bosses:[]},
{id:'forest',region:'hogwarts',label:'禁林',en:'Forbidden Forest',x:14,y:48,places:[],monsters:['slime','wisp','raven'],bosses:[]},
{id:'tower',region:'hogwarts',label:'鐘塔與金庫',en:'Clocktower',x:36,y:43,places:[],monsters:['mimic'],bosses:['chronos','sphinx']},
{id:'camp',region:'camp',label:'混血營',en:'Camp',x:63,y:24,places:['training','athena','hermes'],monsters:[],bosses:[]},
{id:'woods',region:'camp',label:'營地森林',en:'Camp Woods',x:77,y:44,places:[],monsters:['wolf','gargoyle'],bosses:['oracle']},
{id:'coast',region:'camp',label:'海岸洞穴',en:'Coast',x:87,y:20,places:[],monsters:['siren'],bosses:['hydra']},
{id:'labyrinth',region:'frontier',label:'地下迷宮',en:'Labyrinth',x:37,y:77,places:[],monsters:['minotaur'],bosses:['specter']},
{id:'mountains',region:'frontier',label:'星穹山脈',en:'Starfall Peaks',x:61,y:80,places:[],monsters:['dragon','chimera'],bosses:[]},
{id:'temple',region:'frontier',label:'熔岩神殿',en:'Titan Temple',x:84,y:78,places:[],monsters:['phoenix'],bosses:['titan']}
];
export function atlasState(log=studioLog()){const v=log[KEY]||{};return {node:NODES.some(n=>n.id===v.node)?v.node:'castle',visited:Array.isArray(v.visited)?v.visited.filter(x=>NODES.some(n=>n.id===x)):[]};}
export function selectAtlasNode(id,log=studioLog(),save=saveStudio){if(!NODES.some(n=>n.id===id))return false;const old=atlasState(log);return save(KEY,{kind:'world-atlas',node:id,visited:[...new Set([...old.visited,id])]});}
const backdrop='<img class="atlas-landscape" src="./assets/maps/world-atlas.webp?v=20261212-maps1" alt="" width="1440" height="832" decoding="async">';
const NODE_ICONS={castle:'🏰',forest:'🌲',tower:'🕰',camp:'🏛',woods:'🌿',coast:'🌊',labyrinth:'🌀',mountains:'⛰',temple:'🌋'};
export function renderAtlas(log=studioLog(),gameProfile=loadGameProfile()){
 const state=atlasState(log),node=NODES.find(n=>n.id===state.node),region=REGIONS.find(r=>r.id===node.region),raid=expeditionProfile(log),active=expeditionState(log);
 const visited=new Set(state.visited),completed=PLACES.filter(p=>log['world-visit:'+p.id]?.done).length;
 const unlockedTitan=BOSSES.filter(x=>x.id!=='titan'&&raid.wins[x.id]).length>=3;
 const pins=NODES.map(n=>'<button type="button" class="atlas-pin '+(n.id===node.id?'selected':'')+(visited.has(n.id)?' visited':'')+'" style="--pin-x:'+n.x+'%;--pin-y:'+n.y+'%" data-atlas-node="'+n.id+'" aria-pressed="'+(n.id===node.id)+'" aria-label="'+e(n.label)+'"><span class="atlas-pin-dot">'+(NODE_ICONS[n.id]||'◆')+'</span><span class="atlas-pin-label">'+e(n.label)+(visited.has(n.id)?' ✓':'')+'</span></button>').join('');
 const npcs=node.places.map(id=>PLACES.find(p=>p.id===id)).filter(Boolean).map(p=>'<article class="atlas-encounter"><div class="atlas-npc">'+portrait(p.comp)+'</div><div><strong>'+e(p.title)+'</strong><small>'+e(p.comp)+' · '+(log['world-visit:'+p.id]?.done?'已完成':'地點任務')+'</small></div>'+b('data-travel-world="'+p.world+'" data-travel-place="'+p.id+'"','探索','primary')+'</article>').join('');
 const ordinary=node.monsters.map(id=>MONSTERS.find(m=>m.id===id)).filter(Boolean).map(m=>'<article class="atlas-encounter"><img src="'+creatureArt(m.id)+'" alt="" loading="lazy"><div><strong>'+e(m.name)+'</strong><small>HP '+m.maxHp+' · '+m.questions+' 回合上限 · '+e(m.detail||'自由試煉')+'</small></div>'+b('data-atlas-encounter="'+m.id+'"','挑戰','primary')+'</article>').join('');
 const bosses=node.bosses.map(id=>BOSSES.find(m=>m.id===id)).filter(Boolean).map(m=>'<article class="atlas-encounter"><img src="'+creatureArt(m.id)+'" alt="" loading="lazy"><div><strong>'+e(m.name)+'</strong><small>Boss · HP '+m.hp+' · 勝利 '+(raid.wins[m.id]||0)+' 次</small></div>'+b('data-atlas-boss="'+m.id+'" '+(m.id==='titan'&&!unlockedTitan?'disabled':''),m.id==='titan'&&!unlockedTitan?'未解鎖':'遠征','primary')+'</article>').join('');
 return '<section class="card atlas-header"><div class="eyebrow">CHLOE WINDSOR · WORLD ATLAS</div><h1>冒險世界地圖</h1><p>點選地圖上的地點，探索角色任務、普通怪物或 Boss。地圖為學習 AU，不是原著官方地圖。</p><div class="atlas-statline"><span>已造訪 '+visited.size+'/'+NODES.length+' 地點</span><span>地點任務 '+completed+'/'+PLACES.length+'</span><span>普通怪物 '+MONSTERS.length+' · Boss '+BOSSES.length+'</span></div><div class="row">'+b('data-party-config','更換隊友')+(active&&!active.done?b('data-expedition-resume','繼續未完成遠征','primary'):'')+'</div><div class="atlas-party">'+portrait('Chloe')+castConfig(log).map(n=>portrait(n)).join('')+'</div></section><section class="atlas-map" aria-label="虛構世界地圖">'+backdrop+pins+'</section><div class="atlas-region-legend">'+REGIONS.map(r=>b('data-atlas-node="'+NODES.find(n=>n.region===r.id).id+'"',r.title,r.id===node.region?'primary':'')).join('')+'</div><section class="card atlas-destination"><div class="eyebrow">'+e(region.en)+' · '+e(node.en)+'</div><h2>'+e(node.label)+'</h2><p>'+e(region.desc)+'</p><div class="atlas-encounters">'+npcs+ordinary+bosses+'</div>'+(node.region==='hogwarts'&&node.id==='castle'?b('data-academy-mode="courses"','前往正式文法課程'):'')+'<p class="small muted">普通戰鬥預設依地區挑選題庫，進入前仍可更換學習任務。Boss 使用專屬遠征題型。</p></section>';
}
