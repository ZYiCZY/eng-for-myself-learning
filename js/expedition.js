// V5.2 expedition: independent battle engine using genuine learning evidence.
import {studioLog,saveStudio} from './studios.js?v=20261212-studios2';
import {practiceHistory,savePractice} from './skill-lab.js?v=20261212-studios2';
import {TRANSFERS,buildMemory} from './adaptive-memory.js?v=20261212-v50';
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
export function expeditionSkills(store,history=practiceHistory()){
 const m=buildMemory(store,history);
 return SPELLS.map(s=>({...s,count:s.groups.reduce((n,g)=>n+(m.skills.find(x=>x.id===g)?.correct||0),0)})).map(s=>({...s,unlocked:s.count>=2}));
}
export function expeditionProfile(log=studioLog()){const p=log[PROFILE]||{};return {wins:p.wins||{},best:Number(p.best)||0,firstPerfect:!!p.firstPerfect,finished:Array.isArray(p.finished)?p.finished:[]};}
export function expeditionState(log=studioLog()){const s=log[KEY];return s&&BOSSES.some(b=>b.id===s.boss)&&Array.isArray(s.ids)&&s.ids.every(id=>TRANSFERS.some(q=>q.id===id))?s:null;}
const saveState=(s,save)=>save(KEY,{kind:'expedition',...s});
export function startExpedition(id,log=studioLog(),save=saveStudio){
 const boss=BOSSES.find(x=>x.id===id);if(!boss)return false;const p=expeditionProfile(log);
 if(id==='titan'&&BOSSES.slice(0,5).filter(x=>p.wins[x.id]).length<3)return false;
 const qs=TRANSFERS.filter(q=>boss.groups.includes(q.group));
 if(!qs.length)return false;
 // No repeats within one expedition, even when the same skill is tested in different contexts.
 const ids=qs.map(x=>x.id).sort(()=>Math.random()-.5).slice(0,id==='titan'?12:7);
 return saveState({kind:'expedition',boss:id,ids,index:0,hp:6,bossHp:boss.hp,energy:0,combo:0,best:0,correct:0,wrong:0,shield:false,boost:false,regenerated:false,feedback:null,done:false,won:false,run:Date.now()+'-'+Math.random().toString(36).slice(2,8)},save);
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
 const ok=choice===q.answer,base=Math.ceil(boss.hp/s.ids.length);
 let effect='';
 if(ok){s.correct++;s.combo++;s.best=Math.max(s.best,s.combo);s.energy=Math.min(3,s.energy+1);const damage=base+(s.combo>=3?Math.ceil(base*.4):0)+(s.boost?15:0);s.boost=false;s.bossHp=Math.max(0,s.bossHp-damage);effect='命中 '+damage+' 傷害';}
 else{s.wrong++;s.combo=0;const damage=s.shield?0:['hydra','specter'].includes(boss.id)?1:2;s.shield=false;s.hp=Math.max(0,s.hp-damage);if(['hydra','specter'].includes(boss.id)&&!s.regenerated){s.bossHp=Math.min(boss.hp,s.bossHp+10);s.regenerated=true;}effect=damage?'受到 '+damage+' 傷害':'守護盾抵銷傷害';}
 s.feedback={ok,why:q.why,effect};s.index++;s.done=s.bossHp===0||s.hp===0||s.index>=s.ids.length;s.won=s.done&&s.bossHp===0&&s.hp>0;
 if(!saveState(s,save))return false;
 const recorded=practice({id:'expedition:'+s.run+':'+index,questionId:'transfer:'+q.id,mode:'adaptive',skill:q.group,correct:ok,hint:false,plays:0,at:new Date().toISOString()});
 if(s.done&&!settleExpedition({...log,[KEY]:s},save))return 'settlement-failed';
 return recorded?true:'practice-failed';
}
export function settleExpedition(log=studioLog(),save=saveStudio){
 const s=expeditionState(log),p=expeditionProfile(log);if(!s?.done||p.finished.includes(s.run))return true;
 if(s.won)p.wins={...p.wins,[s.boss]:(p.wins[s.boss]||0)+1};p.best=Math.max(p.best,s.best);p.firstPerfect=p.firstPerfect||(s.won&&s.wrong===0);p.finished=[...p.finished,s.run];
 return save(PROFILE,{kind:'expedition-profile',...p});
}
export function renderExpedition(store,active=false,log=studioLog()){
 const s=expeditionState(log),p=expeditionProfile(log),skills=expeditionSkills(store),distinct=BOSSES.filter(x=>p.wins[x.id]).length;
 if(active&&s){const boss=BOSSES.find(x=>x.id===s.boss),q=TRANSFERS.find(x=>x.id===s.ids[s.index]);return b('data-expedition-exit','← 遠征大廳')+'<section class="hero-card hero-poster" style="--hero-img:url(./assets/posters/'+boss.art+'.webp)"><div class="eyebrow">BOSS RAID · '+e(boss.en)+'</div><h1>'+e(boss.name)+'</h1><p>'+e(boss.phase)+'</p><div class="row"><span class="tag">勇者 HP '+s.hp+'/6</span><span class="tag">魔力 '+s.energy+'/3</span><span class="tag">Combo '+s.combo+'</span></div><p>Boss HP '+s.bossHp+'/'+boss.hp+'</p><div class="hp-track"><div class="hp-fill" style="width:'+100*s.bossHp/boss.hp+'%"></div></div></section><section class="card">'+(s.feedback?'<div role="status" class="callout '+(s.feedback.ok?'ok':'bad')+'"><strong>'+e(s.feedback.effect)+'</strong><p>'+e(s.feedback.why)+'</p></div>':'')+(s.done?'<h2>'+(s.won?'討伐成功':'撤退 · 下次再戰')+'</h2><p>答對 '+s.correct+'/'+s.index+' · 最高連擊 '+s.best+'</p>'+b('data-expedition-start="'+boss.id+'"','再戰','primary')+b('data-nav="review"','回記憶寶庫'):q?'<h2>第 '+(s.index+1)+' / '+s.ids.length+' 回合</h2><p>'+e(q.context)+'</p><h3>'+e(q.stem)+'</h3><div class="stack">'+q.options.map((x,i)=>b('data-expedition-answer="'+i+'" data-expedition-index="'+s.index+'"',x,'skill-option')).join('')+'</div><h3 class="mt-md">已學會的戰鬥技能</h3><div class="row">'+skills.filter(x=>x.unlocked).map(x=>b('data-expedition-spell="'+x.id+'" '+(!s.energy||(x.id==='shield'&&s.shield)||(x.id==='heal'&&s.hp>=6)||(['strike','focus'].includes(x.id)&&s.boost)?'disabled':''),x.name)).join('')+'</div><p class="small muted">答對蓄能；技能不會修改英文作答結果。</p>':'')+'</section>';}
 return '<section class="card"><div class="eyebrow">THE GUILD · EXPEDITION II</div><h2>深淵遠征與技能樹</h2><p>六個新 Boss，各自考不同英文能力。答對才造成傷害；真正降到 0 HP 才算勝利。原有公會等級與金幣完全保留，遠征戰績另外記錄。</p>'+(s?b('data-expedition-resume',s.done?'查看上次遠征結果':'接續未完成遠征 →','primary'):'')+'<div class="memory-grid">'+BOSSES.map(x=>{const lock=x.id==='titan'&&BOSSES.slice(0,5).filter(y=>p.wins[y.id]).length<3;return '<article class="scenario-tile"><h3>'+e(x.name)+'</h3><small>'+e(x.en)+'</small><p>HP '+x.hp+' · '+e(x.phase)+'</p><small>勝利 '+(p.wins[x.id]||0)+' 次</small>'+b('data-expedition-start="'+x.id+'" '+(lock?'disabled':''),lock?'先擊敗三種 Boss':'開始遠征 →','primary')+'</article>';}).join('')+'</div><h3>技能樹</h3><p>每項技能需兩道不同題目、最新結果為獨立答對才解鎖；非 XP 購買。</p><div class="memory-grid">'+skills.map(x=>'<article class="scenario-tile"><h3>'+e(x.name)+'</h3><p>'+e(x.desc)+'</p><small>'+(x.unlocked?'已解鎖':'尚未解鎖')+' · '+x.count+'/2 題</small></article>').join('')+'</div><h3>遠征成就</h3><div class="row"><span class="tag">'+(distinct?'✓':'○')+' 初次討伐</span><span class="tag">'+(distinct>=3?'✓':'○')+' 三界獵人</span><span class="tag">'+(p.firstPerfect?'✓':'○')+' 無失誤勝利</span><span class="tag">'+(p.best>=3?'✓':'○')+' 三連擊</span><span class="tag">'+(p.wins.titan?'✓':'○')+' 泰坦征服者</span></div></section>';
}
