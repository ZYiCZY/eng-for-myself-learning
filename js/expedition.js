import {battleScene} from './battle-scene.js?v=20261228-stars1';
import {creatureArt} from './creature-art.js?v=20261215-audio1';
import {castConfig,portrait} from './academy-cast.js?v=20261215-audio1';
import {SUPPORT} from './two-worlds.js?v=20261228-stars1';
// V5.2 expedition: independent battle engine using genuine learning evidence.
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
import {practiceHistory,savePractice} from './skill-lab.js?v=20261215-audio1';
import {TRANSFERS,buildMemory} from './adaptive-memory.js?v=20261215-audio1';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const b=(a,t,cls='')=>'<button type="button" class="btn '+cls+'" '+a+'>'+e(t)+'</button>';
export const BOSSES=[
{id:'chronos',name:'時間裂縫守衛',en:'Chronos Sentinel',groups:['time','agreement','voice'],hp:100,art:'grammar-lab',phase:'時間錯亂：答錯時損失 2 HP'},
{id:'sphinx',name:'謎語斯芬克斯',en:'Sphinx of Syntax',groups:['links','wordform','quantifiers','verbals'],hp:120,art:'game-arena',phase:'句型陷阱：答錯時損失 2 HP'},
{id:'hydra',name:'多頭財務海蛇',en:'Ledger Hydra',groups:['finance'],hp:150,art:'royal-delusion',phase:'三頭再生：首次答錯時恢復 10 HP'},
{id:'oracle',name:'失落神諭',en:'The Broken Oracle',groups:['cross','tfng','advanced','condition'],hp:120,art:'press-editorial',phase:'證據屏障：每次答錯損失 2 HP'},
{id:'specter',name:'語境幻影',en:'Pragmatic Specter',groups:['british','academic-vocab','wordform','links'],hp:130,art:'the-experiment',phase:'言外之意：首次答錯時恢復 10 HP'},
{id:'titan',name:'語言泰坦',en:'Titan of Babel',groups:['time','agreement','links','voice','cross','finance','academic-vocab','condition','advanced','tfng'],hp:200,art:'game-arena',phase:'終極試煉：答錯時損失 2 HP'}
];
const SPELLS=[{id:'shield',name:'Aegis · 守護盾',groups:['agreement','voice'],desc:'消耗 1 能量，抵銷下一次錯答傷害。'},{id:'strike',name:'Chronos · 時序斬',groups:['time','condition'],desc:'消耗 1 能量，下一次正確答案額外 15 傷害。'},{id:'heal',name:'Lexicon · 記憶療癒',groups:['finance','academic-vocab'],desc:'消耗 1 能量，回復 2 HP（上限 6）。'},{id:'focus',name:'Oracle · 證據洞察',groups:['cross','tfng'],desc:'消耗 1 能量，下一次答對額外 15 傷害，不揭露答案。'}];
const KEY='expedition:active',PROFILE='expedition:profile';
const TACTICS={guard:{name:'Aegis Stance · 防禦',desc:'錯答減傷；對重擊特別有效。'},assault:{name:'Arcane Assault · 強攻',desc:'答對追加傷害；重擊時失誤多受傷。'},insight:{name:'Oracle Focus · 洞察',desc:'答對額外蓄能、破解屏障。'}};
const PATTERNS={chronos:['heavy','barrier','normal'],sphinx:['barrier','normal','heavy'],hydra:['regen','heavy','normal'],oracle:['barrier','heavy','barrier'],specter:['normal','barrier','regen'],titan:['heavy','barrier','regen']};
const TELEGRAPH={heavy:{name:'重擊蓄力',desc:'防禦可額外減傷；強攻失誤會受更多傷害。'},barrier:{name:'證據屏障',desc:'洞察答對可突破屏障；其他姿態傷害減少。'},regen:{name:'再生準備',desc:'強攻答對可阻止本回合再生；其他姿態使敵人回血。'},normal:{name:'普通反擊',desc:'自由選擇攻守或蓄積魔力。'}};
const ARENA={chronos:'labyrinth',sphinx:'forest',hydra:'coast',oracle:'forest',specter:'labyrinth',titan:'labyrinth'};
// The blow is shown once, right after the answer; changing stance afterwards does not replay it.
let shownBeat='';
function raidBeat(s){const f=s.feedback,id=s.run+':'+s.index;if(!f||shownBeat===id)return null;shownBeat=id;const n=Number(/(\d+) 傷害/.exec(f.effect||'')?.[1])||0;return {ok:f.ok,dealt:f.ok?n:0,taken:f.ok?0:n};}
const patternOf=s=>PATTERNS[s.boss][(s.index+(s.phase===2?1:0))%PATTERNS[s.boss].length];
export function selectTactic(id,log=studioLog(),save=saveStudio){const s=expeditionState(log);if(!s||s.done||!Object.hasOwn(TACTICS,id))return false;s.tactic=id;return saveState(s,save);}
function tacticPanel(s){const p=TELEGRAPH[patternOf(s)];return '<section class="callout"><div class="eyebrow">ENEMY INTENT · 敵人預兆</div><h3>'+e(p.name)+'</h3><p>'+e(p.desc)+'</p><div class="stack">'+Object.entries(TACTICS).map(([id,t])=>'<div>'+b('data-expedition-tactic="'+id+'" aria-pressed="'+(s.tactic===id)+'"',t.name,s.tactic===id?'primary':'')+'<small style="display:block">'+e(t.desc)+'</small></div>').join('')+'</div><p class="small muted">姿態可在作答前自由切換，不會改變答案正誤。</p></section>';}
export const LOOT={chronos:['clock','時序碎片'],sphinx:['rune','謎語符文'],hydra:['scale','海蛇鱗片'],oracle:['oracle','神諭水晶'],specter:['mist','幻影精華'],titan:['titan','泰坦核心']};
export const GEAR=[
{id:'timeblade',name:'Timeblade · 時序之刃',needs:{clock:2,rune:1},effect:'首題正確額外 15 傷害'},
{id:'tideward',name:'Tideward · 潮汐護符',needs:{scale:2,oracle:1},effect:'開場獲得一次守護盾'},
{id:'starlight',name:'Starlight · 星光護甲',needs:{mist:2,oracle:1},effect:'開場獲得 1 魔力'},
{id:'titancrest',name:'Titan Crest · 泰坦徽記',needs:{titan:1,clock:1},effect:'開場守護盾與 1 魔力'}
];
export function craftGear(id,log=studioLog(),save=saveStudio){
 const g=GEAR.find(x=>x.id===id),p=expeditionProfile(log);if(!g||p.gear.includes(id)||!Object.entries(g.needs).every(([k,n])=>(p.loot[k]||0)>=n))return false;
 const loot={...p.loot};for(const [k,n] of Object.entries(g.needs))loot[k]-=n;
 return save(PROFILE,{...p,loot,gear:[...p.gear,id],equipped:id});
}
export function equipGear(id,log=studioLog(),save=saveStudio){const p=expeditionProfile(log);if(!p.gear.includes(id))return false;return save(PROFILE,{...p,equipped:p.equipped===id?'':id});}
export function useCompanion(name,log=studioLog(),save=saveStudio){
 const s=expeditionState(log),c=SUPPORT[name];if(!s||s.done||!c||!s.party?.includes(name)||s.used?.includes(name)||s.index<1)return false;
 if(c.type==='shield'){if(s.shield)return false;s.shield=true;}
 else if(c.type==='heal'){if(s.hp>=6)return false;s.hp=Math.min(6,s.hp+2);}
 else {if(s.boost)return false;s.boost=true;}
 s.used=[...(s.used||[]),name];s.supportLine=c.hello;return saveState(s,save);
}

