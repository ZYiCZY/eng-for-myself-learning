import {sceneImageURL} from './scene-image-url.js?v=1';
import {zones,localTime} from './island-time.js';
// English Island: local-only life simulation. Existing RPG and learning records remain independent.
import {miniature} from './island-miniatures.js?v=20261215-audio1';
import {renderMapHome} from './island-map-home.js?v=20261225-shelf1';
import {academyStatus} from './academy.js?v=20261215-audio1';
import {studioLog,saveStudio} from './studios.js?v=20261215-audio1';
import {portraitArt as portrait} from './portrait-art.js?v=20261217-thumb1';
import {RESIDENCES,FRIEND_GIFTS,visitSpots,giftRoom,renderFriendDirectory,renderFriendResidence,buildGatherDialogue} from './friend-residences.js?v=20261217-voice8';
import {renderIPhone16,IG_PROFILES,IG_POSTS,THREADS_POSTS,GMAIL_INBOX,MUSIC_TRACKS} from './iphone-os.js?v=20261223-music1';
import {seen as sharedPurse,handBack,townMessages,FRIENDS as SHARED_FRIENDS} from '../town/js/shared.js?v=20261224-town12';
import {phoneState,applyPhoneSocial,syncPhone,eventFeed,replyFor,naturalReply,projectSharedMemories} from './phone-social.js?v=20261217-rc5.4b';
import {renderIslandEverydayCard} from './everyday-english.js?v=20261226-ee1';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const b=(a,t,c='')=>'<button type="button" class="btn '+c+'" '+a+'>'+e(t)+'</button>';
const KEY='island:life:v1';
const START=540, END=1440;
const slotOf=m=>m<720?0:m<1080?1:2;
export const clockText=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const dayLabel=s=>'Day '+s.day+' · '+clockText(s.minute);
const TIME_STEPS=[15,30,60];
export const LOCS=[
{id:'home',name:'你的家',en:'Windsor House',x:29,y:24,art:'royal-delusion',desc:'早餐、日記、小說書架與收藏'},
{id:'cafe',name:'咖啡廳',en:'Copper Kettle',x:53,y:45,art:'editorial-lab',desc:'聊天、點餐、打工與英式幽默'},
{id:'cinema',name:'電影院',en:'Picture House',x:74,y:31,art:'royal-delusion',desc:'劇集海報牆與電影夜'},
{id:'press',name:'報社',en:'The Island Gazette',x:79,y:64,art:'press-editorial',desc:'外刊、採訪與編輯工作'},
{id:'library',name:'星際圖書館',en:'The Astral Library',x:33,y:73,art:'the-experiment',desc:'小說書架、逐句精讀'},
{id:'market',name:'市集',en:'Market Street',x:21,y:46,art:'editorial-lab',desc:'購物、搭配詞與生活用品'},
{id:'beach',name:'海灘',en:'Sunset Cove',x:57,y:84,art:'game-arena',desc:'美式閒聊、散步與邀約'}
];
const P={
Draco:{zh:'德拉科',accent:'英式',schedule:['cafe','library','cinema'],color:'#536e59'},
Harry:{zh:'哈利',accent:'英式',schedule:['market','cafe','cinema'],color:'#687b69'},
Ron:{zh:'羅恩',accent:'英式',schedule:['market','cafe','home'],color:'#b47e56'},
Hermione:{zh:'赫敏',accent:'英式',schedule:['library','press','library'],color:'#9b765f'},
Percy:{zh:'波西',accent:'美式',schedule:['beach','market','beach'],color:'#51829d'},
Annabeth:{zh:'安娜貝絲',accent:'美式',schedule:['library','beach','cafe'],color:'#89826a'},
Luke:{zh:'路克',accent:'美式',schedule:['beach','cafe','market'],color:'#a18a5d'},
Eddie:{zh:'Eddie',accent:'英式',schedule:['cafe','press','cinema'],color:'#465c4b'},
Freddy:{zh:'Freddy',accent:'英式',schedule:['home','press','cafe'],color:'#a78c69'},
Susie:{zh:'Susie',accent:'英式',schedule:['press','market','cafe'],color:'#85647d'}
};
// Established relationships are narrative context, not points the player must earn again.
const RELATION_BASE={
 Draco:'青梅竹馬 · 默契與互相吐槽',
 Harry:'多年好友 · 信任與默契',
 Ron:'青梅竹馬 · 熟悉的損友',
 Hermione:'親近好友 · 彼此信任',
 Percy:'親近好友 · 自然的玩笑與默契',
 Annabeth:'親近好友 · 可靠的夥伴',
 Luke:'家人般親近 · 信任與照顧',
 Eddie:'熟識的朋友 · 互相尊重',
 Freddy:'熟識的朋友 · 愛鬧的損友',
 Susie:'熟識的朋友 · 互相信任'
};
const EXTRA_CHARACTERS=[["Theodore","西奧多","英式",["library","cafe","library"],"#485f55","熟識的魔法世界友人","I found a rather peculiar note in the library. Care to have a look?","我在圖書館找到一張很奇怪的紙條。想看看嗎？","peculiar","strange or unusual","奇怪的","Show me the note.","給我看看紙條。","I thought you might be interested.","我就知道妳可能會感興趣。","I'll investigate after lunch.","午餐後我再調查。","Take your time. I've made a copy.","慢慢來，我已經複印了一份。","A note in the library. I suspect it's relevant.","圖書館的一張紙條，我懷疑它很重要。"],["Cassian","卡西安","英式",["cafe","library","cinema"],"#4d655b","熟識的魔法世界友人","Theo has been unusually quiet. That's rarely a good sign.","西奧多今天異常安靜。這很少是好兆頭。","unusually","in an uncommon way","異常地","Should we be concerned?","我們該擔心嗎？","I'd say moderately concerned.","我會說，適度擔心。","Let's ask him directly.","我們直接問他吧。","How terribly practical of you.","妳真是出奇地務實。","Theo's been up to something. Again.","西奧多又在搞什麼了。"],["Adrian","艾德里安","英式",["press","library","cafe"],"#61596b","熟識的魔法世界友人","I've compiled a list of useful sources. Shall we compare them?","我整理了一份有用的資料來源。一起比較嗎？","compile","collect and arrange information","彙編","Let's check the most reliable source.","先看最可靠的來源。","Agreed. Quality matters.","同意，品質很重要。","Send me the list.","把清單傳給我。","Of course. I'll add my notes.","當然，我會附上筆記。","I've been comparing research notes.","我一直在比較研究筆記。"],["Fred","弗雷德","英式",["market","cafe","cinema"],"#965645","熟識的韋斯萊家友人","George and I have devised a completely harmless experiment.","喬治和我設計了一個完全無害的實驗。","devise","invent or plan something","設計；想出","Define harmless.","定義一下無害。","What a wonderfully inconvenient question.","真是個巧妙又麻煩的問題。","What's the experiment?","是什麼實驗？","You'll want to see it in person.","妳會想親眼看看的。","George and I have a new idea. Obviously.","喬治和我有個新點子，這還用說。"],["George","喬治","英式",["market","market","cinema"],"#82644d","熟識的韋斯萊家友人","Fred insists it's a prototype. I call it a financial risk.","弗雷德堅稱那是原型。我稱它為財務風險。","prototype","an early model of something","原型","How much did it cost?","花了多少錢？","Now that's a rather sensitive question.","這可是一個相當敏感的問題。","Let's see the prototype.","讓我看看原型。","Excellent. Keep a safe distance.","太好了，保持安全距離。","Our latest prototype is still in one piece.","我們最新的原型還完好無損。"],["Lucian","路西安","美式",["library","beach","cafe"],"#4d465e","熟識的半神世界友人","Something about that report doesn't add up. Let's look at the evidence.","那份報告有些地方說不通。我們來看證據吧。","add up","make sense","說得通","Which part seems inconsistent?","哪一部分不一致？","The timeline, for a start.","首先是時間線。","I'll read it with you.","我和你一起讀。","Good. Two perspectives might help.","好，兩個觀點可能會有幫助。","I've been checking a rather odd report.","我正在查一份相當奇怪的報告。"],["Clarisse","克蕾莎","美式",["beach","market","beach"],"#943f37","熟識的半神世界夥伴","I'm heading out to train. Don't tell me you're skipping practice.","我要出去訓練了。別告訴我妳要翹掉練習。","skip","not do something planned","跳過；略過","I'm coming with you.","我跟妳一起去。","Good. Try to keep up.","很好，試著跟上。","I've got some work first.","我得先完成一些事。","Fine. Don't take all day.","好吧，別花一整天。","Training. Somebody's got to stay sharp.","訓練啊，總得有人保持敏銳。"],["Jason","傑森","美式",["beach","library","market"],"#61718c","同父異母弟弟 · 家人","Hey, want to grab something to eat before we head out?","嘿，出門前要不要先吃點東西？","grab","get something quickly","快速取得；吃點東西","Sure, let's go.","好啊，走吧。","Great. I'll meet you at the market.","太好了，市集見。","Give me a few minutes.","給我幾分鐘。","No rush. I'll be around.","不急，我就在附近。","Just checking what everyone's up to.","只是看看大家在做什麼。"],["Pansy","潘西","英式",["market","cafe","cinema"],"#72576b","熟識的魔法世界友人","There's an opening at the market. I'd rather not go on my own.","市集有新店開幕。我不太想一個人去。","opening","the start of a new business or event","開幕","I'll come with you.","我陪妳去。","Good. I was hoping you'd say that.","很好，我就希望妳這麼說。","What sort of shop?","什麼樣的店？","Something worth a quick look, apparently.","據說值得去看一眼。","The market has a new shop, apparently.","市集好像開了間新店。"],["Riven","Riven","英式",["library","press","market"],"#576b6c","熟識的島上角色","I've noticed a discrepancy in the schedule. Have you got a moment?","我發現時程表有一處出入。妳有空嗎？","discrepancy","a difference between things that should agree","差異；不一致","Let's compare the schedules.","我們比較兩份時程表。","That seems sensible.","這樣很合理。","Send me the details.","把細節傳給我。","I'll send them over.","我會傳給妳。","I've been looking at the schedules.","我一直在查看時程表。"],["Rowan","Rowan 教授","英式",["library","library","cafe"],"#45604e","文法學院教授 · 時態與句構","If the clock had stopped before midnight, what would that imply?","如果時鐘在午夜前就停止了，那意味著什麼？","imply","suggest something without saying it directly","暗示","The sequence of events matters.","事件發生的順序很重要。","Precisely. Keep the timeline in mind.","正是如此，記住時間線。","May I examine the evidence?","我可以檢查證據嗎？","Certainly. Take your time.","當然，慢慢來。","I've been preparing a lesson on time.","我正在準備一堂有關時間的課。"],["Vale","Vale 教授","英式",["library","press","library"],"#505876","文法學院教授 · 文法與證據","We must distinguish what we know from what we merely assume.","我們必須區分已知事實與單純的假設。","distinguish","recognise a difference","區分","Let's examine the evidence.","我們來檢視證據。","An excellent starting point.","很好的起點。","What's the main assumption?","主要的假設是什麼？","That's exactly the right question.","這正是該問的問題。","I've been reviewing the evidence.","我一直在檢視證據。"],["Moss","Moss 教授","英式",["market","library","cafe"],"#6d5942","文法學院教授 · 假設語氣","Suppose the mixture were to change colour. What might that suggest?","假設混合物變色，那可能意味著什麼？","suppose","imagine that something is true","假設","It might indicate a reaction.","可能表示發生了反應。","A reasonable hypothesis.","合理的假設。","Could we test it?","我們可以測試嗎？","Indeed. Carefully, though.","當然，不過要小心。","I've been preparing a hypothetical experiment.","我正在準備一個假設實驗。"]];
for(const [n,zh,accent,schedule,color,relation] of EXTRA_CHARACTERS){P[n]={zh,accent,schedule,color};RELATION_BASE[n]=relation;}
const HOME_NAMES=['Draco','Harry','Ron','Hermione','Percy','Annabeth','Luke','Eddie','Freddy','Susie','Theodore','Cassian','Adrian','Lucian','Clarisse','Jason','Pansy','Fred','George','Riven'];
const HOME_LOCATIONS=HOME_NAMES.map(n=>{const r=RESIDENCES[n];return {id:'house-'+n,name:r?P[n].zh+' · '+r.zh:P[n].zh+' 的住處',en:r?r.name:n+"'s home",host:n,desc:r?r.style:'在預約或對方有空時拜訪，可以聊天、共讀或喝茶。'};});
LOCS.push(...HOME_LOCATIONS);
const line=(t,z)=>({t,z});
const opt=(t,z,r,rz,delta=1)=>({t,z,r,rz,delta});
const event=(id,n,t,z,word,en,zh,choices)=>({id,n,t,z,word,en,zh,choices});
const EVENTS=[
event('freddy-money','Freddy',"Before you say no, hear me out. There's a minor discrepancy in the accounts.","在妳拒絕之前先聽我說。帳目有一點點出入。",'discrepancy','a difference between things that should agree','不一致；差異',[
opt("Define 'minor'.","先定義一下什麼叫一點點。","Well, it depends on how fond you are of six figures.","嗯，這取決於妳對六位數金額有多大的接受度。",2),
opt("Have you told Eddie?","你告訴 Eddie 了嗎？","I was rather hoping you would do that.","我本來還挺希望妳替我說的。",1),
opt("I'm staying out of this.","我不打算介入。","A perfectly reasonable decision. A devastating one, but reasonable.","完全合理的決定。雖然對我很殘酷，但合理。",0)]),
event('eddie-warning','Eddie',"Whatever my brother tells you, don't agree to anything. He's being remarkably evasive.","不管我哥哥跟妳說什麼，都別答應。他今天特別閃爍其詞。",'evasive','avoiding a direct answer','閃爍其詞的',[
opt("Too late. What happened?","太遲了。怎麼回事？","Of course it is. Meet me at the café.","果然。來咖啡廳找我。",2),
opt("I'll let you handle it.","交給你處理吧。","A sensible approach. Thank you.","很明智的做法。謝謝。",1),
opt("He seemed perfectly innocent.","他看起來完全無辜。","That is precisely what concerns me.","這恰恰是我擔心的地方。",0)]),
event('draco-coffee','Draco',"Coffee? Unless you've got something considerably more important to do.","喝咖啡？除非妳有什麼重要得多的事情要做。",'considerably','to a large degree','相當程度地',[
opt("Are you asking me out, Malfoy?","你在約我嗎，馬爾福？","Must you make everything so dramatic, Windsor?","溫莎，妳非得把一切都搞得那麼戲劇化嗎？",2),
opt("Pick me up in ten minutes.","十分鐘後來接我。","Nine. Do try to be ready.","九分鐘。拜託妳準備好。",2),
opt("I'm having a quiet morning.","我想安靜地度過早晨。","Naturally. Enjoy the peace while it lasts.","當然。趁平靜還在，好好享受吧。",0)]),
event('percy-beach','Percy',"Wanna hit the beach? Annabeth says I need supervision, which is completely unfair.","想去海灘嗎？安娜貝絲說我需要有人監督，這太不公平了。",'supervision','watching and directing an activity','監督',[
opt("What kind of snacks are we talking about?","我們在說什麼零食？","Blue cookies. Obviously.","藍色餅乾啊，這還用問。",2),
opt("Is Annabeth coming too?","安娜貝絲也來嗎？","Yep. Apparently someone has to keep us alive.","對。顯然得有人確保我們活著。",1),
opt("Rain check?","改天可以嗎？","Sure! Just text me when you're free.","當然！有空傳訊息給我。",0)]),
event('hermione-library','Hermione',"I've found a rather intriguing discrepancy between the two articles. Fancy helping me investigate?","我發現兩篇文章之間有個相當耐人尋味的矛盾。想幫我調查嗎？",'intriguing','very interesting and mysterious','引人入勝的',[
opt("Let's compare the evidence first.","先比較證據吧。","Exactly. We shouldn't jump to conclusions.","正是如此。我們不該妄下定論。",2),
opt("Only if there is coffee.","有咖啡才行。","I'll make an exception this once.","這次我就破例。",1),
opt("Can we do it tomorrow?","可以明天再做嗎？","Of course. I'll keep the notes.","當然。我會留著筆記。",0)]),
event('ron-market','Ron',"Hypothetically, if someone bought twelve jars of jam by mistake, could they return them?","假設有人不小心買了十二罐果醬，他能退貨嗎？",'hypothetically','in an imagined situation','假設性地',[
opt("Someone being you, I assume?","我猜那個人是你吧？","That's an astonishingly specific assumption.","這真是個驚人地具體的猜測。",2),
opt("Have you got the receipt?","你有收據嗎？","Finally, someone practical!","終於有個務實的人了！",1),
opt("Start a jam business.","開一家果醬公司吧。","Brilliant. You're my business partner now.","太棒了。妳現在是我的商業夥伴。",2)]),
event('susie-press','Susie',"I've got a confidential document. I'd appreciate it if you kept this between us.","我有一份機密文件。如果妳能保密，我會很感激。",'confidential','intended to be kept secret','機密的',[
opt("Understood. What do you need?","明白。妳需要什麼？","A second pair of eyes. Nothing more, for now.","幫我再確認一次。暫時就這樣。",2),
opt("Does Eddie know?","Eddie 知道嗎？","He will, once I've verified the details.","等我確認細節後，他就會知道。",1),
opt("I'd rather not get involved.","我不太想介入。","Fair enough. I'll respect that.","合理。我尊重妳的決定。",0)]),
event('harry-cinema','Harry',"There's a late screening at the cinema. I thought we might go, if you're up for it.","電影院有晚場。我想如果妳有興趣，我們可以去。",'screening','a showing of a film','電影放映',[
opt("Sounds good. Save me a seat.","聽起來不錯。幫我留個位子。","Done. I'll bring the popcorn.","沒問題。我帶爆米花。",2),
opt("What are we watching?","我們要看什麼？","Something with fewer life-threatening situations, hopefully.","希望是個比較少危及生命情節的片子。",1),
opt("Maybe another night.","也許改天晚上吧。","No worries. Whenever you're free.","沒關係。妳有空再說。",0)]),
event('annabeth-plan','Annabeth',"The map is misleading. We should establish a route before we set off.","這張地圖會誤導人。我們應該先確定路線再出發。",'misleading','giving the wrong impression','容易誤導的',[
opt("Let's check the landmarks.","先確認地標吧。","Good idea. Evidence before assumptions.","好主意。先看證據，再做假設。",2),
opt("Percy probably has a shortcut.","波西大概知道捷徑。","That is exactly why we're making a plan.","這就是我們要先規劃的原因。",1),
opt("I'll follow your lead.","我跟著妳走。","All right. Stay close.","好。跟緊一點。",1)]),
event('luke-walk','Luke',"Hey, sweetheart. I've got a spare hour. Want to take a walk?","嘿，親愛的。我有一小時空檔。想散散步嗎？",'spare','available to use','多餘的；空閒的',[
opt("Only if you tell me what's new.","你得告訴我最近發生什麼事。","Deal. I've got a few stories for you.","成交。我有幾個故事想說給妳聽。",2),
opt("Let's get some fresh air.","我們去呼吸新鮮空氣吧。","That's exactly what I had in mind.","我正有此意。",1),
opt("Not today, but thanks.","今天先不要，但謝謝。","Anytime. See you later.","隨時都可以。晚點見。",0)]),
event('cafe-leak','Draco',"Well, this is absolutely delightful. An indoor waterfall was precisely what I wanted.","真是太美妙了。室內瀑布正是我一直想要的。（反諷）",'delightful','very pleasant or enjoyable','令人愉快的',[
opt("Is that sarcasm, or have you lost your mind?","你在反諷，還是終於瘋了？","Charming. At least you understand sarcasm.","真迷人。至少妳懂反諷。",2),
opt("Should we call someone?","我們該找人處理嗎？","Already did. Apparently it's not an emergency.","早就打了。顯然這不算緊急事件。",1),
opt("I'll get us another table.","我去找另一張桌子。","A rare moment of practical genius.","難得的務實天才時刻。",1)]),
event('press-revision','Eddie',"The headline is a little misleading. We need to distinguish evidence from speculation.","這標題有點誤導。我們需要區分證據和推測。",'speculation','ideas based on guesses rather than proof','推測',[
opt("I'll qualify the claim.","我會把說法加上限制條件。","Excellent. Accuracy matters more than drama.","很好。準確比戲劇效果重要。",2),
opt("Let's ask the editor for clarification.","問編輯確認一下吧。","Agreed. That would be prudent.","同意。那會比較審慎。",1),
opt("I'll leave it to the editor.","我交給編輯處理。","Fair enough. Don't publish it yet.","也合理。先別發布。",0)]),

event('draco-invite','Draco',"I've booked a table for two. Consider it a reward for tolerating my company.","我訂了雙人桌。就當作妳忍受我陪伴的獎勵吧。",'tolerate','to accept something difficult or annoying','忍受',[
opt("How very generous of you.","你真慷慨啊。","I know. Try not to look too impressed.","我知道。盡量別表現得太佩服。",2),
opt("I'd love to. What time?","我很樂意。幾點？","Seven. I'll see you at the cinema afterwards.","七點。之後電影院見。",2),
opt("Let's make it another day.","改天吧。","As you wish. The offer stands.","隨妳。邀約依然有效。",0)]),
event('freddy-follow','Freddy',"I've devised an entirely legitimate solution to our predicament. I need a second opinion.","我想出一個完全合法的辦法解決我們的困境。我需要第二個意見。",'predicament','a difficult or unpleasant situation','困境',[
opt("The word 'entirely' concerns me.","「完全」這個字令我擔心。","Your faith in me is truly inspiring.","妳對我的信任真令人振奮。",2),
opt("Show me the figures before you do anything.","做任何事之前先給我看數字。","Right. That's probably wise.","好。那大概比較明智。",2),
opt("Ask Susie first.","先問 Susie。","She has a rather alarming talent for saying no.","她有個令人驚恐的拒絕天賦。",1)]),
event('eddie-follow','Eddie',"I appreciate your discretion. Would you care to join me for lunch? No business, for once.","我很感謝妳的謹慎保密。願意一起吃午餐嗎？這次不談公事。",'discretion','care in what one says or does','謹慎；保密',[
opt("No business? Is that a promise?","不談公事？你保證嗎？","I'll do my utmost, which is probably all I can promise.","我會盡全力，大概也只能保證這個。",2),
opt("That sounds lovely.","聽起來很不錯。","Excellent. I'll arrange it.","很好。我來安排。",2),
opt("Perhaps another time.","也許改天。","Of course. No pressure.","當然，沒有壓力。",0)]),
event('percy-follow','Percy',"Okay, so there's a boardwalk festival tonight. You in?","好，今晚海濱步道有節慶活動。妳要來嗎？",'boardwalk','a wooden walkway near a beach','海濱木板步道',[
opt("Only if we get ice cream.","除非我們要吃冰淇淋。","Deal! I'll even share my fries.","成交！我甚至願意分妳薯條。",2),
opt("Let's invite everyone.","把大家都叫來吧。","Sweet. This is gonna be fun.","太棒了。一定很好玩。",2),
opt("I'm taking it easy tonight.","我今晚想放鬆一下。","Totally fair. Catch you later.","完全合理。晚點見。",0)]),
event('hermione-follow','Hermione',"I've put together a reading list. We could discuss the implications over tea, if you like.","我整理了一份閱讀清單。如果妳願意，我們可以邊喝茶邊討論其影響。",'implication','a possible effect or consequence','可能的影響；含意',[
opt("Let's start with the most controversial one.","從最具爭議的那篇開始。","Excellent. I've already annotated it.","很好，我已經做了註解。",2),
opt("Could we read one article at a time?","我們可以一次讀一篇嗎？","Absolutely. Quality over quantity.","當然。品質比數量重要。",2),
opt("I'll take a look later.","我晚點看看。","No problem. I'll save it for you.","沒問題，我會替妳留著。",1)])

];
for(const [n,zh,accent,schedule,color,relation,t,z,word,en,meaning,a,az,ar,arz,b,bz,br,brz] of EXTRA_CHARACTERS){EVENTS.push(event('daily-'+n.toLowerCase(),n,t,z,word,en,meaning,[opt(a,az,ar,arz,2),opt(b,bz,br,brz,1),opt("Maybe later.","晚點再說。","Of course. See you later.","當然，晚點見。",0)]));}
const DEEP_BRANCHES={"draco-coffee":[[["I'm just making sure you know how to ask properly.","我只是確認你知道怎麼好好邀請別人。","Fine. Lottie, would you care to have coffee with me? Satisfied?","好吧。Lottie，妳願意和我一起喝咖啡嗎？滿意了？","rapport","英式調侃：would you care to 是較正式、委婉的邀請。"],["Only when you make it so easy.","誰叫你這麼容易被逗。","I walked straight into that one, didn't I?","我這是自己送上門了，對吧？","rapport","walk into something = 無意間落入某個情境。"]],[["Make that fifteen. I'm not even dressed yet.","改十五分鐘吧，我連衣服都還沒換。","I'll wait. Try not to interpret that as a precedent.","我會等。別把這當成先例。","trust","make that ... = 修正剛才的數字或說法。"],["You know where the spare key is. Come in if I'm late.","你知道備用鑰匙在哪。如果我慢了就進來。","I'll knock first. Contrary to popular belief, I do possess manners.","我會先敲門。與普遍認知相反，我確實懂禮貌。","trust","contrary to popular belief = 與普遍認知相反。"]],[["It's not you. I just need a bit of time to myself.","不是你的問題。我只是需要一點獨處時間。","Understood. I'll leave you to it. Text me later if you feel like it.","明白。那我就不打擾了。想聊的話晚點傳訊息。","trust","leave someone to it = 讓某人自己處理／享受當下。"],["Bring me a takeaway if you're passing, though?","不過你路過的話可以幫我帶杯外帶嗎？","Naturally. The usual, I assume.","當然。老樣子，我猜。","familiarity","if you're passing = 如果你剛好經過。"]]],"freddy-money":[[["Freddy. Are we talking six figures before or after tax?","Freddy。我們說的是稅前還是稅後六位數？","That is a devastatingly relevant question. I haven't got that far.","那是個非常切中要害的問題。我還沒算到那一步。","rapport","before/after tax = 稅前／稅後。"],["Don't touch another penny until we've seen the records.","在看完紀錄之前，一分錢都別再動。","Right. A temporary moratorium on spending. I can do that. Probably.","好。暫停支出。我能做到。大概吧。","trust","moratorium = 暫時停止某項活動。"]],[["Tell him yourself. I'll sit next to you for moral support.","你自己說。我坐在旁邊給你精神支持。","Would it help if I rehearsed the speech first?","如果我先排練一下說詞，會有幫助嗎？","trust","moral support = 精神支持。"],["We need the actual bank statement, not your interpretation of it.","我們需要真正的銀行對帳單，不是你對它的解讀。","A rather unfortunate distinction, but fair.","這個區別對我相當不利，不過合理。","trust","interpretation = 對資訊的解讀。"]],[["I mean it. You can ask for advice, but I'm not covering for you.","我是認真的。你可以問意見，但我不會替你掩護。","Understood. Advice, not an alibi. That seems reasonable.","明白。建議，不是不在場證明。很合理。","trust","cover for someone = 替某人掩護。"],["I'll make you tea. That's as far as my involvement goes.","我幫你泡茶。我的參與就到這裡。","A surprisingly generous settlement.","意外慷慨的解決方案。","rapport","as far as ... goes = 就……而言／到……為止。"]]],"percy-beach":[[["Blue cookies are a compelling argument. What else have you got?","藍色餅乾很有說服力。還有什麼？","Fries, a completely questionable playlist, and excellent company.","薯條、一份相當可疑的歌單，以及超棒的同伴。","rapport","compelling argument = 有說服力的理由。"],["Save me some. I'm not letting you eat them all on the way.","幫我留一點。我可不讓你在路上吃光。","Princess, your faith in me is deeply moving.","Princess，妳對我的信任真令人感動。","familiarity","save someone some = 幫某人留一些。"]],[["Let's let her choose the spot before you improvise again.","在你又即興亂來前，先讓她選地點。","Hey, my improvisation has occasionally been successful.","嘿，我的即興發揮偶爾也是有用的。","rapport","occasionally = sometimes。"],["I'll text her. We can make an afternoon of it.","我傳訊息給她。我們可以玩一整個下午。","Sweet. I'll bring enough snacks for all three of us.","太好了。我帶夠我們三個吃的零食。","trust","make an afternoon of it = 安排一整個下午享受某活動。"]],[["I've got work to catch up on. Tomorrow might be better.","我有工作得補進度。明天可能比較好。","No problem. Don't overdo it, okay?","沒問題。別太勉強自己，好嗎？","trust","catch up on = 補做未完成的事。"],["I'll owe you a beach day, then.","那我欠你一次海灘日。","Deal. I'm putting that on the imaginary calendar.","成交。我把它記到想像中的行事曆。","rapport","owe someone something = 欠某人某事物。"]]],"hermione-library":[[["Let's separate the claims from the evidence before we draw a conclusion.","在下結論前，先區分主張與證據。","Exactly. The second author cites a report that doesn't actually support the claim.","完全正確。第二位作者引用的報告實際上不支持該主張。","trust","draw a conclusion = 得出結論。"],["I'll read the second article. You check the first source.","我讀第二篇文章，妳查第一個來源。","Perfect. We'll compare our notes afterwards.","太好了。之後再比對筆記。","rapport","compare notes = 交換、比對心得。"]],[["I'm serious. Academic misconduct is easier to investigate with caffeine.","我是認真的。有咖啡因比較容易調查學術不端。","Fine, but we're not getting distracted by the pastry counter.","好，但我們不能被糕點櫃分心。","rapport","academic misconduct = 學術不端。"],["I'll bring two coffees and my highlighter.","我帶兩杯咖啡和螢光筆。","That's practically the ideal research kit.","那基本上是理想的研究工具組。","familiarity","practically = almost / nearly。"]],[["Send me the titles so I can skim them tonight.","把標題傳給我，我今晚可以略讀。","I'll send both links and the original citation.","我會傳兩個連結和原始引用資料。","trust","skim = 快速略讀以掌握大意。"],["I need a break today. Can we meet after breakfast tomorrow?","今天需要休息。明天早餐後見可以嗎？","Absolutely. Rest is not a waste of time.","當然。休息不是浪費時間。","trust","a waste of time = 浪費時間。"]]],"harry-cinema":[[["And no stealing my popcorn halfway through the film.","還有不准電影播到一半偷吃我的爆米花。","I would never. Unless you bought the good kind.","我才不會。除非妳買的是好吃的那種。","rapport","halfway through = 進行到一半。"],["Can we take the long way home afterwards?","之後我們可以繞遠路回家嗎？","Of course, Cleo. We haven't done that in ages.","當然，Cleo。我們好久沒那樣了。","familiarity","in ages = for a very long time。"]],[["Something suspenseful, but preferably not a three-hour documentary.","有懸疑感的，但最好不是三小時的紀錄片。","I'll check the listings. That's a surprisingly specific request.","我查一下場次。這要求意外地具體。","rapport","preferably = ideally / if possible。"],["Honestly, I don't mind. You choose this time.","其實我不介意。這次你選。","All right. But no blaming me for the ending.","好。但結局不好不准怪我。","trust","mind = object to / be bothered by。"]],[["I'm exhausted, but I still want to go with you another day.","我累壞了，但改天還是想跟你去。","Then get some rest. The cinema isn't going anywhere.","那就好好休息。電影院又不會跑掉。","trust","isn't going anywhere = 不會消失，不用急。"],["Maybe we could watch something at home instead?","不然我們改成在家看點東西？","That sounds just as good to me.","對我來說那也一樣好。","familiarity","instead = 作為替代。"]]],"luke-walk":[[["Start with the bit you've been deliberately leaving out.","從你故意沒說的那段開始。","You really do know me too well, sweetheart.","妳真的太了解我了，親愛的。","familiarity","leave out = 省略。"],["Nothing serious, right? You'd tell me if it were.","沒什麼嚴重的事吧？有的話你會告訴我。","Of course. I wouldn't keep that from you.","當然。我不會瞞妳那種事。","trust","keep something from someone = 向某人隱瞞。"]],[["Somewhere quiet. I don't feel like dealing with a crowd.","找個安靜的地方。我不太想應付人群。","I know a spot. Just us and the sea breeze.","我知道一個地方。只有我們和海風。","trust","feel like + V-ing = 想要做……。"],["Race you to the beach?","比賽誰先到海灘？","Still competitive, I see. You're on.","看來還是這麼好勝。成交。","rapport","You're on = 接受挑戰。"]],[["I appreciate you asking, though. It means a lot.","不過我很感謝你來問我。這對我很重要。","Always, sweetheart. You don't need a reason to take a day off.","永遠都是，親愛的。休息一天不需要理由。","trust","mean a lot = 意義重大。"],["Can we do it tomorrow instead?","可以改明天嗎？","Sure. We'll work something out.","當然。我們會安排好。","trust","work something out = 想出安排／解決辦法。"]]]};
const GROUP_OPTIONS={
 plans:{t:"Anyone free later?",z:'晚點有人有空嗎？一起安排一下？'},
 joke:{t:"I have a feeling this is going to end badly.",z:'我有種預感，事情會以糟糕的方式收場。'},
 help:{t:"Guys, can you help me out with something?",z:'你們能幫我個忙嗎？'},
 chat:{t:"Right, what have I missed today?",z:'好啦，我今天錯過了什麼？'}
};
const groupLine=(t,z)=>({t,z});
const GROUP_REPLIES={
 Draco:{plans:groupLine("Depends. Are we inviting trouble again, Windsor?","看情況。溫莎，我們又要招惹麻煩了嗎？"),joke:groupLine("An astoundingly accurate prediction.","驚人地準確的預測。"),help:groupLine("Obviously. What have you done this time?","當然。妳這次又做了什麼？"),chat:groupLine("Nothing remotely sensible, I assure you.","我保證，沒什麼稱得上合理的事。")},
 Harry:{plans:groupLine("I'm free. How about the cinema?","我有空。去看電影怎樣？"),joke:groupLine("When has that ever stopped us?","我們什麼時候因此停下來過？"),help:groupLine("Of course, Cleo. What's up?","當然，Cleo。怎麼了？"),chat:groupLine("Ron has a story. You should probably sit down.","羅恩有個故事。妳最好先坐下。")},
 Ron:{plans:groupLine("As long as there's food, I'm in.","只要有吃的，我就加入。"),joke:groupLine("Brilliant. I'm bringing snacks.","太棒了。我會帶零食。"),help:groupLine("Count me in. Unless it's homework.","算我一個。除非是作業。"),chat:groupLine("You won't believe what happened at the market.","妳不會相信市集發生了什麼。")},
 Hermione:{plans:groupLine("Let's agree on a time and place first.","先確定時間和地點吧。"),joke:groupLine("Then perhaps we should reconsider our approach.","那也許我們應該重新考慮做法。"),help:groupLine("Certainly. What exactly do you need?","當然。妳具體需要什麼？"),chat:groupLine("I've found something rather interesting at the library.","我在圖書館發現了一件挺有趣的事。")},
 Percy:{plans:groupLine("I'm down! Beach and blue cookies?","我加入！海灘和藍色餅乾？"),joke:groupLine("Hey, that's practically our specialty.","嘿，那基本上是我們的專長。"),help:groupLine("Sure, Princess. What's the emergency?","當然，Princess。發生什麼急事？"),chat:groupLine("Nothing weird. Well, mostly nothing weird.","沒什麼怪事。嗯，大致上沒有。")},
 Annabeth:{plans:groupLine("Sounds good. I'll work out the route.","聽起來不錯。我來規劃路線。"),joke:groupLine("That's why we're making a plan before we leave.","所以我們出發前才要先做好計畫。"),help:groupLine("Tell me what you need and we'll figure it out.","告訴我妳需要什麼，我們一起想辦法。"),chat:groupLine("Percy and I have been arguing about directions.","我和波西一直在爭論方向。")},
 Luke:{plans:groupLine("I've got time, sweetheart. Where are we heading?","我有空，親愛的。我們要去哪？"),joke:groupLine("Let's try not to make it a disaster, shall we?","我們盡量別把事情搞成災難，好嗎？"),help:groupLine("Always. What's going on?","當然。怎麼回事？"),chat:groupLine("A quiet morning, for once. How about you?","難得安靜的早晨。妳呢？")},
 Eddie:{plans:groupLine("Certainly. I'll make arrangements if necessary.","當然。有需要我會安排。"),joke:groupLine("I'd appreciate a little less drama, for once.","難得一次，希望少一點戲劇性。"),help:groupLine("Naturally. Let's hear the details.","當然。先說說細節吧。"),chat:groupLine("Nothing that can't be handled over coffee.","沒什麼是喝杯咖啡不能處理的。")},
 Freddy:{plans:groupLine("Splendid! I've got an absolutely brilliant idea.","太棒了！我有個絕妙的點子。"),joke:groupLine("I take exception to that level of pessimism.","我對這種悲觀程度表示反對。"),help:groupLine("Absolutely. I am, on occasion, tremendously useful.","當然。我偶爾可是非常有用的。"),chat:groupLine("A minor administrative complication. Nothing serious.","一點行政上的小麻煩。沒什麼嚴重的。")},
 Susie:{plans:groupLine("Send me the details and I'll let you know.","把細節傳給我，我再跟妳說。"),joke:groupLine("Then let's not make it worse.","那就別讓事情更糟。"),help:groupLine("Sure. Keep it brief and tell me what happened.","可以。簡單告訴我發生什麼事。"),chat:groupLine("I've been sorting out a few things. All under control.","我一直在處理幾件事。一切都在掌握中。")}
};
for(const [n,zh,accent,schedule,color,relation,t,z,word,en,meaning,a,az,ar,arz,b,bz,br,brz,chat,chatz] of EXTRA_CHARACTERS){GROUP_REPLIES[n]={plans:groupLine("Let me check my schedule. I'll get back to you.","我看一下行程，晚點回覆妳。"),joke:groupLine("That sounds remarkably familiar.","聽起來異常熟悉。"),help:groupLine("Tell me what you need. I'll see what I can do.","告訴我妳需要什麼，我看看能做什麼。"),chat:groupLine(chat,chatz)};}
const PHONE_VOICES={"Draco":[["Fancy going out? I'll come and get you.","想出去嗎？我去接妳。"],["Honestly, Windsor. You're a menace.","說真的，溫莎。妳真會鬧。"],["What's happened, Lottie?","怎麼了，Lottie？"],["Better now. What are you up to?","現在好多了。妳在做什麼？"]],"Harry":[["Yeah, I'm free. Want me to come round?","有空。要我過去嗎？"],["You're as bad as Ron, you know.","妳知道嗎，妳跟羅恩一樣會鬧。"],["Course, Cleo. Everything alright?","當然，Cleo。一切都好嗎？"],["Not much, actually. How are you?","其實沒什麼。妳呢？"]],"Ron":[["Yeah, obviously. Is there food?","當然啊。有吃的嗎？"],["Oi! What did I do this time?","喂！我這次又幹嘛了？"],["Yeah? What's wrong? Need me over there?","嗯？怎麼了？要我過去嗎？"],["Bit bored. Fancy coming round?","有點無聊。要不要過來？"]],"Hermione":[["I can make time. Have you had lunch yet?","我可以挪時間。妳吃午飯了嗎？"],["Oh, honestly. What are you two up to now?","真是的。你們兩個又在搞什麼？"],["Of course. Tell me properly, from the beginning.","當然。從頭好好跟我說。"],["Just finished reading. How's your day been?","剛看完書。妳今天過得怎樣？"]],"Percy":[["I'm in. Where are we going, Princess?","我加入。要去哪，Princess？"],["wow. the betrayal.","哇。背叛啊。"],["Hey, you okay? Want me to come over?","嘿，妳還好嗎？要我過去嗎？"],["Pretty good! Missed you. What's up?","挺好的！想妳了。怎麼啦？"]],"Annabeth":[["Sure. Tell me where and when.","好。跟我說地點和時間。"],["If this involves Percy, I'm not surprised.","如果波西有份，我不意外。"],["Okay. Walk me through it.","好。一步一步跟我說。"],["Taking a break. What about you?","正在休息。妳呢？"]],"Luke":[["For you? Yeah. Where to, sweetheart?","妳的話？當然。去哪，sweetheart？"],["That's rich coming from you.","這話從妳嘴裡說出來可真有意思。"],["Hey. I'm here. Tell me what's going on.","嘿。我在。告訴我怎麼了。"],["Doing alright, sweetheart. You holding up okay?","挺好的，sweetheart。妳還好嗎？"]],"Eddie":[["I can make that work. Where?","我可以安排。去哪？"],["Please tell me Freddy isn't involved.","拜託告訴我 Freddy 沒有參與。"],["Of course. Tell me what you need.","當然。告訴我妳需要什麼。"],["Quiet enough, thankfully. And you?","還算清靜，謝天謝地。妳呢？"]],"Freddy":[["YES. Brilliant. Where are we going?","好！太棒了。去哪？"],["Now hang on. That's an outrageous allegation.","等等。這指控太離譜了。"],["Of course, absolutely. What is it? Is it serious?","當然、絕對。什麼事？嚴重嗎？"],["Right, so. You'll laugh. Actually, don't laugh.","好吧，是這樣。妳會笑的。不對，不准笑。"]],"Susie":[["Yeah, I can do later. Text me the time.","好，晚點可以。傳時間給我。"],["Go on then. What have you heard?","說吧。妳聽到什麼了？"],["Course. What's going on?","當然。怎麼了？"],["Busy, but nothing I can't handle. You alright?","忙，但都能處理。妳還好嗎？"]],"Theodore":[["For a bit, yes. Somewhere quiet?","有一點時間。找個安靜的地方？"],["Am I supposed to deny it?","我應該否認嗎？"],["Tell me.","說吧。"],["Quiet. Until now.","很安靜。直到現在。"]],"Cassian":[["Absolutely. I'll be ready in ten.","當然。我十分鐘就好。"],["You've got the wrong twin. Probably.","妳找錯雙胞胎了。大概吧。"],["Of course. Want me to come round?","當然。要我過去嗎？"],["Trying to get Theo to leave the house. Wish me luck.","正在試圖讓 Theo 出門。祝我好運。"]],"Adrian":[["Sure. Let me know when.","好。告訴我時間。"],["That's a rather unfair accusation.","這指控有點不公平。"],["Yeah. What's on your mind?","好啊。妳在想什麼？"],["Taking it easy today. How about you?","今天放鬆一下。妳呢？"]],"Lucian":[["Yeah. Just tell me when.","好。告訴我時間。"],["You're one to talk.","妳才沒資格說呢。"],["I'm listening, Chloe.","我在聽，克洛伊。"],["Fine. Where are you?","很好。妳在哪？"]],"Clarisse":[["Fine. Don't make me wait.","好。別讓我等。"],["Say that to my face.","有本事當面說。"],["Who's bothering you?","誰在煩妳？"],["Done training. You eaten yet?","練完了。妳吃了沒？"]],"Jason":[["Yeah! Let's grab lunch.","好啊！一起吃午餐。"],["Really, Chloe? I'm telling on you.","真的嗎，克洛伊？我要告狀喔。"],["Always. You need me to come over?","當然。需要我過去嗎？"],["Good! How's my big sister doing?","很好！我姊姊今天過得怎樣？"]],"Pansy":[["Yes. And don't make me wait in the rain.","好。別讓我在雨裡等。"],["Darling, I would never. Well, not without you.","親愛的，我才不會。好吧，除非妳也在。"],["What's wrong? Who are we annoyed with?","怎麼了？我們該對誰生氣？"],["Bored out of my mind. Entertain me.","快無聊死了。逗我開心。"]],"Fred":[["For you? Always. Bring your sense of adventure.","妳的話？隨時。帶上妳的冒險精神。"],["Slander. George, did you hear that?","誹謗。George，你聽到了嗎？"],["What's up, Cleo? Seriously, you alright?","怎麼了，Cleo？說真的，妳還好嗎？"],["Been terribly well-behaved. Suspicious, isn't it?","今天乖得不得了。很可疑吧？"]],"George":[["Count me in. I'll drag Fred along if you like.","算我一個。妳想的話我把 Fred 也拖來。"],["I'd like to point out I haven't confessed to anything.","我要聲明我還沒承認任何事。"],["Course. Just say the word, Cleo.","當然。妳開口就好，Cleo。"],["Still got both eyebrows. I'd call that a success.","兩條眉毛還在。我認為很成功。"]],"Riven":[["I should be free. Where were you thinking?","應該有空。妳想去哪？"],["I'll neither confirm nor deny that.","我不承認也不否認。"],["What do you need?","妳需要什麼？"],["All quiet here. How about you?","這裡很安靜。妳呢？"]]};
const voiceKeys=['plans','joke','help','chat'];
function phoneReply(n,k,s,group=false){const row=PHONE_VOICES[n]?.[voiceKeys.indexOf(k)];if(!row)return GROUP_REPLIES[n][k];const base=groupLine(row[0],row[1]);if(group){if(n==='Draco'&&k==='help')return groupLine("What's happened, Windsor?","怎麼了，溫莎？");if(n==='Luke'&&k==='chat')return groupLine("All good here. How's everyone doing?","我這邊都好。大家呢？");if(n==='Percy'&&k==='chat')return groupLine("Pretty good! What's everyone up to?","挺好的！大家在幹嘛？");}if(!group&&k==='chat'&&s.day%2===0&&n==='Draco')return groupLine("I've been wondering where you'd got to, Lottie.","我還在想妳跑哪去了，Lottie。");return base;}
const GROUP_CROSSTALK={
'Fred|George':["That's a very selective account of events, Fred.","Fred，你這敘述可真有選擇性。"],'George|Fred':["Details, Georgie. Mere details.","細節嘛，Georgie。小細節。"],'Freddy|Eddie':["Freddy. Before you go any further, no.","Freddy，在你繼續之前，答案是不。"],'Eddie|Freddy':["Oh, Edward, at least let me finish.","噢，Edward，至少讓我講完。"],'Percy|Annabeth':["Percy, please think before you agree to anything.","波西，答應任何事前拜託先想一下。"],'Ron|Hermione':["Ron, that's hardly the point.","羅恩，那根本不是重點。"],'Draco|Harry':["You could just ask her normally, you know.","你知道你可以正常問她的吧。"]};
const PRIVATE_TOPICS={
 catchup:{t:"Hey, how's your day going?",z:'嘿，今天過得怎麼樣？',k:'chat',trait:'familiarity'},
 help:{t:"Can I ask you something?",z:'可以聽聽你對一件事的看法嗎？',k:'help',trait:'trust'},
 tease:{t:"What have you been up to this time?",z:'我懷疑你又在惹麻煩了。',k:'joke',trait:'rapport'},
 plans:{t:"Are you free to hang out later?",z:'你晚點有空一起出去嗎？',k:'plans',trait:'rapport'}
};
const SOCIAL_BASE={Draco:[96,91,96],Harry:[94,94,92],Ron:[100,96,97],Hermione:[95,95,93],Percy:[92,92,94],Annabeth:[93,95,92],Luke:[98,97,96],Jason:[98,95,94]};
const relationshipStats=(s,n)=>{const base=SOCIAL_BASE[n]||(/^Rowan$|^Vale$|^Moss$/.test(n)?[70,80,65]:[82,82,80]);const d=s.social[n]||{};return Object.fromEntries(['familiarity','trust','rapport'].map((k,i)=>[k,Math.max(0,Math.min(100,base[i]+(Number(d[k])||0)))]));};
const GROUP=[['Freddy',"Does anyone here understand tax law?","這裡有人懂稅法嗎？"],['Hermione',"Why?","為什麼？"],['Eddie',"Oh, for God's sake.","噢，老天啊。"],['Ron',"This is going to be brilliant.","這下精彩了。"],['Draco',"Windsor, don't encourage him.","溫莎，別鼓勵他。"],['Percy',"Wait, what's tax law?","等等，稅法是什麼？"],['Annabeth',"Percy.","波西。"]];
const SHOP=[
['sofa','墨綠絲絨沙發','velvet Chesterfield sofa',90,'🛋','大件家具','客廳主位'],
['bed','英倫四柱木床','four-poster canopy bed',110,'🛏','大件家具','臥室床區'],
['desk','古典橡木書桌','antique writing desk',75,'🪑','大件家具','書房工作桌'],
['armchair','焦糖皮革單人椅','leather wingback chair',68,'🛋','大件家具','閱讀窗邊'],
['table','圓形雕花茶几','carved coffee table',55,'☕','大件家具','客廳茶几'],
['shelf','橡木書架','oak bookshelf',80,'📚','大件家具','主書牆'],
['rug','波斯編織地毯','Persian woven rug',45,'🧶','燈飾地毯','地板鋪設'],
['floorlamp','黃銅落地燈','brass arched floor lamp',48,'💡','燈飾地毯','閱讀暖光'],
['lamp','復古閱讀檯燈','reading table lamp',35,'🪔','燈飾地毯','書桌暖光'],
['mirror','雕花落地全身鏡','gilded standing mirror',58,'🪞','燈飾地毯','更衣試鏡'],
['plant','手工陶盆植栽','potted botanical plant',24,'🌿','擺飾茶點','窗台綠意'],
['tea','英式茶具組','English tea set',42,'🫖','擺飾茶點','下午茶角'],
['cake','三層英式下午茶','three-tier tea stand',32,'🧁','擺飾茶點','點心茶几'],
['mug','陶瓷馬克杯','ceramic mug',18,'☕','擺飾茶點','書桌日常'],
['poster','復古電影海報','framed cinema poster',48,'🎬','擺飾茶點','畫框牆'],
['coat','羊毛外套衣架','wool coat stand',65,'🧥','擺飾茶點','玄關衣帽'],
['cat','睡覺橘白小貓','sleeping tabby cat',60,'🐈','寵物與音樂','地毯暖伴'],
['owl','雪白貓頭鷹棲木','snowy owl on perch',72,'🦉','寵物與音樂','窗邊信使'],
['piano','古典立式鋼琴','mahogany upright piano',135,'🎹','寵物與音樂','音樂角落'],
['vinyl','復古黑膠唱片機','vintage turntable',95,'💿','寵物與音樂','邊桌音樂角']
];
// Hand-painted transparent WebP furniture sprites for Sims-style room decoration.
const FURN_VER='20261212-sims2';
const furnImg=id=>'./assets/furniture/'+id+'.webp?v='+FURN_VER;
const FURNITURE={
 sofa:{x:48,y:68,w:29,z:4},
 bed:{x:36,y:68,w:31,z:4},
 desk:{x:74,y:68,w:23,z:4},
 armchair:{x:24,y:73,w:18,z:5},
 table:{x:50,y:79,w:18,z:5},
 shelf:{x:82,y:54,w:20,z:3},
 rug:{x:50,y:81,w:38,z:1,flat:true},
 floorlamp:{x:16,y:62,w:11,z:4},
 lamp:{x:72,y:56,w:9,z:7},
 mirror:{x:89,y:60,w:12,z:4},
 plant:{x:16,y:74,w:11,z:5},
 tea:{x:50,y:73,w:9,z:8},
 cake:{x:50,y:73,w:10,z:8},
 mug:{x:61,y:59,w:6,z:8},
 poster:{x:50,y:31,w:14,z:2},
 coat:{x:90,y:64,w:12,z:4},
 cat:{x:44,y:82,w:11,z:7},
 owl:{x:61,y:44,w:10,z:6},
 piano:{x:76,y:62,w:21,z:4},
 vinyl:{x:24,y:74,w:11,z:6}
};
const STRUCTURAL_FURN=new Set(['bed','sofa','desk','shelf','piano','rug','table','armchair','floorlamp']);
const ROOM_LAYOUTS={
 studio:{cat:{x:52,y:82},owl:{x:62,y:42},vinyl:{x:25,y:75},cake:{x:61,y:56},tea:{x:61,y:56},mug:{x:59,y:57},lamp:{x:63,y:54},plant:{x:22,y:76},mirror:{x:91,y:64},coat:{x:11,y:68},poster:{x:45,y:32}},
 manor:{cat:{x:38,y:84},owl:{x:14,y:45},vinyl:{x:84,y:75},cake:{x:50,y:73},tea:{x:50,y:73},mug:{x:47,y:74},lamp:{x:83,y:63},plant:{x:88,y:74},mirror:{x:89,y:59},coat:{x:10,y:66},poster:{x:50,y:31}},
 study:{cat:{x:52,y:85},owl:{x:17,y:44},vinyl:{x:26,y:75},cake:{x:52,y:60},tea:{x:52,y:60},mug:{x:58,y:58},lamp:{x:45,y:58},plant:{x:20,y:74},mirror:{x:91,y:62},coat:{x:11,y:67},poster:{x:52,y:30}},
 breakfast:{cat:{x:45,y:84},owl:{x:74,y:42},vinyl:{x:86,y:72},cake:{x:48,y:54},tea:{x:44,y:54},mug:{x:54,y:55},lamp:{x:90,y:56},plant:{x:16,y:74},mirror:{x:10,y:56},coat:{x:18,y:64},poster:{x:48,y:34}},
 conservatory:{rug:{x:50,y:81},sofa:{x:50,y:68},table:{x:50,y:78},tea:{x:50,y:72},cake:{x:54,y:72},armchair:{x:27,y:74},floorlamp:{x:18,y:64},plant:{x:78,y:73},cat:{x:37,y:83},owl:{x:72,y:46},vinyl:{x:82,y:75},desk:{x:75,y:69},shelf:{x:84,y:55},piano:{x:24,y:65}},
 loft:{rug:{x:52,y:82},bed:{x:34,y:69},sofa:{x:56,y:70},table:{x:54,y:80},desk:{x:77,y:70},shelf:{x:85,y:56},armchair:{x:26,y:76},floorlamp:{x:18,y:66},lamp:{x:74,y:58},plant:{x:66,y:68},cat:{x:46,y:84},owl:{x:60,y:44},vinyl:{x:22,y:78},piano:{x:78,y:64}}
};
const activeRoomMap=s=>{
 const theme=ROOM_THEMES[s.roomTheme]?s.roomTheme:'studio';
 const byRoom=s.roomDecor&&typeof s.roomDecor==='object'?s.roomDecor:{};
 if(byRoom[theme]&&typeof byRoom[theme]==='object')return byRoom[theme];
 return theme==='studio'&&s.decor&&typeof s.decor==='object'?s.decor:{};
};
// Keep each room's undo stack independent, including pre-existing studio layouts.
function rememberRoomLayout(s,theme){
 const history=Array.isArray(s.roomDecorUndo[theme])?s.roomDecorUndo[theme]:[];
 const snapshot=Object.fromEntries(Object.entries(activeRoomMap(s)).filter(([id,p])=>Object.hasOwn(FURNITURE,id)&&p&&typeof p==='object').map(([id,p])=>[id,{...p}]));
 s.roomDecorUndo={...s.roomDecorUndo,[theme]:[...history,snapshot].slice(-10)};
}
const starterRooms = {
 studio:['bed','rug','lamp'], manor:['sofa','table','rug'], conservatory:['plant','table','armchair'],
 loft:['desk','shelf','lamp'], study:['desk','shelf','armchair'], breakfast:['table','plant']
};
const starterItems = [...new Set(Object.values(starterRooms).flat())];
const decorPosition=(s,id)=>{
 const themeKey=ROOM_THEMES[s.roomTheme]?s.roomTheme:'studio';
 const theme=ROOM_THEMES[themeKey];
 const f=FURNITURE[id],preset=ROOM_LAYOUTS[themeKey]?.[id]||{},p=activeRoomMap(s)[id]||{};
 const hasCustom=Object.keys(p).length>0;
 const defaultHidden=theme.furnished
  ? (STRUCTURAL_FURN.has(id) || starterItems.includes(id))
  : ((starterItems.includes(id) && !(starterRooms[themeKey]||[]).includes(id)) || (themeKey==='conservatory'&&id==='bed'));
 const scale=Number.isFinite(p.scale)?Math.max(0.55,Math.min(1.6,p.scale)):1;
 const z=Number.isFinite(p.z)?Math.max(1,Math.min(12,Math.round(p.z))):(f.z||4);
 const x=Number.isFinite(p.x)?Math.max(6,Math.min(94,p.x)):(preset.x??f.x);
 const y=Number.isFinite(p.y)?Math.max(10,Math.min(90,p.y)):(preset.y??f.y);
 const hidden=typeof p.hidden==='boolean'?p.hidden:(hasCustom?false:defaultHidden);
 return {x,y,scale,z,flip:p.flip===true,hidden};
};
function furnitureLayer(s,selectedId=''){
 return SHOP.filter(x=>s.items.includes(x[0])&&!decorPosition(s,x[0]).hidden).map(([id,zh])=>{
  const f=FURNITURE[id],p=decorPosition(s,id),active=selectedId===id,w=(f.w*p.scale).toFixed(1);
  const tr='translate(-50%,-50%)'+(p.flip?' scaleX(-1)':'')+(f.flat?' scaleY(0.44)':'');
  const ySort=f.flat?1:(p.z*2+Math.round(p.y/20));
  return '<button type="button" class="room-furniture-layer'+(f.flat?' room-furn-flat':'')+(id==='poster'?' room-furn-wall':'')+(active?' editing-active':'')+'" data-island-action="decor-select" data-island-value="'+id+'" title="'+e(zh)+' · 點選調整位置" aria-label="'+e(zh)+' · 點選調整位置" style="left:'+p.x+'%;top:'+p.y+'%;width:'+w+'%;z-index:'+(active?40:ySort)+';transform:'+tr+'"><img src="'+furnImg(id)+'" alt="'+e(zh)+'" width="380" height="380" decoding="async" draggable="false"></button>';
 }).join('');
}
const ROOM_THEMES={
 studio:{name:'🛏 溫莎主臥室',en:'Windsor Sage Bedroom',furnished:true,img:'./assets/rooms/windsor-bedroom-furnished.webp?v=20261212-v80',desc:'100% 純手繪水彩主臥室：四柱床、石砌壁爐、海景拱窗、波斯地毯與睡覺小貓融為一體，也可隨心再添購桌飾與小物！',spots:{sleep:[38,63],novels:[82,42],listening:[20,44],diary:[61,60],review:[74,72]}},
 manor:{name:'🛋 溫莎雙窗客廳',en:'Windsor Green Salon',furnished:true,img:'./assets/rooms/windsor-salon-furnished.webp?v=20261212-v78',desc:'精裝水彩客廳：墨綠絲絨沙發、雕花茶几、英式茶具、古典鋼琴與雙拱窗日光，與朋友住宅同級精緻度！',spots:{sleep:[16,56],novels:[24,34],diary:[49,60],listening:[76,36],review:[83,58]}},
 study:{name:'📚 象牙私人書房',en:'Windsor Ivory Study',furnished:true,img:'./assets/rooms/windsor-study-furnished.webp?v=20261212-v78',desc:'精裝水彩書房（沒有床！）：雙座橡木書牆、古典寫字桌、閱讀檯燈與窗邊綠植，專心讀書寫筆記。',spots:{novels:[34,42],diary:[52,62],review:[69,44],listening:[82,56],sleep:[18,46]}},
 breakfast:{name:'☕ 溫莎晨光餐廳',en:'Windsor Breakfast Room',furnished:true,img:'./assets/rooms/windsor-breakfast-room.webp?v=20261212-v78',desc:'精裝英式晨光餐廳：木桌吐司茶壺、窗邊軟墊座與青花瓷餐櫃，清晨喝茶複習最療癒！',spots:{review:[48,54],listening:[74,48],diary:[24,58],novels:[37,32],sleep:[84,62]}},
 conservatory:{name:'🌿 陽光溫室花房',en:'Sunlit Conservatory',furnished:false,img:'./assets/rooms/windsor-conservatory.webp?v=20261212-sims2',desc:'自由佈置空房：維多利亞玻璃花房與玫瑰庭園，隨妳自由擺放下午茶桌椅、沙發與小貓！',spots:{sleep:[16,54],novels:[24,38],diary:[50,62],listening:[74,40],review:[84,60]}},
 loft:{name:'🪵 英倫暖木閣樓',en:'Attic Study Loft',furnished:false,img:'./assets/rooms/windsor-attic-loft.webp?v=20261212-sims2',desc:'自由佈置空房：斜屋頂木橫樑、天窗陽光與紅磚壁爐，打造妳專屬的英倫閣樓小窩！',spots:{sleep:[24,62],novels:[82,44],diary:[52,60],listening:[68,38],review:[78,72]}}
};

