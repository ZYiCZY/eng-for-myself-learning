// A longer errand for each place on the map: a small story told in turns, with something to work out in between.
import {questionHtml,freshAnswer,answerWith,answerText,nudge,esc} from './challenge.js?v=20261228-stars1';
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
import {savePractice} from './skill-lab.js?v=20261215-audio1';
import {portrait} from './academy-cast.js?v=20261215-audio1';
import {loadGameProfile,saveGameProfile} from './game.js?v=20261229-words1';
import {CHARACTER_RECORDINGS} from './character-recordings.js?v=20261225-voice16';
import {bumpDeed} from './guild-deeds.js?v=20261228-stars1';
const S=(who,en,zh)=>({who,en,zh});
const pick=(kind,skill,stem,options,answer,why)=>({q:{kind,skill,stem,options,answer,why}});
const hear=(text,options,answer,why)=>({q:{kind:'listen',skill:'listening',text,options,answer,why:text+' '+why}});
const line=(skill,parts,mix,zh,why)=>({q:{kind:'order',skill,parts:parts.split('|'),mix,zh,why}});
const wrong=(skill,parts,answer,fix,why)=>({q:{kind:'error',skill,parts:parts.split('|'),answer,fix,why}});
const spell=(word,zh,en,example)=>({q:{kind:'type',skill:'vocab',word,zh,en,example,why:word+'：'+zh}});
export const QUESTS={
'great-hall':{title:'消失的早餐',en:'The Case of the Missing Breakfast',beats:[
 S('Ron','There are no sausages. Not one. This is a crime.','香腸沒了，一根都沒有。這是犯罪。'),
 S('Chloe','Maybe breakfast was moved. There is a notice by the door.','也許早餐改時間了。門邊有張告示。'),
 pick('fill','cross','Notice: “Owing to repairs, breakfast will be served half an hour later than usual.” Breakfast is usually at 7:30. Today it starts at ____.',['7:00','8:00','8:30'],1,'half an hour later：7:30 加半小時。'),
 S('Ron','So we’re early? I have never been early for anything in my life.','所以我們早到了？我這輩子從來沒有早到過。'),
 hear('The kitchen is out of sausages, but there is plenty of toast.',['香腸沒了，吐司很多','吐司沒了，香腸很多','兩樣都沒了'],0,'廚房的香腸用完了，但吐司很多。'),
 S('Ron','Out of sausages. I need a moment.','香腸沒了。讓我靜一靜。'),
 line('british','Could we possibly|have some|more toast,|please?',[2,0,3,1],'可以再給我們一些吐司嗎？','Could we possibly … 是很客氣的請求。'),
 S('Chloe','That was polite. Look, they are bringing something.','問得很客氣。你看，他們端東西來了。'),
 S('Ron','Pancakes. All is forgiven. Every single thing.','是鬆餅。一切都原諒了，每一件事。')]},
library:{title:'貼錯標籤的書',en:'The Mislabelled Book',beats:[
 S('Hermione','Somebody has put a cookery book in the section on dangerous creatures.','有人把食譜放進危險生物區。'),
 S('Chloe','Are you sure it is a cookery book? It just growled.','你確定那是食譜嗎？它剛剛低吼了一聲。'),
 wrong('voice','This book|must be|return|before Friday.',2,'returned','must be + p.p.：書要被歸還。'),
 S('Hermione','The label itself is wrong. No wonder nobody could find it.','標籤本身就寫錯了，難怪沒人找得到。'),
 spell('manuscript','手稿','a book written by hand, before it is printed','The original manuscript is kept in a glass case.'),
 pick('fill','voice','I wonder where the original ____.',['is kept','it is kept','is it kept'],0,'間接問句不倒裝，主詞是 the original。'),
 S('Chloe','Behind you. It is eating the catalogue.','在你後面，它正在吃目錄。'),
 line('verbals','I would rather|feed it|than|chase it.',[3,1,0,2],'我寧願餵它，也不想追它。','would rather A than B，兩邊都用原形。'),
 S('Hermione','A biscuit. It wanted a biscuit. I am going to write that down.','餅乾，它要的是餅乾。我要把這點記下來。')]},
dungeons:{title:'會爆炸的作業',en:'Explosive Homework',beats:[
 S('Draco','Before you ask, it was like that when I got here.','在你開口之前先說，我來的時候就這樣了。'),
 S('Chloe','The ceiling is dripping, Draco.','天花板在滴水，德拉科。'),
 pick('fill','condition','If he had read the last line, he ____ the powder twice.',['would not have added','will not add','had not added'],0,'與過去事實相反：would not have + p.p.。'),
 S('Draco','The recipe was badly written. Look at it.','配方寫得很爛，你自己看。'),
 wrong('wordform','Stir the mixture|gentle|until it|turns silver.',1,'gently','修飾動詞 stir 要用副詞。'),
 hear('Add the powder last, not first.',['最後才加粉末','一開始就加粉末','不要加粉末'],0,'粉末最後加，不是最先加。'),
 S('Draco','Last. I see. An easy mistake for an ordinary person.','最後加。原來如此，一般人很容易弄錯。'),
 line('condition','Unless we clean this up,|we will both|be here|until midnight.',[1,3,0,2],'除非把這裡清乾淨，否則我們兩個都得待到半夜。','unless = if … not。'),
 S('Draco','Fine. Hand me the mop. And you never saw this.','好吧，拖把給我。還有，你什麼都沒看到。')]},
training:{title:'盾牌不見了',en:'Seventeen Shields',beats:[
 S('Percy','We had eighteen shields last night. Now we have seventeen, and one very guilty goat.','昨晚有十八面盾牌，現在剩十七面，還有一隻看起來很心虛的山羊。'),
 pick('fill','agreement','One of the shields ____ missing.',['is','are','be'],0,'主詞是 one，用單數。'),
 S('Chloe','Is the goat chewing something?','那隻羊是不是在嚼東西？'),
 hear('Whatever you do, don’t run.',['不管怎樣都不要跑','想做什麼就快跑','跑就對了'],0,'不管你做什麼，就是不要跑。'),
 S('Percy','So naturally I ran.','所以我當然跑了。'),
 wrong('time','The goat|has ate|the strap|already.',1,'has eaten','eat 的過去分詞是 eaten。'),
 line('links','Hold out the apple|while|I take|the shield back.',[2,0,3,1],'你拿著蘋果，我趁機把盾牌拿回來。','while 連接同時進行的兩件事。'),
 S('Percy','Eighteen! Only slightly chewed. I’m calling that a win.','十八面！只是被咬了一點。我說這算贏。')]},
athena:{title:'第二張地圖',en:'The Second Map',beats:[
 S('Annabeth','Two maps of the same maze. One of them is lying.','同一座迷宮的兩張地圖，其中一張在說謊。'),
 S('Chloe','Or one of them is simply older.','或者只是其中一張比較舊。'),
 pick('fill','cross','Map A (spring): “The west stairs are open.” Map B (autumn): “The west stairs have collapsed.” Today it is winter. The west stairs are probably ____.',['open','blocked','being painted'],1,'比較新的地圖 B 說樓梯塌了。'),
 S('Annabeth','Good. The newest evidence wins, unless there is a reason to doubt it.','很好。以最新的證據為準，除非有理由懷疑它。'),
 spell('entrance','入口','the door or opening where you go into a place','The northern entrance is hidden behind the statue.'),
 line('advanced','Not only is the map old,|but it is|also|upside down.',[3,0,2,1],'這張地圖不只舊，還上下顛倒。','Not only 放句首要倒裝，後面接 but also。'),
 hear('If in doubt, keep the wall on your left.',['不確定時，讓牆保持在左手邊','不確定時就左轉','懷疑左邊的牆'],0,'不確定時，就讓牆一直在你的左邊。'),
 S('Annabeth','That works in most mazes. Not this one, but I admire the confidence.','這招在大部分迷宮有用。這座不行，但我欣賞你的自信。'),
 S('Chloe','Then we follow the evidence.','那我們就跟著證據走。')]},
hermes:{title:'對不起來的清單',en:'The List That Didn’t Add Up',beats:[
 S('Luke','Forty blankets ordered. Thirty-six arrived. And someone signed for all of them.','訂了四十條毯子，到了三十六條，而且有人簽收了全部。'),
 pick('fill','finance','There is a ____ between the order and the delivery.',['discrepancy','discovery','discipline'],0,'discrepancy：兩份應該一致的紀錄不一樣。'),
 S('Chloe','Who signed?','誰簽的？'),
 hear('I signed for it without checking. I was in a hurry.',['沒檢查就簽了','檢查完才簽','拒絕簽名'],0,'我沒檢查就簽收了，當時很趕。'),
 S('Luke','Honest, at least. Now we have to write to the supplier.','至少很誠實。現在我們得寫信給供應商。'),
 wrong('wordform','We are writing|to inform you|that four blankets|was missing.',3,'were missing','four blankets 是複數。'),
 line('british','We would be grateful|if you could|send|the remaining four.',[1,3,0,2],'如果能寄來剩下的四條，我們會很感激。','We would be grateful if you could … 是正式信件的客氣請求。'),
 spell('supplier','供應商','a company that provides goods','The supplier apologised and sent four more.'),
 S('Luke','Polite, clear, and slightly terrifying. You could run this cabin.','客氣、清楚，還有點可怕。你可以來管這間小屋了。')]}
};
const KEY=id=>'place-quest:'+id;
export function placeState(id,log=studioLog()){const v=log[KEY(id)]||{},n=QUESTS[id]?.beats.length||0;return {at:Math.max(0,Math.min(n,Number(v.at)||0)),slips:Number(v.slips)||0,stars:Number(v.stars)||0,done:!!v.done};}
// These lines are only read by a character whose own voice has recorded them. No stand-ins.
const voiced=who=>who!=='Chloe'&&!Object.hasOwn(CHARACTER_RECORDINGS,who);
export function mountPlaceQuest(root,id,{speak,stop=()=>{},notify=()=>{}}={}){
 const c=QUESTS[id];if(!c)return;let u=freshAnswer(),graded=null,hinted=false,zh=true;
 const act=(k,t,cls='btn')=>'<button type="button" class="'+cls+'" data-pq="'+k+'">'+t+'</button>';
 const save=patch=>{if(!saveStudio(KEY(id),{kind:'place-quest',...patch}))notify('進度存不進這台裝置');};
 function render(){
  const s=placeState(id),b=c.beats[s.at],talk=c.beats.slice(0,s.at+1).filter(x=>x.who).slice(-2),say=x=>'<div class="pq-say'+(x.who==='Chloe'?' is-me':'')+'"><span class="gd-face">'+portrait(x.who)+'</span><div><b>'+x.who+'</b>'+(voiced(x.who)?' <button type="button" class="mc-ear" data-pq="say" data-who="'+x.who+'" data-text="'+esc(x.en)+'">🔊 聽</button>':'')+'<p lang="en">'+esc(x.en)+'</p>'+(zh?'<p class="gd-zh">'+esc(x.zh)+'</p>':'')+'</div></div>';
  let body;
  if(s.at>=c.beats.length)body='<div class="gd-big" aria-label="'+s.stars+' 顆星">'+'★'.repeat(s.stars)+'☆'.repeat(3-s.stars)+'</div><p>任務完成。答錯 '+s.slips+' 次。</p>'+act('again','再玩一次');
  else body='<div class="gd-bar is-hp pq-bar"><i style="width:'+100*s.at/c.beats.length+'%"></i></div>'+talk.map(say).join('')+(b.q?questionHtml(b.q,u,{graded:graded!==null})+(graded===null?'<div class="gd-foot">'+(hinted?'':act('hint','💡 給我提示'))+'</div>':'<div class="gd-result '+(graded?'is-good':'is-bad')+'" role="status"><strong>'+(graded?'沒錯！':'還不對。')+'</strong>'+(graded?'<p>'+esc(b.q.why)+'</p>':'<p>再看一次句子，想想哪裡不對。</p>')+'</div>'+act(graded?'next':'retry',graded?'繼續 →':'再試一次','btn primary gd-go')):act('next','繼續 →','btn primary gd-go'));
  root.innerHTML='<section class="card pq"><div class="eyebrow" lang="en">'+esc(c.en)+'</div><div class="row between"><h2>'+esc(c.title)+'</h2>'+act('zh',zh?'隱藏中文':'顯示中文','btn sm')+'</div>'+(s.at===0?'<p class="small muted">小任務，約 5 分鐘。第一次完成得 40 XP 和 30 金幣。</p>':'')+body+'</section>';
  const f=root.querySelector('[data-ch-form]');if(f)f.onsubmit=e=>{e.preventDefault();const ok=answerText(b.q,u,f.elements.word.value);if(ok!==null)grade(ok);};
 }
 function grade(ok){
  const s=placeState(id),q=c.beats[s.at].q;graded=ok;stop();
  if(!savePractice({id:'place-quest:'+id+':'+s.at+':'+Date.now(),questionId:'place-quest:'+id+':'+s.at,mode:'adaptive',skill:q.skill,correct:ok,hint:hinted||!!u.shown,plays:0,at:new Date().toISOString()}))notify('練習紀錄沒有存成功');
  if(ok){bumpDeed('right');if(['order','type','error','listen'].includes(q.kind))bumpDeed(q.kind);}else save({slips:s.slips+1});
  render();
 }
 function next(){
  const s=placeState(id),at=s.at+1;u=freshAnswer();graded=null;hinted=false;
  if(at<c.beats.length){save({at});return;}
  const stars=s.slips===0?3:s.slips<3?2:1;save({at,done:true,stars:Math.max(stars,s.stars)});bumpDeed('place');
  if(!s.done){const p=loadGameProfile();p.xp=(p.xp||0)+40;p.gold=(p.gold||0)+30;notify(saveGameProfile(p)?'任務完成：+40 XP、+30 金幣':'獎勵沒有存成功');}
 }
 root.onclick=e=>{
  const ch=e.target.closest('[data-ch]'),s=placeState(id),q=c.beats[s.at]?.q;
  if(ch&&!ch.disabled&&q){if(ch.dataset.ch==='hear'){Promise.resolve(speak?.(ch.dataset.text,{accent:'en-GB'})).then(r=>{if(r?.ok===false)notify(r.error||'這台裝置現在無法朗讀，可以改看文字');}).catch(()=>notify('這台裝置現在無法朗讀，可以改看文字'));return;}const r=answerWith(q,u,ch);if(r===undefined)return;if(r===null)render();else grade(r);return;}
  const b=e.target.closest('[data-pq]');if(!b)return;const k=b.dataset.pq;
  if(k==='say'){Promise.resolve(speak?.(b.dataset.text,{character:b.dataset.who})).then(r=>{if(r?.ok===false)notify(r.error||'這句現在放不出來，可以先看文字');}).catch(()=>notify('這句現在放不出來，可以先看文字'));return;}
  if(k==='zh')zh=!zh;if(k==='next')next();if(k==='hint'&&q){hinted=true;nudge(q,u);}if(k==='again'){save({at:0,slips:0});u=freshAnswer();graded=null;hinted=false;}
  if(k==='retry'){const gone=graded===false&&u.pick>=0?[...u.gone,u.pick]:u.gone,letters=u.letters;u=freshAnswer();u.gone=gone;u.letters=letters;graded=null;}
  render();
 };
 render();
}