export function expeditionSkills(store,history=practiceHistory()){
 const m=buildMemory(store,history);
 return SPELLS.map(s=>({...s,count:s.groups.reduce((n,g)=>n+(m.skills.find(x=>x.id===g)?.correct||0),0)})).map(s=>({...s,unlocked:s.count>=2}));
}
export function expeditionProfile(log=studioLog()){const p=log[PROFILE]||{};return {wins:p.wins||{},best:Number(p.best)||0,firstPerfect:!!p.firstPerfect,finished:Array.isArray(p.finished)?p.finished:[],loot:p.loot&&typeof p.loot==='object'?p.loot:{},gear:Array.isArray(p.gear)?p.gear:[],equipped:typeof p.equipped==='string'&&p.gear?.includes(p.equipped)?p.equipped:''};}
export function expeditionState(log=studioLog()){const s=log[KEY];return s&&BOSSES.some(b=>b.id===s.boss)&&Array.isArray(s.ids)&&s.ids.every(id=>TRANSFERS.some(q=>q.id===id))?{...s,party:Array.isArray(s.party)&&s.party.length?s.party:castConfig(log),used:Array.isArray(s.used)?s.used:[],tactic:Object.hasOwn(TACTICS,s.tactic)?s.tactic:'guard'}:null;}
const saveState=(s,save)=>save(KEY,{kind:'expedition',...s});
export function startExpedition(id,log=studioLog(),save=saveStudio){
 const boss=BOSSES.find(x=>x.id===id);if(!boss)return false;const p=expeditionProfile(log);
 if(id==='titan'&&BOSSES.slice(0,5).filter(x=>p.wins[x.id]).length<3)return false;
 const qs=TRANSFERS.filter(q=>boss.groups.includes(q.group));
 if(!qs.length)return false;
 // No repeats within one expedition, even when the same skill is tested in different contexts.
 const ids=qs.map(x=>x.id).sort(()=>Math.random()-.5).slice(0,id==='titan'?12:7);
 return saveState({kind:'expedition',boss:id,ids,index:0,hp:6,bossHp:boss.hp,energy:['starlight','titancrest'].includes(p.equipped)?1:0,combo:0,best:0,correct:0,wrong:0,shield:['tideward','titancrest'].includes(p.equipped),boost:p.equipped==='timeblade',regenerated:false,party:castConfig(log),used:[],phase:1,tactic:'guard',supportLine:'',equipped:p.equipped,feedback:null,done:false,won:false,run:Date.now()+'-'+Math.random().toString(36).slice(2,8)},save);
}
export function castSpell(id,store,log=studioLog(),history=practiceHistory(),save=saveStudio){
 const s=expeditionState(log),spell=expeditionSkills(store,history).find(x=>x.id===id);if(!s||s.done||s.energy<1||!spell?.unlocked)return false;
 if(id==='shield'){if(s.shield)return false;s.shield=true;}
 else if(id==='heal'){if(s.hp>=6)return false;s.hp=Math.min(6,s.hp+2);}
 else{if(s.boost)return false;s.boost=true;}
 s.energy--;return saveState(s,save);
}
export function expeditionAnswer(index,choice,log=studioLog(),save=saveStudio,practice=savePractice){
 const s=expeditionState(log),boss=BOSSES.find(x=>x.id===s?.boss);if(!s||!boss||s.done||index!==s.index||!Number.isInteger(choice))return false;
 const q=TRANSFERS.find(x=>x.id===s.ids[index]);if(!q||choice<0||choice>=q.options.length)return false;
 const ok=choice===q.answer,base=Math.ceil(boss.hp/s.ids.length);const phase=s.phase||1,pattern=patternOf(s),tactic=s.tactic;
 let effect='';
 if(ok){s.correct++;s.combo++;s.best=Math.max(s.best,s.combo);s.energy=Math.min(3,s.energy+1);let damage=base+(s.combo>=3?Math.ceil(base*.4):0)+(s.boost?15:0)+(tactic==='assault'?Math.ceil(base*.35):0);if(pattern==='barrier'){damage=tactic==='insight'?damage+Math.ceil(base*.5):Math.max(1,Math.floor(damage*.8));}if(tactic==='insight')s.energy=Math.min(3,s.energy+1);s.boost=false;s.bossHp=Math.max(0,s.bossHp-damage);effect='命中 '+damage+' 傷害'+(pattern==='barrier'&&tactic==='insight'?' · 屏障破解':'');}
 else{s.wrong++;s.combo=0;const damage=s.shield?0:Math.max(0,(phase===2?2:['hydra','specter'].includes(boss.id)?1:2)+(pattern==='heavy'?1:0)+(pattern==='heavy'&&tactic==='assault'?1:0)-(tactic==='guard'?(pattern==='heavy'?2:1):0));s.shield=false;s.hp=Math.max(0,s.hp-damage);if(['hydra','specter'].includes(boss.id)&&!s.regenerated){s.bossHp=Math.min(boss.hp,s.bossHp+10);s.regenerated=true;}effect=damage?'受到 '+damage+' 傷害':'防禦抵銷傷害';}
 if(pattern==='regen'&&s.bossHp>0&&!(ok&&tactic==='assault')){const before=s.bossHp;s.bossHp=Math.min(boss.hp,s.bossHp+Math.ceil(base*.25));effect+=' · 敵人再生 '+(s.bossHp-before)+' HP';}
 if(s.bossHp>0&&s.bossHp<=boss.hp/2&&phase===1){s.phase=2;effect+=' · 第二階段：反擊至少 2 HP';}const speaker=s.party?.length?s.party[index%s.party.length]:'';s.feedback={ok,why:q.why,effect,tactic,pattern,speaker,comment:SUPPORT[speaker]?.[ok?'right':'wrong']||''};s.supportLine='';s.index++;s.done=s.bossHp===0||s.hp===0||s.index>=s.ids.length;s.won=s.done&&s.bossHp===0&&s.hp>0;
 if(!saveState(s,save))return false;
 const recorded=practice({id:'expedition:'+s.run+':'+index,questionId:'transfer:'+q.id,mode:'adaptive',skill:q.group,correct:ok,hint:false,plays:0,at:new Date().toISOString()});
 if(s.done&&!settleExpedition({...log,[KEY]:s},save))return 'settlement-failed';
 return recorded?true:'practice-failed';
}
export function settleExpedition(log=studioLog(),save=saveStudio){
 const s=expeditionState(log),p=expeditionProfile(log);if(!s?.done||p.finished.includes(s.run))return true;
 if(s.won){p.wins={...p.wins,[s.boss]:(p.wins[s.boss]||0)+1};const item=LOOT[s.boss][0];p.loot={...p.loot,[item]:(p.loot[item]||0)+(s.wrong===0?2:1)};}p.best=Math.max(p.best,s.best);p.firstPerfect=p.firstPerfect||(s.won&&s.wrong===0);p.finished=[...p.finished,s.run];
 return save(PROFILE,{kind:'expedition-profile',...p});
}
export function renderExpedition(store,active=false,log=studioLog(),panel='all'){
 const s=expeditionState(log),p=expeditionProfile(log),skills=expeditionSkills(store),distinct=BOSSES.filter(x=>p.wins[x.id]).length;
 if(active&&s){const boss=BOSSES.find(x=>x.id===s.boss),q=TRANSFERS.find(x=>x.id===s.ids[s.index]);return b('data-expedition-exit','← 遠征大廳')+'<section class="hero-card hero-poster" style="--hero-img:url(./assets/posters/'+boss.art+'.webp)"><div class="eyebrow">BOSS RAID · '+e(boss.en)+'</div><h1>'+e(boss.name)+'</h1>'+battleScene({art:ARENA[boss.id],foe:boss.id,name:boss.name,hp:s.bossHp,max:boss.hp,party:s.party,beat:raidBeat(s),fallen:s.bossHp<=0,label:s.done?'':TELEGRAPH[patternOf(s)].name,combo:s.combo,foeClass:'raid-creature-art'})+'<p>'+e(boss.phase)+'</p><p>戰鬥階段 '+(s.phase||1)+'/2</p><div class="row"><span class="tag">Chloe HP '+s.hp+'/6</span><span class="tag">魔力 '+s.energy+'/3</span><span class="tag">Combo '+s.combo+'</span></div></section><section class="card">'+(s.feedback?'<div role="status" class="callout '+(s.feedback.ok?'ok':'bad')+'"><strong>'+e(s.feedback.effect)+'</strong><p>'+e(s.feedback.why)+'</p>'+(s.feedback.comment?'<p><strong>'+e(s.feedback.speaker)+'</strong>：'+e(s.feedback.comment)+'</p>':'')+'</div>':'')+(s.done?'<h2>'+(s.won?'討伐成功':'撤退 · 下次再戰')+'</h2><p>答對 '+s.correct+'/'+s.index+' · 最高連擊 '+s.best+'</p>'+(s.won?'<p>掉落：'+e(LOOT[s.boss][1])+' × '+(s.wrong===0?2:1)+'</p>':'')+''+b('data-expedition-start="'+boss.id+'"','再戰','primary')+b('data-nav="review"','回記憶寶庫'):q?'<h2>第 '+(s.index+1)+' / '+s.ids.length+' 回合</h2>'+tacticPanel(s)+'<p>'+e(q.context)+'</p><h3>'+e(q.stem)+'</h3><div class="stack">'+q.options.map((x,i)=>b('data-expedition-answer="'+i+'" data-expedition-index="'+s.index+'"',x,'skill-option')).join('')+'</div><h3 class="mt-md">隊友支援 · 每人每場一次</h3><p class="small muted">至少完成一回合後可使用，不影響作答正誤。</p>'+(s.supportLine?'<p>'+e(s.supportLine)+'</p>':'')+'<div class="party-strip">'+(s.party||[]).map(n=>'<div>'+portrait(n)+'<strong>'+e(n)+'</strong>'+b('data-companion-support="'+n+'" '+(!s.index||s.used?.includes(n)||(SUPPORT[n]?.type==='heal'&&s.hp>=6)||(SUPPORT[n]?.type==='shield'&&s.shield)||(['strike','focus'].includes(SUPPORT[n]?.type)&&s.boost)?'disabled':''),SUPPORT[n]?.name||'支援')+'</div>').join('')+'</div><h3 class="mt-md">已學會的戰鬥技能</h3><div class="row">'+skills.filter(x=>x.unlocked).map(x=>b('data-expedition-spell="'+x.id+'" '+(!s.energy||(x.id==='shield'&&s.shield)||(x.id==='heal'&&s.hp>=6)||(['strike','focus'].includes(x.id)&&s.boost)?'disabled':''),x.name)).join('')+'</div><p class="small muted">答對蓄能；技能不會修改英文作答結果。</p>':'')+'</section>';}
 const raid='<section class="card"><div class="eyebrow">THE GUILD · EXPEDITION II</div><h2>深淵遠征與技能樹</h2><div class="row">'+b('data-world="grammar"','學院大廳')+b('data-party-config','配置同行隊友')+'</div><div class="party-strip">'+castConfig(log).map(n=>'<div>'+portrait(n)+'<strong>'+e(n)+'</strong><small>'+e(SUPPORT[n]?.name||'')+'</small></div>').join('')+'</div><p>六個 Boss，各有不同英文能力與回合預兆。依照敵方重擊、屏障與再生切換戰鬥姿態。答對才造成傷害；真正降到 0 HP 才算勝利。原有公會等級與金幣完全保留，遠征戰績另外記錄。</p>'+(s?b('data-expedition-resume',s.done?'查看上次遠征結果':'接續未完成遠征 →','primary'):'')+'<div class="memory-grid">'+BOSSES.map(x=>{const lock=x.id==='titan'&&BOSSES.slice(0,5).filter(y=>p.wins[y.id]).length<3;return '<article class="scenario-tile"><img class="raid-card-art" src="'+creatureArt(x.id)+'" alt="" loading="lazy"><h3>'+e(x.name)+'</h3><small>'+e(x.en)+'</small><p>HP '+x.hp+' · '+e(x.phase)+'</p><small>勝利 '+(p.wins[x.id]||0)+' 次</small>'+b('data-expedition-start="'+x.id+'" '+(lock?'disabled':''),lock?'先擊敗三種 Boss':'開始遠征 →','primary')+'</article>';}).join('')+'</div></section>';
 const abilities='<section class="card"><h2>技能樹</h2><p>每項技能需兩道不同題目、最新結果為獨立答對才解鎖；非 XP 購買。</p><div class="memory-grid">'+skills.map(x=>'<article class="scenario-tile"><h3>'+e(x.name)+'</h3><p>'+e(x.desc)+'</p><small>'+(x.unlocked?'已解鎖':'尚未解鎖')+' · '+x.count+'/2 題</small></article>').join('')+'</div></section>';
 const collections='<section class="card"><h2>怪物圖鑑與戰利品</h2><div class="memory-grid">'+BOSSES.map(x=>'<article class="scenario-tile"><h3>'+e(x.en)+'</h3><small>'+ (p.wins[x.id]?'已擊敗 · '+p.wins[x.id]+' 次':'尚未擊敗')+'</small><p>'+e(LOOT[x.id][1])+' · 持有 '+(p.loot[LOOT[x.id][0]]||0)+'</p><small>HP 低於或等於一半進入第二階段</small></article>').join('')+'</div><h3>鍛造工坊</h3><div class="memory-grid">'+GEAR.map(g=>{const owned=p.gear.includes(g.id),can=Object.entries(g.needs).every(([k,n])=>(p.loot[k]||0)>=n);return '<article class="scenario-tile"><h3>'+e(g.name)+'</h3><p>'+e(g.effect)+'</p><small>'+Object.entries(g.needs).map(([k,n])=>e(Object.values(LOOT).find(x=>x[0]===k)?.[1]||k)+' '+(p.loot[k]||0)+'/'+n).join(' · ')+'</small>'+ (owned?b('data-gear-equip="'+g.id+'"',p.equipped===g.id?'卸下裝備':'裝備'):b('data-gear-craft="'+g.id+'" '+(!can?'disabled':''),'合成並裝備','primary'))+'</article>';}).join('')+'</div><h3>遠征成就</h3><div class="row"><span class="tag">'+(distinct?'✓':'○')+' 初次討伐</span><span class="tag">'+(distinct>=3?'✓':'○')+' 三界獵人</span><span class="tag">'+(p.firstPerfect?'✓':'○')+' 無失誤勝利</span><span class="tag">'+(p.best>=3?'✓':'○')+' 三連擊</span><span class="tag">'+(p.wins.titan?'✓':'○')+' 泰坦征服者</span></div></section>';
 return panel==='raid'?raid:panel==='forge'?abilities+collections:raid+abilities+collections;
}