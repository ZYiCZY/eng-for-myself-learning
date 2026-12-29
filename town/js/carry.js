// What a friend said on the phone carries on face to face: why she came, and the last thing they were talking about.
import {TEXTS,INDOOR} from './life.js?v=20261229-town33';
import {VOICE} from './voices.js';
/* yes: she said she was on her way. drop: he told her where he was and she simply turned up. no: she said she couldn't, and came after all.
   q: what they talk about next, then her two answers, each with a reply. only: the places q belongs to, where that matters. */
const M={
Draco:`yes|You didn’t run. Good. The seat is still empty, as I mentioned.|妳沒用跑的，很好。位子還空著，就像我提過的。
drop|You got my message, then. I kept you a seat, Lottie. Merely by accident.|看來妳收到我的訊息了。我幫妳留了位子，Lottie，純屬意外。
no|I thought you couldn’t come. I’m not complaining, Windsor.|我以為妳不能來。我沒有在抱怨，溫莎。
q|I told two people that seat was taken. It wasn’t a lie. It was a forecast.|我跟兩個人說那個位子有人坐。那不是說謊，是預測。
a|You saved it for me!|你幫我留的！|I saved it from them. There’s a difference.|我是不讓他們坐，這不一樣。
a|What if I hadn’t come?|要是我沒來呢？|Then I’d have had somewhere to put my coat.|那我就有地方放外套了。`,
Percy:`yes|You made it, Princess! One saved spot, as promised.|妳來了，公主！說好幫妳留的位子在這。
drop|You got my message! Perfect timing, Princess.|妳收到我的訊息了！來得正好，公主。
no|Wait, I thought you couldn’t come! This is so much better.|等等，妳不是說不能來嗎！這樣好太多了。
q|Okay, confession. I was guarding the snacks, and I ate the snacks.|好，我招了。我在看守零食，然後我把零食吃了。
a|All of them?|全部嗎？|There’s one left. It’s yours. I’m a hero.|還剩一個，是妳的。我是英雄。
a|You had one job, Percy.|你就這一個任務耶，Percy。|And I did it really, really fast.|而且我做得超級快。`,
Luke:`yes|There you are. Told you I wasn’t going anywhere.|妳來了。我說過我哪都不去。
drop|Hey, you saw my message. I’m glad you came, sweetheart.|嘿，妳看到我的訊息了。很高興妳來，親愛的。
no|Hey. I thought you were resting today. Good to see you.|嘿，我以為妳今天要休息。看到妳真好。
q|No plans, like I said. We can talk, or we can just be quiet.|就像我說的，沒什麼計畫。可以聊天，也可以就安靜待著。
a|Quiet sounds perfect.|安靜就很棒。|Good. I’ve been saving some.|好，我特地留了一些。
a|Talk to me. How was your day?|跟我聊聊，你今天過得怎麼樣？|Slow. The good kind of slow. It just got better.|很慢，是好的那種慢。而且剛剛變得更好了。`,
Harry:`yes|Cleo! You said you’d come, and here you are. Brilliant.|Cleo！妳說會來，就真的來了，太好了。
drop|Oh, you got my message! I wasn’t sure you’d seen it.|喔，妳收到我的訊息了！我不確定妳有沒有看到。
no|Cleo? I thought you couldn’t make it. This is great.|Cleo？我以為妳不能來，太好了。
q|I nearly didn’t send that message. I thought you’d be busy.|那則訊息我差點沒傳，我以為妳在忙。
a|I’m never too busy for you.|找我永遠不會太忙。|That’s… really nice. Thanks, Cleo.|這……真的很窩心。謝謝妳，Cleo。
a|What made you send it?|那你怎麼還是傳了？|It’s better with you here. That’s all, really.|有妳在比較好，就這樣而已。`,
Ron:`yes|You came! Quick, help me. I couldn’t have lasted much longer.|妳來了！快來幫我，我快撐不住了。
drop|You got my message! Thank goodness. I need you.|妳收到我的訊息了！謝天謝地，我需要妳。
no|You said you couldn’t come! Did you smell the food? I would have.|妳不是說不能來！是聞到食物的味道了嗎？換成我就會。
q|This half’s yours. That half’s mine. The middle is a grey area.|這一半是妳的，那一半是我的，中間是灰色地帶。
only|food cafe cinema
a|How much did you order?|你到底點了多少？|She asked, “Is that everything?” I panicked and said no.|她問我「這樣就好了嗎？」我一慌就說還沒。
a|I’ll take the middle.|中間的歸我。|Bold. I respect that.|真大膽，我敬妳。`,
Hermione:`yes|You came! Here, I’ve put out a spare pencil for you.|妳來了！給妳，我多準備了一支鉛筆。
drop|You got my message! I was hoping you’d come.|妳收到我的訊息了！我一直希望妳會來。
no|Cleo! I was going to share my notes later. Now I needn’t wait.|Cleo！我本來要晚點再跟妳分享筆記，現在不用等了。
q|I’ve planned our next hour. Twenty minutes of reading, then tea.|我排好我們接下來的一小時了。先讀二十分鐘，再喝茶。
only|cafe library
a|What about the other forty?|那另外四十分鐘呢？|Also reading. I was trying to break it to you gently.|也是讀書，我本來想委婉一點告訴妳。
a|Can we start with the tea?|可以先喝茶嗎？|I suppose the order isn’t vital. Just this once.|順序好像也沒那麼重要，就這一次。`,
Annabeth:`yes|Good, you’re here. I said I’d explain, so here it is.|好，妳到了。我說過會說明，現在就來說。
drop|You got my message. Perfect. I still need that second opinion.|妳收到我的訊息了，太好了。我還是需要第二個人的意見。
no|You made it after all. Good. I still need a second opinion.|妳還是來了，很好。我還是需要第二個人的意見。
q|I’m designing a tree house. Two doors, or three?|我在設計一間樹屋。兩扇門，還是三扇？
a|Two. Keep it simple.|兩扇，簡單就好。|That’s what I had. Good. Now I trust it.|我本來也這樣想。很好，現在我放心了。
a|Three. One should be secret.|三扇，其中一扇要是祕密的。|Obviously. I knew I’d asked the right person.|那當然。我就知道我問對人了。`,
Eddie:`yes|Ah, Chloe. Splendid. You kept your word, which is rare in my family.|啊，Chloe，好極了。妳說到做到，這在我家很少見。
drop|You got my message. How very kind of you to come.|妳收到我的訊息了，妳願意來真好。
no|What a pleasant surprise. I quite thought you were busy.|真是驚喜，我還以為妳在忙。
q|Twenty minutes without a call from my brother. I’m almost worried.|我哥已經二十分鐘沒打來了，我幾乎有點擔心。
a|Should we call him?|要不要打給他？|Good heavens, no. One doesn’t wake a sleeping tiger.|天啊，不要，誰會去叫醒睡著的老虎。
a|Enjoy it while it lasts.|趁現在好好享受吧。|I intend to. My phone is in my coat, and my coat is over there.|正有此意。我的手機在外套裡，外套在那邊。`,
Freddy:`yes|Chloe! What are you doing here? What a surprise! …How was that?|Chloe！妳怎麼會在這裡？太驚喜了！……我演得怎麼樣？
drop|Darling! You got my message! Didn’t I tell you it was fabulous?|親愛的！妳收到我的訊息了！我就說這裡很棒吧？
no|Darling! You said you couldn’t come! My heart is mended!|親愛的！妳不是說不能來嗎！我的心又完整了！
q|Look around, darling. Fabulous, isn’t it? I’ve already had three ideas.|妳看看四周，親愛的，很棒吧？我已經有三個點子了。
a|Only three?|才三個？|I’ve only been here ten minutes. Give me time.|我才來十分鐘，給我一點時間。
a|Is any of them legal?|有哪個是合法的嗎？|One of them is very nearly legal.|其中一個差一點點就合法了。`,
Susie:`yes|You said you’d come, and you came. You’d be amazed how rare that is.|妳說會來就真的來了。妳不知道這有多難得。
drop|You read your messages. I knew I liked you, darling.|妳會看訊息。我就知道我喜歡妳，親愛的。
no|I thought you couldn’t make it. Change of plan? Good.|我以為妳不能來。計畫有變？很好。
q|My phone’s off now. Tell me something good.|我手機關了。跟我說一件好事吧。
a|I learned a new word today.|我今天學了一個新單字。|Good. Use it on somebody before dinner.|很好，晚餐前找個人用用看。
a|You go first.|你先說。|Nobody has asked me for a signature today. That’s my good thing.|今天沒有人找我簽名，這就是我的好事。`};
/* The next chapter of each small conversation in TEXTS[n].chat, in the same order. */
const A={
Draco:`q|About that umbrella. I’ve bought a sixth. One can’t be too careful.|關於那把傘，我又買了第六把，小心一點總是好的。
a|Six umbrellas, Drae?|六把傘，Drae？|We live by the sea, Windsor. Six is modest.|我們住在海邊，溫莎。六把算節制了。
a|May I borrow one?|可以借我一把嗎？|You may. Bring it back the same shape.|可以。還的時候形狀要一樣。
q|Ron still says a dunked biscuit isn’t a biscuit. I’ve written him a letter.|Ron 還是說泡過茶的餅乾不算餅乾，我寫了一封信給他。
a|A letter? About biscuits?|一封信？寫餅乾的事？|Two pages. I kept it short.|兩頁而已，我寫得很短了。
a|What did he say?|他怎麼說？|Nothing. He used it as a plate.|什麼都沒說，他拿去當盤子用了。`,
Percy:`q|So, sandwich update. I opened the backpack. Then I closed the backpack.|三明治最新消息：我打開背包，然後又把背包關上了。
a|That bad?|有那麼糟嗎？|It looked back at me, Princess.|它也在看我耶，公主。
a|Throw the bag away!|把背包丟了吧！|The bag’s innocent! Mostly.|背包是無辜的！大部分啦。
q|Remember how calm the ocean was? It just stole my left shoe.|還記得海有多平靜嗎？它剛剛偷走我左腳的鞋子。
a|Did you ask for it back?|你有請它還你嗎？|I asked nicely. It’s thinking about it.|我很有禮貌地問了，它還在考慮。
a|So it wasn’t resting.|所以它不是在休息。|Nope. It was planning.|對，它是在計畫。`,
Luke:`q|Back to what I asked you. What have you eaten today?|回到我問妳的那件事。妳今天吃了什麼？
a|Toast and an apple.|吐司和一顆蘋果。|That’s a start. Next time, add something warm.|還不錯的開始，下次加點熱的。
a|Something with too much sugar.|某個糖太多的東西。|Honest. I can work with honest.|很誠實，誠實就好辦。
q|I took another picture of the sunset. You can see most of my hand now.|我又拍了一張夕陽，這次看得到我大半隻手。
a|You’re getting worse at this.|你越拍越糟了。|I know. I’m pretty proud of it.|我知道，我還滿驕傲的。
a|I’ll take the next one.|下一張換我拍。|Deal. I’ll hold the sky still.|一言為定，我負責讓天空別動。`,
Harry:`q|The owl’s had my toast again. She brought a friend this time.|貓頭鷹又吃了我的吐司，這次還帶朋友來。
a|Did you buy more bread?|你有多買麵包嗎？|Two loaves. They had a party.|買了兩條，牠們開了派對。
a|What’s the friend called?|那個朋友叫什麼名字？|No idea. He wouldn’t stop eating long enough to say.|不知道，牠吃到沒空說。
q|Ron and Draco have stopped arguing about biscuits.|Ron 和 Draco 不再為餅乾吵架了。
a|That’s good news!|這是好消息啊！|It was. They’ve started on crisps.|本來是，他們現在改吵洋芋片了。
a|Who won?|誰贏了？|The biscuits. There aren’t any left.|餅乾贏了，一片都不剩。`,
Ron:`q|You know that awful cooking I asked you about? It was soup.|記得我問妳的那道難吃的菜嗎？是湯。
a|How do you ruin soup?|湯要怎麼煮壞？|I’d rather not say. There’s a hole in the pan.|我不太想講，鍋子破了一個洞。
a|Did you tell the cook?|你跟煮的人說了嗎？|The cook knows. The cook is sorry.|煮的人知道了，煮的人很抱歉。
q|Harry wants another game of chess. He says sleeping isn’t losing.|Harry 想再下一盤棋，他說睡著不算輸。
a|Are you scared?|你怕了嗎？|Of Harry? No. Of him staying awake? A bit.|怕 Harry？不怕。怕他醒著？有一點。
a|What did you say?|你怎麼說？|I told him to bring a pillow.|我叫他帶枕頭來。`,
Hermione:`q|There’s a sign in the shop that says “less books”. I went back to look at it.|店裡有張告示寫著「less books」，我又回去看了一次。
a|You didn’t correct it, did you?|妳該不會把它改了吧？|In pencil. Very small. I feel wonderful.|用鉛筆改的，字很小。我心情好極了。
a|Did you buy anything?|妳有買東西嗎？|Four books. It’s still a good shop.|四本書，那還是一間好店。
q|I’ve changed our revision timetable. There’s a break for cake now.|我改了我們的複習計畫表，現在有蛋糕休息時間。
a|That’s my favourite part.|那是我最喜歡的部分。|I know. It’s the pink square.|我知道，就是粉紅色那格。
a|How long is the break?|休息多久？|Nine minutes. Ten, if the cake is good.|九分鐘。蛋糕好吃的話，十分鐘。`,
Annabeth:`q|I checked the map again. Percy gave the shark a hat.|我又檢查了一次地圖，Percy 給鯊魚加了一頂帽子。
a|Is it a nice hat?|帽子好看嗎？|It’s to scale. The hat, not the shark.|有照比例。是帽子，不是鯊魚。
a|Are you going to fix it?|妳要把它改掉嗎？|No. I labeled it. Good maps need labels.|不改，我幫它加了標示。好地圖都要有標示。
q|I’ve been thinking about our rules for a good plan. We need a fourth.|我一直在想好計畫的規則，我們需要第四條。
a|Leave time for mistakes.|留一點出錯的時間。|That’s good. I’m writing that down.|這條很好，我要寫下來。
a|Never let Percy pack.|絕對別讓 Percy 收行李。|I learned that one already. Twice.|這條我已經學到了，學了兩次。`,
Eddie:`q|I have now seen the boat, Chloe. It has my name on it.|我看到那艘船了，Chloe，上面有我的名字。
a|That’s sweet of him!|他真貼心！|On the bill. Not on the boat.|是在帳單上，不是在船上。
a|Does it float?|它浮得起來嗎？|For now. Much like my brother.|目前可以，跟我哥差不多。
q|I tried for a second hot cup of coffee. Then Freddy telephoned.|我想再喝一杯熱咖啡，結果 Freddy 打來了。
a|What did he want?|他要做什麼？|To ask whether I was having a nice quiet day.|問我今天過得安不安靜。
a|Did you answer?|你接了嗎？|I did. The coffee did not survive.|接了，咖啡沒能活下來。`,
Freddy:`q|News of the jukeboxes, darling. They’ve started playing at night. Together.|點唱機有新消息，親愛的。它們開始在半夜播歌，一起播。
a|Can’t you turn them off?|不能關掉嗎？|I tried. They took it as a request.|我試過，它們以為我在點歌。
a|What do they play?|它們播什麼？|Love songs, at three in the morning. It’s rather moving.|凌晨三點播情歌，還滿感人的。
q|The desert umbrellas are a triumph, darling. I’ve sold one.|沙漠雨傘大獲成功，親愛的，我賣出一把了。
a|Who bought it?|誰買的？|Eddie. He doesn’t know yet.|Eddie，他還不知道。
a|Only one?|只有一把？|One today. Tomorrow, possibly two!|今天一把，明天說不定兩把！`,
Susie:`q|Tell me you’ve started reading the last page first.|跟我說妳已經開始先讀最後一頁了。
a|I have! There was a bill.|有喔！上面有帳單。|There’s always a bill. Well spotted.|永遠都有帳單，眼力不錯。
a|I forgot.|我忘了。|Then read it tonight. Tomorrow it gets expensive.|那今晚讀，明天就貴了。
q|My “trust me” friend has just sent over a contract.|那位「相信我」的朋友剛送來一份合約。
a|Did you read the last page?|你讀最後一頁了嗎？|First. Three spelling mistakes and a bill.|第一個就讀了。三個錯字，一張帳單。
a|Do you trust him now?|那你現在相信他了嗎？|I trust the contract. I’m the one rewriting it.|我相信合約，因為是我在重寫。`};
const topics=t=>{const out=[];for(const l of t.split('\n')){const [k,...x]=l.split('|');if(k==='q')out.push({t:x[0],z:x[1],choices:[]});else if(k==='a')out.at(-1).choices.push({t:x[0],z:x[1],r:x[2],rz:x[3],delta:1});}return out;};
export const MEET=Object.fromEntries(Object.entries(M).map(([n,t])=>{const o={talk:topics(t)[0]};for(const l of t.split('\n')){const [k,a,b]=l.split('|');if(['yes','drop','no'].includes(k))o[k]=[a,b];if(k==='only')o.only=a.split(' ');}return [n,o];}));
export const AFTER=Object.fromEntries(Object.entries(A).map(([n,t])=>[n,topics(t)]));
/* What they say about the place itself, for places VOICE has nothing for. */
const AT={
Percy:{bay:['This is the best beach. Don’t tell the other beach.','這是最棒的海灘，別跟另一個海灘說。'],cinema:['If there’s a sea monster in this, I’m rooting for the monster.','如果電影裡有海怪，我支持海怪。']},
Luke:{station:['I like stations. Everybody’s on their way to someone.','我喜歡車站，每個人都正要去見某個人。'],bay:['Nobody around for a mile. I could get used to this.','方圓一英里都沒有人，我會愛上這裡。'],food:['Pick anything. I’ll finish what you can’t.','想吃什麼就點，妳吃不完的我來。']},
Harry:{market:['I came for bread. The owl’s had the last lot.','我是來買麵包的，上次的都被貓頭鷹吃了。'],food:['Ron wrote me a list of what to try. It’s two pages long.','Ron 寫了一張必吃清單給我，有兩頁。'],records:['I don’t know much about music, to be honest. I just like the covers.','老實說我不太懂音樂，我只是喜歡封面。']},
Ron:{market:['Mum’s list says carrots. My heart says biscuits.','媽的清單寫紅蘿蔔，我的心說餅乾。']},
Annabeth:{records:['By letter, then by year. Whoever built these shelves gets it.','先照字母，再照年份。排這些架子的人很懂。'],cafe:['I like this table. You can see the whole floor plan from here.','我喜歡這桌，從這裡看得到整間店的格局。'],bay:['Look at the cliffs. That’s thousands of years, one layer at a time.','看那些懸崖，那是幾千年一層一層疊出來的。']},
Eddie:{market:['Three kinds of flour and a small crowd. I’ve faced worse at dinner.','三種麵粉和一小群人，我在晚餐桌上見過更糟的。'],library:['A room full of stories, and not one of them is asking me for money.','滿屋子的故事，沒有一個來跟我要錢。'],cinema:['Two hours in the dark where nobody can telephone me. Bliss.','在黑暗中兩小時，沒人能打電話給我，太幸福了。']},
Freddy:{food:['One of everything, darling! I’ll settle up on Thursday.','每樣都來一份，親愛的！我星期四再結帳。'],bay:['Sea air, darling! Somebody ought to sell it by the bottle.','海風啊，親愛的！應該有人把它裝瓶來賣。']},
Susie:{food:['The noodles here are honest. I can’t say that about most people.','這裡的麵很實在，大多數人我都沒辦法這樣說。'],market:['Check the price per kilo. That’s where they get you.','看每公斤多少錢，他們都在那裡動手腳。']}};
export const atLine=(n,place)=>VOICE[n].at[place]||AT[n]?.[place]||null;
/* Greetings that only make sense near the water. */
const SEA=/Tide’s out|in the sand|watching the boats/;
export const greetings=(list,place)=>{const l=list.filter(x=>!SEA.test(x[0])||['beach','pier','bay'].includes(place));return l.length?l:list;};
export const NEW_LINES=Object.fromEntries(Object.keys(MEET).map(n=>{const m=MEET[n],talks=[m.talk,...AFTER[n]];return [n,[m.yes,m.drop,m.no,...talks.flatMap(t=>[[t.t,t.z],...t.choices.map(c=>[c.r,c.rz])]),...Object.values(AT[n]||{})]];}));
export const HER_LINES=Object.values(MEET).map(m=>m.talk).concat(Object.values(AFTER).flat()).flatMap(t=>t.choices.map(c=>c.t));