// 5-day continuous playable mini-episodes where NPCs remember yesterday's choice and award £ cash for Windsor House furniture!
const DAILY_EPISODES=[
 {day:1,id:'ep-d1',title:'Freddy’s Suspicious Lease',zh:'第一集：Freddy 的神秘租約',cast:'Eddie',pay:45,words:['disclose','legitimate','suspicious','clause'],
  opening:"Eddie slides a twelve-page lease across the café table. 'Freddy tried to sublet the back room to a company that refuses to disclose its owner.'",
  openingZh:'Eddie 把一份十二頁的租約推過咖啡桌：「Freddy 差點把後面的房間轉租給一間拒絕透露老闆身分的公司。」',
  recall:null,
  steps:[
   {q:"What should Chloe advise Eddie to check first?",zh:'克洛伊應該建議 Eddie 先檢查什麼？',opts:[
    {t:"Ask them to disclose the beneficiary and verify if the company is legitimate.",z:'要求對方揭露受益人，並核實公司是否合法。',r:"Eddie nods with relief. 'Sensible as always, Chloe. If they won't disclose basic details, we walk away.'",rz:'Eddie 鬆了口氣點頭：「一如既往地冷靜，克洛伊。如果連基本資料都不肯揭露，我們直接作罷。」',tag:'strict'},
    {t:"Read the termination clause carefully before signing anything suspicious.",z:'簽署任何可疑文件前，先仔細檢查解約條款。',r:"Eddie points to page nine. 'Look at that clause—cancelling costs five thousand pounds. Good catch!'",rz:'Eddie 指著第九頁：「看這條解約條款——取消要賠五千英鎊。抓得太準了！」',tag:'clause'}
   ]},
   {q:"Freddy insists 'John seemed awfully friendly!' How do you reply?",zh:'Freddy 堅持「John 看起來超親切的！」，你怎麼回？',opts:[
    {t:"Being friendly doesn't make a contract legitimate, Freddy.",z:'親切不代表合約就合法，Freddy。',r:"Freddy blinks. 'Well, when you put it like that, it does sound rather suspicious.'",rz:'Freddy 眨了眨眼：「呃，被妳這麼一說，聽起來確實挺可疑的。」'},
    {t:"Let's postpone the meeting until Susie checks every clause.",z:'等 Susie 檢查完每條條款前，先把會議延後吧。',r:"Eddie grins. 'Postponing indefinitely sounds even better. Coffee is on me tomorrow.'",rz:'Eddie 笑了：「無限期延後聽起來更棒。明天咖啡我請客。」'}
   ]}
  ],
  cliffhanger:'明日預告（Day 2）：Hermione 在圖書館發現一本古籍少了一頁，而且最後一位借書人的名字有點眼熟…'
 },
 {day:2,id:'ep-d2',title:'The Missing Manuscript Page',zh:'第二集：失蹤的手稿頁',cast:'Hermione',pay:45,words:['verify','discrepancy','reluctant','coherent'],
  opening:"Hermione holds up two library logs. 'There is a glaring discrepancy between the digital checkout record and the handwritten ledger.'",
  openingZh:'Hermione 舉起兩份圖書館紀錄：「電子借閱紀錄和手寫帳冊之間有明顯不一致。」',
  recall:{prev:'ep-d1',strict:"'By the way, Eddie told me you stopped Freddy's shady lease yesterday by demanding full disclosure—brilliant move!'",clause:"'By the way, Eddie said you caught that hidden £5,000 clause in Freddy's lease yesterday—sharp eye!'"},
  steps:[
   {q:"Draco looks reluctant to show his bag. How should Chloe handle it?",zh:'Draco 看起來不太願意打開書包，克洛伊該怎麼處理？',opts:[
    {t:"Let's verify the timestamps first so nobody feels unfairly accused.",z:'我們先核實時間戳記，這樣才不會冤枉任何人。',r:"Hermione smiles. 'Exactly. Evidence before accusations. Look—the time was edited ten minutes ago.'",rz:'Hermione 笑了：「沒錯，先看證據再下結論。你看——時間是十分鐘前被改過的。」',tag:'fair'},
    {t:"Ask Draco directly why there is a discrepancy in his checkout slip.",z:'直接問 Draco 為什麼他的借書單上有出入。',r:"Draco raises an eyebrow. 'Finally someone asks coherently. Theo borrowed my card this morning.'",rz:'Draco 挑起眉：「終於有人邏輯清楚地發問了。今天早上是 Theo 借了我的卡。」',tag:'direct'}
   ]},
   {q:"Theo confesses he borrowed the page to sketch a map. What's the best wrap-up?",zh:'Theo 坦承是借去臨摹地圖，該怎麼收尾？',opts:[
    {t:"Return the page intact and we'll keep the explanation coherent for the librarian.",z:'把書頁完好歸還，我們會幫你向館員交代清楚。',r:"Hermione sighs fondly. 'Thank you, Chloe. Next time, Theo, just ask for a photocopy!'",rz:'Hermione 無奈地笑了：「謝謝妳，克洛伊。Theo，下次直接影印就好！」'},
    {t:"You owe everyone scones at the café tomorrow as compensation.",z:'明天在咖啡廳請大家吃司康當作補償吧。',r:"Draco smirks. 'Acceptable compensation. I expect clotted cream.'",rz:'Draco 嘴角上揚：「可以接受的補償。我要配凝脂奶油。」'}
   ]}
  ],
  cliffhanger:'明日預告（Day 3）：Percy 在海灘籌備夏日活動，但送貨箱打開居然是四十條印錯名字的毛巾…'
 },
 {day:3,id:'ep-d3',title:'Percy’s Boardwalk Disaster',zh:'第三集：波西的海灘大災難',cast:'Percy',pay:45,words:['allocate','postpone','complimentary','compromise'],
  opening:"Percy stares at forty bright-orange towels printed with 'Camp Half-Bread'. 'Okay, Princess, before Annabeth sees this—do we postpone the event?'",
  openingZh:'Percy 盯著四十條印成「半麵包營」的橘色毛巾：「好吧，Princess，在 Annabeth 看到之前——我們要把活動延期嗎？」',
  recall:{prev:'ep-d2',fair:"'Hey! Hermione told me you solved the library mystery fairly without blaming Draco—can you work that magic here too?'",direct:"'Hey! Draco told me you interrogated everyone at the library like a detective—please go easy on me!'"},
  steps:[
   {q:"How can Chloe turn the misprinted towels into a win?",zh:'克洛伊要怎麼把印錯的毛巾化危機為轉機？',opts:[
    {t:"Give them out as complimentary limited-edition souvenirs with free snacks!",z:'把毛巾當成免費限量紀念品發送，再配點小點心！',r:"Percy lights up. 'Complimentary collector's towels! Annabeth can't even be mad if everyone loves them!'",rz:'Percy 眼睛一亮：「免費限量收藏毛巾！只要大家都喜歡，Annabeth 就不會生氣！」',tag:'creative'},
    {t:"Let's allocate a small budget for stickers to cover the typo before opening.",z:'我們先撥出一點預算買貼紙，開場前把錯字蓋掉吧。',r:"Annabeth walks over approvingly. 'Smart resource allocation, Chloe. Way better than postponing.'",rz:'Annabeth 走過來點頭稱讚：「很聰明的資源分配，克洛伊。比延期好多了。」',tag:'plan'}
   ]},
   {q:"The vendor offers a 50% refund or free replacement next week. Choose a compromise:",zh:'廠商提出退一半費用或下週免費補印，選個折衷方案：',opts:[
    {t:"Take the partial refund now so we can allocate funds to Windsor House decor!",z:'現在先拿部分退款，多的預算拿去佈置溫莎小屋！',r:"Percy high-fives you. 'Best compromise ever. Your house is going to look like a palace.'",rz:'Percy 跟妳擊掌：「史上最棒的折衷。妳家一定會美得像皇宮。」'},
    {t:"Ask for complimentary express shipping on the replacement batch.",z:'要求補印那批享有免費快遞配送。',r:"Annabeth grins. 'Spoken like a true negotiator. That saves our weekend.'",rz:'Annabeth 笑了：「說得像專業談判家。這下我們的週末得救了。」'}
   ]}
  ],
  cliffhanger:'明日預告（Day 4）：Susie 邀請妳參加一場「英式反諷與優雅委婉語」下午茶考驗…'
 },
 {day:4,id:'ep-d4',title:'Susie’s Afternoon Tea Test',zh:'第四集：Susie 的英式下午茶考驗',cast:'Susie',pay:45,words:['peculiar','understatement','knackered','sorted'],
  opening:"Susie pours Earl Grey while Freddy drops a scone into the teapot. 'Well,' Susie says smoothly, 'that was a minor setback.'",
  openingZh:'Susie 正在倒伯爵茶，Freddy 卻把司康掉進茶壺裡。Susie 淡定地說：「嗯，真是個小小的波折。」',
  recall:{prev:'ep-d3',creative:"'I heard you turned Percy's Camp Half-Bread towels into a roaring success yesterday—pure British improvisation.'",plan:"'I heard you rescued Percy's beach event with ruthless budget allocation yesterday—impressive work.'"},
  steps:[
   {q:"Susie calls a tea-soaked scone 'a minor setback'. What's the sharpest British reply?",zh:'Susie 把掉進茶壺的司康稱為「小波折」，最道地的英式接話是？',opts:[
    {t:"A classic understatement, Susie—though the tea does look rather peculiar now.",z:'經典的輕描淡寫，Susie——不過這壺茶現在看起來確實挺奇妙的。',r:"Susie laughs softly. 'Spot on, darling. You read understatement better than half of Mayfair.'",rz:'Susie 輕笑：「正中紅心，親愛的。妳懂英式輕描淡寫的程度勝過半個梅費爾區。」',tag:'wit'},
    {t:"Don't worry, I've got a fresh pot sorted—Freddy looks absolutely knackered anyway.",z:'別擔心，我已經備好一壺新茶了——反正 Freddy 看起來也累壞了。',r:"Susie raises her teacup. 'Sorted already? Efficient and merciful. I like your style.'",rz:'Susie 舉起茶杯：「已經搞定了？既有效率又仁慈，我喜歡妳的風格。」',tag:'host'}
   ]},
   {q:"Susie asks what theme you want for tomorrow's Windsor House gathering:",zh:'Susie 問明天溫莎小屋聚會想走什麼風格：',opts:[
    {t:"A cozy conservatory tea party with scones, records, and no contracts allowed.",z:'溫馨的溫室花房茶會，配司康、黑膠唱片，嚴禁出現合約。',r:"Susie smiles. 'No contracts—Eddie will weep with joy. Count us all in.'",rz:'Susie 微笑：「不准帶合約——Eddie 會感動到哭的。算我們全體一份。」'},
    {t:"A warm candlelit study night with books, piano music, and good conversation.",z:'暖光書房之夜，配好書、鋼琴聲和輕鬆聊天。',r:"Susie nods. 'Elegant and intimate. I'll bring a bottle of vintage sparkling cider.'",rz:'Susie 點頭：「優雅又自在。我會帶一瓶年份氣泡蘋果酒。」'}
   ]}
  ],
  cliffhanger:'明日預告（Day 5 大結局）：全島朋友帶著禮物來到妳親手佈置的溫莎小屋作客！'
 },
 {day:5,id:'ep-d5',title:'Windsor House Open Night',zh:'第五集：溫莎小屋星夜派對',cast:'Draco',pay:80,words:['substantial','hospitality','genuine','impeccable'],
  opening:"Draco steps inside Windsor House, scanning your furniture arrangement. 'I must admit, Lottie, your taste has undergone a substantial upgrade.'",
  openingZh:'Draco 走進溫莎小屋，環顧妳擺設好的家具：「我得承認，Lottie，妳的品味有了相當顯著的升級。」',
  recall:{prev:'ep-d4',wit:"'Susie told me you matched her British understatement word for word yesterday. I'm almost impressed.'",host:"'Susie mentioned you sorted the entire tea disaster without blinking yesterday. Impeccable hospitality.'"},
  steps:[
   {q:"Harry, Hermione, Percy and Eddie arrive together. How do you welcome everyone?",zh:'Harry、Hermione、Percy 和 Eddie 一起抵達，你怎麼招呼大家？',opts:[
    {t:"Make yourselves at home! Thank you all for a genuinely unforgettable week.",z:'把這裡當自己家！謝謝大家給我這麼難忘的一週。',r:"Everyone raises their mugs. Draco smirks: 'Impeccable hospitality. Even the tea is drinkable.'",rz:'大家舉起馬克杯。Draco 嘴角上揚：「無可挑剔的款待，連茶都很順口。」',tag:'warm'},
    {t:"Admire the furniture first—I earned every pound of this decor from English quests!",z:'先欣賞一下家具——這每英鎊都是我靠解英文任務賺來的！',r:"Percy cheers: 'That explains the velvet sofa! Here's £80 from all of us for your next room!'",rz:'Percy 歡呼：「難怪有絲絨沙發！這是大家合送的 £80，讓妳佈置下一間房！」',tag:'proud'}
   ]},
   {q:"Before the night ends, what's Chloe's promise for next week on English Island?",zh:'派對結束前，克洛伊對英語島下一週的期許是？',opts:[
    {t:"Keep exploring new stories, mastering new words, and decorating every room.",z:'繼續探索新故事、收服新單字，把每個房間都佈置得漂漂亮亮！',r:"Hermione smiles warmly. 'With that momentum, your progress will be truly substantial.'",rz:'Hermione 溫暖地笑著：「保持這股節奏，妳的進步一定會非常顯著。」'},
    {t:"More adventures with the squad—and maybe teaching Freddy basic contract law.",z:'和大家一起更多冒險——順便教一下 Freddy 基礎合約法。',r:"Eddie laughs out loud. 'Now that would be a genuine miracle. Goodnight, Chloe.'",rz:'Eddie 大笑：「那可真是個貨真價實的奇蹟。晚安，克洛伊。」'}
   ]}
  ],
  cliffhanger:'本週主線完成！你獲得 £80 豪華裝潢獎金，快去溫莎小屋挑選新房間底圖與新家具吧！'
 }
];
const WORK={cafe:{pay:18,q:"A customer asks, 'Could I have a complimentary refill?' What do they mean?",zh:'客人詢問 complimentary refill，是什麼意思？',opts:['A free refill','A smaller cup','A different drink'],z:['免費續杯','較小的杯子','另一種飲料'],a:0,why:'complimentary = free of charge（免費贈送的）。'},press:{pay:32,q:"The witness claims the report is inaccurate. Which headline is most responsible?",zh:'證人聲稱報告不準確。哪個標題最負責任？',opts:['Report is definitely false','Witness disputes report accuracy','Everyone lied'],z:['報告肯定是假的','證人對報告準確性提出異議','所有人都在說謊'],a:1,why:'dispute = question or challenge；將說法歸於證人，不把未證實指控當事實。'}};
const CAREER_ROLES={cafe:{name:'Copper Kettle · 咖啡廳',role:'Barista',pay:18},press:{name:'Island Gazette · 報社',role:'Editorial Assistant',pay:32},library:{name:'Reading Room · 圖書館',role:'Library Assistant',pay:24},market:{name:'Market Street · 市集',role:'Shop Assistant',pay:22}};
const task=(q,zh,opts,z,a,why)=>({q,zh,opts,z,a,why});
const CAREER_TASKS={
 cafe:[WORK.cafe,task("A customer says, 'I'm afraid my order hasn't arrived yet.' What is the best response?",'客人說餐點還沒送到。最合適的回應？',["I'll check on that for you straightaway.","You should have ordered earlier.","It isn't my problem."],['我馬上幫您確認。','您應該早點點餐。','這不是我的問題。'],0,'straightaway = immediately；用禮貌方式承諾處理。'),task("Two drinks cost £4.50 each. The customer pays £10. What should you say?",'兩杯飲料各 £4.50，客人付 £10。該怎麼說？',["Here's £2 change.","Here's your £1 change.","That's £10 extra."],['找您 £2。','找您 £1。','還要多付 £10。'],1,'change 是找零；£10 − £9 = £1。'),task("A colleague asks whether the milk is still in stock.",'同事詢問牛奶是否還有庫存。',["It's on the house.","We're running low, but there's one carton left.","It's been refunded."],['店家請客。','快用完了，不過還有一盒。','已退款。'],1,'run low on = nearly run out of；描述庫存不足。')],
 press:[WORK.press,task("Source A says the council approved the proposal on Monday. Source B says a vote is scheduled for Friday. What needs checking?",'來源 A 說週一已批准提案；B 說週五才投票。需要核對什麼？',["The sequence and dates of the decisions.","The journalist's favourite colour.","The font size of the headline."],['決策發生的順序及日期。','記者最喜歡的顏色。','標題字體大小。'],0,'sequence = order of events；跨來源比對時間。'),task("Rewrite: The company said revenue may decline. Which version preserves the claim?",'改寫：公司稱營收可能下降。哪句保留原意？',["Revenue has collapsed.","The company expects a possible fall in revenue.","Revenue is guaranteed to rise."],['營收已崩跌。','公司預期營收可能下滑。','營收保證上升。'],1,'may = possible；不能把不確定性改成既定事實。'),task("The editor asks you to verify the figures before publication.",'編輯請你在刊登前 verify 數字。',["Invent more convincing figures.","Remove all numbers.","Check the figures against the original source."],['編造更有說服力的數字。','刪掉所有數字。','與原始來源核對數字。'],2,'verify = confirm accuracy；核實。')],
 library:[task("A reader asks to renew a book that is due tomorrow.",'讀者想續借明天到期的書。',["Extend the borrowing period.","Buy a new copy.","Return it immediately."],['延長借閱期限。','買一本新的。','立刻歸還。'],0,'renew = extend the validity or period；續借。'),task("The catalogue says the book is available, but the shelf is empty.",'目錄顯示可借閱，但架上沒有書。',["Tell the reader it definitely never existed.","Check whether it has been misplaced.","Delete the catalogue entry."],['告訴讀者這本書從未存在。','確認是否放錯位置。','刪除目錄紀錄。'],1,'misplace = put in the wrong place；放錯地方。'),task("Which notice means books cannot be taken outside?",'哪則公告表示書不能帶出館外？',["Available for loan.","Reference only.","New arrivals."],['可外借。','僅供館內參考。','新到館藏。'],1,'reference only = for consultation, not for borrowing。'),task("A visitor needs access to reliable academic sources. What would you recommend?",'訪客需要可靠學術資料。你會建議？',["Random anonymous comments.","The academic database and peer-reviewed journals.","Unverified advertisements."],['匿名留言。','學術資料庫與同儕審查期刊。','未核實的廣告。'],1,'peer-reviewed = evaluated by specialists；同儕審查。')],
 market:[task("A shopper asks whether an item is refundable.",'顧客詢問商品是否 refundable。',["Whether they can get their money back.","Whether it is fragile.","Whether it is in stock."],['是否能退款。','是否易碎。','是否有庫存。'],0,'refundable = eligible for a refund；可退款的。'),task("A delivery has been delayed. What should you tell the customer?",'配送延誤。應該怎麼告知客人？',["It has definitely arrived.","I'm sorry for the delay. I'll check the estimated arrival time.","Don't ask me."],['一定已經送到了。','抱歉延誤，我會確認預計抵達時間。','別問我。'],1,'estimated = approximate；預估的。'),task("A £40 item has a 25% discount. What is the final price?",'£40 的商品打七五折，最後多少錢？',["£10","£30","£50"],['£10','£30','£50'],1,'discount = reduction in price；£40 × 75% = £30。'),task("A customer wants a receipt for their purchase.",'客人想要購物 receipt。',["Proof of payment.","A new price tag.","A delivery vehicle."],['付款證明。','新標價。','配送車輛。'],0,'receipt = proof that payment was made；收據。')]
};
function careerProgress(s,place){const days=Object.entries(s.jobs).filter(([k,v])=>k.endsWith(':'+place)&&v?.done).length;return {days,rank:days>=10?'Senior':days>=4?'Experienced':days>=1?'Junior':'Trainee',bonus:days>=10?8:days>=4?4:0};}
function shiftTasks(s,place){const list=CAREER_TASKS[place];if(!list)return [];const start=(s.day-1)%list.length;return [0,1,2].map(i=>list[(start+i)%list.length]);}
export function islandState(log=studioLog()){
 const saved=log[KEY]||{},shared=sharedPurse(saved);
 const zone=Object.hasOwn(zones,saved.zone)?saved.zone:'Asia/Taipei';
 const s={...saved};
 const baseDay=Math.max(1,Math.floor(Number(saved.day)||1));
 s.day=baseDay;
 if(zone!=='manual'){
  const live=localTime(zone);
  const elapsed=Number.isInteger(s.zoneDate)?Math.max(0,live.date-s.zoneDate):0;
  if(elapsed){
   s.inbox={...s.inbox};
   for(let day=baseDay;day<baseDay+elapsed;day++){
    for(const {ev,minute} of currentEvents({...s,day})){
     s.inbox[day+':'+ev.id]??={day,minute,id:ev.id};
    }
   }
   s.day=baseDay+elapsed;
  }
  s.zoneDate=live.date;
  s.minute=live.minute;
 }
 const minute=Number.isInteger(s.minute)&&s.minute>=0&&s.minute<1440?s.minute:([540,840,1140][Math.max(0,Math.min(2,Number(s.slot)||0))]??START);const mappedTheme=s.roomTheme==='cottage'?'study':s.roomTheme;return projectSharedMemories({zone,zoneDate:s.zoneDate,manualTime:s.manualTime,day:Math.max(1,Math.floor(Number(s.day)||1)),minute,slot:slotOf(minute),clockUndo:Array.isArray(s.clockUndo)?s.clockUndo.slice(-12):[],appointments:s.appointments||{},inbox:s.inbox||{},place:LOCS.some(p=>p.id===s.place)?s.place:'home',cash:shared?shared.cash:Number.isFinite(s.cash)?s.cash:180,ownWallet:s.ownWallet,mood:s.mood||'curious',roomTheme:ROOM_THEMES[mappedTheme]?mappedTheme:'studio',relations:shared?{...Object.fromEntries(Object.entries(s.relations||{}).filter(([n])=>!SHARED_FRIENDS.includes(n))),...shared.relations}:s.relations||{},social:s.social||{},privateThreads:s.privateThreads||{},homeActivities:s.homeActivities||{},guestOffers:s.guestOffers||{},lifeOffers:s.lifeOffers||{},lifeMemories:s.lifeMemories||{},outfit:['casual','school','camp','evening','coat'].includes(s.outfit)?s.outfit:'casual',choices:s.choices||{},followChoices:s.followChoices||{},visited:s.visited||{},jobs:s.jobs||{},items:[...new Set([...(Array.isArray(s.items)?s.items:[]),...starterItems])],decor:s.decor&&typeof s.decor==='object'?s.decor:{},roomDecor:s.roomDecor&&typeof s.roomDecor==='object'?s.roomDecor:{},roomDecorUndo:s.roomDecorUndo&&typeof s.roomDecorUndo==='object'&&!Array.isArray(s.roomDecorUndo)?s.roomDecorUndo:{},outfitHistory:Array.isArray(s.outfitHistory)?s.outfitHistory.filter(v=>v&&['casual','school','camp','evening','coat'].includes(v.outfit)).slice(-12):[],dailyEp:s.dailyEp&&typeof s.dailyEp==='object'?s.dailyEp:{},furnCat:typeof s.furnCat==='string'?s.furnCat:'all',friendRooms:s.friendRooms?.Cassian==='bedroom' && !s.nottRoomsUpdated?{...s.friendRooms,Cassian:'cassian-bedroom'}:(s.friendRooms&&typeof s.friendRooms==='object'?s.friendRooms:{}),nottRoomsUpdated:true,friendGifts:s.friendGifts&&typeof s.friendGifts==='object'?s.friendGifts:{},friendEvents:s.friendEvents&&typeof s.friendEvents==='object'?s.friendEvents:{},friendVisits:s.friendVisits&&typeof s.friendVisits==='object'?s.friendVisits:{},friendActiveSpot:s.friendActiveSpot&&typeof s.friendActiveSpot==='object'?s.friendActiveSpot:{},friendGatherings:s.friendGatherings&&typeof s.friendGatherings==='object'?s.friendGatherings:{},friendOpenDoor:s.friendOpenDoor&&typeof s.friendOpenDoor==='object'?s.friendOpenDoor:{},phoneSocial:phoneState(s.phoneSocial),igLikes:s.igLikes&&typeof s.igLikes==='object'?s.igLikes:{},igReplies:s.igReplies&&typeof s.igReplies==='object'?s.igReplies:{},threadLikes:s.threadLikes&&typeof s.threadLikes==='object'?s.threadLikes:{},threadReplies:s.threadReplies&&typeof s.threadReplies==='object'?s.threadReplies:{},gmailRead:s.gmailRead&&typeof s.gmailRead==='object'?s.gmailRead:{},phonePhotos:Array.isArray(s.phonePhotos)?s.phonePhotos.slice(-80):[],musicTrack:typeof s.musicTrack==='string'&&MUSIC_TRACKS.some(t=>t.id===s.musicTrack)?s.musicTrack:'clair-de-lune',catCare:s.catCare||{},catName:typeof s.catName==='string'?s.catName:'',freddyClean:Boolean(s.freddyClean),freddyTidyRewarded:Boolean(s.freddyTidyRewarded),journal:Array.isArray(s.journal)?s.journal:[],read:s.read||{},group:s.group||{},groups:s.groups&&typeof s.groups==='object'&&!Array.isArray(s.groups)?s.groups:{},tickets:s.tickets||{},lang:['assist','english','bilingual'].includes(s.lang)?s.lang:'assist',kind:'island-life'},log,P,RESIDENCES);
}
const put=(s,save)=>{syncPhone(s,P,RESIDENCES,npcLocation,IG_PROFILES);const undo=handBack(s);if(!undo)return false;if(save(KEY,s))return true;undo();return false;};
const dk=s=>String(s.day)+':';
const push=(s,text)=>{s.journal=[...s.journal.slice(-119),{day:s.day,slot:s.slot,minute:s.minute,text}]};
function clockSnapshot(s){return {day:s.day,minute:s.minute,place:s.place};}
export function previewClock(s,action,value){let day=s.day,minute=s.minute,place=s.place;if(action==='sleep'){day++;minute=START;place='home';}else if(action==='day1'){day=1;minute=START;place='home';}else if(action==='time'&&TIME_STEPS.includes(Number(value))){minute+=Number(value);if(minute>=END){day++;minute-=END;}}else if(action==='set-time'){const [d,m]=String(value).split('|').map(Number);if(!Number.isInteger(d)||d<1||d>s.day+1||!Number.isInteger(m)||m<0||m>=1440)return null;day=d;minute=m;}else return null;return {day,minute,slot:slotOf(minute),place};}
const rememberClock=s=>{s.clockUndo=[...s.clockUndo.slice(-11),clockSnapshot(s)];};
const followIds=['draco-invite','freddy-follow','eddie-follow','percy-follow','hermione-follow'];
const MESSAGE_TIMES=[540,600,750,960,1140];
const currentEvents=s=>{const first=Object.keys(P).map(n=>EVENTS.find(x=>x.n===n)).filter(Boolean),shift=(s.day-1)*5%first.length;return MESSAGE_TIMES.map((minute,i)=>{const base=first[(shift+i)%first.length],follow=EVENTS.find(x=>followIds.includes(x.id)&&x.n===base.n);const opened=[base,follow].filter(Boolean).find(x=>s.inbox[dk(s)+x.id]||s.read[dk(s)+x.id]||Object.hasOwn(s.choices,dk(s)+'msg:'+x.id));return {ev:opened||((s.relations[base.n]||0)>=3&&follow?follow:base),minute};});};
export function npcLocation(name,s){const p=P[name];if(!p)return 'home';const m=s.minute??[540,840,1140][s.slot];const [morning,afternoon,evening]=p.schedule;const shift=(s.day-1)%3;const routes=[morning,afternoon,evening];const appointment=Object.values(s.appointments||{}).find(a=>(a.n===name||Array.isArray(a.guests)&&a.guests.includes(name))&&['planned','done'].includes(a.status)&&a.day===s.day&&Math.abs(m-a.minute)<=90);if(appointment)return appointment.place;const hIdx=HOME_NAMES.indexOf(name);if(hIdx>=0&&s.friendOpenDoor?.[dk(s)+name])return 'house-'+name;if(hIdx>=0&&m>=1140&&m<1350)return 'house-'+name;if(hIdx>=0&&m>=480&&m<660&&((hIdx+s.day)%3===0))return 'house-'+name;if(hIdx>=0&&m>=810&&m<990&&((hIdx+s.day)%3===1))return 'house-'+name;if(m<420||m>=1350)return 'offsite';if(m<600)return routes[shift%3];if(m<720)return routes[(shift+1)%3];if(m<900)return routes[(shift+1)%3];if(m<1020)return routes[shift%3];if(m<1170)return routes[(shift+2)%3];return routes[(shift+2)%3];}

