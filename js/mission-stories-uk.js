// Story Quests set in Britain: the café, the office, the flat. Original stories; the player is Chloe.
import {S,N,say,o,hear,read,plan,look,ask,press,order,wrong,spell,fill} from './mission-kit.js?v=20261228-quest1';
const RECEIPTS=[['收據',['No. 41 · Large americano, room for milk · to take away','No. 42 · Regular latte, oat milk, extra shot · to take away','No. 43 · Large peppermint tea · to have in','No. 44 · Regular latte · to have in']]];
const MAILS=[['9:00 · From Alex',['The client meeting will take place in Room 4 at 2 p.m.','Please bring the budget report.','Ms Hartley is coming down from Leeds for this, so let’s be ready.']],['10:00 · From Sam',['Room 4 is unavailable: the projector has died.','The meeting has been moved to Room 7.','The time and agenda remain unchanged.']]];
const ROOMS=[['今天的會議室',['Room 2 · seats 10 · screen · free from 2.30 p.m.','Room 4 · seats 12 · projector out of order','Room 7 · seats 6 · screen · free until 3 p.m.','Boardroom · seats 14 · screen · booked all day']]];
const LEASE=[['Tenancy agreement · 租約草稿',['1. The rent shall be paid on the first of each month.','2. The deposit shall be returned within ten days of an agreed checkout.','3. The tenant shall be responsible for all repairs, including the boiler.','4. The landlord may enter the property at any time without notice.','5. The tenant shall not keep a horse in the property.']]];
export const UK=[
{id:'cafe',title:'The Coffee That Wasn’t Yours',zh:'那杯不是你的咖啡',level:'A2–B1',play:'對話＋推理',region:'gb',art:'cafe',
 teaser:'九點要面試，手上卻是別人的咖啡。幫手忙腳亂的店員把四杯飲料還給對的人。',
 meters:[{id:'mood',icon:'☕',zh:'店員心情',start:3,max:5},{id:'queue',icon:'⏳',zh:'排隊耐心',start:5,max:5}],cost:{queue:-1},
 beats:[
  N('It is twenty to nine. You have an interview at nine, and you ordered a latte.','八點四十分。你九點要面試，剛剛點了一杯拿鐵。'),
  S('Priya','Here you go! One black coffee. Next, please!','給你！一杯黑咖啡。下一位！'),
  say('這不是你點的。你要怎麼說？',[
   o('Excuse me, I think I ordered a latte.',2,['Priya','Oh no, did you? I am so sorry. It is my second day.','天啊，是嗎？真的很抱歉。我才上班第二天。'],'I think I ordered… 指出錯誤，但不怪人。',{fx:{mood:1}}),
   o('This is wrong. Make it again.',0,['Priya','Right. Yes. Sorry. Of course.','好。是。抱歉。當然。'],'直接用命令句，聽起來像在罵人。前面加 Excuse me, I think… 就好很多。',{fx:{mood:-2}}),
   o('Oh. Never mind. I can drink this one.',1,['Priya','Are you sure? You look like someone who wanted milk.','你確定嗎？你看起來比較想喝有加奶的。'],'很客氣，但 Never mind 等於放棄。你有權利拿到點的東西。')]),
  S('Priya','Would you mind waiting a minute?','你介意等一下嗎？'),
  say('你願意等。該怎麼回答？',[
   o('No, not at all.',2,['Priya','Thank you. You are an angel.','謝謝你，你真是天使。'],'Would you mind…? 問的是「介意嗎」。不介意就說 No, not at all。',{fx:{mood:1}}),
   o('Yes, I would.',0,['Priya','Oh. Well, I will be as quick as I can.','喔。那我盡量快一點。'],'這句的意思是「會，我介意」。',{fx:{mood:-1}}),
   o('Yes, please go ahead.',1,['Priya','Sorry, is that a yes, or a yes?','不好意思，你這是介意還是不介意？'],'開頭的 Yes 會讓人以為你介意。英文要說 No, not at all。')]),
  S('Priya','Here is the problem. Four cups, four customers, and I have mixed up all the receipts.','問題是這樣。四杯飲料、四位客人，我把收據全弄亂了。'),
  S('Priya','If I guess wrong again, the whole queue will leave. Could you help me work it out?','再猜錯一次，整排客人都會走掉。你能幫我想想嗎？'),
  hear('Tom','I am on the quarter past nine train, so I cannot sit down. And I gave up dairy in January, but I still like something milky.','聽聽第一位客人 Tom 怎麼說。哪一句對？',['他要外帶，不喝牛奶做的東西，但想喝奶味的','他要內用，而且只喝黑咖啡','他要外帶，而且要多加牛奶'],0,'give up dairy＝不再吃乳製品。燕麥奶不是乳製品，喝起來還是有奶味。'),
  hear('Mrs Whitlock','My doctor says no coffee after eight in the morning, the spoilsport. And I intend to sit by the window until somebody makes me leave.','再聽聽 Mrs Whitlock。',['她不能喝咖啡，而且要坐在店裡','她想喝咖啡，但沒有位子','她八點以後才能喝咖啡'],0,'no coffee after eight 是八點以後不能喝。spoilsport＝掃興的人。'),
  N('The fourth customer has headphones on. He has not looked up once.','第四位客人戴著耳機，一次都沒抬頭。'),
  plan('把收據配給對的人。你的面試在對面，你打算在店裡喝完。',[['No. 41 Americano',['Tom','Mrs Whitlock','耳機男','你'],2],['No. 42 Oat latte',['Tom','Mrs Whitlock','耳機男','你'],0],['No. 43 Peppermint tea',['Tom','Mrs Whitlock','耳機男','你'],1],['No. 44 Latte',['Tom','Mrs Whitlock','耳機男','你'],3]],'Tom 外帶又不喝乳製品，所以是燕麥奶那杯。Whitlock 不喝咖啡，是茶。你內用拿鐵，剩下的就是耳機男的。',{docs:RECEIPTS,skill:'cross'}),
  say('耳機男還是沒反應。你要怎麼叫他？',[
   o('Sorry to bother you. Is this yours, by any chance?',2,['Priya','He nodded! He actually nodded!','他點頭了！他真的點頭了！'],'Sorry to bother you 打斷別人，by any chance 讓問題更輕鬆。'),
   o('Hey, you! Headphones!',0,['Priya','Oh dear. Now everyone is looking at us.','糟了，現在大家都在看我們。'],'Hey, you 很失禮，用外表叫人也是。',{fx:{queue:-1}}),
   o('You must take this coffee now.',1,['Priya','He took it. He looks a little frightened.','他拿走了。他看起來有點害怕。'],'文法沒錯，但 must 聽起來像命令。')]),
  S('Tom','Ten minutes for one coffee. I have a good mind to write a review.','一杯咖啡等十分鐘。我真想去寫個評論。'),
  fill('advanced','“I have a good mind to write a review.” What does Tom mean?',['He is seriously thinking of doing it.','He has a talent for writing reviews.','He has already written one.'],0,'have a good mind to do something＝很想去做（通常因為生氣）。'),
  say('Priya 快哭了。你要說什麼？',[
   o('There was a mix-up, but she has sorted it out. Yours is ready.',2,['Tom','Oh. Fair enough. Thanks for waiting on me, I suppose.','喔，那好吧。我想我該謝謝你們。'],'說明狀況，再給解決方法，沒有怪任何人。mix-up＝弄混了。',{fx:{mood:1},set:'kind'}),
   o('Why don’t you just calm down?',0,['Tom','I beg your pardon? I am perfectly calm!','你說什麼？我冷靜得很！'],'叫人 calm down，對方通常會更生氣。',{fx:{queue:-1}}),
   o('You are right. She is hopeless.',0,['Priya','I can hear you, you know.','我聽得到喔。'],'hopeless 說人是「沒救了」。你在別人面前傷了 Priya。',{fx:{mood:-2}})]),
  order('british','I was wondering|if you could|put mine|in a takeaway cup.',[2,0,3,1],'不知道你能不能把我的裝進外帶杯。','I was wondering if you could… 是很客氣的請求，後面接原形動詞。'),
  hear('Priya','That is three pounds eighty, but I will knock off the eighty for the wait. And the biscuit is complimentary.','你總共要付多少？',['三鎊','三鎊八十','四鎊六十'],0,'knock off＝從價錢裡扣掉。complimentary＝免費招待，餅乾不用錢。'),
  spell('receipt','收據','a piece of paper that shows what you paid for','Could I have a receipt, please?'),
  S('Mrs Whitlock','You handled that rather nicely. Where are you rushing off to?','你處理得相當好呢。你趕著去哪裡？'),
  say('你要跟陌生的老太太說嗎？',[
   o('I have an interview at the bookshop opposite. I am a bit nervous, to be honest.',2,['Mrs Whitlock','How funny. I own the bookshop opposite.','真巧。對面的書店就是我開的。'],'to be honest 讓語氣變得真誠。英國人常用 a bit 把情緒說淡一點。',{set:'honest'}),
   o('Just somewhere. It is not important.',1,['Mrs Whitlock','Is it not? I rather hoped my interview was important.','不重要嗎？我還以為我的面試很重要呢。'],'沒有錯，但很敷衍。她剛好就是面試官。'),
   o('That is none of your business.',0,['Mrs Whitlock','It is, as it happens. I own the bookshop you are about to visit.','剛好有關係。你等一下要去的書店就是我開的。'],'none of your business 很兇，只能在真的想吵架時用。',{fx:{mood:-1},set:'rude'})]),
  S('Mrs Whitlock','So the interview has already begun. A customer is furious about a mistake that was not yours. What do you do?','那麼面試已經開始了。客人為了一個不是你犯的錯大發雷霆，你怎麼做？'),
  say('回答面試問題。',[
   o('I would apologise for the trouble, find out what happened, and put it right.',2,['Mrs Whitlock','That is exactly what I have just watched you do.','我剛才看到的就是這樣。'],'would＋原形談假設的情況。三個動作依順序說，清楚又具體。',{set:'answer'}),
   o('I would tell them that it was not my fault.',0,['Mrs Whitlock','True, and no help at all.','是實話，但一點幫助也沒有。'],'客人要的是解決，不是知道該怪誰。'),
   o('I would have called the manager.',1,['Mrs Whitlock','Would have? So in the end, you did not?','「本來會」？所以最後沒有？'],'would have called 是說過去沒發生的事。談假設的做法用 would call。')])],
 endings:[
  {id:'hired',stars:3,title:'當場錄取',when:s=>s.f.honest&&s.f.answer&&s.m.mood>=4&&s.m.queue>0,en:'“Start on Monday,” she says. “And bring that barista a biscuit.” You have a job, and a free latte.',zh:'「星期一來上班，」她說，「順便帶塊餅乾給那位店員。」你有工作了，還有一杯免費拿鐵。'},
  {id:'trial',stars:2,title:'試做一天',when:s=>(s.f.answer||s.f.honest)&&!s.f.rude,en:'“Come in on Saturday and we shall see,” says Mrs Whitlock. It is not a yes, but it is certainly not a no.',zh:'「星期六過來，我們再看看。」還不是錄取，但絕對不是拒絕。'},
  {id:'latte',stars:1,title:'至少有拿鐵',when:()=>true,en:'You finish your latte alone. It is a very good latte. The bookshop does not call.',zh:'你一個人喝完拿鐵。真的很好喝。書店沒有打來。'}],
 words:[['mix-up','n.','a mistake that causes confusion','弄混、搞錯','There was a mix-up with the orders.'],['complimentary','adj.','given free','免費招待的','The biscuit is complimentary.'],['knock off','phr. v.','to take an amount off a price','（從價錢）扣掉','She knocked off eighty pence.'],['spoilsport','n.','someone who ruins other people’s fun','掃興的人','Don’t be such a spoilsport.'],['sort out','phr. v.','to deal with a problem','解決、處理好','She has sorted it out.']],
 output:{ask:'換你寫：你在餐廳收到錯的餐點。寫兩到三句，客氣地說明，並請對方處理。',must:['excuse me','ordered','would you mind'],model:'Excuse me, I think I ordered the soup, not the salad. Would you mind checking my order? I am happy to wait.'}},
{id:'office',title:'The Meeting That Moved Twice',zh:'改了兩次的會議',level:'B1–B2',play:'排程＋抓錯',region:'gb',art:'office',
 teaser:'上班第一天，任務只有一個：讓一場會議順利開成。但時間、地點、報告，一樣一樣出錯。',
 meters:[{id:'trust',icon:'🤝',zh:'客戶信任',start:3,max:5},{id:'time',icon:'⏰',zh:'剩餘時間',start:8,max:8}],cost:{time:-1},
 beats:[
  S('Sam','Welcome to the team. Your first job is simple: make one meeting happen.','歡迎加入。你的第一個工作很簡單：讓一場會議順利開成。'),
  S('Sam','People always laugh when I say that. You will see.','每次我這樣說，大家都笑。你等著看吧。'),
  read('兩封信都讀完。哪一句告訴你現在該去哪裡？',MAILS,[1,1],'第二封把地點改到 Room 7，時間和議程沒變（unchanged）。',{skill:'cross'}),
  hear('Alex','Slight problem. Ms Hartley’s train gets in at ten past two, so push the meeting back half an hour. Oh, and she is bringing two colleagues.','Alex 打電話來。會議現在是幾點？',['兩點半','一點半','兩點十分'],0,'push back＝往後延。原本兩點，延半小時是兩點半。兩點十分是火車到站。'),
  S('Sam','So that is Alex, you, me, Ms Hartley and her two. It will take a full hour, and we need a screen.','所以是 Alex、你、我、Hartley 女士和她兩位同事。要整整一小時，還需要螢幕。'),
  plan('重新安排會議。每一格都要對。',[['時間',['1.30–2.30','2.00–3.00','2.30–3.30'],2],['會議室',['Room 2','Room 4','Room 7','Boardroom'],0],['人數',['4','5','6','7'],2],['要帶的文件',['旅行計畫','預算報告','合約'],1]],'Room 7 坐得下六個人，但只能用到三點。Room 4 投影機壞了，Boardroom 訂滿了，所以是 Room 2。',{docs:[...MAILS,...ROOMS],skill:'cross'}),
  say('通知 Hartley 女士。選一個開頭。',[
   o('Please note that this afternoon’s meeting will now begin at 2.30 in Room 2.',2,['Hartley','Noted. Thank you for letting me know.','收到，謝謝通知。'],'Please note that… 是商業信件通知變更的標準說法。now 點出和之前不同。',{fx:{trust:1}}),
   o('Hiya! Tiny change, the meeting’s moved again, lol.',0,['Hartley','I assume this was meant for somebody else.','我想這封是寄錯人了吧。'],'Hiya 和 lol 只適合朋友。給客戶要正式。',{fx:{trust:-1}}),
   o('You must be in Room 2 at 2.30.',1,['Hartley','Must I? Very well.','我「必須」嗎？好吧。'],'資訊正確，但 You must 對客戶太強硬。')]),
  wrong('connectors','The meeting|has been postponed|because of|Ms Hartley’s train is late.',2,'because','because of 後面接名詞。這裡後面是完整句子，要用 because。'),
  N('It is ten to two. The budget report comes out of the printer. Something about it bothers you.','一點五十分。預算報告從印表機出來，你總覺得哪裡怪怪的。'),
  read('這份報告有一行算錯了。點出來。',[['Budget report · page 3',['Staff ............ £42,000','Travel ........... £8,500','Equipment ........ £12,000','Total ............ £61,500']]],[0,3],'42,000 + 8,500 + 12,000 = 62,500。總數少了一千鎊。',{skill:'detail'}),
  say('Alex 看起來壓力很大。你要說嗎？',[
   o('Alex, I have spotted a mistake in the total. Shall I correct it before we go in?',2,['Alex','You have just saved my life. Yes. Please. Quickly.','你剛救了我一命。好，拜託，快。'],'先說問題，再提解決方法。Shall I…? 是主動幫忙。',{fx:{trust:1},set:'fixed'}),
   o('Your report is wrong.',1,['Alex','What? Where? Which page? Oh, for goodness’ sake.','什麼？哪裡？第幾頁？天啊。'],'是事實，但沒說哪裡錯，也沒給辦法。Alex 花了好幾分鐘找。',{fx:{time:-1},set:'fixed'}),
   o('It all looks fine to me.',0,['Alex','Great. One less thing to worry about.','太好了，少一件事要擔心。'],'你明明看到了。這個錯等一下會在客戶面前出現。',{set:'silent'})]),
  hear('Hartley','I was told Room 7, but there appears to be a birthday party in it. They did offer me some cake.','Hartley 女士在櫃台。發生什麼事？',['她去了舊的會議室，裡面在辦生日會','她在 Room 7 幫同事慶生','她不想開會，想吃蛋糕'],0,'I was told… 表示別人給她的資訊是舊的。there appears to be＝看起來好像有。'),
  say('她沒收到最新通知。你怎麼接待她？',[
   o('I am so sorry about the confusion. Let me take you to Room 2. How was your journey?',2,['Hartley','Long, but the cake helped. Lead the way.','很久，不過蛋糕有幫助。帶路吧。'],'道歉、給方向、再閒聊一句，是英國辦公室標準的接待。',{fx:{trust:1}}),
   o('That is strange. I definitely sent you an email.',0,['Hartley','I am sure you did. I was on a train.','我相信你寄了。我當時在火車上。'],'聽起來像在怪客戶。先道歉，不用先證明自己沒錯。',{fx:{trust:-1}}),
   o('Room 2 is down there on the left.',1,['Hartley','I see. I shall find it myself, then.','這樣啊，那我自己找。'],'資訊正確，但對遠道而來的客戶有點冷淡。')]),
  order('advanced','Not only|did the train arrive late,|but the lift|was also out of order.',[1,3,0,2],'不只火車誤點，連電梯也壞了。','Not only 放句首，後面要倒裝：did the train arrive。'),
  S('Hartley','The figures are interesting. When were they last checked?','這些數字很有意思。上次核對是什麼時候？'),
  say('全場都看著你。',[
   o('Just before two. We found one error in the total and corrected it.',2,['Hartley','Good. I found it as well, last night. I wondered whether anyone would tell me.','很好。我昨晚也發現了。我在想會不會有人告訴我。'],'誠實說出錯誤和處理方式，反而讓人更信任。',{fx:{trust:1},set:'honest'}),
   o('I am sure they are fine.',0,['Hartley','Are you? How reassuring.','你確定嗎？真讓人放心啊。'],'她在反諷。I am sure 沒有回答「什麼時候」。',{fx:{trust:-1}}),
   o('Alex does the figures, not me.',0,['Hartley','I see. And who does the answering?','這樣啊。那誰負責回答？'],'把責任推給同事，客戶會覺得團隊不可靠。',{fx:{trust:-1}})],s=>!s.f.silent),
  say('你知道總數是錯的，她也正看著那一頁。',[
   o('I noticed an error in the total earlier, and I should have said so. It should be 62,500.',2,['Hartley','Thank you. That cannot have been easy to say.','謝謝。要說出這句話不容易。'],'should have said＝當時該說卻沒說。晚承認，還是比不承認好。',{fx:{trust:1},set:'honest'}),
   o('They were checked this morning.',0,['Hartley','Then perhaps you can explain why the total is a thousand pounds short.','那也許你可以解釋，為什麼總數少了一千鎊。'],'說謊被當場抓到。',{fx:{trust:-2}}),
   o('Could we come back to that question later?',1,['Hartley','We could. I shall write it down.','可以。我會記下來。'],'拖延的說法很客氣，但問題還在。')],s=>s.f.silent),
  S('Hartley','I am inclined to say yes, subject to one or two changes.','我傾向答應，但要做一兩個修改。'),
  fill('advanced','“I am inclined to say yes, subject to one or two changes.” Has she agreed?',['Yes, without any conditions.','Probably, if the changes are made.','No, she has politely refused.'],1,'be inclined to＝傾向。subject to＝以…為條件。所以是「有條件的答應」。'),
  hear('Sam','Right, Alex will send the revised quote by Thursday. I will book the site visit. And Ms Hartley will confirm the budget once she has seen both.','聽 Sam 分工。Hartley 女士什麼時候會確認預算？',['看過報價單和場勘安排之後','星期四以前','會議一結束就確認'],0,'once she has seen both＝兩樣都看過以後。星期四是 Alex 的期限。'),
  plan('把會議紀錄填好。',[['修改後的報價',['Alex','Sam','Hartley','你'],0],['預約場勘',['Alex','Sam','Hartley','你'],1],['確認預算',['Alex','Sam','Hartley','你'],2],['第一個期限',['Tuesday','Thursday','下個月'],1]],'Alex 週四前寄報價，Sam 約場勘，Hartley 最後確認預算。',{skill:'listening'}),
  spell('agenda','議程','a list of things to talk about at a meeting','The time and agenda remain unchanged.')],
 endings:[
  {id:'deal',stars:3,title:'談成了',when:s=>s.f.honest&&s.m.trust>=5&&s.m.time>0,en:'Ms Hartley shakes your hand first. “Put this one on every project,” she tells Alex. It is only your first day.',zh:'Hartley 女士第一個跟你握手。「以後每個案子都讓他們帶這個人來。」今天才第一天。'},
  {id:'maybe',stars:2,title:'再等通知',when:s=>s.m.trust>=3&&s.m.time>0,en:'“You will hear from me by Friday,” she says. Sam buys you a coffee. You have survived.',zh:'「星期五前給你們答覆。」Sam 請你喝咖啡。你撐過來了。'},
  {id:'cake',stars:1,title:'只剩蛋糕',when:()=>true,en:'She leaves early for her train. The birthday party gives you the last slice. It says SORRY in icing.',zh:'她提早去趕火車。生日會的人分你最後一塊蛋糕，上面的糖霜寫著 SORRY。'}],
 words:[['push back','phr. v.','to move to a later time','往後延','They pushed the meeting back half an hour.'],['unchanged','adj.','the same as before','沒有改變的','The agenda remains unchanged.'],['subject to','phr.','depending on','以…為條件','Yes, subject to one or two changes.'],['be inclined to','phr.','to be likely to choose something','傾向於','I am inclined to agree.'],['revised','adj.','changed and corrected','修訂過的','Alex will send the revised quote.'],['quote','n.','a statement of how much something will cost','報價','The quote arrived on Thursday.']],
 output:{ask:'換你寫：寄一封信給客戶，通知會議改到 2.30、Room 2，並提醒帶預算報告。',must:['please note','2.30','room 2','report'],model:'Dear Ms Hartley, Please note that the meeting will now begin at 2.30 p.m. in Room 2. The agenda remains unchanged. I will bring the budget report. Kind regards, Chloe'}},
{id:'flat',title:'The Flat With Character',zh:'「很有特色」的公寓',level:'B1–B2',play:'搜查＋殺價',region:'gb',art:'flat',
 teaser:'房仲的每個形容詞都有另一個意思。自己找出問題、問鄰居，再用證據把房租談下來。',
 meters:[{id:'rent',icon:'💷',zh:'月租',start:1150,max:1150,min:850,unit:'£'},{id:'nerve',icon:'🔥',zh:'談判氣勢',start:4,max:5}],cost:{nerve:-1},
 clues:{damp:['天花板','A big brown stain, still wet at the edges.','一大片褐色水漬，邊緣還是濕的。'],trains:['窗戶','Four trains in five minutes. The cups rattle.','五分鐘四班火車，杯子都在抖。'],sticker:['熱水器','The sticker says: last serviced March 2019.','貼紙寫著：上次保養 2019 年 3 月。'],radiator:['暖氣','The radiator is stone cold, and it is on full.','暖氣開到最大，摸起來還是冰的。'],bed:['床和水槽','You could wash up without leaving your bed.','躺在床上就能洗碗。'],painted:['Noor 說','He painted over the ceiling yesterday.','他昨天才用油漆把天花板蓋掉。'],neighbour:['Noor 說','She pays £950 for exactly the same room.','她同樣的房間一個月只付 950 鎊。'],tuesday:['Noor 說','The hot water only works on Tuesdays.','熱水只有星期二才有。'],parrot:['Noor 說','A rude parrot lives on the third floor.','三樓住了一隻沒禮貌的鸚鵡。'],winter:['Noor 說','The last tenant had two winters with no heating.','上一位房客兩個冬天沒有暖氣。']},
 beats:[
  read('先讀廣告。哪一句其實在說「旁邊就是鐵路，很吵」？',[['TO LET · £1,150 a month',['Characterful studio with period features.','Recently refreshed throughout.','Moments from the railway station.','Cosy sleeping area, open to the kitchen.','Viewing highly recommended.']]],[0,2],'moments from＝近到幾乎貼著。英國租屋廣告：cosy＝很小，characterful＝很舊。',{skill:'british'}),
  S('Pickering','Come in, come in! Mind the bucket. Wonderful light, don’t you think?','請進請進！小心水桶。光線很棒，對吧？'),
  look('自己看看這間房。點圖上發亮的地方，五個都要看。',[
   [18,10,'天花板',['Pickering','That? That is not damp. That is texture.','那個？那不是受潮，那是質感。'],'damp'],
   [48,40,'窗戶',['Pickering','You hardly notice the trains. After the first year.','火車幾乎不會注意到。一年以後。'],'trains'],
   [73,26,'熱水器',['Pickering','It was serviced recently. Ignore the sticker.','最近才保養過。別管那張貼紙。'],'sticker'],
   [10,72,'暖氣',['Pickering','Period feature! The blanket is included.','古董特色！附毛毯。'],'radiator'],
   [84,76,'床和水槽',['Pickering','You can do the washing-up without getting out of bed.','你可以躺在床上洗碗。'],'bed']]),
  fill('vocab','The sticker on the boiler says: “Last serviced: March 2019. Next service overdue.” What does overdue mean?',['It should already have happened.','It is booked for next week.','It is no longer needed.'],0,'overdue＝早就該做卻還沒做。'),
  N('Mr Pickering takes a phone call. A neighbour with a mug leans out of the next door.','Pickering 先生去接電話。隔壁一位端著杯子的鄰居探出頭來。'),
  S('Noor','You are viewing number six? Quick, he will be back in a minute. Ask me anything.','你來看六號房？快，他馬上回來。想問什麼都可以。'),
  ask('Noor','時間只夠問三個問題。問對了，等一下就是你的籌碼。',3,[
   ['How long has the ceiling been like that?',['Noor','Since the spring. He painted over it yesterday, and it came straight back.','從春天就這樣了。他昨天才刷油漆蓋過去，馬上又跑出來。'],'painted'],
   ['How much do you pay, if you don’t mind my asking?',['Noor','Nine fifty, for exactly the same room. And mine has a door on the shower.','九百五，一模一樣的房間。而且我的淋浴間有門。'],'neighbour'],
   ['Is the hot water reliable?',['Noor','Oh, very. It works every Tuesday.','很可靠啊，每個星期二都有。'],'tuesday'],
   ['Are the other neighbours nice?',['Noor','Lovely. There is a parrot on the third floor who knows some terrible words.','人都很好。三樓有隻鸚鵡，會講一些很難聽的話。'],'parrot'],
   ['Why did the last tenant leave?',['Noor','The radiator. It was two winters without heating, and he kept asking.','因為暖氣。兩個冬天沒有暖氣，他一直催都沒用。'],'winter']]),
  S('Pickering','Sorry about that! So, eleven fifty a month. Shall we say Saturday?','不好意思！那麼，一個月一千一百五。就訂星期六搬進來？'),
  press('Pickering','There is no damp in this flat. It has just been painted.','這間房沒有受潮。才剛刷過油漆。',['damp','painted'],['Pickering','Ah. You have good eyes. Let us take fifty off.','啊，你眼力真好。那減五十。'],'剛刷過油漆，正是為了蓋住受潮。',{fx:{rent:-50},lose:{nerve:-1}}),
  press('Pickering','The boiler and the heating have never given anyone any trouble.','熱水器和暖氣從來沒有給任何人添過麻煩。',['sticker','radiator','tuesday','winter'],['Pickering','Well, “never” is a strong word. Fifty off, then.','呃，「從來沒有」是說得太重了。那減五十。'],'never 很好反駁，只要一個反例。',{fx:{rent:-50},lose:{nerve:-1}}),
  press('Pickering','Nothing in this building goes for less than a thousand.','這棟樓沒有低於一千的房間。',['neighbour'],['Pickering','Who told you that? Fine. Fifty off. I may have been thinking of another building.','誰告訴你的？好吧，減五十。我可能想成另一棟了。'],'鄰居同樣的房間只付九百五。知道行情是談判最強的證據。',{fx:{rent:-50},lose:{nerve:-1}}),
  say('開口談價錢。',[
   o('Given the damp and the state of the boiler, would you consider lowering the rent?',2,['Pickering','You drive a hard bargain. Let me take another fifty off.','你真會談。我再減五十。'],'Given…＝考慮到。先說理由，再用 would you consider 提出要求。',{fx:{rent:-50}}),
   o('Lower the rent or I will tell everyone about this place.',0,['Pickering','Is that a threat? The price is the price.','這是威脅嗎？價錢就是這樣。'],'威脅會讓對方不想再談。',{fx:{nerve:-1}}),
   o('Sorry, is it maybe possibly a little bit cheaper?',1,['Pickering','For you? Ten pounds. I am too generous.','給你？減十鎊。我真是太大方了。'],'maybe、possibly、a little bit 疊在一起，聽起來沒有把握。',{fx:{rent:-10}})]),
  hear('Pickering','I have just spoken to the landlord. He will agree, provided that you move in on the first. If not, the offer is off the table.','房仲打給房東。條件是什麼？',['一號就要搬進來，不然不算數','先付第一個月才能看合約','搬進來以後再談價錢'],0,'provided that＝只要、以…為條件。off the table＝不再有效。'),
  read('他拿出租約。哪一條要你付錢修熱水器？',LEASE,[0,2],'be responsible for all repairs＝所有維修都算你的。在英格蘭，暖氣和熱水通常是房東的責任。',{skill:'detail'}),
  read('還有一條也很有問題，跟你的隱私有關。',LEASE,[0,3],'at any time without notice＝隨時、不用先通知。房客有權要求事先通知。',{skill:'detail'}),
  say('合約有兩條不能接受。你怎麼說？',[
   o('I would be happy to sign once clauses three and four have been changed.',2,['Pickering','Clauses. Plural. I was hoping you would stop at one.','「幾條」。還是複數。我還希望你只發現一條。'],'once＋現在完成式＝改完之後才簽。態度友善，條件清楚。',{set:'fixed'}),
   o('It is probably fine. Where do I sign?',0,['Pickering','Just here! And here. And do not read that bit.','這裡！還有這裡。那段不用讀。'],'簽了就要負責。看到問題一定要先提。',{set:'signed'}),
   o('This contract is a joke.',1,['Pickering','It is a standard contract. Is there a particular part you do not like?','這是標準合約。你對哪個部分不滿意？'],'他反問得有道理：不說清楚哪一條，就改不了。',{fx:{nerve:-1}})]),
  order('conditionals','I will sign|as soon as|the boiler|has been repaired.',[2,1,3,0],'熱水器一修好，我就簽。','as soon as 後面不用 will，用現在式或現在完成式。'),
  wrong('agreement','Neither the heating|nor the windows|works|properly.',2,'work','neither A nor B，動詞跟著靠近的 B：windows 是複數，用 work。'),
  spell('landlord','房東','a person who rents out a building','The landlord agreed to repair the boiler.'),
  S('Pickering','So. Do we have an agreement?','所以，成交嗎？'),
  say('看看現在的月租和合約，自己決定。',[
   o('Yes. Please send me the revised contract and the date of the repair.',2,['Pickering','You should have my job. Congratulations.','你該來做我這行。恭喜。'],'revised＝修改過的。把口頭答應的事變成書面，最安全。',{set:'yes'}),
   o('Thank you for your time, but I will have to pass.',2,['Pickering','Pass? But what about the light?','不要？那光線怎麼辦？'],'have to pass 是客氣拒絕。條件不好時，轉身離開也是好答案。',{set:'no'})])],
 endings:[
  {id:'bargain',stars:3,title:'談判高手',when:s=>s.f.yes&&s.f.fixed&&s.m.rent<=950&&s.m.nerve>0,en:'You pay no more than Noor does, the boiler works on Wednesdays too, and the parrot says hello.',zh:'你付的沒有比 Noor 多，熱水器連星期三都會動，鸚鵡還跟你打招呼。'},
  {id:'walk',stars:2,title:'轉身就走',when:s=>s.f.no,en:'You close the door behind you. A train goes past, and a small piece of the ceiling follows you out.',zh:'你把門帶上。一班火車經過，一小塊天花板跟著你掉出來。'},
  {id:'home',stars:2,title:'有地方住了',when:s=>s.f.yes&&s.f.fixed,en:'It is still a little expensive, and still a little damp. But it is yours, and you can do the washing-up in bed.',zh:'還是有點貴，也還是有點潮。但這是你的地方，而且可以躺著洗碗。'},
  {id:'trap',stars:1,title:'簽太快了',when:()=>true,en:'On the first night the boiler dies. You read clause three again, slowly, in your coat.',zh:'第一晚熱水器就壞了。你穿著外套，慢慢把第三條再讀一次。'}],
 words:[['overdue','adj.','late; should already have happened','過期未做的','The service is overdue.'],['provided that','conj.','only if','只要、以…為條件','He will agree, provided that you move in on the first.'],['damp','n.','unwanted wetness in walls','（牆壁）受潮','There is damp in the ceiling.'],['drive a hard bargain','idiom','to negotiate strongly','很會殺價','You drive a hard bargain.'],['clause','n.','a part of a legal document','條款','Clause three must be changed.'],['off the table','idiom','no longer available','不再有效','The offer is off the table.']],
 output:{ask:'換你寫：寫信給房仲，說明兩個問題，並客氣地要求降房租或修改合約。',must:['given','would you consider','boiler'],model:'Dear Mr Pickering, Given the damp in the ceiling and the state of the boiler, would you consider lowering the rent? I would be happy to sign once both have been repaired. Best wishes, Chloe'}}
];