/* ---- reading the phone ----
   Both take the messages with that friend, the clock mode and the minute it is now. */
const alive=(m,mode,now)=>m.mode===mode&&Number.isFinite(m.until)&&now<m.until*60;
/* Why she is standing in front of them, here and now: yes, drop, no, or null. m is the message that brought her. */
export function reason(box,place,mode,now){const m=box.findLast(x=>!x.me&&x.place===place&&(x.ask==='inv'||x.here)&&alive(x,mode,now));if(!m)return null;return {m,how:m.no?'no':m.ask==='inv'&&m.done?'yes':'drop'};}
const REST=120,STALE=4320;
/* What to pick up again when she asks “What’s new?”: first why she came, then the last small conversation on the phone. null: nothing, so any subject will do. */
export function upNext(n,box,place,mode,now){const why=place&&reason(box,place,mode,now);
 if(why?.m.ask==='inv'&&!why.m.told&&(!MEET[n].only||MEET[n].only.includes(place)))return {...MEET[n].talk,close:()=>{why.m.told=true;}};
 const i=box.findLastIndex(x=>!x.me&&x.ask==='chat'&&TEXTS[n].chat[x.c]),m=box[i];if(!m||m.told)return null;
 if(m.mode===mode&&Number.isFinite(m.t)?now-m.t>STALE||now<m.t:i<box.length-3)return null;
 const answered=m.done||box.slice(i+1).some(x=>x.me&&!x.where),chat=TEXTS[n].chat[m.c];
 if(!answered)return {t:chat[0][0],z:chat[0][1],c:m.c,choices:chat.slice(1).map(([a,b])=>({t:a[0],z:a[1],r:b[0],rz:b[1],delta:1})),close:()=>{m.done=true;m.said=now;}};
 if(Number.isFinite(m.said)&&now>=m.said&&now-m.said<REST)return null;
 return {...AFTER[n][m.c],c:m.c,close:()=>{m.done=m.told=true;}};}
/* A small conversation from the phone, begun face to face instead. */
export const topic=(n,c)=>{const chat=TEXTS[n].chat[c];return {t:chat[0][0],z:chat[0][1],c,choices:chat.slice(1).map(([a,b])=>({t:a[0],z:a[1],r:b[0],rz:b[1],delta:1})),close(){}};};
export const indoors=p=>INDOOR.includes(p);
/* ---- the order of the message list: the newest conversation first ----
   Every message has a running number. Messages saved before there was one are placed by the day and time written on them. */
const MONTH='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
export function lastAt(box){const m=box.at(-1);if(!m)return -Infinity;if(Number.isFinite(m.i))return m.i;const [,d,mo,h,mi]=String(m.at).match(/(\d+) (\w{3}) (\d+):(\d+)$/)||[];return d&&MONTH.includes(mo)?(((MONTH.indexOf(mo)*31+ +d)*24+ +h)*60+ +mi)/1e6-1:-1;}
export const newestFirst=(names,box)=>[...names].sort((a,b)=>lastAt(box(b))-lastAt(box(a))||0);