export function festivalOffer(day){
 if(!Number.isInteger(day)||day<14||day%7!==0)return null;
 const plans=[
 {n:'Harry',place:'cinema',minute:1140,title:'Island Film Night',zh:'島嶼電影節',t:"We're having a film night. Pick a seat before Ron gets the best one.",z:'今晚有電影之夜。在羅恩搶到最佳位置之前先選個座位吧。',guests:['Ron','Hermione']},
 {n:'Percy',place:'beach',minute:1080,title:'Lanterns by the Sea',zh:'海邊燈火節',t:"Princess, we're meeting by the sea for the lantern festival. Come along!",z:'公主，我們要去海邊參加燈火節。一起來吧！',guests:['Annabeth','Luke']},
 {n:'Hermione',place:'library',minute:960,title:'Astral Book Festival',zh:'星際讀書節',t:"We're each bringing a favourite book. I'd love to hear what you've been reading.",z:'我們每人帶一本喜歡的書。我很想聽聽妳最近在讀什麼。',guests:['Draco','Annabeth']}
 ];
 return {...plans[(day/7-2)%plans.length],festival:true};
}
export function partitionAppointments(rows,statusOf){const active=[],archive=[];for(const row of rows)(statusOf(row[1])==='planned'?active:archive).push(row);return {active,archive};}
export function lifeOffer(s){
 const plans=[
 {n:'Hermione',place:'library',minute:900,title:'Study & tea',zh:'一起自習與喝茶',t:"I've found a quiet spot. Fancy studying together this afternoon?",z:'我找到一個安靜的地方。下午要一起讀書嗎？'},
 {n:'Percy',place:'beach',minute:1020,title:'An afternoon by the sea',zh:'海邊午後',t:"Hey, Princess. Wanna get some fresh air by the sea?",z:'嘿，公主。想去海邊透透氣嗎？'},
 {n:'Draco',place:'cafe',minute:960,title:'Afternoon tea',zh:'下午茶',t:"I've reserved a table, Lottie. Do try to make an appearance.",z:'我訂了位子，Lottie。記得賞光。'},
 {n:'Luke',place:'cafe',minute:900,title:'A little catch-up',zh:'聊聊近況',t:"Hey, sweetheart. Got time to catch up over coffee?",z:'嘿，sweetheart。有空一起喝咖啡聊聊嗎？'},
 {n:'Annabeth',place:'library',minute:960,title:'Research afternoon',zh:'研究討論午後',t:"I've got a couple of ideas to run by you. Meet me at the library?",z:'我有幾個想法想跟妳討論。圖書館見？'},
 {n:'Ron',place:'cafe',minute:1080,title:'Friends’ supper',zh:'朋友聚餐',t:"We're getting together for supper. You in?",z:'我們要一起吃晚餐。妳來嗎？',guests:['Harry','Hermione']},
 {n:'Harry',place:'cinema',minute:1140,title:'Movie evening',zh:'電影之夜',t:"There's a film on tonight. Shall we go?",z:'今晚有電影。要一起去嗎？'}
 ];
 const day=Number(s.day),minute=Number(s.minute);if(!Number.isInteger(day)||day<1||minute<540)return null;
 const p=festivalOffer(day)||plans[(day-1)%plans.length],id='life:'+day+':'+p.n;
 if(s.lifeOffers?.[id]||s.appointments?.[id]||minute>=p.minute)return null;
 return {...p,id,day};
}
export function appointmentConflict(s,day,minute,ignore=''){
 return Object.entries(s.appointments||{}).some(([id,a])=>id!==ignore&&a?.status==='planned'&&a.day===day&&Math.abs(a.minute-minute)<120);
}
const inviteMeta={
'draco-invite':{place:'cinema',minute:1140,title:'Dinner & cinema',zh:'晚餐與電影'},
'eddie-follow':{place:'cafe',minute:750,title:'Lunch with Eddie',zh:'與 Eddie 吃午餐'},
'percy-follow':{place:'beach',minute:1140,title:'Boardwalk festival',zh:'海濱節慶'},
'hermione-follow':{place:'library',minute:900,title:'Reading & tea',zh:'閱讀與茶'},
'harry-cinema':{place:'cinema',minute:1140,title:'Late screening',zh:'晚場電影'},
'percy-beach':{place:'beach',minute:1020,title:'Beach afternoon',zh:'海灘午後'}
};
function deliveredMessages(s){const all={...s.inbox};for(const {ev,minute} of currentEvents(s)){const key=dk(s)+ev.id;if(minute<=s.minute&&!all[key])all[key]={id:ev.id,day:s.day,minute};}return Object.entries(all).filter(([k,v])=>(Number(v.day)<s.day||(Number(v.day)===s.day&&Number(v.minute)<=s.minute))&&EVENTS.some(x=>x.id===v.id)).sort((a,b)=>b[1].day-a[1].day||b[1].minute-a[1].minute);}
function findMessage(s,key){const legacy=EVENTS.find(e=>e.id===key);if(legacy)key=dk(s)+legacy.id;const entry=deliveredMessages(s).find(([k])=>k===key);if(!entry)return null;const ev=EVENTS.find(x=>x.id===entry[1].id);return {key,ev,day:entry[1].day,minute:entry[1].minute};}
function freezeInbox(s){for(const [k,v] of deliveredMessages(s))s.inbox[k]=v;}
function appointmentList(s){return Object.entries(s.appointments).sort((a,b)=>a[1].day-b[1].day||a[1].minute-b[1].minute);}
function appointmentStatus(s,a){if(a.status==='done'||a.status==='cancelled')return a.status;return a.day<s.day||(a.day===s.day&&s.minute>a.minute+90)?'late':'planned';}
const appointmentScenes={"Ron":["Right, everyone. The important question is: who's ordering dessert?","好啦各位，最重要的問題是：誰要點甜點？"],"Luke":["Good to see you, sweetheart. How has your day been?","很高興見到妳，sweetheart。今天過得怎麼樣？"],"Annabeth":["Tell me what you've found so far. We can work through it together.","告訴我目前找到什麼，我們可以一起整理。"],"Draco":["You're actually on time. How alarming.","妳居然準時到了。真令人驚訝。"],"Eddie":["For once, let's talk about something other than Freddy's finances.","這次我們聊點 Freddy 財務以外的事情吧。"],"Percy":["You made it! I saved you some fries. Well, most of them.","妳來了！我幫妳留了薯條。嗯，大部分。"],"Hermione":["I've brought the article. Shall we start with the bit that doesn't make sense?","我把文章帶來了。我們從那段不太合理的地方開始吧？"],"Harry":["Glad you made it. I've already got the popcorn.","很高興妳來了。我已經買好爆米花了。"]};
function renderLifeOffer(s,compact=false){const o=lifeOffer(s);if(!o)return '';const conflict=appointmentConflict(s,o.day,o.minute);return (compact?'<details class="card"><summary>'+e((o.festival?'今日節慶 · ':'今日邀約 · ')+o.n+' · '+clockText(o.minute))+'</summary>':'<section class="card"><div class="eyebrow">FRIENDS · TODAY</div><h2>'+(o.festival?'島嶼節慶':'朋友的主動邀約')+'</h2>')+npc(o.n,s)+'<div class="island-bubble">'+e(o.t)+translation(o.z,s.lang)+'</div><p>Day '+o.day+' · '+clockText(o.minute)+' · '+e(LOCS.find(x=>x.id===o.place)?.name||o.place)+(o.guests?.length?' · '+e(o.guests.join('、')):'')+'</p><div class="row">'+b('data-island-action="life-offer" data-island-value="'+e(o.id)+'|accept" '+(conflict?'disabled':''),'接受 · 加入行事曆','primary')+b('data-island-action="life-offer" data-island-value="'+e(o.id)+'|decline"','改天再約')+'</div>'+(conflict?'<p class="small muted">這個時段已有邀約，請先調整行事曆。</p>':'')+'<p class="small muted">模擬邀約；每天最多一則，婉拒不扣互動。</p>'+(compact?'</details>':'</section>');}
function renderLifeMemories(s){const rows=Object.values(s.lifeMemories||{}).filter(v=>v&&Array.isArray(v.people)).sort((a,b)=>b.day-a.day||b.minute-a.minute);return '<details class="card"><summary>共同回憶 · '+rows.length+' 則赴約紀錄</summary>'+(rows.length?rows.slice(0,50).map(v=>'<article class="card"><strong>'+e((v.birthday?'生日 · ':v.festival?'節慶 · ':'')+v.title)+'</strong><p>Day '+e(v.day)+' · '+clockText(v.minute)+' · '+e(LOCS.find(x=>x.id===v.place)?.name||v.place)+'</p><p>'+e(v.people.join('、'))+'</p></article>').join(''):'<p>完成行事曆中的赴約後，會在這裡留下回憶。</p>')+'<p class="small muted">只記錄實際完成的赴約，不自動生成照片。顯示最近 50 則。</p></details>';}
// A birthday celebration is user-scheduled; no assumed canonical birth dates.
const CELEBRATION_PLACES=['home','cafe','beach','library'];
export function planBirthday(s,payload){
 const {person,place,day,minute}=payload||{};
 if(!Object.hasOwn(P,person)||!CELEBRATION_PLACES.includes(place)||!Number.isInteger(day)||day<s.day||day>s.day+7||!Number.isInteger(minute)||minute<480||minute>1260||(day===s.day&&minute<=s.minute))return {ok:false,message:'請選擇未來七天內、08:00–21:00 的聚會時段。'};
 const guests=[...new Set(Array.isArray(payload.guests)?payload.guests:[])].filter(n=>n!==person&&Object.hasOwn(P,n));
 if(guests.length>3)return {ok:false,message:'最多另外邀請三位朋友。'};
 const id='birthday:'+day+':'+person;
 if(s.appointments?.[id]&&s.appointments[id].status!=='cancelled')return {ok:false,message:'這位朋友當天已有生日聚會。'};
 if(appointmentConflict(s,day,minute))return {ok:false,message:'這個時段與既有行程衝突，請調整時間。'};
 return {ok:true,id,appointment:{n:person,guests,place,day,minute,title:person+"'s birthday celebration",zh:person+' 的生日聚會',status:'planned',birthday:true}};
}
function renderBirthdayPlanner(s){
 const names=Object.keys(P),options=names.map(n=>'<option value="'+e(n)+'">'+e(n)+'</option>').join('');
 return '<details class="card birthday-planner"><summary>Birthday celebration · 安排生日聚會</summary><p>為朋友安排一場生日聚會，日期由你決定；不更改角色原有生日設定。</p><label class="kn-label">生日主角 <select class="field" id="birthdayPerson">'+options+'</select></label><label class="kn-label">聚會地點 <select class="field" id="birthdayPlace">'+CELEBRATION_PLACES.map(id=>'<option value="'+id+'">'+e(LOCS.find(p=>p.id===id)?.name||id)+'</option>').join('')+'</select></label><label class="kn-label">島嶼日期 <select class="field" id="birthdayDay">'+Array.from({length:8},(_,i)=>'<option value="'+(s.day+i)+'" '+(i===1?'selected':'')+'>Day '+(s.day+i)+'</option>').join('')+'</select></label><label class="kn-label">時間 <input class="field" id="birthdayTime" type="time" value="17:00" min="08:00" max="21:00"></label><label class="kn-label">同行朋友一（選填） <select class="field" data-birthday-guest><option value="">不邀請</option>'+options+'</select></label><label class="kn-label">同行朋友二（選填） <select class="field" data-birthday-guest><option value="">不邀請</option>'+options+'</select></label><label class="kn-label">同行朋友三（選填） <select class="field" data-birthday-guest><option value="">不邀請</option>'+options+'</select></label>'+b('data-island-action="birthday-plan"','建立生日聚會','primary')+'<p class="small muted">加入原有行事曆；實際赴約後才留下共同回憶。不需要花費虛擬貨幣，也沒有錯過生日的懲罰。</p></details>';
}
function renderBirthdayScene(a,s){
 if(!a.birthday||a.status!=='done')return '';
 return '<div class="island-bubble"><strong>Chloe</strong><p>Happy birthday, '+e(a.n)+'! I hope today brings you something wonderful.</p>'+translation('生日快樂！希望今天有美好的事情發生。',s.lang)+'</div><div class="island-bubble"><strong>'+e(a.n)+'</strong><p>Thank you for making time for me. I’m glad we could all be here.</p>'+translation('謝謝妳特地安排時間，我很高興大家能聚在一起。',s.lang)+'</div>';
}
function renderHomeHistory(s,person=''){
 const rows=Object.values(s.homeActivities||{}).filter(v=>v&&Array.isArray(v.lines)&&(!person||v.n===person)).sort((a,b)=>b.day-a.day||b.minute-a.minute);
 const gatherings=Object.values(s.friendGatherings||{}).filter(v=>v&&Array.isArray(v.lines)&&(!person||v.host===person||v.guest===person)).sort((a,b)=>b.day-a.day||b.minute-a.minute);
 const entries=[...rows.map(v=>({...v,title:(HOME_ACTIVITIES[v.type]?.name||v.type)+' · '+v.n})),...gatherings.map(v=>({...v,place:'house-'+v.host,title:v.host+' & '+v.guest+' · 住宅聚會'}))].sort((a,b)=>b.day-a.day||b.minute-a.minute);
 return '<details class="card home-history"><summary>居家共同回憶 · '+entries.length+' 則</summary>'+(entries.length?entries.slice(0,30).map(v=>'<details class="card"><summary>'+e(v.title)+'</summary><p class="small muted">Day '+e(v.day)+' · '+clockText(v.minute)+' · '+e(LOCS.find(p=>p.id===v.place)?.name||v.place)+'</p>'+v.lines.map(l=>'<p style="overflow-wrap:anywhere"><strong>'+e(l.n)+'</strong> '+e(l.t)+translation(l.z,s.lang)+'</p>').join('')+'</details>').join(''):'<p>一起喝茶、閱讀或聚會後，就可以回來查看紀錄。</p>')+'<p class="small muted">使用既有居家活動紀錄，不新增重複存檔；顯示最近 30 則。</p></details>';
}
function renderAppointments(s){
 const list=appointmentList(s),{active,archive}=partitionAppointments(list,a=>appointmentStatus(s,a));
 const row=([id,a])=>{const status=appointmentStatus(s,a);return '<div class="island-appointment">'+npc(a.n,s)+'<div><strong>'+e((a.birthday?'生日 · ':a.festival?'節慶 · ':'')+a.title)+'</strong>'+translation(a.zh,s.lang)+(a.guests?.length?'<p>同行：'+e(a.guests.join('、'))+'</p>':'')+'<p>Day '+a.day+' · '+clockText(a.minute)+' · '+e(LOCS.find(p=>p.id===a.place)?.name||a.place)+'</p><small>'+e({planned:'待赴約',late:'已過約定時間（可復原時間）',done:'已赴約',cancelled:'已取消'}[status])+'</small>'+(status==='done'&&!a.birthday&&appointmentScenes[a.n]?'<div class="island-bubble">'+e(appointmentScenes[a.n][0])+translation(appointmentScenes[a.n][1],s.lang)+'</div>':'') +renderBirthdayScene(a,s)+'</div><div class="row">'+(status==='planned'?b('data-island-action="go" data-island-value="'+e(a.place)+'"','前往地點')+b('data-island-action="attend" data-island-value="'+e(id)+'" '+(a.day===s.day&&s.place===a.place&&Math.abs(s.minute-a.minute)<=90?'':'disabled'),'赴約'):'')+(['planned','late'].includes(status)?b('data-island-action="cancel-invite" data-island-value="'+e(id)+'"','取消邀約'):'')+'</div></div>';};
 return renderLifeOffer(s)+renderBirthdayPlanner(s)+'<section class="card"><div class="eyebrow">ISLAND CALENDAR</div><h2>接下來的行程 · '+active.length+'</h2>'+(active.length?active.map(row).join(''):'<p>目前沒有待赴約的行程。</p>')+'</section>'+(archive.length?'<details class="card"><summary>過往行程 · '+archive.length+' 則</summary>'+archive.slice().reverse().map(row).join('')+'</details>':'');
}

