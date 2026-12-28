// V5.6–5.8: Chloe is the protagonist. Original study-AU dialogue, travel and companion support.
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
import {savePractice} from './skill-lab.js?v=20261215-audio1';
import {COMPANIONS,castConfig,portrait} from './academy-cast.js?v=20261215-audio1';
import {loadGameProfile,saveGameProfile} from './game.js?v=20261215-audio1';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const b=(a,t,k='')=>'<button type="button" class="btn '+k+'" '+a+'>'+e(t)+'</button>';
// Each companion has independent lines and one support type. No relationship or ability claims about canon.
export const SUPPORT={
 Annabeth:{type:'focus',name:'Architect’s Plan',hello:'Cleo, evidence first. A very convincing theory is still just a theory.',right:'Good. You actually checked the evidence.',wrong:'Look at the wording again. What does it actually prove?'},
 Percy:{type:'shield',name:'Sea Guard',hello:'Princess, please tell me this is the sort of quest that ends with blue food.',right:'Nice! That was almost suspiciously competent.',wrong:'Okay, minor disaster. We have survived worse.'},
 Hermione:{type:'focus',name:'Precise Analysis',hello:'Cleo, read the whole sentence before deciding. The missing word matters.',right:'Exactly. Now explain why the other options are wrong.',wrong:'Try the rule, not just the word that sounds familiar.'},
 Harry:{type:'shield',name:'Protective Charm',hello:'Cleo, I have a feeling this is going to be one of those days.',right:'Brilliant. One less thing trying to kill us.',wrong:'It’s all right. We can try again.'},
 Draco:{type:'strike',name:'Precision Hex',hello:'Lottie, surely we can manage one expedition without an embarrassing incident.',right:'Acceptable. Alarmingly good, actually.',wrong:'An impressive display of confidence. Less impressive accuracy.'},
 Ron:{type:'heal',name:'Emergency Rations',hello:'Cleo, I brought snacks. That counts as preparation, right?',right:'Yes! Can we celebrate with lunch?',wrong:'I refuse to let a grammatical disaster ruin lunch.'},
 Luke:{type:'strike',name:'Hermes’ Opening',hello:'Sweetheart, take your time. Watch for the opening, then make your move.',right:'That’s it. You saw the opening.',wrong:'One mistake is not the end of the fight.'},
 Lucian:{type:'shield',name:'Shadow Ward',hello:'Chloe, listen carefully. The obvious answer is not always the correct one.',right:'Efficient. Keep going.',wrong:'Reconsider the evidence before committing.'},
 Cassian:{type:'strike',name:'Counterstrike',hello:'Chloe, if this goes badly, I am blaming the syllabus.',right:'Finally, a sensible decision.',wrong:'The syllabus is looking increasingly guilty.'},
 Theodore:{type:'focus',name:'Quiet Deduction',hello:'Chloe, the smallest detail is usually worth a second look.',right:'The evidence fits. Well spotted.',wrong:'There is another interpretation. Look again.'},
 Clarisse:{type:'strike',name:'Ares’ Charge',hello:'Windsor, enough talking. Show me what you can do.',right:'That’s how you hit a target.',wrong:'Get up. Aim properly next time.'},
 Adrian:{type:'heal',name:'Field Recovery',hello:'Chloe, I have checked our supplies. We can work through this.',right:'Excellent. We are making progress.',wrong:'Take a moment and check the rule.'},
 Jason:{type:'shield',name:'Sky Barrier',hello:'Chloe, let’s establish the plan before we head out.',right:'Good teamwork. Keep your focus.',wrong:'We can regroup. One step at a time.'},
 Fred:{type:'strike',name:'Experimental Firework',hello:'Cleo, we have a perfectly safe plan. Mostly.',right:'A spectacular result! No explosions, either.',wrong:'We shall call that an experimental outcome.'},
 George:{type:'heal',name:'Emergency Improvisation',hello:'Cleo, Fred says the plan is safe. I recommend a backup plan.',right:'Excellent. Far less paperwork for us.',wrong:'Never fear. That is precisely why we brought a backup.'}
};
export const PLACES=[
{id:'great-hall',world:'hogwarts',title:'大禮堂',en:'Great Hall',art:'royal-delusion',comp:'Ron',intro:'早餐時，羅恩發現兩份公告的內容不一致。',line:'The meeting was moved to seven, but the registration deadline remains unchanged.',zh:'會議改到七點，但報名期限維持不變。',q:'Which information did not change?',opts:['The meeting time','The registration deadline','The meeting venue','The number of guests'],a:1,why:'remains unchanged = stays the same。',skill:'cross'},
{id:'library',world:'hogwarts',title:'圖書館',en:'Library',art:'everyday-stories',comp:'Hermione',intro:'赫敏正在整理一本被錯誤標記的古籍。',line:'Could you tell me where the original manuscript is?',zh:'你能告訴我原始手稿在哪裡嗎？',q:'Which indirect question is correct?',opts:['Where is the manuscript?','Could you tell me where is the manuscript?','Could you tell me where the manuscript is?','Could you tell me where does the manuscript be?'],a:2,why:'間接問句使用直述語序。第一個選項是直接問句。',skill:'voice'},
{id:'dungeons',world:'hogwarts',title:'地下教室',en:'Dungeon Classroom',art:'grammar-lab',comp:'Draco',intro:'德拉科看著一份有文法錯誤的魔藥配方。',line:'If you had followed the instructions, the potion would not have exploded.',zh:'如果你當時有照指示做，魔藥就不會爆炸。',q:'What does the sentence imply?',opts:['The potion did explode.','The potion will explode tomorrow.','The instructions were definitely followed.','The potion has never been made.'],a:0,why:'第三類假設語氣表示與過去事實相反。',skill:'condition'},
{id:'training',world:'camp',title:'訓練場',en:'Training Arena',art:'game-arena',comp:'Percy',intro:'波西正在讀一張寫得很糟的訓練通知。',line:'Each of the campers is required to bring a shield.',zh:'每位營員都必須帶一面盾牌。',q:'Each of the campers ____ a shield.',opts:['need','needs','needing','have needed'],a:1,why:'Each 是單數主詞；need 使用 needs。',skill:'agreement'},
{id:'athena',world:'camp',title:'雅典娜小屋',en:'Athena Cabin',art:'the-experiment',comp:'Annabeth',intro:'安娜貝絲找到迷宮地圖與第二張補充通知。',line:'The eastern entrance is closed. All other entrances remain open.',zh:'東側入口關閉，其他入口維持開放。',q:'The original map lists north and east entrances. Which can you use now?',opts:['East only','Neither','North only','Both'],a:2,why:'原始地圖有北、東入口；補充通知關閉東側。',skill:'cross'},
{id:'hermes',world:'camp',title:'赫耳墨斯小屋',en:'Hermes Cabin',art:'royal-delusion',comp:'Luke',intro:'路克請你確認兩張補給清單。',line:'There is a discrepancy between the two supply records.',zh:'兩份補給紀錄不一致。',q:'What does discrepancy mean?',opts:['A difference between records that should agree','A confirmed delivery','A request for assistance','An extra payment'],a:0,why:'discrepancy = a difference between things that should match。',skill:'finance'}
];
const key=id=>'world-visit:'+id;
function markAtlasVisited(world,log=studioLog(),save=saveStudio){
 const nodeId=world==='camp'?'camp':'castle';
 const old=log['world:atlas']||{};
 const visited=Array.isArray(old.visited)?old.visited:[];
 save('world:atlas',{kind:'world-atlas',node:old.node||nodeId,visited:[...new Set([...visited,nodeId])]});
}
export function worldState(log=studioLog()){const p=log['world:player']||{};return {world:p.world==='camp'?'camp':'hogwarts',place:PLACES.some(x=>x.id===p.place&&x.world===p.world)?p.place:''};}
export function travelWorld(world,place='',save=saveStudio){
 if(!['hogwarts','camp'].includes(world)||place&&!PLACES.some(x=>x.id===place&&x.world===world))return false;
 markAtlasVisited(world,studioLog(),save);
 return save('world:player',{kind:'world-player',name:'Chloe Windsor',world,place});
}
export function visitAnswer(id,choice,log=studioLog(),save=saveStudio,practice=savePractice){
 const p=PLACES.find(x=>x.id===id),w=worldState(log);if(!p||w.place!==id||!Number.isInteger(choice)||choice<0||choice>=p.opts.length)return false;
 const prior=log[key(id)]||{},ok=choice===p.a,attempts=(prior.attempts||0)+1;
 let earnedXp=0,earnedGold=0;
 if(ok&&!prior.rewarded){
  const prof=loadGameProfile();
  earnedXp=25;earnedGold=20;
  prof.xp=(prof.xp||0)+earnedXp;
  prof.gold=(prof.gold||0)+earnedGold;
  saveGameProfile(prof);
 }
 markAtlasVisited(p.world,log,save);
 if(!save(key(id),{kind:'world-visit',attempts,last:choice,correct:ok,done:!!prior.done||ok,rewarded:!!prior.rewarded||ok,lastEarnedXp:earnedXp,lastEarnedGold:earnedGold}))return false;
 return practice({id:'world:'+id+':'+Date.now()+':'+Math.random().toString(36).slice(2,8),questionId:'world:'+id,mode:'adaptive',skill:p.skill,correct:ok,hint:false,plays:0,at:new Date().toISOString()})?true:'practice-failed';
}
export function renderWorld(log=studioLog()){
 const w=worldState(log),p=PLACES.find(x=>x.id===w.place),party=castConfig(log);
 const completedCount=PLACES.filter(x=>log[key(x.id)]?.done).length;
 const worldButtons='<div class="row">'+b('data-travel-world="hogwarts"','霍格沃茲',w.world==='hogwarts'?'primary':'')+b('data-travel-world="camp"','混血營',w.world==='camp'?'primary':'')+b('data-party-config','更換同行隊友')+b('data-guild-tab="map"','← 返回世界地圖')+'</div>';
 let out='<section class="hero-card hero-poster" style="--hero-img:url(./assets/guild/map-'+(w.world==='camp'?'camp':'castle')+'.webp)"><div class="eyebrow">CHLOE WINDSOR · WORLD EXPLORATION</div><h1>'+ (w.world==='camp'?'混血營 · 地點任務':'霍格沃茲 · 地點任務')+'</h1><p>已完成 '+completedCount+' / '+PLACES.length+' 個地點任務 · 首次答對可獲 +25 XP 與 +20 金幣</p>'+worldButtons+'</section>';
 if(!p)out+='<section class="card"><h2>同行隊友</h2><div class="party-strip">'+party.map(n=>'<div>'+portrait(n)+'<strong>'+e(n)+'</strong><small>'+e(SUPPORT[n]?.name||'')+'</small></div>').join('')+'</div><p class="small muted">同行配置可用於遠征；地點 NPC 不受隊友選擇限制。</p></section>';
 if(!p)return out+'<div class="memory-grid">'+PLACES.filter(x=>x.world===w.world).map(x=>'<article class="scenario-tile world-place" style="--place-art:url(./assets/guild/map-'+(x.world==='camp'?'camp':'castle')+'.webp)"><div class="world-place-art"></div><h3>'+e(x.title)+'</h3><p>'+e(x.en)+' · '+e(x.comp)+'</p><small>'+ (log[key(x.id)]?.done?'✓ 已完成語言任務':'尚未完成')+'</small>'+b('data-travel-world="'+w.world+'" data-travel-place="'+x.id+'"','探索 →','primary')+'</article>').join('')+'</div>';
 const r=log[key(p.id)]||{},c=SUPPORT[p.comp];
 const nextPlace=PLACES.find(x=>x.id!==p.id&&x.world===p.world&&!log[key(x.id)]?.done)||PLACES.find(x=>x.id!==p.id&&!log[key(x.id)]?.done)||PLACES.find(x=>x.id!==p.id&&x.world===p.world);
 return out+'<div class="row mb-sm">'+b('data-guild-tab="map"','← 返回世界地圖')+b('data-travel-world="'+w.world+'"','查看同區地點')+'</div><div id="placeQuest" data-place="'+p.id+'"></div><section class="card"><div class="eyebrow">快問快答</div><h2>'+e(p.title)+'</h2><p>'+e(p.intro)+'</p><div class="vn-line"><div class="vn-speaker">'+portrait(p.comp)+'<strong>'+e(p.comp)+'</strong></div><p>'+e(c.hello)+'</p><p>'+e(p.line)+'</p>'+b('data-speak="'+e(p.line)+'" data-speak-accent="en-GB"','🔊 聽英文')+'<details><summary>中文線索</summary><p>'+e(p.zh)+'</p></details></div><h3>'+e(p.q)+'</h3><div class="stack">'+p.opts.map((x,i)=>{
  const cls=r.attempts?(i===p.a&&r.correct?'skill-option skill-correct':i===r.last&&!r.correct?'skill-option skill-wrong':'skill-option'):'skill-option';
  const mark=r.attempts?(i===p.a&&r.correct?'✓ ':i===r.last&&!r.correct?'✕ ':''):'';
  return b('data-world-answer="'+i+'" data-world-place="'+p.id+'"',mark+x,cls);
 }).join('')+'</div>'+(r.attempts?'<div class="callout '+(r.correct?'ok':'bad')+' mt-md"><strong>'+(r.correct?'✓ ':'✕ ')+e(r.correct?c.right:c.wrong)+'</strong>'+(r.correct&&r.lastEarnedXp?'<p class="small"><strong>獲得獎勵：+'+r.lastEarnedXp+' XP · +'+r.lastEarnedGold+' 金幣</strong></p>':r.correct?'<p class="small muted">已完成此地點任務（首次通關獎勵已領取）。</p>':'')+'<p>'+e(p.why)+'</p></div><div class="row mt-md">'+(nextPlace?b('data-travel-world="'+nextPlace.world+'" data-travel-place="'+nextPlace.id+'"','下一個地點：'+nextPlace.title+' →','primary'):'')+b('data-guild-tab="map"','← 返回世界地圖')+'</div>':'')+'</section>';
}