function eventAt(s,n){if(s.place==='cafe'&&n==='Draco')return EVENTS.find(x=>x.id==='cafe-leak');if(s.place==='press'&&n==='Eddie')return EVENTS.find(x=>x.id==='press-revision');const base=EVENTS.find(x=>x.n===n),follow=EVENTS.find(x=>followIds.includes(x.id)&&x.n===n);return [base,follow].filter(Boolean).find(x=>Object.hasOwn(s.choices,dk(s)+'meet:'+x.id))||((s.relations[n]||0)>=3&&follow?follow:base);}
export function islandAction(action,value,log=studioLog(),save=saveStudio){
 const s=islandState(log);let message='';
 // Keep one recoverable alternate island save in the same local record. Other learning data is untouched.
 if(action==='restart-day1'||action==='restore-run'){
  const previous=log[KEY]?.previousRun;
  if(action==='restore-run'&&(!previous||typeof previous!=='object'))return false;
  const next=action==='restart-day1'?islandState({}):islandState({[KEY]:previous});
  if(action==='restart-day1')next.lang=s.lang;
  if(sharedPurse(log[KEY])){next.cash=s.cash;for(const n of SHARED_FRIENDS){delete next.relations[n];if(s.relations[n])next.relations[n]=s.relations[n];}} // one purse with the walking island
  freezeInbox(next);
  return put({...next,previousRun:s},save)?{ok:true,message:action==='restart-day1'?'全新 Day 1 · 09:00；舊日常存檔可切回，英文學習紀錄不變。錢和好感度與小島共用，不會歸零。':'已切回另一份日常存檔；目前進度也已保留。'}:false;
 }
 freezeInbox(s);
 if(action==='zone'){
  if(!Object.hasOwn(zones,value))return false;
  if(s.zone==='manual')s.manualTime={day:s.day,minute:s.minute};
  if(value==='manual'){
   if(s.manualTime)Object.assign(s,s.manualTime);
  }else{
   const live=localTime(value);
   s.zoneDate=live.date;
   s.minute=live.minute;
  }
  s.zone=value;
  s.slot=slotOf(s.minute);
  message=zones[value]+' · '+dayLabel(s);
 }
 else if(action==='go'){const dest=LOCS.find(x=>x.id===value);if(!dest||dest.host&&npcLocation(dest.host,s)!==dest.id)return false;const prevPlace=s.place;s.place=value;s.visited[dk(s)+value]=true;if(dest.host&&prevPlace!==value){s.friendVisits={...s.friendVisits,[dest.host]:(Number(s.friendVisits[dest.host])||0)+1};}push(s,'造訪 '+dest.name);}
 else if(action==='time'||action==='sleep'||action==='set-time'||action==='day1'){const next=previewClock(s,action,value);if(!next)return false;rememberClock(s);s.zone='manual';if(next.day>s.day){freezeInbox({...s,minute:1439});}Object.assign(s,next);message=action==='day1'?'已回到 Day 1 · 09:00（原有學習、金錢、物品與日常互動皆保留）':'已調整時間至 '+dayLabel(s)+'，可復原。';}
 else if(action==='undo-time'){const prev=s.clockUndo.pop();if(!prev||!Number.isInteger(prev.minute)||prev.minute<0||prev.minute>=1440||!Number.isInteger(prev.day)||prev.day<1)return false;s.zone='manual';s.day=prev.day;s.minute=prev.minute;s.slot=slotOf(prev.minute);s.place=LOCS.some(p=>p.id===prev.place)?prev.place:s.place;message='已恢復 '+dayLabel(s)+'；學習、金錢與對話紀錄不倒退。';}
 else if(action==='lang'){if(!['assist','english','bilingual'].includes(value))return false;s.lang=value;}
 else if(action==='mood'){if(!['curious','relaxed','tired','excited'].includes(value))return false;s.mood=value;}
 else if(action==='cat-care'){
  if(s.place!=='home'||!s.items.includes('cat')||!['feed','pet','nap'].includes(value))return false;
  const cat=s.catName||'小貓';
  const full=s.catCare.fedDay===s.day;
  const response={
   feed:full?'聞了聞碗，滿足地甩甩尾巴。':'把碗吃得乾乾淨淨，舔了舔鼻尖。',
   pet:'把頭靠上妳的掌心，呼嚕聲越來越大。',
   nap:'蜷成一顆毛球，尾巴蓋住了鼻子。'
  };
  s.catCare={day:s.day,action:value,fedDay:value==='feed'?s.day:s.catCare.fedDay};
  message=cat+response[value];
  if(value==='feed'&&!full)push(s,'餵了'+cat);
 }
 else if(action==='cat-name'){
  const name=String(value||'').trim();
  if(s.place!=='home'||!s.items.includes('cat')||!name||name.length>40)return false;
  s.catName=name;
  message='小貓現在叫「'+name+'」';
 }
 else if(action==='room-theme'){if(!ROOM_THEMES[value])return false;s.roomTheme=value;message='已切換房間裝潢：'+ROOM_THEMES[value].name;}
 else if(action==='read'){const msg=findMessage(s,value);if(!msg)return false;s.read[msg.key]=true;}
 else if(action==='reply'){const [id,raw,channel,msgKey]=value.split('|'),i=Number(raw),ev=EVENTS.find(x=>x.id===id);if(!ev||!Number.isInteger(i)||!ev.choices[i]||!['msg','meet'].includes(channel))return false;const msg=channel==='msg'?findMessage(s,msgKey||id):null;if(channel==='msg'&&msg?.ev.id!==id)return false;if(channel==='meet'&&(npcLocation(ev.n,s)!==s.place||eventAt(s,ev.n)?.id!==id))return false;const k=channel==='msg'?msg.day+':msg:'+id:dk(s)+'meet:'+id;if(Object.hasOwn(s.choices,k))return false;s.choices[k]=i;if(msg)s.read[msg.key]=true;s.relations[ev.n]=(s.relations[ev.n]||0)+ev.choices[i].delta;push(s,'與 '+ev.n+' '+(channel==='msg'?'傳訊息':'聊天')+' · '+ev.word);message='已回覆；日常互動與今日紀錄已更新';}
 else if(action==='follow-reply'){
 const [id,raw,channel,msgKey]=String(value).split('|'),j=Number(raw),ev=EVENTS.find(x=>x.id===id);
 if(!ev||!['msg','meet'].includes(channel)||!Number.isInteger(j))return false;
 const msg=channel==='msg'?findMessage(s,msgKey||id):null;if(channel==='msg'&&msg?.ev.id!==id)return false;
 if(channel==='meet'&&(npcLocation(ev.n,s)!==s.place||eventAt(s,ev.n)?.id!==id))return false;
 const k=(msg?msg.day+':':dk(s))+channel+':'+id,i=s.choices[k],o=DEEP_BRANCHES[id]?.[i]?.[j];if(!o||Object.hasOwn(s.followChoices,k))return false;
 s.followChoices={...s.followChoices,[k]:j};const d=s.social[ev.n]||{},trait=o[4];s.social={...s.social,[ev.n]:{...d,[trait]:(Number(d[trait])||0)+1}};push(s,'與 '+ev.n+' 深入交談 · '+ev.word);message='對話與關係已更新';
 }
 else if(action==='invite'){const msg=findMessage(s,value),meta=msg&&inviteMeta[msg.ev.id];if(!msg||!meta||s.appointments[msg.key])return false;const day=s.minute>meta.minute?s.day+1:s.day;if(appointmentConflict(s,day,meta.minute))return {ok:false,message:'這個時段已有其他邀約'};s.appointments[msg.key]={...meta,n:msg.ev.n,day,status:'planned'};push(s,'接受 '+msg.ev.n+' 的邀約');message='已加入行事曆：Day '+day+' '+clockText(meta.minute);}
 else if(action==='birthday-plan'){
 let payload;try{payload=JSON.parse(String(value));}catch{return false;}
 const planned=planBirthday(s,payload);if(!planned.ok)return planned;
 s.appointments={...s.appointments,[planned.id]:planned.appointment};push(s,'安排 '+planned.appointment.n+' 的生日聚會');message='已加入行事曆：Day '+planned.appointment.day+' '+clockText(planned.appointment.minute);
 }
 else if(action==='life-offer'){
 const [id,choice]=String(value).split('|'),offer=lifeOffer(s);if(!offer||offer.id!==id||!['accept','decline'].includes(choice))return false;
 if(choice==='accept'&&appointmentConflict(s,offer.day,offer.minute))return false;
 s.lifeOffers={...s.lifeOffers,[id]:choice};
 if(choice==='accept'){const {n,place,day,minute,title,zh,guests=[],festival=false}=offer;s.appointments={...s.appointments,[id]:{n,place,day,minute,title,zh,guests,festival,status:'planned',life:true}};push(s,'接受 '+n+' 的日常邀約');message='已加入行事曆：Day '+day+' '+clockText(minute);}else message='已婉拒這次邀約，不扣日常互動。';
 }
 else if(action==='cancel-invite'){const a=s.appointments[value];if(!a||a.status!=='planned')return false;a.status='cancelled';push(s,'取消 '+a.n+' 的邀約');message='邀約已取消';}
 else if(action==='attend'){const a=s.appointments[value];if(!a||a.status!=='planned'||a.day!==s.day||s.place!==a.place||Math.abs(s.minute-a.minute)>90)return false;a.status='done';const participants=[...new Set([a.n,...(Array.isArray(a.guests)?a.guests:[])])].filter(n=>Object.hasOwn(P,n));for(const n of participants)s.relations[n]=(s.relations[n]||0)+2;if(!s.lifeMemories[value])s.lifeMemories={...s.lifeMemories,[value]:{title:a.title,zh:a.zh,people:participants,place:a.place,day:s.day,minute:s.minute,festival:!!a.festival,birthday:!!a.birthday,completedAt:new Date().toISOString()}};push(s,'與 '+participants.join('、')+' 完成 '+a.title);message='赴約完成，日常互動 +2；已記入日記。';}
 else if(action==='private-reply'){
 const [n,topic]=String(value).split('|');if(!Object.hasOwn(P,n)||!Object.hasOwn(PRIVATE_TOPICS,topic))return false;
 const t=PRIVATE_TOPICS[topic],history=s.privateThreads[n]||[];if(history.length>=150)return false;
 if(history.some(h=>h.day===s.day&&h.topic===topic))return false;
 const lastGather=[...Object.values(s.friendGatherings||{}).filter(g=>g.host===n||g.guest===n),...Object.values(s.lifeMemories||{}).filter(g=>Array.isArray(g.people)&&g.people.includes(n))].filter(g=>g.day<s.day||g.day===s.day&&g.minute<=s.minute).sort((a,b)=>b.day-a.day||b.minute-a.minute)[0];const alreadyMentioned=history.some(h=>h.memory===('gather:'+lastGather?.day+':'+lastGather?.minute));const reply=t.k==='chat'&&lastGather&&!alreadyMentioned?{t:n==='Ron'?"That get-together was brilliant. We should do it again.":n==='Draco'?"Our last little gathering was rather enjoyable, actually.":n==='Percy'?"That hangout was awesome. We should do it again.":n==='Luke'?"I enjoyed seeing you last time, sweetheart.":"It was good seeing you last time. Let's do it again.",z:'上次一起聚會很開心。下次再約。'}:phoneReply(n,t.k,s);s.privateThreads={...s.privateThreads,[n]:[...history,{day:s.day,minute:s.minute,topic,memory:t.k==='chat'&&lastGather&&!alreadyMentioned?'gather:'+lastGather.day+':'+lastGather.minute:undefined,lines:[{n:'Chloe',t:t.t,z:t.z},{n,...reply}]}]};
 const d=s.social[n]||{};s.social={...s.social,[n]:{...d,[t.trait]:(Number(d[t.trait])||0)+1}};
 push(s,'主動聯絡 '+n);message='已傳送訊息';
 }
 else if(action==='outfit'){
 if(s.place!=='home'||!['casual','school','camp','evening','coat'].includes(value)||(value==='coat'&&!s.items.includes('coat')))return false;
 if(s.outfit!==value){s.outfitHistory=[...s.outfitHistory,{outfit:value,day:s.day,minute:s.minute}].slice(-12);s.outfit=value;}message='已儲存服裝設定；目前使用原有核准肖像。';
 }
 else if(action==='home-activity'){
 const [n,type]=String(value).split('|'),activity=HOME_ACTIVITIES[type],loc=LOCS.find(x=>x.id===s.place);
 if(!Object.hasOwn(P,n)||!activity||!(s.place==='home'||loc?.host===n)||npcLocation(n,s)!==s.place||activity.item&&s.place==='home'&&!s.items.includes(activity.item))return false;
 const k=dk(s)+n+':'+type;if(Object.hasOwn(s.homeActivities,k))return false;
 const reply=activity.responses[n]||activity.defaultReply;
 s.homeActivities={...s.homeActivities,[k]:{n,type,day:s.day,minute:s.minute,place:s.place,lines:[{n:'Chloe',t:activity.t,z:activity.z},{n,t:reply[0],z:reply[1]}]}};
 const d=s.social[n]||{};s.social={...s.social,[n]:{...d,[activity.trait]:(Number(d[activity.trait])||0)+1}};
 push(s,'與 '+n+' '+activity.name);message='已記下這次共同活動';
 }
 else if(action==='guest-offer'){
 const offer=guestOffer(s);if(!offer||s.guestOffers[offer.id]||!['accept','later'].includes(value))return false;
 if(value==='later'){s.guestOffers={...s.guestOffers,[offer.id]:'declined'};message='已婉拒來訪';}
 else{
 if(Object.values(s.appointments).some(a=>a.status==='planned'&&a.day===s.day&&Math.abs(a.minute-s.minute)<120))return false;
 s.appointments={...s.appointments,[offer.id]:{n:offer.n,place:'home',day:s.day,minute:s.minute,title:'A visit from '+offer.n,zh:offer.n+' 來家中拜訪',status:'planned',personal:true}};
 s.guestOffers={...s.guestOffers,[offer.id]:'accepted'};
 s.place='home';
 if(!s.items.includes(offer.gift)){s.items=[...s.items,offer.gift];message='收到 '+SHOP.find(x=>x[0]===offer.gift)[1]+'，已放進房間';}else message='已接受朋友來訪';
 push(s,'接受 '+offer.n+' 的來訪');
 freezeInbox(s);
 return put(s,save)?{ok:true,visitAccepted:true,message}:false;
 }
 }
 else if(action==='personal-invite'){
 let v;try{v=JSON.parse(value)}catch{return false;}
 const n=v?.name,place=v?.place,day=Number(v?.day),minute=Number(v?.minute);
 if(!Object.hasOwn(P,n)||!['home','cafe','cinema','library','market','beach','house-'+n].includes(place)||!Number.isInteger(day)||day<s.day||day>s.day+7||!Number.isInteger(minute)||minute<540||minute>1200)return {ok:false,message:'請選擇未來七天內、09:00–20:00 的時間。'};
 if(day===s.day&&minute<=s.minute)return {ok:false,message:'今天 '+clockText(minute)+' 已經過了，請選之後的時間或改天。'};
 const active=Object.values(s.appointments).filter(a=>a.status==='planned'&&a.day===day&&Math.abs(a.minute-minute)<120);
 if(active.length)return {ok:false,message:'Day '+day+' 前後兩小時內已有和 '+active[0].n+' 的邀約，請換個時間。'};
 const id='personal:'+n+':'+day+':'+minute;if(s.appointments[id]&&s.appointments[id].status!=='cancelled')return {ok:false,message:'這個邀約已經完成，請換個時間。'};
 const p=LOCS.find(x=>x.id===place);const title='Meet '+n+' at '+p.en,zh='與 '+n+' 相約 '+p.name;
 const reply=phoneReply(n,'plans',s);
 s.appointments={...s.appointments,[id]:{n,place,day,minute,title,zh,status:'planned',personal:true,reply}};
 const history=s.privateThreads[n]||[];if(history.length>=150)return false;
 s.privateThreads={...s.privateThreads,[n]:[...history,{day:s.day,minute:s.minute,topic:'invite',lines:[{n:'Chloe',t:'Fancy meeting at '+p.en+' on Day '+day+' at '+clockText(minute)+'?',z:zh+' · Day '+day+' '+clockText(minute)},{n,...(n==='Draco'?groupLine("I’ll be there, Lottie. Don’t be late.","我會到，Lottie。別遲到。"):n==='Percy'?groupLine("Deal! See you there.","成交！到時見。"):n==='Luke'?groupLine("Sounds good, sweetheart. See you then.","好啊，sweetheart。到時見。"):n==='Ron'?groupLine("Brilliant. See you there!","太好了。到時見！"):groupLine("Yeah, that works. See you then.","好，這時間可以。到時見。"))}]}]};
 push(s,'主動邀約 '+n);message='邀約已加入行事曆';
 }
 else if(action==='group-edit'){
 let v;try{v=JSON.parse(value)}catch{return false;}
 const g=Object.hasOwn(s.groups,v?.id)?s.groups[v.id]:null,name=String(v?.name||'').trim().slice(0,40),members=Array.isArray(v?.members)?[...new Set(v.members.filter(n=>Object.hasOwn(P,n)))]:[];
 if(!g||!name||members.length<2)return false;
 s.groups={...s.groups,[v.id]:{...g,name,members}};push(s,'更新群組 '+name);message='已更新群組名稱與成員';return put(s,save)?{ok:true,message,groupId:v.id}:false;
 }
 else if(action==='group-create'){
  let draft;try{draft=JSON.parse(value);}catch{return false;}
  const members=Array.isArray(draft?.members)?[...new Set(draft.members.filter(n=>Object.hasOwn(P,n)))]:[];
  const name=String(draft?.name||'').trim().slice(0,40);
  if(members.length<2||!name)return false;
  const id='g'+Date.now().toString(36)+'-'+Object.keys(s.groups).length;
  s.groups={...s.groups,[id]:{name,members,day:s.day,minute:s.minute,history:[]}};
  push(s,'建立群組 '+name);message='已建立群組 '+name;
  freezeInbox(s);return put(s,save)?{ok:true,message,groupId:id}:false;
 }
 else if(action==='group-reply'){
  const [id,choice]=String(value).split('|'),g=Object.hasOwn(s.groups,id)?s.groups[id]:null;
  if(!g||!Object.hasOwn(GROUP_OPTIONS,choice)||!Array.isArray(g.members)||!Array.isArray(g.history))return false;
  const members=g.members.filter(n=>Object.hasOwn(P,n));if(members.length<2)return false;
  const i=g.history.length, speaker=members[i%members.length],other=members[(i+1)%members.length];
  const topic=GROUP_OPTIONS[choice],cross=GROUP_CROSSTALK[speaker+'|'+other],lines=[{n:'Chloe',t:topic.t,z:topic.z},{n:speaker,...phoneReply(speaker,choice,s,true)},{n:other,...(cross&&['joke','chat'].includes(choice)?groupLine(...cross):phoneReply(other,choice,s,true))}];
  if(g.history.length>=120)return false;
  g.history=[...g.history,{day:s.day,minute:s.minute,lines}];push(s,'在群組 '+g.name+' 聊天');
 }
 else if(action==='group'){if(!['joke','help','quiet'].includes(value)||s.group[dk(s)])return false;s.group[dk(s)]=value;push(s,'參與舊群組聊天室');}
 else if(action==='work'){
 const role=CAREER_ROLES[s.place],tasks=shiftTasks(s,s.place),k=dk(s)+s.place,old=s.jobs[k]||{},i=Number(value),step=Number(old.step)||0,w=tasks[step];
 if(!role||old.done||!w||!Number.isInteger(i)||!w.opts[i])return false;
 const good=i===w.a,next=good?step+1:step,done=next===tasks.length,attempts=(old.attempts||0)+1,pay=role.pay+careerProgress(s,s.place).bonus;
 s.jobs={...s.jobs,[k]:{...old,step:next,last:i,lastStep:step,feedback:w.why,correct:good,attempts,done,pay:done?pay:0}};
 if(done){s.cash+=pay;push(s,'完成 '+role.name+' 三階段工作 · £'+pay);message='完成今日班次，收到 £'+pay;}
 else message=good?'完成階段 '+next+' / '+tasks.length:'請根據回饋修正，仍可完成班次。';
 }
 else if(action==='decor-select'){if(s.place!=='home'||!s.items.includes(value)||!Object.hasOwn(FURNITURE,value))return false;return {ok:true,decorId:value};}
 else if(action==='decor-done'){return {ok:true,decorDone:true,message:'已完成房間佈置'};}
 else if(action==='decor-cat'){if(!['all','大件家具','燈飾地毯','擺飾茶點','寵物與音樂'].includes(value))return false;s.furnCat=value;}
 else if(action==='decor-undo'){
 if(s.place!=='home')return false;const theme=ROOM_THEMES[s.roomTheme]?s.roomTheme:'studio',history=s.roomDecorUndo[theme];if(!Array.isArray(history)||!history.length)return false;const snapshot=history.at(-1);if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot))return false;
 s.roomDecor={...s.roomDecor,[theme]:snapshot};if(theme==='studio')s.decor={...snapshot};s.roomDecorUndo={...s.roomDecorUndo,[theme]:history.slice(0,-1)};message='已復原本房上一次佈置';
 }
 else if(action==='decor-reset-room'){if(s.place!=='home')return false;const theme=ROOM_THEMES[s.roomTheme]?s.roomTheme:'studio';rememberRoomLayout(s,theme);const next={...s.roomDecor};delete next[theme];s.roomDecor=next;if(theme==='studio')s.decor={};message='✨ 已還原「'+ROOM_THEMES[theme].name+'」的預設整齊擺位！';}
 else if(action==='decor-move'||action==='decor-place'||action==='decor-scale'||action==='decor-flip'||action==='decor-z'||action==='decor-toggle'||action==='decor-reset'){
 if(s.place!=='home')return false;const [id,arg1,arg2]=String(value).split('|');if(!s.items.includes(id)||!Object.hasOwn(FURNITURE,id))return false;
 const theme=ROOM_THEMES[s.roomTheme]?s.roomTheme:'studio';
 const roomMap={...activeRoomMap(s)};
 const p=decorPosition(s,id),f=FURNITURE[id];
 if(action==='decor-toggle')p.hidden=!p.hidden;
 else if(action==='decor-reset'){const preset=ROOM_LAYOUTS[theme]?.[id]||{};p.x=preset.x??f.x;p.y=preset.y??f.y;p.scale=1;p.z=f.z||4;p.flip=false;p.hidden=false;}
 else if(action==='decor-flip'){p.flip=!p.flip;p.hidden=false;}
 else if(action==='decor-z'){const dz=arg1==='front'?1:arg1==='back'?-1:0;if(!dz)return false;p.z=Math.max(1,Math.min(12,(p.z||4)+dz));p.hidden=false;}
 else if(action==='decor-scale'){const delta=arg1==='up'?0.15:arg1==='down'?-0.15:0;if(!delta)return false;p.scale=Math.round(Math.max(0.55,Math.min(1.6,p.scale+delta))*100)/100;p.hidden=false;}
 else if(action==='decor-place'){const nx=Number(arg1),ny=Number(arg2);if(!Number.isFinite(nx)||!Number.isFinite(ny))return false;p.x=Math.round(Math.max(6,Math.min(94,nx))*10)/10;p.y=Math.round(Math.max(10,Math.min(90,ny))*10)/10;p.hidden=false;}
 else {const d={left:[-4,0],right:[4,0],up:[0,-4],down:[0,4]}[arg1];if(!d)return false;p.x=Math.max(6,Math.min(94,p.x+d[0]));p.y=Math.max(10,Math.min(90,p.y+d[1]));p.hidden=false;}
 rememberRoomLayout(s,theme);roomMap[id]=p;
 s.roomDecor={...s.roomDecor,[theme]:roomMap};
 if(theme==='studio')s.decor={...s.decor,[id]:p};
 message=action==='decor-toggle'?(p.hidden?'已收納家具':'已擺出家具'):action==='decor-scale'?'已調整大小':action==='decor-flip'?'已水平翻轉':action==='decor-z'?'已調整圖層前後':'已更新家具位置';
 }
 else if(action==='buy'||action==='buy-home'){
 const item=SHOP.find(x=>x[0]===value);
 if(!item||s.items.includes(value)||s.cash<item[3])return false;
 if(action==='buy'&&s.place!=='market')return false;
 if(action==='buy-home'&&s.place!=='home')return false;
 s.cash-=item[3];s.items.push(value);push(s,'購買 '+item[1]);
 freezeInbox(s);
 if(!put(s,save))return false;
 if(action==='buy-home')return {ok:true,decorId:value,message:'已購入「'+item[1]+'」！直接點擊上方房間即可擺放。'};
 return {ok:true,message:'已購買「'+item[1]+'」，回家看看新擺設吧！'};
 }
 else if(action==='daily-ep-pick'){
 const [epId,stepIdxRaw,optIdxRaw]=String(value).split('|'),stepIdx=Number(stepIdxRaw),optIdx=Number(optIdxRaw);
 const ep=DAILY_EPISODES.find(x=>x.id===epId),step=ep?.steps?.[stepIdx],opt=step?.opts?.[optIdx];
 if(!ep||!step||!opt)return false;
 const prev=s.dailyEp[ep.id]||{picks:[],done:false,tag:''};
 if(prev.picks.length!==stepIdx)return false;
 const picks=[...prev.picks,optIdx];
 const tag=stepIdx===0&&opt.tag?opt.tag:prev.tag;
 const done=picks.length>=ep.steps.length;
 let earned=0;
 if(done&&!prev.done){earned=ep.pay||45;s.cash+=earned;s.relations[ep.cast]=(s.relations[ep.cast]||0)+2;push(s,'完成每日劇集《'+ep.zh+'》（+£'+earned+'）');}
 s.dailyEp={...s.dailyEp,[ep.id]:{picks,done,tag,dayCompleted:done?s.day:prev.dayCompleted||0}};
 message=done?'🎉 完成今日劇集！獲得 +£'+earned+' 家具基金，NPC 明天會記得妳的選擇！':'已回應劇情，繼續下一幕！';
 }
 else if(action==='friend-request-visit'){
 const host=String(value||'');const res=RESIDENCES[host];
 if(!res||!HOME_NAMES.includes(host))return false;
 s.friendOpenDoor={...s.friendOpenDoor,[dk(s)+host]:true};
 const destId='house-'+host;const prevPlace=s.place;s.place=destId;s.visited[dk(s)+destId]=true;
 if(prevPlace!==destId){s.friendVisits={...s.friendVisits,[host]:(Number(s.friendVisits[host])||0)+1};}
 const hist=s.privateThreads[host]||[];
 if(hist.length<150){s.privateThreads={...s.privateThreads,[host]:[...hist,{day:s.day,minute:s.minute,topic:'visit',lines:[{n:'Chloe',t:"Are you free if I drop by "+res.name+" for a bit?",z:'我現在方便順道去'+res.zh+'坐一下嗎？'},{n:host,t:res.greeting.en,z:res.greeting.zh}]}]};}
 push(s,'傳訊相約拜訪 '+host+' · '+res.zh);
 freezeInbox(s);return put(s,save)?{ok:true,enterHome:true,message:host+' 回訊歡迎妳來！已進入 '+res.zh}:false;
 }
 else if(action==='friend-room'){
 const [host,roomId]=String(value).split('|');const res=RESIDENCES[host];
 if(!res||!res.rooms.some(r=>r.id===roomId))return false;
 s.friendRooms={...s.friendRooms,[host]:roomId};
 const r=res.rooms.find(x=>x.id===roomId);
 message='已切換至 '+res.zh+' · '+r.zh;
 }
 else if(action==='friend-spot'){
 const [host,spotId]=String(value).split('|');const res=RESIDENCES[host];const obj=res && visitSpots(host,res.rooms.find(r=>r.id===s.friendRooms[host])||res.rooms[0]).find(o=>o.id===spotId);
 if(!res||!obj)return false;
 s.friendActiveSpot={...s.friendActiveSpot,[host]:spotId};
 const seen=Array.isArray(s.friendEvents[host])?s.friendEvents[host]:[];
 if(!seen.includes(spotId)){
  s.friendEvents={...s.friendEvents,[host]:[...seen,spotId]};
  s.relations[host]=(s.relations[host]||0)+1;
  const d=s.social[host]||{};s.social={...s.social,[host]:{...d,familiarity:(Number(d.familiarity)||0)+1}};
  push(s,'在 '+res.zh+' 與 '+host+' 互動：'+obj.title);
  message='互動完成（日常互動 +1）！可點擊「🎭 送到短篇劇場／跟讀錄音」練習這段台詞。';
 } else {
  message='再次查看「'+obj.title+'」';
 }
 }
 else if(action==='friend-gift'){
 const [host,giftId]=String(value).split('|');const res=RESIDENCES[host];const g=FRIEND_GIFTS.find(x=>x.id===giftId);
 if(!res||!g)return false;
 const cur=Array.isArray(s.friendGifts[host])?s.friendGifts[host]:[];
 if(cur.includes(giftId)||s.cash<g.cost)return false;
 s.cash-=g.cost;
 s.friendGifts={...s.friendGifts,[host]:[...cur,giftId]};
 s.relations[host]=(s.relations[host]||0)+2;
 const d=s.social[host]||{};s.social={...s.social,[host]:{...d,familiarity:(Number(d.familiarity)||0)+2,trust:(Number(d.trust)||0)+1}};
 push(s,'送給 '+host+'「'+g.zh+'」，已擺進 '+res.zh);
 message='🎁 '+host+' 把「'+g.zh+'」擺進 '+giftRoom(res,g).zh+' 了！（日常互動 +2）';
 }
 else if(action==='freddy-tidy'){
 const clean=value==='clean';
 s.freddyClean=clean;
 if(clean&&!s.freddyTidyRewarded){
  s.freddyTidyRewarded=true;s.cash+=25;s.relations.Freddy=(s.relations.Freddy||0)+2;
  push(s,'幫 Freddy 整理了華麗災難豪宅（+£25）');
  message='✨ 豪宅瞬間變整齊了！Freddy 感動地塞給妳 £25 感謝費！';
 } else {
  message=clean?'✨ 豪宅已恢復整齊狀態！':'🌪️ 還原 Freddy 原本的華麗災難現場！';
 }
 }
 else if(action==='friend-gather'){
 const [host,guest]=String(value).split('|');const res=RESIDENCES[host];
 if(!res||!RESIDENCES[guest])return false;
 const gk=dk(s)+host;
 if(!s.friendGatherings[gk]){
  s.friendGatherings={...s.friendGatherings,[gk]:{host,guest,day:s.day,minute:s.minute,lines:buildGatherDialogue(host,guest,res)}};
  s.relations[host]=(s.relations[host]||0)+1;s.relations[guest]=(s.relations[guest]||0)+1;
  const d1=s.social[host]||{},d2=s.social[guest]||{};
  s.social={...s.social,[host]:{...d1,rapport:(Number(d1.rapport)||0)+1},[guest]:{...d2,rapport:(Number(d2.rapport)||0)+1}};
  push(s,'在 '+res.zh+' 與 '+host+'、'+guest+' 一起聚會');
  message='✨ '+guest+' 加入了 '+res.zh+' 的聚會！';
 } else {
  message=guest+' 已經在現場一起聊天囉！';
 }
 }
 else if(action==='friend-invite-home'){
 const host=String(value||'');if(!P[host])return false;
 const id='visit-home:'+s.day+':'+host;
 if(s.appointments[id]&&s.appointments[id].status!=='cancelled')return {ok:false,message:'今天已安排過這位朋友來訪，可到行事曆查看。'};
 if(appointmentConflict(s,s.day,s.minute))return {ok:false,message:'這個時段已有其他邀約，請先調整行事曆。'};
 s.appointments={...s.appointments,[id]:{n:host,place:'home',day:s.day,minute:s.minute,title:host+' visits Windsor House',zh:'邀請 '+host+' 來溫莎小屋作客',status:'planned',personal:true}};
 s.place='home';s.visited[dk(s)+'home']=true;
 push(s,'邀請 '+host+' 到溫莎小屋作客');
 freezeInbox(s);return put(s,save)?{ok:true,enterHome:true,message:'🏡 已邀請 '+host+' 一起回到溫莎小屋作客！'}:false;
 }
 else if(action==='ig-like'){
 const post=[...IG_POSTS,...eventFeed(s,RESIDENCES),...s.phoneSocial.posts].find(x=>x.id===value);if(!post)return false;
 const liked=!s.igLikes[value];s.igLikes={...s.igLikes,[value]:liked};
 message=liked?'♥ 已對 @'+post.author+' 的 IG 貼文按讚！':'已收回按讚';
 }
 else if(action==='ig-reply'){
 const [id,raw]=String(value).split('|'),idx=Number(raw),post=[...IG_POSTS,...eventFeed(s,RESIDENCES)].find(x=>x.id===id);
 if(!post||!Number.isInteger(idx)||!post.replies[idx]||Object.hasOwn(s.igReplies,id))return false;
 s.igReplies={...s.igReplies,[id]:idx};
 s.relations[post.author]=(s.relations[post.author]||0)+1;
 const d=s.social[post.author]||{};s.social={...s.social,[post.author]:{...d,rapport:(Number(d.rapport)||0)+1}};
 push(s,'在 IG 留言給 '+post.author);
 message='💬 已回覆 '+post.author+' 的 IG 貼文（日常互動 +1）！';
 }
 else if(action==='thread-like'){
 const post=[...THREADS_POSTS,...s.phoneSocial.micro].find(x=>x.id===value);if(!post)return false;
 const liked=!s.threadLikes[value];s.threadLikes={...s.threadLikes,[value]:liked};
 message=liked?'♥ 已按讚！':'已收回按讚';
 }
 else if(action==='thread-reply'){
 const [id,raw]=String(value).split('|'),idx=Number(raw),post=THREADS_POSTS.find(x=>x.id===id);
 if(!post||!Number.isInteger(idx)||!post.replies[idx]||Object.hasOwn(s.threadReplies,id))return false;
 s.threadReplies={...s.threadReplies,[id]:idx};
 s.relations[post.author]=(s.relations[post.author]||0)+1;
 const d=s.social[post.author]||{};s.social={...s.social,[post.author]:{...d,rapport:(Number(d.rapport)||0)+1}};
 push(s,'在 '+(post.platform==='x'?'X':'Threads')+' 回覆 '+post.author);
 message='✨ 已回覆 '+post.author+'（日常互動 +1）！';
 }
 else if(action==='gmail-read'){
 const mail=GMAIL_INBOX.find(x=>x.id===value);if(!mail)return false;
 s.gmailRead={...s.gmailRead,[value]:true};
 }
 else if(action==='phone-free-message'){
 let v;try{v=JSON.parse(value)}catch{return false;}const t=String(v.text||'').trim().slice(0,1000);if(!t)return false;
 const target=String(v.target||'');const lines=[{n:'Chloe',t,z:''}];
 if(target.startsWith('contact:')){const n=target.slice(8);if(!Object.hasOwn(P,n))return false;const hist=s.privateThreads[n]||[];if(hist.length>=150)return false;const [rt,rz]=naturalReply(n,t,s);lines.push({n,t:rt,z:rz});s.privateThreads={...s.privateThreads,[n]:[...hist,{day:s.day,minute:s.minute,topic:'free',lines}]};push(s,'傳訊給 '+n);}
 else if(target.startsWith('group:')){const g=s.groups[target.slice(6)];if(!g||!Array.isArray(g.history)||g.history.length>=120)return false;const members=g.members.filter(n=>Object.hasOwn(P,n));if(!members.length)return false;const n=members[(s.day+g.history.length)%members.length],m=members.find(x=>x!==n),[rt,rz]=naturalReply(n,t,s);lines.push({n,t:rt,z:rz});if(m){const [mt,mz]=naturalReply(m,t,s);lines.push({n:m,t:mt,z:mz});}g.history.push({day:s.day,minute:s.minute,lines});push(s,'傳訊至群組 '+g.name);}
 else return false;message='已傳送訊息';
 }
 else if(action.startsWith('social-')){const result=applyPhoneSocial(s,action,value,P,RESIDENCES);if(!result)return false;message=result;}
 else if(action==='phone-snap'){
 let photo;try{photo=JSON.parse(value)}catch{const [img,label]=String(value).split('|');photo={img,label};}const {img,label}=photo||{};if(typeof img!=='string'||!img.startsWith('./assets/'))return false;
 const present=Object.keys(P).filter(n=>npcLocation(n,s)===s.place||Object.values(s.friendGatherings).some(g=>g.day===s.day&&g.host&&s.place==='house-'+g.host&&(g.host===n||g.guest===n)&&g.minute<=s.minute));
 const subjects=photo.mode==='selfie'?['Chloe']:photo.mode==='group'?['Chloe',...present.slice(0,4)]:[];
 if(photo.mode==='group'&&subjects.length<2)return {ok:false,message:'現在這裡沒有朋友，先去拜訪朋友或約朋友出來再拍合照。'};
 const notes=['Golden hour on English Island.','A quiet moment worth remembering.','Captured on Chloe’s 手機.','Another lovely afternoon at Windsor.'];
 const entry={img,label:label||'English Island',day:s.day,time:clockText(s.minute),minute:s.minute,subjects,mode:photo.mode||'scene',note:notes[(s.phonePhotos.length)%notes.length]};
 s.phonePhotos=[...s.phonePhotos.slice(-79),entry];
 push(s,'用 手機 拍下「'+entry.label+'」');
 message='📸 喀嚓！已存進 手機 相簿！';
 }
 else if(action==='phone-music'){
 const track=MUSIC_TRACKS.find(t=>t.id===value);if(!track)return false;
 s.musicTrack=track.id;
 message='🎵 已切換曲目：'+track.title;
 }
 else if(action==='ticket'){if(s.place!=='cinema'||!value||s.tickets[value])return false;s.tickets[value]=true;push(s,'收藏電影票根 '+value);}
 else return false;
 freezeInbox(s);return put(s,save)?{ok:true,message}:false;
}
export function islandWord(id){const ev=EVENTS.find(x=>x.id===id);return ev?{word:ev.word,en:ev.en,zh:ev.zh,example:ev.t,bookTitle:'English Island · '+ev.n,categories:['日常英文','英語島']}:null;}
export function translation(text,lang='assist',label='查看中文翻譯'){if(!text||lang==='english')return '';return lang==='bilingual'?'<p class="island-zh">'+e(text)+'</p>':'<details class="translation-fold"><summary>'+e(label)+'</summary><p>'+e(text)+'</p></details>';}
const langs=s=>'<label class="island-language">語言輔助 <select id="islandLanguage" class="field">'+[['assist','按需翻譯'],['english','全英文'],['bilingual','中英雙語']].map(([k,t])=>'<option value="'+k+'" '+(s.lang===k?'selected':'')+'>'+t+'</option>').join('')+'</select></label>';
const avatar=n=>'<span class="island-avatar">'+portrait(n,undefined,true)+'</span>';
const npc=(n,s)=>'<span class="island-person">'+avatar(n)+'<span><strong>'+e(n)+'</strong><small>'+e(P[n]?.accent||'')+' · '+e(RELATION_BASE[n]||'熟識的朋友')+' · 日常互動 +'+(s.relations[n]||0)+'</small></span></span>';
const voiceButton=(n,t)=>n!=='Chloe'&&Object.hasOwn(P,n)&&String(t||'').trim()?'<div class="mt-sm">'+b('data-speak="'+e(t)+'" data-speak-character="'+e(n)+'"','🔊 聽角色語音','sm')+'</div>':'';
function memorySlot(person,context){return ['Hermione','Draco','Annabeth','Percy'].includes(person)?'<div data-npc-memory-person="'+e(person)+'" data-npc-memory-context="'+e(context)+'"></div>':'';}
function renderTownMessages(s,n){const l=townMessages(n);return l.length?'<details class="town-messages"><summary>小島上的訊息（'+l.length+'）</summary>'+l.map(m=>'<div class="island-group-line">'+avatar(m.me?'Chloe':n)+'<div class="island-bubble '+(m.me?'self':'')+'">'+e(m.en)+(m.me?'':voiceButton(n,m.en))+translation(m.zh,s.lang)+'<small class="muted">'+e(m.at||'')+'</small></div></div>').join('')+'<p class="small muted">要回覆小島上的訊息，請用小島的 Phone。</p></details>':'';}
function renderPrivate(s,n){
 const history=s.privateThreads[n]||[],stats=relationshipStats(s,n);
 return (lifeOffer(s)?.n===n?renderLifeOffer(s):'')+'<h3>訊息</h3>'+(history.length?history.map(h=>'<p class="small muted">Day '+h.day+' · '+clockText(h.minute)+'</p>'+h.lines.map(l=>'<div class="island-group-line">'+avatar(l.n)+'<div class="island-bubble '+(l.n==='Chloe'?'self':'')+'">'+e(l.t)+voiceButton(l.n,l.t)+translation(l.z,s.lang)+'</div></div>').join('')).join(''):'<p>妳可以先傳訊息，不必等對方找妳。</p>')+renderTownMessages(s,n)+Object.entries(PRIVATE_TOPICS).map(([k,t])=>'<div class="island-option">'+b('data-island-action="private-reply" data-island-value="'+e(n)+'|'+k+'" '+(history.some(h=>h.day===s.day&&h.topic===k)?'disabled':''),t.t)+translation(t.z,s.lang,'選項中文')+'</div>').join('')+'<details class="mt-sm"><summary>主動邀約 · 自選地點與時間</summary><label>地點 <select id="islandInvitePlace" class="field">'+LOCS.filter(p=>['home','cafe','cinema','library','market','beach','house-'+n].includes(p.id)).map(p=>'<option value="'+e(p.id)+'">'+e(p.name)+'</option>').join('')+'</select></label><label>日期 <select id="islandInviteDay" class="field">'+Array.from({length:8},(_,i)=>'<option value="'+(s.day+i)+'">Day '+(s.day+i)+'</option>').join('')+'</select></label><label>時間 <input id="islandInviteTime" type="time" class="field" min="09:00" max="20:00" value="19:00"></label>'+b('data-island-action="personal-invite" data-island-value="'+e(n)+'"','傳送邀約','primary')+'<p class="small muted">目前為預編邀約情境；不可與已排定行程衝突。</p></details>'+memorySlot(n,'phone')+'<details class="ip-relationship"><summary>人物關係</summary><div class="island-social-stats">'+Object.entries(stats).map(([k,v])=>'<label style="display:block;margin:8px 0">'+e({familiarity:'熟悉程度',trust:'信任',rapport:'默契'}[k])+' · '+v+' / 100 <progress value="'+v+'" max="100" style="width:100%"></progress></label>').join('')+'</div><p class="small muted">初始數值是本作設定，不是從零攻略；不同互動會增加不同維度。</p></details>';
}
function renderContacts(s,ui){
 const key=String(ui.islandChat||'');const n=key.startsWith('contact:')?key.slice(8):'';
 if(Object.hasOwn(P,n)){
 const p=P[n],messages=deliveredMessages(s).filter(([id,v])=>EVENTS.some(ev=>ev.id===v.id&&ev.n===n));
 return '<section class="card"><div class="row">'+b('data-island-chat="contacts"','← 聯絡人')+'</div><h2>'+e(s.phoneSocial.settings.nicknames[n]||p.zh)+' · '+e(n)+'</h2>'+renderPrivate(s,n)+(messages.length?'<h3>對方傳來的訊息</h3>'+messages.map(([id,v])=>b('data-island-chat="'+e(id)+'"','Day '+v.day+' · '+clockText(v.minute)+' · '+EVENTS.find(ev=>ev.id===v.id).t)).join(''):'')+'<details><summary>朋友資料</summary>'+npc(n,s)+'<p>目前位置：'+e(LOCS.find(x=>x.id===npcLocation(n,s))?.name||'私人時間／休息')+'</p><p>常去的地點（依日期和邀約調整）：'+p.schedule.map(x=>e(LOCS.find(l=>l.id===x)?.name||x)).join(' · ')+'</p></details></section>';
 }
 return '<section class="card"><h2>聯絡人 · '+Object.keys(P).length+' 位</h2><div class="island-people">'+Object.keys(P).map(n=>'<button type="button" class="island-message" data-island-chat="contact:'+e(n)+'">'+avatar(n)+'<span><strong>'+e(s.phoneSocial.settings.nicknames[n]||P[n].zh)+' · '+e(n)+'</strong><small>'+e(RELATION_BASE[n])+'</small></span></button>').join('')+'</div></section>';
}
function renderGroups(s,ui){
 const current=String(ui.islandChat||''),groups=Object.entries(s.groups);
 const editing=current.startsWith('group-edit:'),id=editing?current.slice(11):current.startsWith('group:')?current.slice(6):'',g=Object.hasOwn(s.groups,id)?s.groups[id]:null;
 const back=b('data-island-chat=""','← 全部訊息');
 if(current==='group-new'||editing&&g)return '<section class="card"><h2>'+(editing?'管理群組':'建立新群組')+'</h2>'+back+'<label>群組名稱 <input class="field" id="islandGroupName" maxlength="40" value="'+e(editing?g.name:'')+'" placeholder="自己取名字"></label><p>選擇至少兩位朋友（克洛伊會自動加入）</p><div class="island-people">'+Object.keys(P).map(n=>'<label class="island-person"><input type="checkbox" data-island-group-member value="'+e(n)+'" '+(editing&&g.members.includes(n)?'checked':'')+'>'+avatar(n)+'<span>'+e(n)+'<small>'+e(RELATION_BASE[n])+'</small></span></label>').join('')+'</div>'+b(editing?'data-island-action="group-edit" data-island-value="'+e(id)+'"':'data-island-action="group-create"',editing?'儲存群組變更':'建立群組','primary')+'</section>';
 if(g)return '<section class="card"><div class="row">'+back+b('data-island-chat="group-edit:'+e(id)+'"','管理名稱與成員')+'</div><h2>'+e(g.name)+'</h2><p>Chloe · '+g.members.map(e).join(' · ')+'</p><p class="small muted">Day '+g.day+' 建立 · 島內模擬群組</p>'+(g.history||[]).map(h=>'<p class="small muted">Day '+h.day+' · '+clockText(h.minute)+'</p>'+h.lines.map(l=>'<div class="island-group-line">'+(l.n==='Chloe'?avatar('Chloe'):npc(l.n,s))+'<div class="island-bubble '+(l.n==='Chloe'?'self':'')+'">'+e(l.t)+voiceButton(l.n,l.t)+translation(l.z,s.lang)+'</div></div>').join('')).join('')+((g.history||[]).length>=120?'<p>本群組已達對話保存上限，可建立新群組繼續。</p>':'<h3>想聊什麼？</h3>'+Object.entries(GROUP_OPTIONS).map(([k,o])=>'<div class="island-option">'+b('data-island-action="group-reply" data-island-value="'+e(id)+'|'+k+'"',o.t)+translation(o.z,s.lang,'選項中文')+'</div>').join(''))+'</section>';
 if(current==='group-legacy')return '<section class="card"><h2>舊群組紀錄</h2>'+back+GROUP.map(([n,t,z])=>'<div class="island-group-line">'+npc(n,s)+'<div class="island-bubble">'+e(t)+voiceButton(n,t)+translation(z,s.lang)+'</div></div>').join('')+Object.entries(s.group).map(([d,k])=>'<p>Day '+e(d.replace(':',''))+' · '+e({joke:"This group needs a lawyer.",help:"Let's check the facts first.",quiet:"I'm going back to bed."}[k]||k)+'</p>').join('')+'</section>';
 return '<section class="card"><h2>我的群組</h2>'+b('data-island-chat="group-new"','＋ 自己建立群組','primary')+(groups.length?groups.map(([key,g])=>'<button type="button" class="island-message" data-island-chat="group:'+e(key)+'"><span><strong>'+e(g.name)+'</strong><small>Chloe · '+g.members.map(e).join(' · ')+'</small></span><span>›</span></button>').join(''):'<p>還沒有自訂群組。妳決定想邀請誰。</p>')+(Object.keys(s.group).length?b('data-island-chat="group-legacy"','查看舊群組紀錄'):'')+'</section>';
}
function deeperConversation(ev,s,channel,msg,k,i){
 const options=DEEP_BRANCHES[ev.id]?.[i];if(!options)return '';const j=s.followChoices[k],chosen=options[j];
 const acc=P[ev.n]?.accent==='美式'?'en-US':'en-GB';
 if(chosen)return '<div class="island-bubble self">'+e(chosen[0])+translation(chosen[1],s.lang)+'</div><div class="island-bubble">'+e(chosen[2])+'<div class="mt-sm">'+b('data-speak="'+e(chosen[2])+'" data-speak-character="'+e(ev.n)+'" data-speak-accent="'+acc+'"','🔊 聽回應','sm')+'</div>'+translation(chosen[3],s.lang)+'</div><details class="translation-fold"><summary>語氣與用法</summary><p>'+e(chosen[5])+'</p></details>';
 return '<h3>接下來想怎麼回？</h3><p class="small muted">每條回應都延續妳剛才的選擇；不必討好任何人。</p><div class="stack">'+options.map((o,j)=>'<div class="island-option">'+b('data-island-action="follow-reply" data-island-value="'+ev.id+'|'+j+'|'+channel+(msg?'|'+msg.key:'')+'"',o[0])+translation(o[1],s.lang,'選項中文')+'</div>').join('')+'</div>';
}
function conversation(ev,s,channel,msg=null){const k=(msg?msg.day+':':dk(s))+channel+':'+ev.id,i=s.choices[k],done=Number.isInteger(i)&&!!ev.choices[i],acc=P[ev.n]?.accent==='美式'?'en-US':'en-GB';return '<article class="island-conversation">'+npc(ev.n,s)+'<div class="island-bubble">'+e(ev.t)+'<div class="mt-sm">'+b('data-speak="'+e(ev.t)+'" data-speak-character="'+e(ev.n)+'" data-speak-accent="'+acc+'"','🔊 聽他說','sm')+'</div>'+translation(ev.z,s.lang)+'</div>'+(done?'<div class="island-bubble self">'+e(ev.choices[i].t)+translation(ev.choices[i].z,s.lang)+'</div><div class="island-bubble">'+e(ev.choices[i].r)+'<div class="mt-sm">'+b('data-speak="'+e(ev.choices[i].r)+'" data-speak-character="'+e(ev.n)+'" data-speak-accent="'+acc+'"','🔊 聽回應','sm')+'</div>'+translation(ev.choices[i].rz,s.lang)+'</div>'+deeperConversation(ev,s,channel,msg,k,i)+'<small>首輪回覆已完成 · 日常互動 +'+ev.choices[i].delta+'</small>'+(ev.choices[i].delta>0&&(s.relations[ev.n]||0)>=3?' <small>已解鎖本次日常的後續邀約／對話。</small>':'')+'':'<p class="small muted">自由回覆，沒有唯一正解</p><div class="stack">'+ev.choices.map((o,j)=>'<div class="island-option">'+b('data-island-action="reply" data-island-value="'+ev.id+'|'+j+'|'+channel+(msg?'|'+msg.key:'')+'"',o.t)+translation(o.z,s.lang,'選項中文')+'</div>').join('')+'</div>')+(msg&&inviteMeta[ev.id]&&!s.appointments[msg.key]&&!(done&&i===2&&['percy-beach','harry-cinema','draco-invite','eddie-follow','percy-follow','hermione-follow'].includes(ev.id))?'<div class="row">'+b('data-island-action="invite" data-island-value="'+e(msg.key)+'"','接受邀約 · 加入行事曆')+'</div>':'')+'<details class="translation-fold"><summary>語言發現 · '+e(ev.word)+'</summary><p>'+e(ev.en)+' · '+e(ev.zh)+'</p><div class="row">'+b('data-speak="'+e(ev.word)+'" data-speak-accent="'+acc+'"','🔊 聽單字','sm')+b('data-island-word="'+ev.id+'"','＋加入記憶寶庫','sm')+'</div></details></article>';}
const MAP='<img class="island-land" src="./assets/maps/english-island.webp?v=20261212-maps1" alt="" width="1280" height="736" decoding="async">';
function map(s){return '<div class="island-map">'+MAP+LOCS.filter(p=>!p.host).map(p=>'<button class="island-pin '+(s.place===p.id?'selected':'')+'" style="--x:'+p.x+'%;--y:'+p.y+'%" data-island-action="go" data-island-value="'+p.id+'"><span>'+e(p.en)+'</span><small>'+e(p.name)+'</small></button>').join('')+'</div>';}
function work(s){
 const role=CAREER_ROLES[s.place];if(!role)return '';const tasks=shiftTasks(s,s.place),r=s.jobs[dk(s)+s.place]||{},step=Number(r.step)||0,w=tasks[step],p=careerProgress(s,s.place);
 return '<section class="card"><div class="eyebrow">CAREER SIMULATOR · '+e(role.role)+'</div><h2>'+e(role.name)+'</h2><p>'+e(p.rank)+' · 已完成 '+p.days+' 個班次 · 本日薪資 £'+(r.done?(r.pay||role.pay):role.pay+p.bonus)+'</p><progress max="'+tasks.length+'" value="'+(r.done?tasks.length:step)+'" style="width:100%"></progress><p>今日工作 '+(r.done?tasks.length:step)+' / '+tasks.length+'</p>'+(r.feedback?'<p class="callout">'+e(r.feedback)+'</p>':'')+(r.done?'<p>今日班次完成，薪資已入帳，明天再來。</p>':w?'<h3>任務 '+(step+1)+'</h3><p>'+e(w.q)+'</p>'+translation(w.zh,s.lang)+w.opts.map((o,i)=>'<div class="island-option">'+b('data-island-action="work" data-island-value="'+i+'"',o)+translation(w.z[i],s.lang,'選項中文')+'</div>').join(''):'')+'<p class="small muted">完成 4／10 個班次可晉升並加薪；同一地點每天只能領一次薪資，答錯可重新練習。</p></section>';
}

function renderClockPanel(s,ui){
 const sleep=ui.islandClock==='sleep',adjust=ui.islandClock==='set',step=TIME_STEPS.includes(Number(ui.islandStep))?Number(ui.islandStep):15;
 const day=Number(ui.islandSetDay)||s.day,raw=String(ui.islandSetTime||clockText(s.minute)),parts=raw.split(':').map(Number),minute=parts[0]*60+parts[1];
 const next=previewClock(s,sleep?'sleep':adjust?'set-time':'time',adjust?day+'|'+minute:step);
 const leaving=next?Object.keys(P).filter(n=>npcLocation(n,s)===s.place&&npcLocation(n,next)!==next.place):[],arriving=next?Object.keys(P).filter(n=>npcLocation(n,s)!==s.place&&npcLocation(n,next)===next.place):[];
 const dayChoices=Array.from({length:s.day+1},(_,i)=>i+1);
 const controls=adjust?'<div class="row"><label>日期 <select class="field" id="islandSetDay">'+dayChoices.map(d=>'<option value="'+d+'" '+(d===day?'selected':'')+'>Day '+d+'</option>').join('')+'</select></label><label>時間 <input class="field" type="time" id="islandSetTime" value="'+e(raw)+'"></label>'+(s.day>1||s.minute!==START?b('data-island-action="day1"','直接回到 Day 1 · 09:00'):'')+'</div><p class="small muted">可隨時回到 Day 1 或任意較早日期與時間；已取得的學習、金錢、物品與關係不會重置。</p>':!sleep?'<div class="row">'+TIME_STEPS.map(v=>b('data-island-step="'+v+'" aria-pressed="'+(step===v)+'"',v+' 分鐘',step===v?'primary':'')).join('')+'</div>':'';
 return '<section class="island-clock-panel"><div class="eyebrow">TIME CONTROL · PREVIEW</div><h3>'+(sleep?'睡到隔天 09:00':adjust?'調整日期與時間':'選擇要經過的時間')+'</h3><div class="island-clock-display"><div><small>現在</small><strong>'+e(dayLabel(s))+'</strong></div><span>→</span><div><small>確認後</small><strong>'+e(next?dayLabel(next):'請輸入有效時間')+'</strong></div></div>'+controls+'<p class="small muted">'+(leaving.length?'離開目前地點：'+leaving.join('、')+'。 ':'')+(arriving.length?'將抵達：'+arriving.join('、')+'。 ':'')+(next&&!leaving.length&&!arriving.length?'目前地點的 NPC 暫無變動。':'')+'</p><div class="row">'+b('data-island-clock="cancel"','取消（不改時間）')+b('data-island-clock="commit" '+(!next?'disabled':''),sleep?'確認睡覺':adjust?'確認調整':'確認前進 '+step+' 分鐘','primary')+'</div></section>';
}

// The real IndexedDB library is the source of truth. Do not duplicate or save novel text in the island record.
const SHELF_CAPACITY=12;
function bookShelfData(books=[]){
 const unique=[...new Map(books.filter(b=>b&&typeof b.id==='string'&&b.id).map(b=>[b.id,b])).values()];
 const cases=[];for(let i=0;i<unique.length;i+=SHELF_CAPACITY)cases.push(unique.slice(i,i+SHELF_CAPACITY));return {books:unique,cases};
}
const HOME_ACTIVITIES={
 tea:{name:'喝下午茶',item:'tea',t:"Shall we put the kettle on and catch up properly?",z:'我們泡壺茶，好好聊聊近況吧？',trait:'familiarity',responses:{
  Riven:["Wrap your hands round the mug. The harbour wind gets into your bones.", "雙手捧著杯子。港口的風冷到骨子裡。"],
  Pansy:["The plum cup suits you. Milk's there if you insist.", "梅紫色的杯子襯妳。非加不可的話，牛奶在那。"],
  Susie:["Tea for you. A short espresso for me. What's on your mind?", "妳喝茶。我來杯濃縮。有什麼心事？"],
  Freddy:["Do use the good china. Eddie thinks I sold it.", "用那套好瓷器。Eddie 還以為我賣了。"],
  Eddie:["I'll put the estate papers away. Tea deserves a clear table.", "我把莊園文件收起來。喝茶得有張乾淨桌子。"],
  Jason:["I'll pour. Take the seat with the view.", "我來倒。妳坐看得到風景的位置。"],
  Clarisse:["Strong tea. We've both done enough running today.", "泡濃一點。今天我們兩個都跑夠了。"],
  George:["Use the blue pot. Fred tested the other one this morning.", "用藍壺。另一隻 Fred 早上測試過。"],
  Fred:["Tea first. If the spoon whistles, that's the new one.", "先喝茶。如果湯匙吹口哨，那就是新款。"],
  Adrian:["Smell this before you sip. That's lemon balm from the balcony.", "先聞再喝。這是陽台種的檸檬香蜂草。"],
  Lucian:["Leave the curtains drawn. The steam catches the lamplight.", "窗簾拉上吧。燈光照得到茶杯的熱氣。"],
  Cassian:["Take the gilt cup. The handle fits your hand better.", "用那隻描金的杯子吧。杯耳更合妳的手。"],
  Theodore:["Leave the leaves in a moment longer. Listen to the rain.", "再泡一下。聽聽雨聲。"],
  Annabeth:["Set the pot here. The table only wobbles on that corner.", "茶壺擺這裡。只有那個桌角會晃。"],
  Percy:["Tea's good. One afternoon without seawater in my drink would be nice.", "茶很好。今天下午杯子裡終於不用摻海水了。"],
  Ron:["I'll fetch the biscuits if you pour.", "妳倒茶，我拿餅乾。"],
  Harry:["I'll make two mugs. Tell me how today actually went.", "我泡兩杯。今天過得怎樣？說真的。"],Draco:["At last, a civilised suggestion. I'll get the cups, Lottie.","終於有個文明的提議。我來拿杯子，Lottie。"],Hermione:["Lovely. I've been meaning to tell you about a book.","太好了。我一直想跟妳說一本書的事。"],Luke:["Sounds good, sweetheart. You've got time to breathe now.","好啊，親愛的。現在妳可以喘口氣了。"]},defaultReply:["I'd love to. We haven't had a proper catch-up in ages.","我很樂意。我們好久沒好好聊了。"]},
 read:{name:'一起讀書',t:"How about we read for a while, then swap recommendations?",z:'我們先讀一會兒，再交換推薦書單怎樣？',trait:'trust',responses:{
  Riven:["This one's a harbour log. See how the handwriting changes in a storm?", "這本是港務日誌。妳看，遇到風暴時連筆跡都變了。"],
  Pansy:["Pass me the one with the dreadful jacket. I'm curious despite myself.", "把封面難看的那本遞來。我居然有點好奇。"],
  Susie:["Read me the clause. The interesting bit usually follows unless.", "念那條給我聽。精彩的部分通常接在「除非」後面。"],
  Freddy:["I've read the auction catalogue cover to cover. Does that count?", "我把拍賣圖錄從頭讀到尾了。那樣算嗎？"],
  Eddie:["My father marked this passage. I never agreed with his reading.", "父親在這段做了記號。我一直不同意他的解讀。"],
  Jason:["This copy opens straight to the Roman chapter. That's my fault.", "這本一翻就到羅馬那章。是我翻太多次了。"],
  Clarisse:["Give me the campaign map first. Then I'll read their excuses.", "先給我戰役地圖。看完再讀他們的藉口。"],
  George:["Check the footnote. That's where they admit it didn't work.", "看看註腳。他們在那裡才承認失敗了。"],
  Fred:["Skip to the bit marked absolutely inadvisable. That's our chapter.", "直接翻到寫著「極不建議」那段。那章就是寫給我們的。"],
  Adrian:["See the pressed leaf? I collected it the day I bought the book.", "看到壓在裡面的葉子嗎？是我買書那天撿的。"],
  Lucian:["Read the ending aloud. I want to hear how the silence falls.", "把結尾念出來。我想聽聽沉默落在哪裡。"],
  Cassian:["Look at the paper against the light. There's a maker's mark.", "把紙對著光看。有造紙人的印記。"],
  Theodore:["Hold the page by the edge. There's a note in the gutter.", "拿書頁邊緣。書縫裡有行字。"],
  Luke:["Pick a page. I'll read with you as long as you like.", "挑一頁吧。妳想讀多久我就陪多久。"],
  Hermione:["Read the last paragraph twice. It changes what the opening means.", "最後一段讀兩次。讀完再看開頭，意思會變。"],
  Ron:["You pick first. Last time I accidentally started with the sequel.", "妳先挑。上次我不小心從續集開始讀。"],
  Draco:["The annotations are mine. The previous owner had considerably worse handwriting.", "批註是我的。上一位藏家的字可難看多了。"],Harry:["Sounds perfect, Cleo. No need to fill every minute with conversation.","太好了，Cleo。不用每分鐘都講話。"],Annabeth:["Deal. I'll show you the passage I bookmarked.","成交。我給妳看我加書籤的那段。"],Percy:["Sure, as long as you don't quiz me on every page.","可以，只要妳不要每頁都考我。"]},defaultReply:["Good idea. Let me know if you come across anything interesting.","好主意。看到有趣的內容就告訴我。"]},
 music:{name:'分享音樂',item:'vinyl',t:"Pick a record. I want to hear what you've been listening to lately.",z:'挑張唱片吧。我想聽聽你最近都在聽什麼。',trait:'rapport',responses:{
  Riven:["Wait for the foghorn to fade. Then drop the needle.", "等霧號停了，再把唱針放下。"],
  Pansy:["Something with a little poise. Yes, that sleeve, the green one.", "挑首有點風度的。對，綠色唱片套那張。"],
  Susie:["Put the record on. I'll silence the phone for one side.", "放吧。這一面播完前，我把手機靜音。"],
  Eddie:["The quartet, please. It used to carry all the way to the drive.", "放四重奏吧。以前在車道上都聽得見。"],
  Jason:["Try the brass recording. Reminds me of mornings at camp.", "放銅管那張吧。讓我想起營地的早晨。"],
  Clarisse:["Put on the drums. Finally, a beat worth keeping up with.", "放鼓樂。總算有個值得跟上的節拍。"],
  George:["Play side B. Fred hasn't discovered the quiet side yet.", "播 B 面。Fred 還沒發現這面比較安靜。"],
  Fred:["That pop on the recording? Best bit. Entirely my contribution.", "錄音裡那聲砰？最精彩了。完全是我的功勞。"],
  Adrian:["Open the balcony door. The blackbird always answers this tune.", "把陽台門打開。那隻烏鶇每次都會跟這個調子唱。"],
  Lucian:["The cello, after dark. You'll hear why.", "天黑後聽大提琴。聽了妳就懂。"],
  Cassian:["Try the waltz. My grandmother used to count it under her breath.", "放那首圓舞曲吧。我祖母以前會小聲數拍子。"],
  Theodore:["Piano, I think. Something that leaves room between the notes.", "鋼琴吧。挑一首音與音之間有留白的。"],
  Luke:["Leave the window open. I like hearing the rain behind the guitar.", "窗戶開著吧。我喜歡吉他聲後面混著雨聲。"],
  Annabeth:["Wait for the bridge. Hear how it holds the two halves together?", "等一下聽間奏。聽得出它怎麼把前後兩段接起來嗎？"],
  Hermione:["Hear that phrase come back in a different key?", "有聽到那段旋律換了個調又回來嗎？"],
  Ron:["Turn it up. I know the chorus, give or take the words.", "大聲一點。副歌我會唱，歌詞就不好說了。"],
  Harry:["This one reminds me of the drive home. Leave it on?", "這首讓我想到回家的路。讓它播完好嗎？"],
  Draco:["Listen for the second violin. Everyone misses its entrance.", "注意第二小提琴。大家總是漏聽它進來的那一刻。"],Freddy:["An excellent opportunity to demonstrate my impeccable taste.","這是展示我無懈可擊音樂品味的絕佳機會。"],Percy:["Okay, but I'm not taking responsibility for the playlist.","好啊，但我不會為歌單負責。"]},defaultReply:["All right. Then it's your turn to choose the next one.","好啊。下一首就換妳選。"]},
 talk:{name:'坐下來聊天',t:"It's nice not having to rush off somewhere for once.",z:'難得不用急著趕去別的地方，真好。',trait:'rapport',responses:{
  Riven:["Watch the lights on the water. That's the last boat coming in.", "看水上的燈。最後一艘船回港了。"],
  Pansy:["Sit here. I want the entire story before anybody tidies it up.", "坐這裡。我想聽完整經過，趁大家還沒把它修飾得太好聽。"],
  Susie:["You've got my attention. What did you want to ask?", "我在聽。妳想問什麼？"],
  Freddy:["If anyone rings, we've been here all afternoon. Tea?", "有人打來的話，我們整個下午都在這。喝茶嗎？"],
  Eddie:["The estate can manage without me until the pot is empty.", "喝完這壺之前，莊園少我一個也能運轉。"],
  Clarisse:["Sit. I said you earned a break, didn't I?", "坐。我說過妳該休息了吧？"],
  George:["You can usually tell how testing went by counting the spoons left.", "通常數一數還剩幾支湯匙，就知道測試順不順利。"],
  Fred:["Promise you'll hear the whole idea before you say no?", "先答應我，聽完整個點子再說不行？"],
  Adrian:["I filled a page drawing one seedpod today. Want to see?", "今天光畫一個種莢就畫滿一頁。想看嗎？"],
  Lucian:["Stay until the moon clears the sill. There's a story about that shadow.", "待到月光越過窗臺吧。那道影子有個故事。"],
  Cassian:["Tell me where you found that brooch. Someone made it by hand.", "跟我說說那枚胸針哪來的。那是手工做的。"],
  Theodore:["I wondered when you'd notice that letter.", "我一直在想，妳什麼時候會注意到那封信。"],
  Luke:["Sit a little longer. You don't owe me an explanation.", "再坐一會。妳不用向我解釋。"],
  Annabeth:["Give me a scrap of paper. I want to draw you the staircase I saw.", "給我一張紙。我想畫今天看到的樓梯給妳看。"],
  Percy:["I saw something weird down by the pier. Weird even for me.", "我在碼頭看到個怪東西。連我都覺得怪。"],
  Hermione:["I did make a list for today. Oh, it can wait.", "我是列了今天的清單。唉，晚點再管它。"],
  Harry:["We can stay a bit. Nobody needs rescuing just now.", "我們可以多坐一下。眼下沒人等著我們去救。"],Draco:["Careful, Windsor. You're beginning to sound suspiciously relaxed.","小心啊，溫莎。妳聽起來放鬆得令人懷疑。"],Ron:["Exactly. And for once nobody's asking me to explain anything.","完全同意。難得也沒人要我解釋任何事。"],Jason:["Yeah. We should do this more often.","對啊。我們應該常常這樣。"]},defaultReply:["Agreed. Let's enjoy the quiet while it lasts.","同意。趁安靜還在，好好享受吧。"]}
};
const GUEST_SCHEDULE=[{n:'Harry',gift:'mug',t:"I was passing by and picked up something for your kitchen. Mind if I drop in?",z:'我剛好經過，幫妳廚房買了個小東西。可以順道拜訪嗎？'},{n:'Hermione',gift:'lamp',t:"I've found something useful for your reading corner. Are you in?",z:'我找到一個適合妳閱讀角落的東西。妳在家嗎？'},{n:'Percy',gift:'plant',t:"Hey, Princess! I've got something for your place. You home?",z:'嘿，Princess！我有個東西要送妳家。妳在嗎？'},
 {"n": "Draco", "gift": "tea", "t": "I have a tin of Earl Grey that deserves a proper pot. Is yours free?", "z": "我有罐伯爵茶，值得用把好茶壺泡。妳的茶壺有空嗎？"},
 {"n": "Ron", "gift": "cake", "t": "I've got half a cake. Say yes quickly or it'll be a quarter.", "z": "我帶了半個蛋糕。快答應，不然只剩四分之一了。"},
 {"n": "Annabeth", "gift": "poster", "t": "I found an old plan of the island. Can we spread it out at yours?", "z": "我找到一張島上的老地圖。能去妳家攤開來看嗎？"},
 {"n": "Theodore", "gift": "vinyl", "t": "Found that quiet piano recording. Shall I bring it over?", "z": "找到那張安靜的鋼琴錄音了。我帶過去？"},
 {"n": "Cassian", "gift": "mug", "t": "The glaze on this cup changes in sunlight. May I show you by your window?", "z": "這杯子的釉色會隨日光變化。能借妳的窗邊示範嗎？"},
 {"n": "Fred", "gift": "cake", "t": "Fancy a slice? George has already eaten one and he's still George.", "z": "要吃一塊嗎？George 已經吃過了，他還是 George。"},
 {"n": "George", "gift": "tea", "t": "I've rescued the tea before Fred could improve it. Kettle on?", "z": "我趕在 Fred 改良之前救出了茶葉。燒水嗎？"},
 {"n": "Luke", "gift": "tea", "t": "Long day? I can bring tea and leave the questions outside.", "z": "今天累嗎？我可以帶茶去，把問題留在門外。"},
 {"n": "Eddie", "gift": "vinyl", "t": "I found the quartet we discussed. Fifteen minutes before my next call. May I?", "z": "我找到我們聊過的四重奏了。下通電話前有十五分鐘，方便嗎？"},
 {"n": "Freddy", "gift": "poster", "t": "I've acquired a masterpiece. Could we check the signature in better light?", "z": "我弄到了一幅傑作。能借妳家好一點的光線看看簽名嗎？"},
 {"n": "Susie", "gift": "mug", "t": "Two coffees, ten minutes. I want your take on something. In?", "z": "兩杯咖啡，十分鐘。有件事想聽妳的意見。在家嗎？"},
 {"n": "Adrian", "gift": "plant", "t": "That cutting finally has roots. Got a spot out of direct sun?", "z": "那株插枝終於長根了。妳家有陽光不直射的地方嗎？"},
 {"n": "Lucian", "gift": "vinyl", "t": "There's a story hidden in the last track. Shall we listen together?", "z": "最後一首藏著一個故事。一起聽嗎？"},
 {"n": "Clarisse", "gift": "cake", "t": "Training's over. I saved you a slice. Are you home?", "z": "訓練結束了。我幫妳留了一塊蛋糕。在家嗎？"},
 {"n": "Jason", "gift": "poster", "t": "I've marked the best stargazing spots on a chart. Want a copy?", "z": "我在圖上標了幾個觀星的好地方。要一份嗎？"},
 {"n": "Pansy", "gift": "tea", "t": "I bought the jasmine blend. Tell me honestly if it tastes like perfume.", "z": "我買了茉莉調茶。喝起來像香水的話，可得跟我說實話。"},
 {"n": "Riven", "gift": "poster", "t": "The harbour looks different on this old chart. Can I show you?", "z": "這張舊海圖上的港口有些不同。能拿去給妳看嗎？"}];
function guestOffer(s){
 if(s.day<2||s.minute<900||s.minute>1140||s.day%2!==0||Object.values(s.appointments).some(a=>a.status==='planned'&&a.day===s.day&&Math.abs(a.minute-s.minute)<120))return null;
 const previous=Object.keys(s.guestOffers).some(id=>id.startsWith('visitor:'+s.day+':'));
 if(previous)return null;
 const visitor=GUEST_SCHEDULE[(s.day/2-1)%GUEST_SCHEDULE.length];
 return {...visitor,id:'visitor:'+s.day+':'+visitor.n};}
function roomActivity(s,host,room){
 if(npcLocation(host,s)!==s.place)return '';
 const type=/kitchen|tea|dining|coffee|espresso/i.test(room.en)?'tea'
  :/library|archive|study|folio|reading|desk|drafting/i.test(room.en)?'read'
  :/salon|parlour|lounge|living|pavilion/i.test(room.en)?'music':'talk';
 const done=s.homeActivities[dk(s)+host+':'+type];
 const action=HOME_ACTIVITIES[type];
 const content=done?done.lines.map(line=>'<p><strong>'+e(line.n)+'</strong> '+e(line.t)+translation(line.z,s.lang)+'</p>').join('')
  :b('data-island-action="home-activity" data-island-value="'+host+'|'+type+'"','和 '+host+' '+action.name,'sm');
 return '<section class="room-cabinet visit-activity"><strong>'+e(done?'今日回憶':room.zh)+'</strong>'+content+'</section>';
}
function renderHomeSocial(s){
 const offer=guestOffer(s),visitors=Object.keys(P).filter(n=>npcLocation(n,s)==='home'),loc=LOCS.find(x=>x.id===s.place),people=loc?.host?[loc.host].filter(n=>npcLocation(n,s)===s.place):visitors;
 return '<section class="room-cabinet" id="home-social"><h3>'+(loc?.host?'一起度過時間':'Home visits · 居家社交')+'</h3><p class="small muted">透過聯絡人安排來訪或拜訪；在家時也可能收到朋友主動串門邀請。</p>'+(!loc?.host?b('data-island-mode="homes"','拜訪朋友家')+b('data-island-mode="phone"','邀請朋友 · 手機'):'')+(s.place==='home'&&offer&&!s.guestOffers[offer.id]?'<div class="card">'+npc(offer.n,s)+'<div class="island-bubble">'+e(offer.t)+translation(offer.z,s.lang)+'</div><div class="row">'+b('data-island-action="guest-offer" data-island-value="accept"','歡迎來訪','primary')+b('data-island-action="guest-offer" data-island-value="later"','改天再來')+'</div></div>':'')+people.map(n=>'<article class="card">'+npc(n,s)+'<div class="row">'+Object.entries(HOME_ACTIVITIES).map(([id,a])=>{const done=s.homeActivities[dk(s)+n+':'+id],locked=a.item&&s.place==='home'&&!s.items.includes(a.item);return b('data-island-action="home-activity" data-island-value="'+n+'|'+id+'" '+(done||locked?'disabled':''),done?'✓ '+a.name:locked?a.name+'（需購買家具）':a.name);}).join('')+'</div>'+Object.values(s.homeActivities).filter(h=>h.n===n&&h.day===s.day&&h.place===s.place).map(h=>h.lines.map(l=>'<div class="island-group-line">'+avatar(l.n)+'<div class="island-bubble '+(l.n==='Chloe'?'self':'')+'">'+e(l.t)+voiceButton(l.n,l.t)+translation(l.z,s.lang)+'</div></div>').join('')).join('')+'</article>').join('')+(!people.length?'<p>目前沒有朋友在這裡，先安排一個邀約吧。</p>':'')+renderHomeHistory(s,loc?.host||'')+'</section>';
}
function renderHomes(s){return renderFriendDirectory(s,P,HOME_NAMES,LOCS,npc,npcLocation,b);}
function renderWardrobe(s){const sets={casual:'日常便服',school:'魔法學院制服',camp:'混血營服裝',evening:'晚間禮服',coat:'羊毛外套'};return '<section class="room-cabinet"><h3>衣櫃 · Wardrobe</h3>'+portrait('Chloe', s.outfit)+'<p>目前穿搭設定：'+e(sets[s.outfit])+'</p><div class="row">'+Object.entries(sets).map(([id,t])=>b('data-island-action="outfit" data-island-value="'+id+'" '+(id==='coat'&&!s.items.includes('coat')?'disabled':'')+' aria-pressed="'+(s.outfit===id)+'"',t,s.outfit===id?'primary':'')).join('')+'</div><p class="small muted">營服和晚間禮服有專屬肖像；其他服裝目前保留原有核准肖像，不假裝已製作新美術。</p><details class="wardrobe-history"><summary>最近穿搭 · '+s.outfitHistory.length+' 次</summary>'+(s.outfitHistory.length?s.outfitHistory.slice().reverse().map(v=>'<div class="row"><span>'+e(sets[v.outfit])+' · Day '+e(v.day)+' · '+clockText(v.minute)+'</span>'+b('data-island-action="outfit" data-island-value="'+e(v.outfit)+'" '+(v.outfit===s.outfit||v.outfit==='coat'&&!s.items.includes('coat')?'disabled':''),'再次穿上','sm')+'</div>').join(''):'<p>更換穿搭後會在這裡留下紀錄。</p>')+'</details></section>';}
function renderNovelShelves(ui={}){
 const {books,cases}=bookShelfData(ui.novelBooks||[]),palette=['#34594c','#784f42','#31485f','#80704a','#625171','#496a71','#9a6c44','#54643f'];
 if(ui.novelLibraryError)return '<section class="room-cabinet"><h3>Windsor Library</h3><p>本機書庫讀取失敗，請重新整理或到小說書庫檢查；不會刪除任何小說。</p>'+b('data-entry="novels"','查看書庫')+'</section>';
 if(ui.novelLibraryLoading)return '<section class="room-cabinet"><h3>Windsor Library</h3><p>正在讀取本機小說書庫…</p></section>';
 const spine=(book,i)=>{const title=String(book.title||'Untitled'),hash=[...book.id].reduce((n,ch)=>(n*31+ch.charCodeAt(0))>>>0,0),color=palette[hash%palette.length],chapters=Array.isArray(book.chapters)?book.chapters.length:0;return '<button type="button" data-open-book="'+e(book.id)+'" class="windsor-book-spine" style="--spine:'+color+';--spine-height:'+(98+hash%24)+'px" title="'+e(title)+'" aria-label="閱讀 '+e(title)+'"><span class="windsor-spine-title">'+e(title)+'</span><small>'+e(String(book.format||'BOOK').toUpperCase())+'</small></button>';};
 return '<section class="room-cabinet" id="windsorLibrary"><div class="room-cabinet-head"><div><div class="eyebrow">WINDSOR PRIVATE LIBRARY</div><h3>我的私人藏書室</h3><p class="small muted">'+books.length+' 本藏書 · '+Math.max(1,cases.length)+' 座書架 · 每座最多 '+SHELF_CAPACITY+' 本</p></div>'+b('data-entry="novels"','匯入／管理小說','primary sm')+'</div><p class="small muted">每本匯入的 EPUB／PDF 或其他支援格式都對應一本可點擊的書；書架滿了就自動增加下一座。書名過長可在下方清單查看。</p>'+(books.length?'<div class="windsor-library-grid windsor-library-room">'+cases.map((set,i)=>'<article class="windsor-bookcase"><div class="windsor-case-label">BOOKCASE '+String(i+1).padStart(2,'0')+' · '+set.length+'/'+SHELF_CAPACITY+'</div>'+[0,1].map(row=>'<div class="windsor-shelf-row">'+set.slice(row*6,row*6+6).map(spine).join('')+'</div>').join('')+'</article>').join('')+'</div><details><summary>所有藏書 · '+books.length+' 本</summary><div class="stack">'+books.map(book=>b('data-open-book="'+e(book.id)+'"',book.title||'Untitled')).join('')+'</div></details>':'<div class="windsor-library-grid windsor-library-room"><article class="windsor-bookcase"><div class="windsor-case-label">BOOKCASE 01 · 0/12</div><div class="windsor-shelf-row"></div><div class="windsor-shelf-row"></div></article></div><p>現在書架是空的，匯入第一本小說後就會出現第一本書。</p>')+'</section>';
}
const EPISODE_VOICES=Object.freeze({
 "Eddie slides a twelve-page lease across the café table. 'Freddy tried to sublet the back room to a company that refuses to disclose its owner.'": {
  "character": "Eddie",
  "text": "Freddy tried to sublet the back room to a company that refuses to disclose its owner."
 },
 "Eddie nods with relief. 'Sensible as always, Chloe. If they won't disclose basic details, we walk away.'": {
  "character": "Eddie",
  "text": "Sensible as always, Chloe. If they won't disclose basic details, we walk away."
 },
 "Eddie points to page nine. 'Look at that clause—cancelling costs five thousand pounds. Good catch!'": {
  "character": "Eddie",
  "text": "Look at that clause—cancelling costs five thousand pounds. Good catch!"
 },
 "Freddy blinks. 'Well, when you put it like that, it does sound rather suspicious.'": {
  "character": "Freddy",
  "text": "Well, when you put it like that, it does sound rather suspicious."
 },
 "Eddie grins. 'Postponing indefinitely sounds even better. Coffee is on me tomorrow.'": {
  "character": "Eddie",
  "text": "Postponing indefinitely sounds even better. Coffee is on me tomorrow."
 },
 "Hermione holds up two library logs. 'There is a glaring discrepancy between the digital checkout record and the handwritten ledger.'": {
  "character": "Hermione",
  "text": "There is a glaring discrepancy between the digital checkout record and the handwritten ledger."
 },
 "Hermione smiles. 'Exactly. Evidence before accusations. Look—the time was edited ten minutes ago.'": {
  "character": "Hermione",
  "text": "Exactly. Evidence before accusations. Look—the time was edited ten minutes ago."
 },
 "Draco raises an eyebrow. 'Finally someone asks coherently. Theo borrowed my card this morning.'": {
  "character": "Draco",
  "text": "Finally someone asks coherently. Theo borrowed my card this morning."
 },
 "Hermione sighs fondly. 'Thank you, Chloe. Next time, Theo, just ask for a photocopy!'": {
  "character": "Hermione",
  "text": "Thank you, Chloe. Next time, Theo, just ask for a photocopy!"
 },
 "Draco smirks. 'Acceptable compensation. I expect clotted cream.'": {
  "character": "Draco",
  "text": "Acceptable compensation. I expect clotted cream."
 },
 "'By the way, Eddie told me you stopped Freddy's shady lease yesterday by demanding full disclosure—brilliant move!'": {
  "character": "Hermione",
  "text": "By the way, Eddie told me you stopped Freddy's shady lease yesterday by demanding full disclosure—brilliant move!"
 },
 "'By the way, Eddie said you caught that hidden £5,000 clause in Freddy's lease yesterday—sharp eye!'": {
  "character": "Hermione",
  "text": "By the way, Eddie said you caught that hidden £5,000 clause in Freddy's lease yesterday—sharp eye!"
 },
 "Percy stares at forty bright-orange towels printed with 'Camp Half-Bread'. 'Okay, Princess, before Annabeth sees this—do we postpone the event?'": {
  "character": "Percy",
  "text": "Okay, Princess, before Annabeth sees this—do we postpone the event?"
 },
 "Percy lights up. 'Complimentary collector's towels! Annabeth can't even be mad if everyone loves them!'": {
  "character": "Percy",
  "text": "Complimentary collector's towels! Annabeth can't even be mad if everyone loves them!"
 },
 "Annabeth walks over approvingly. 'Smart resource allocation, Chloe. Way better than postponing.'": {
  "character": "Annabeth",
  "text": "Smart resource allocation, Chloe. Way better than postponing."
 },
 "Percy high-fives you. 'Best compromise ever. Your house is going to look like a palace.'": {
  "character": "Percy",
  "text": "Best compromise ever. Your house is going to look like a palace."
 },
 "Annabeth grins. 'Spoken like a true negotiator. That saves our weekend.'": {
  "character": "Annabeth",
  "text": "Spoken like a true negotiator. That saves our weekend."
 },
 "'Hey! Hermione told me you solved the library mystery fairly without blaming Draco—can you work that magic here too?'": {
  "character": "Percy",
  "text": "Hey! Hermione told me you solved the library mystery fairly without blaming Draco—can you work that magic here too?"
 },
 "'Hey! Draco told me you interrogated everyone at the library like a detective—please go easy on me!'": {
  "character": "Percy",
  "text": "Hey! Draco told me you interrogated everyone at the library like a detective—please go easy on me!"
 },
 "Susie pours Earl Grey while Freddy drops a scone into the teapot. 'Well,' Susie says smoothly, 'that was a minor setback.'": {
  "character": "Susie",
  "text": "Well, that was a minor setback."
 },
 "Susie laughs softly. 'Spot on, darling. You read understatement better than half of Mayfair.'": {
  "character": "Susie",
  "text": "Spot on, darling. You read understatement better than half of Mayfair."
 },
 "Susie raises her teacup. 'Sorted already? Efficient and merciful. I like your style.'": {
  "character": "Susie",
  "text": "Sorted already? Efficient and merciful. I like your style."
 },
 "Susie smiles. 'No contracts—Eddie will weep with joy. Count us all in.'": {
  "character": "Susie",
  "text": "No contracts—Eddie will weep with joy. Count us all in."
 },
 "Susie nods. 'Elegant and intimate. I'll bring a bottle of vintage sparkling cider.'": {
  "character": "Susie",
  "text": "Elegant and intimate. I'll bring a bottle of vintage sparkling cider."
 },
 "'I heard you turned Percy's Camp Half-Bread towels into a roaring success yesterday—pure British improvisation.'": {
  "character": "Susie",
  "text": "I heard you turned Percy's Camp Half-Bread towels into a roaring success yesterday—pure British improvisation."
 },
 "'I heard you rescued Percy's beach event with ruthless budget allocation yesterday—impressive work.'": {
  "character": "Susie",
  "text": "I heard you rescued Percy's beach event with ruthless budget allocation yesterday—impressive work."
 },
 "Draco steps inside Windsor House, scanning your furniture arrangement. 'I must admit, Lottie, your taste has undergone a substantial upgrade.'": {
  "character": "Draco",
  "text": "I must admit, Lottie, your taste has undergone a substantial upgrade."
 },
 "Everyone raises their mugs. Draco smirks: 'Impeccable hospitality. Even the tea is drinkable.'": {
  "character": "Draco",
  "text": "Impeccable hospitality. Even the tea is drinkable."
 },
 "Percy cheers: 'That explains the velvet sofa! Here's £80 from all of us for your next room!'": {
  "character": "Percy",
  "text": "That explains the velvet sofa! Here's £80 from all of us for your next room!"
 },
 "Hermione smiles warmly. 'With that momentum, your progress will be truly substantial.'": {
  "character": "Hermione",
  "text": "With that momentum, your progress will be truly substantial."
 },
 "Eddie laughs out loud. 'Now that would be a genuine miracle. Goodnight, Chloe.'": {
  "character": "Eddie",
  "text": "Now that would be a genuine miracle. Goodnight, Chloe."
 },
 "'Susie told me you matched her British understatement word for word yesterday. I'm almost impressed.'": {
  "character": "Draco",
  "text": "Susie told me you matched her British understatement word for word yesterday. I'm almost impressed."
 },
 "'Susie mentioned you sorted the entire tea disaster without blinking yesterday. Impeccable hospitality.'": {
  "character": "Draco",
  "text": "Susie mentioned you sorted the entire tea disaster without blinking yesterday. Impeccable hospitality."
 }
});
function episodeVoice(raw){const v=EPISODE_VOICES[raw];return v?'<div class="mt-sm"><small class="muted">'+e(v.character)+' · 角色台詞</small>'+b('data-speak="'+e(v.text)+'" data-speak-character="'+e(v.character)+'"','🔊 聽 '+v.character+' 說','sm')+'</div>':'';}
function renderDailyEpisode(s){
 const ep=DAILY_EPISODES[(Math.max(1,s.day)-1)%DAILY_EPISODES.length];
 const state=s.dailyEp[ep.id]||{picks:[],done:false,tag:''};
 const prevState=ep.recall?s.dailyEp[ep.recall.prev]:null;
 const recallLine=(ep.recall&&prevState?.tag&&ep.recall[prevState.tag])?ep.recall[prevState.tag]:'';
 const stepIdx=state.picks.length;
 const curStep=ep.steps[stepIdx];
 const wordsHtml=ep.words.map(w=>'<button type="button" class="btn sm" data-open-word="'+e(w)+'">'+e(w)+'</button>').join('');
 const historyHtml=state.picks.map((pickIdx,idx)=>{
  const st=ep.steps[idx],op=st?.opts?.[pickIdx];
  if(!op)return '';
  return '<div class="island-bubble self">'+e(op.t)+translation(op.z,s.lang)+'</div><div class="island-bubble">'+e(op.r)+episodeVoice(op.r)+translation(op.rz,s.lang)+'</div>';
 }).join('');
 return '<section class="card island-episode-card">'
  +'<div class="row between"><div><div class="eyebrow">DAILY 5-MIN EPISODE · DAY '+s.day+'</div><h2>🎬 '+e(ep.zh)+'</h2><small class="muted">'+e(ep.title)+' · 完播獎勵 +£'+ep.pay+'（可買溫莎小屋家具）</small></div><span class="tag '+(state.done?'ok':'neutral')+'">'+(state.done?'✓ 今日已完播':'進行中 '+stepIdx+'/'+ep.steps.length)+'</span></div>'
  +'<div class="row mt-sm" style="gap:6px;align-items:center"><span class="small muted">本集關鍵字：</span>'+wordsHtml+'</div>'
  +'<div class="island-conversation mt-sm">'+npc(ep.cast,s)
   +(recallLine?'<div class="callout info mb-0"><strong>🧠 延續昨天的選擇：</strong><p class="mt-sm mb-0">'+e(recallLine)+'</p>'+episodeVoice(recallLine)+'</div>':'')
   +'<div class="island-bubble">'+e(ep.opening)+episodeVoice(ep.opening)+translation(ep.openingZh,s.lang)+'</div>'
   +historyHtml
   +(state.done
    ?'<div class="callout ok mb-0"><strong>✓ 本集完成！（已領取 +£'+ep.pay+' 家具基金）</strong><p class="mt-sm mb-0">'+e(ep.cliffhanger)+'</p></div>'
    :'<h3>'+e(curStep.q)+'</h3>'+translation(curStep.zh,s.lang)+'<div class="stack">'+curStep.opts.map((o,i)=>'<div class="island-option">'+b('data-island-action="daily-ep-pick" data-island-value="'+ep.id+'|'+stepIdx+'|'+i+'"',o.t)+translation(o.z,s.lang,'選項中文')+'</div>').join('')+'</div>')
  +'</div></section>';
}

function renderHomeRoom(s,store,due,ui={}){
 const themeKey=ROOM_THEMES[s.roomTheme]?s.roomTheme:'studio',theme=ROOM_THEMES[themeKey];
 const timeClass=['room-time-morning','room-time-afternoon','room-time-evening'][s.slot]||'room-time-morning';
 const timeMeta=[
  ['☀️ 早晨陽光',"Good morning, Chloe. Tea is steeping — ready for a quick review?",'早安，克洛伊。茶剛泡好，趁早晨先翻幾張詞卡吧。'],
  ['🌤 午後暖光',"Soft afternoon light across the shelves — ideal for reading a chapter.",'午後陽光灑在書櫃上，正好適合讀一兩章小說。'],
  ['🌙 夜燈微光',"Lamps lit and sea breeze outside — unwind with radio or your diary.",'房間點起了暖燈，聽段原聲電台或寫下今天的日記吧。']
 ][s.slot]||['☀️ 早晨陽光','Welcome back to Windsor House.','歡迎回到溫莎小屋。'];
 const editingId=ui.islandDecor&&s.items.includes(ui.islandDecor)&&Object.hasOwn(FURNITURE,ui.islandDecor)?ui.islandDecor:'';
 const editingItem=editingId?SHOP.find(x=>x[0]===editingId):null;
 const sp=theme.spots;
 const hotspots=editingId?'':[
  {attr:'data-island-mode="bookshelves"',label:'📖 小說書架 · '+bookShelfData(ui.novelBooks||[]).books.length+' 本',pos:sp.novels},
  {attr:'data-entry="review"',label:'✨ 複習 '+due+' 詞',pos:sp.review},
  {attr:'data-entry="listening"',label:'📻 真人原聲',pos:sp.listening},
  {attr:'data-island-mode="diary"',label:'📓 島嶼日記',pos:sp.diary},
  {attr:'data-island-clock="sleep"',label:'🌙 睡覺休息',pos:sp.sleep}
 ].map(h=>'<button type="button" class="btn room-quick-action" '+h.attr+'>'+e(h.label)+'</button>').join('');
 const ownedShop=SHOP.filter(x=>s.items.includes(x[0]));
 const shownShop=ownedShop.filter(x=>!decorPosition(s,x[0]).hidden);
 const placedChips=shownShop.length
  ? shownShop.slice(0,8).map(x=>'<span>'+x[4]+' '+e(x[1])+'</span>').join('')+(shownShop.length>8?'<span>+'+(shownShop.length-8)+' 件</span>':'')
  : '<span>🏡 點下方「購買並擺入」或「擺放／調整」開始佈置！</span>';
 const tickets=Object.keys(s.tickets||{});
 const ticketCards=tickets.length
  ? tickets.map(id=>{const l=store.getCurriculum().lessons.find(x=>x.id===id);return '<span class="ticket-stub">🎟 '+e(l?.episode||id)+(l?.title?' · '+e(l.title):'')+'</span>';}).join('')
  : '<p class="small muted mb-0">尚未收藏電影票根。去電影院讀完任一集劇集，就能回來把票根貼在牆上！</p>';
 const cat=s.furnCat||'all';
 const cats=[['all','全部 ('+SHOP.length+')'],['大件家具','🛋 大件家具'],['燈飾地毯','💡 燈飾地毯'],['擺飾茶點','🫖 擺飾茶點'],['寵物與音樂','🐈 寵物音樂']];
 const filteredShop=SHOP.filter(x=>cat==='all'||x[5]===cat);
 const decorCards=filteredShop.map(([id,zh,en,cost,icon,category,zone])=>{
  const owned=s.items.includes(id),pos=decorPosition(s,id),selected=editingId===id,canAfford=s.cash>=cost;
  return '<article class="room-decor-card '+(owned?'owned':'locked')+'"><img class="room-decor-thumb" src="'+furnImg(id)+'" alt="'+e(zh)+'" width="320" height="320" loading="lazy" decoding="async"><strong>'+e(zh)+'</strong><small>'+e(en)+' · '+e(zone)+'</small><span class="room-decor-badge">'+(owned?(pos.hidden?'已收納':'✓ 已擺入本房'):'£'+cost)+'</span>'+(owned?'<div class="row mt-sm" style="gap:5px">'+b('data-island-action="decor-select" data-island-value="'+id+'"',selected?'佈置中':'擺放／調整',selected?'primary sm':'sm')+b('data-island-action="decor-toggle" data-island-value="'+id+'"',pos.hidden?'擺出':'收納','sm')+'</div>':'<div class="row mt-sm" style="gap:5px">'+b('data-island-action="buy-home" data-island-value="'+id+'" '+(canAfford?'':'disabled'),canAfford?'£'+cost+' 買並擺入':'現金不足 (£'+cost+')',canAfford?'primary sm':'sm')+'</div>')+'</article>';
 }).join('');
 const themeTabs=Object.entries(ROOM_THEMES).map(([k,t])=>b('data-island-action="room-theme" data-island-value="'+k+'" aria-pressed="'+(k===themeKey)+'"',t.name,k===themeKey?'primary':'')).join('');
 const editorBar=editingItem?(()=>{const p=decorPosition(s,editingId);return '<section class="card room-decor-editor"><div class="row between"><div><strong>🪄 模擬市民佈置中：'+e(editingItem[1])+'</strong><p class="small muted mb-0">直接點擊上方房間畫面的任意位置就能立刻擺放！地毯可「移到後層」壓在沙發下面，茶點可「移到前層」擺在桌上。</p></div>'+b('data-island-action="decor-done"','✓ 完成佈置','primary sm')+'</div><div class="row mt-sm">'+[['up','↑ 上'],['left','← 左'],['down','↓ 下'],['right','→ 右']].map(([d,t])=>b('data-island-action="decor-move" data-island-value="'+editingId+'|'+d+'"',t,'sm')).join('')+b('data-island-action="decor-scale" data-island-value="'+editingId+'|down"','－ 縮小','sm')+b('data-island-action="decor-scale" data-island-value="'+editingId+'|up"','＋ 放大 ('+Math.round(p.scale*100)+'%)','sm')+b('data-island-action="decor-flip" data-island-value="'+editingId+'"','⇄ 翻轉','sm')+b('data-island-action="decor-z" data-island-value="'+editingId+'|front"','⬆ 移前 (層'+p.z+')','sm')+b('data-island-action="decor-z" data-island-value="'+editingId+'|back"','⬇ 移後','sm')+b('data-island-action="decor-toggle" data-island-value="'+editingId+'"',p.hidden?'擺出':'收納','sm')+b('data-island-action="decor-reset" data-island-value="'+editingId+'"','重設','sm')+'</div></section>';})():'';
 return '<div class="windsor-home">'
  +'<div class="room-switcher"><small class="muted">🏡 切換房間（主臥室、雙窗客廳、象牙書房與晨光餐廳已精裝水彩家具，可直接加買擺飾與寵物；溫室花房與暖木閣樓保留自由佈置空間！）</small><div class="room-switcher-tabs">'+themeTabs+'</div></div>'
  +'<div class="room-topbar room-external-topbar"><span class="room-pill">'+(editingItem?'🪄 點擊房間任意處擺放「'+e(editingItem[1])+'」':timeMeta[0]+' · '+clockText(s.minute))+'</span><span class="room-pill">🏡 '+e(theme.name)+'</span></div>'
  +'<div class="room-stage '+timeClass+(editingId?' decor-editing':'')+'" data-room-canvas="1">'
   +'<img class="room-stage-img" src="'+e(sceneImageURL(theme.img))+'" alt="'+e(theme.name)+'" loading="eager" decoding="async">'
   +furnitureLayer(s,editingId)
   +'<div class="room-stage-veil"></div>'
  +'</div>'
  +'<section class="room-caption room-external-caption"><div class="room-caption-copy"><strong>'+e(timeMeta[1])+'</strong><small>'+e(s.lang==='english'?theme.en:theme.desc)+'</small></div><div class="room-placed-chips">'+placedChips+'</div></section>'
  +(hotspots?'<nav class="room-quick-actions" aria-label="房間快捷操作">'+hotspots+'</nav>':'')
  +(s.items.includes('cat')?'<section class="room-cabinet"><div class="row"><strong>🐈 '+e(s.catName||'小貓')+'</strong>'+
  [['feed',s.catCare.fedDay===s.day?'今天餵過了':'餵食'],['pet','摸摸'],['nap','哄睡']].map(([id,label])=>b('data-island-action="cat-care" data-island-value="'+id+'"',label,'sm')).join('')+'</div>'+
  (s.catCare.day===s.day?'<p>'+e({pet:'Purring softly · 正在呼嚕',feed:'Well fed · 吃飽了',nap:'Curled up asleep · 蜷著睡著了'}[s.catCare.action])+'</p>':'')+'<details><summary>取名或改名</summary><div class="room-cabinet"><label for="islandCatName">🐈 '+(s.catName?'我的貓咪 · '+e(s.catName):'幫小貓取名字')+'</label> <input id="islandCatName" maxlength="40" value="'+e(s.catName)+'"> '+b('data-island-action="cat-name"','儲存名字','sm')+'</div></details></section>':'')
  +editorBar
  +'<div class="room-stats-bar">'
   +'<div class="room-stat-box"><small>本房額外擺飾</small><strong>'+shownShop.length+' / '+ownedShop.length+' 件</strong></div>'
   +'<div class="room-stat-box"><small>家具收藏</small><strong>'+ownedShop.length+' / '+SHOP.length+' 件</strong></div>'
   +'<div class="room-stat-box"><small>到期複習</small><strong>'+due+' 詞</strong></div>'
   +'<div class="room-stat-box"><small>裝潢現金</small><strong>£'+s.cash+'</strong></div>'
  +'</div>'
  +'<div class="room-cabinet"><div class="room-cabinet-head"><div><h3>🪑 軟裝與家具型錄（20 件手繪透明家具）</h3><small class="muted">'+(theme.furnished?'本房為精裝水彩房：大件家具已內建於水彩場景，購買小貓、茶點、黑膠與檯燈會自動落在合適位置，點「擺出」也可自由加擺其他家具！':'本房為自由佈置空房：買好的家具會自動排好不重疊，點「擺放／調整」後可直接點擊房間移動、縮放與翻轉！')+'（目前：'+e(theme.name)+'）</small></div><div class="row" style="gap:6px">'+b('data-island-action="decor-undo" '+(s.roomDecorUndo[themeKey]?.length?'':'disabled'),'復原上次佈置','sm')+b('data-island-action="decor-reset-room"','✨ 還原整齊預設擺位','sm')+'<span class="tag ok">現金 £'+s.cash+'</span></div></div><div class="row mt-sm" style="gap:6px">'+cats.map(([k,t])=>b('data-island-action="decor-cat" data-island-value="'+k+'"',t,cat===k?'primary sm':'sm')).join('')+'</div><div class="room-decor-grid">'+decorCards+'</div></div>'
  +'<div class="row">'+b('data-entry="review"','起床複習 · '+due+' 詞','primary')+b('data-daily-deck','今日混合詞卡')+b('data-island-mode="bookshelves"','私人藏書室')+b('data-entry="listening"','真人原聲電台')+b('data-island-mode="diary"','日記')+b('data-guild-tab="forge"','冒險收藏')+b('data-island-clock="sleep"','睡覺（預覽）')+'</div>'
  +'<details class="room-cabinet"><summary>衣櫃與換裝</summary>'+renderWardrobe(s)+'</details>'+renderHomeSocial(s)+'<details><summary>我的書架</summary>'+renderNovelShelves(ui)+'</details>'
  +'<div class="room-cabinet"><div class="room-cabinet-head"><div><h3>電影票根紀念牆</h3><small class="muted">收藏你讀完的 Cinema 劇集票根</small></div>'+b('data-island-action="go" data-island-value="cinema"','前往電影院 →','sm')+'</div><div class="ticket-wall">'+ticketCards+'</div></div>'
 +'</div>';
}

const PUBLIC_SCENES={
 cafe:{tile:0,vibe:'☕ 暖黃燈光、咖啡香與剛出爐的司康——坐在窗邊聽英式幽默或打一場咖啡廳班次。',spots:[{attr:'data-entry="british"',label:'🇬🇧 英式英文俱樂部',pos:[24,42]},{attr:'data-entry="missions"',label:'🎭 咖啡廳情境任務',pos:[74,40]},{attr:'data-island-mode="phone"',label:'📱 滑手機看 IG',pos:[50,70]}]},
 cinema:{tile:1,vibe:'🎬 絲絨座椅與老派膠捲放映機——看單部完結電影、追原創影集，順便收集電影票根！',spots:[{attr:'data-entry="cinema"',label:'🎬 電影與影集場次',pos:[28,44]},{attr:'data-entry="acting"',label:'🎙 短篇劇場 · 情緒口說',pos:[72,42]},{attr:'data-entry="studio"',label:'📖 電影精讀工作室',pos:[50,70]}]},
 press:{tile:2,vibe:'📰 印刷油墨與打字機聲——校對今日外刊頭版、撰寫報導，或完成編輯班次賺 £32！',spots:[{attr:'data-entry="press"',label:'🗞 今日頭版 & PRESS LAB',pos:[28,44]},{attr:'data-entry="exam"',label:'📝 編輯綜合題庫',pos:[72,44]}]},
 library:{tile:3,vibe:'📚 雨點敲打拱窗的靜謐書香——翻開匯入的英文小說、逐句精讀或推開文法學院側門。',spots:[{attr:'data-entry="reading"',label:'星際圖書館 · 進入大廳',pos:[50,58]}]},
 market:{tile:4,vibe:'🛍 石板路上的英倫市集——挑選溫莎小屋家具、逛詞彙攤位與練習多益／雅思搭配！',spots:[{attr:'data-entry="vocab"',label:'🔤 詞彙探索',pos:[22,42]},{attr:'data-entry="recall"',label:'🧩 拼字與搭配',pos:[52,56]},{attr:'data-entry="toeic"',label:'📋 TOEIC / IELTS',pos:[78,42]}]},
 beach:{tile:5,vibe:'🌊 帶著海風與浪聲的日落灣——戴上耳機聽 79 檔真人英美原聲，或從海岸出發冒險！',spots:[{attr:'data-entry="listening"',label:'🎧 真人英美聽力庫',pos:[26,44]},{attr:'data-entry="acting"',label:'🎙 跟讀錄音室',pos:[52,62]},{attr:'data-entry="game"',label:'⚔ 出發冒險世界',pos:[76,42]}]}
};
function renderPublicSceneStage(p,s,here){
 const sc=PUBLIC_SCENES[p.id];
 if(!sc)return '';
 const timeClass=['room-time-morning','room-time-afternoon','room-time-evening'][s.slot]||'room-time-morning';
 const cast=['Chloe',...here];
 const tiles=['0% 0%','100% 0%','0% 50%','100% 50%','0% 100%','100% 100%'];
 const castOverlay='<div class="island-scene-cast">'+cast.map((n,i)=>'<button type="button" class="island-scene-npc" data-scene-talk="'+e(n)+'" title="'+e(n==='Chloe'?'你目前的角色':'與 '+n+' 交談')+'">'+miniature(n,n==='Chloe'?s.outfit:'casual')+'<span class="scene-name">'+e(n)+'</span></button>').join('')+'</div>';
 const shortcuts=sc.spots.map(h=>'<button type="button" class="btn sm" '+h.attr+'>'+e(h.label)+'</button>').join('');
 return '<div class="public-scene"><div class="room-stage island-scene-stage '+timeClass+'" role="group" aria-label="'+e(p.name)+'">'
  +'<div class="public-scene-art" style="background-position:'+tiles[sc.tile]+'" role="img" aria-label="'+e(p.name)+'水彩背景">'+(p.id==='library'?'<img class="astral-scene-image" data-astral-art alt="" hidden>':'')+'</div>'
  +'<div class="room-stage-veil"></div>'
  +'<div class="room-topbar"><button type="button" class="room-pill room-pill-btn" data-island-mode="map">← 返回地圖</button><span class="room-pill">'+e(p.name)+' · '+clockText(s.minute)+'</span></div>'
  +castOverlay+'</div><div class="public-scene-info"><strong>'+e(p.en)+'</strong><p>'+e(sc.vibe)+'</p><div class="row">'+shortcuts+'</div></div></div>';
}

function culturalPanel(place){
 const cinema=place==='cinema',market=place==='market';
 return '<section class="card mt-sm"><div class="eyebrow">CULTURAL DISTRICT</div><h3>'+(cinema?'Picture House · 私人放映室':market?'Vinyl & Records · 唱片角落':'Windsor House · 私人影音室')+'</h3><p>'+(cinema?'播放官方影片或預告片，不會自動增加學習紀錄或票根。':market?'收藏專輯或播放私人音樂，不扣除島嶼貨幣。':'在家聽歌、廣播或觀看影片。')+'</p><details><summary>'+(cinema?'開啟 YouTube 放映機':'開啟唱片與電臺')+'</summary><div data-pocket-media="'+(cinema?'youtube':'apple')+'" class="stack"></div></details>'+(market||cinema?'':'<details><summary>開啟家庭放映機</summary><div data-pocket-media="youtube" class="stack"></div></details>')+'</section>';
}
export function renderIsland(store,ui={},log=studioLog()){
 const s=islandState(log),p=LOCS.find(x=>x.id===s.place),mode=ui.islandMode||'map',messages=deliveredMessages(s),unread=messages.filter(([key])=>!s.read[key]).length,here=Object.keys(P).filter(n=>npcLocation(n,s)===s.place),due=store.getDueWords().length;
 const timePanel=ui.islandClock?renderClockPanel(s,ui):'';
 if(mode==='map'&&!ui.islandClock){
  const episode=DAILY_EPISODES[(Math.max(1,s.day)-1)%DAILY_EPISODES.length];
  const epState=s.dailyEp[episode.id]||{picks:[],done:false};
  const people=Object.keys(P).map(n=>{
   const ev=eventAt(s,n);
   return {name:n,zh:P[n].zh,accent:P[n].accent,location:npcLocation(n,s),line:ev?.t||'',zhLine:ev?.z||'',hasHome:Boolean(RESIDENCES[n])};
  });
  return renderMapHome(store,s,{offer:guestOffer(s),episode,episodeDone:!!epState.done,episodeStep:(epState.picks||[]).length,episodeTotal:(episode.steps||[]).length,unread,people})+renderLifeOffer(s,true);
 }
 const head='<section class="island-header card"><div class="island-profile">'+portrait('Chloe', s.outfit)+'<div><div class="eyebrow">ENGLISH ISLAND · DAILY LIFE</div><h1>Welcome home, Chloe.</h1><p>Day '+s.day+' · '+clockText(s.minute)+' · '+['早晨','下午','晚上'][s.slot]+' · £'+s.cash+'</p><div class="row" style="gap:10px;align-items:center"><span class="small muted">穿搭：'+e({casual:'日常便服',school:'學院制服',camp:'混血營服裝',evening:'晚間禮服',coat:'羊毛外套'}[s.outfit])+'</span><label class="small muted" style="gap:6px">心情 <select class="field" id="islandMood" style="padding:4px 8px;font-size:13px">'+['curious','relaxed','tired','excited'].map(x=>'<option '+(s.mood===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label></div></div></div>'
  +'<div class="island-nav">'+b('data-island-mode="town"','🏝 回到小島')+b('data-island-mode="map"','🗺 原本的地圖',mode==='map'?'primary':'')+b('data-island-mode="phone"','📱 手機'+(unread?' ('+unread+')':''),mode==='phone'?'primary':'')+b('data-entry="slang"','💬 口語實戰')+b('data-island-mode="diary"','日記',mode==='diary'?'primary':'')+b('data-island-mode="calendar"','行事曆',mode==='calendar'?'primary':'')+b('data-island-mode="homes"','拜訪朋友',mode==='homes'?'primary':'')+b('data-island-mode="career"','職業與薪資',mode==='career'?'primary':'')+b('data-daily-deck','今日詞卡'+(due?' ('+due+'待複習)':''))+b('data-entry="game"','冒險世界')+'</div>'
  +timePanel
  +'<details class="island-controls-drawer" '+(ui.islandClock?'open':'')+'><summary>⚙ 時間調整、語言顯示與重設日常存檔（Day '+s.day+' · '+clockText(s.minute)+'）</summary><div class="mt-sm">'
  +'<div class="row">'+b('data-island-clock="open"','推進時間 '+clockText(s.minute))+b('data-island-clock="set"','手動調時')+b('data-island-action="day1"','↩ 調回 Day 1（只改時間）')+b('data-island-action="undo-time" '+(s.clockUndo.length?'':'disabled'),'↶ 復原時間')+'</div>'
  +langs(s)
  +'<p class="small muted mt-sm">手動模式會停在設定的時間。調時、睡覺或復原時間會切換為手動模式。</p>'
  +'<div class="row mt-sm">'+b('data-island-action="restart-day1"','從 Day 1 重新開始日常（進度可還原）','sm')+(log[KEY]?.previousRun?b('data-island-action="restore-run"','切回另一份日常存檔（Day '+Math.max(1,Number(log[KEY].previousRun.day)||1)+'）','sm'):'')+'</div>'
  +'<p class="small muted">重新開始只會重置島嶼日常（並自動保留一份備用存檔供切回），不會影響你的單字、測驗與小說學習紀錄。</p>'
  +'</div></details></section>';
 if(mode==='calendar')return head+renderAppointments(s);
 if(mode==='homes')return head+b('data-island-mode="map"','← 返回島嶼')+renderHomes(s);
 if(mode==='bookshelves')return head+b('data-island-mode="map"','← 返回島嶼')+renderNovelShelves(ui);
 if(mode==='career')return head+'<section class="card"><h2>職業中心 · £'+s.cash+'</h2><p>挑選今天想工作的地點，不需要完成其他職業才可開始。</p>'+Object.entries(CAREER_ROLES).map(([id,role])=>{const p=careerProgress(s,id),r=s.jobs[dk(s)+id];return '<article class="card"><h3>'+e(role.name)+'</h3><p>'+e(role.role)+' · '+e(p.rank)+' · 完成 '+p.days+' 班 · '+(r?.done?'今日已完成':'今日可工作')+'</p><p>每班 £'+(role.pay+p.bonus)+'</p>'+b('data-island-action="go" data-island-value="'+id+'"','前往工作','primary')+'</article>';}).join('')+'</section>';
 if(mode==='phone'){
  return head+renderIPhone16({store,s,ui,P,LOCS,EVENTS,deliveredMessages,findMessage,conversation,renderContacts,renderGroups,npcLocation,portrait,avatar,npc,translation,clockText,b,ROOM_THEMES,RESIDENCES})+renderIslandEverydayCard();
 }
 if(mode==='diary')return head+'<section class="card"><h2>Memory Album · 私人相簿</h2><p>共同學習、居家活動及赴約回憶可在手機相簿查看。</p>'+b('data-phone-app="photos" data-phone-sub="memories"','開啟共同回憶','primary')+'</section>'+renderLifeMemories(s)+renderHomeHistory(s)+'<section class="card"><h2>我的島嶼日記</h2><p>今日到期詞彙 '+due+' · 已收藏 '+s.items.length+' 件家具 · 電影票根 '+Object.keys(s.tickets).length+' 張</p>'+b('data-entry="analytics"','完整學習分析')+b('data-entry="data"','資料與備份')+'<h3>今日回憶</h3>'+s.journal.filter(x=>x.day===s.day).map(x=>'<p>'+e((Number.isInteger(x.minute)?clockText(x.minute):['早晨','下午','晚上'][x.slot])+' · '+x.text)+'</p>').join('')+'<details><summary>過往日記</summary>'+s.journal.filter(x=>x.day!==s.day).slice().reverse().map(x=>'<p>Day '+x.day+' · '+e(x.text)+'</p>').join('')+'</details><details><summary>朋友關係</summary><p class="small muted">Day 1 是生活故事的起點，不是初次相識。關係背景始終保留；互動數值僅紀錄本次生活中的新增互動。</p><div class="island-people">'+Object.keys(P).map(n=>npc(n,s)).join('')+'</div></details></section>';
 let actions='';
 if(p.id==='home')actions=renderHomeRoom(s,store,due,ui);
 if(p.host)actions=renderFriendResidence(p.host,s,P,npc,avatar,translation,b,clockText,room=>roomActivity(s,p.host,room))+renderHomeSocial(s);
 if(p.id==='cafe')actions=renderPublicSceneStage(p,s,here);
 if(p.id==='cinema')actions=renderPublicSceneStage(p,s,here)+'<p class="small muted mt-sm">完成閱讀後回島可收藏票根（同一集不重複）。</p>'+store.getCurriculum().lessons.filter(l=>store.getProgress().reading[l.id]?.done&&l.kind!=='press'&&!/^press-lab-|^LAB-/i.test(l.id+' '+l.episode)).slice(0,20).map(l=>b('data-island-action="ticket" data-island-value="'+e(l.id)+'"',s.tickets[l.id]?'已收藏 '+l.episode:'收藏票根 '+l.episode)).join('');
 if(p.id==='press')actions=renderPublicSceneStage(p,s,here);
 if(p.id==='library')actions=renderPublicSceneStage(p,s,here);
 if(p.id==='market')actions=renderPublicSceneStage(p,s,here)+'<div class="island-shop mt-sm">'+SHOP.map(([id,zh,en,cost,icon,category,zone])=>'<article><img class="room-decor-thumb" src="'+furnImg(id)+'" alt="'+e(zh)+'" width="320" height="320" loading="lazy" decoding="async"><strong>'+e(en)+'</strong>'+translation(zh+' · '+zone,s.lang)+'<p>£'+cost+'</p>'+b('data-island-action="buy" data-island-value="'+id+'" '+(s.items.includes(id)||s.cash<cost?'disabled':''),s.items.includes(id)?'已擁有 ✓':s.cash<cost?'金額不足':'購買擺入房間')+'</article>').join('')+'</div>';
 if(p.id==='beach')actions=renderPublicSceneStage(p,s,here);
 if(['home','market','cinema'].includes(p.id))actions+=culturalPanel(p.id);
 return head+'<section class="card island-location-scene"><div class="eyebrow">'+e(p.en)+'</div><h2>'+e(p.name)+'</h2><p>'+e(p.desc)+'</p>'+actions+'</section>'+renderIslandEverydayCard()+renderDailyEpisode(s)+work(s)+'<section class="card" id="island-here-talk"><h2>此刻在場景裡的朋友</h2>'+(here.length?here.map(n=>'<div data-scene-person="'+e(n)+'">'+conversation(eventAt(s,n),s,'meet')+memorySlot(n,p.host?'residence':p.id==='cafe'?'cafe':p.id==='home'?'home':p.id==='library'?'library':'island')+'</div>').join(''):'<p>這裡暫時沒有朋友，換個時間或去別的場景看看吧。</p>')+'</section><details class="card"><summary>朋友今日行程</summary>'+Object.keys(P).map(n=>'<div class="island-schedule">'+npc(n,s)+'<small>'+e(LOCS.find(p=>p.id===npcLocation(n,s))?.name||'私人時間／休息')+'</small></div>').join('')+'</details><section class="card"><h2>直接學習（不用完成生活任務）</h2><div class="row">'+[['slang','💬 口語實戰'],['toeic','TOEIC'],['ielts','IELTS'],['toefl','TOEFL'],['vocab','單字'],['grammar','文法'],['data','備份']].map(([id,t])=>b('data-entry="'+id+'"',t)).join('')+'</div></section>';
}
