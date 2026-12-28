// Story Quests in the laboratory, the American airport and the New York newsroom. Original stories; the player is Chloe.
import {S,N,say,o,hear,read,plan,line,look,ask,press,order,wrong,spell,fill} from './mission-kit.js?v=20261228-quest1';
const LOGS=[['Laboratory door · 門鎖紀錄',['22:20 · Card 0552 (E. Shaw) · OUT','23:05 · Card 0981 (D. Cruz) · OUT','00:02 · Card 0417 (D. Cruz) · IN','00:19 · Card 0417 (D. Cruz) · OUT']],['Building office · 大樓紀錄',['21:20 · E. Shaw leaves by the front door','22:05 · D. Cruz leaves by the front door','22:50 · Power failure on the third floor','23:02 · Laboratory door opens','23:19 · Laboratory door closes']]];
const POLICE=[['Police statement · 警方聲明',['Officers were called to the Harbor Institute at 6:40 this morning.','A laboratory door had been opened during the night.','There were no signs of forced entry.','One storage box could not immediately be located.','No arrests have been made. Inquiries are continuing.']]];
const DRAFT=[['Kit’s draft · Kit 的初稿',['A laboratory door at the Harbor Institute was opened on Monday night.','Police were called to the building early on Tuesday.','A gang of thieves smashed their way inside.','Nobody has been arrested so far.']]];
const FOUR=['Someone entered the lab last night. The door was locked.','Someone had entered the laboratory, even though the door was supposed to be locked.','Despite the laboratory’s restricted access, an unidentified individual had entered the premises overnight.','Preliminary evidence suggested that an unauthorized individual had gained access to the facility.'];
const READERS=['小學生專欄','免費早報','頭版新聞','律師要看的聲明'];
export const MORE=[
{id:'investigation',title:'The Missing Record',zh:'消失的紀錄',level:'B1–B2',play:'證據推理',region:'gb',art:'investigation',
 teaser:'門鎖說 Daniel 半夜進過實驗室，可是他在家。先別急著怪任何人，把兩份紀錄對起來。',
 meters:[{id:'care',icon:'⚖️',zh:'嚴謹度',start:7,max:7},{id:'trust',icon:'🤝',zh:'大家的信任',start:3,max:5}],cost:{care:-1},
 clues:{mop:['拖把和水桶','The mop is still wet. Somebody was cleaning late.','拖把還是濕的，有人很晚還在打掃。'],reader:['讀卡機','A note: “Clock not changed since October.”','有張紙條：「十月之後時鐘就沒調過。」'],freezer:['冷凍櫃','A new sticker: “Plug moved, 23.10. M.”','一張新貼紙：「插頭換過，23:10。M.」'],torch:['手電筒','“Housekeeping” is written on the handle.','握把上寫著「清潔組」。'],page:['紀錄本','One page of the card register has been torn out.','門卡登記簿被撕掉了一頁。'],taxi:['Daniel 的收據','A taxi took him home. Dropped off at 22.55, forty minutes away.','計程車送他回家，22:55 到，離這裡四十分鐘。'],oldcard:['Daniel 說','He handed in card 0417 in March and was given a new one.','他三月就交回 0417 號卡，換了新卡。'],call:['Daniel 說','He was on a video call from half past eleven.','他十一點半開始在視訊。'],coffee:['Daniel 說','He is on his sixth coffee.','他已經喝了六杯咖啡。'],drawer:['Daniel 說','Old cards are kept in an unlocked drawer by the lift.','舊卡放在電梯旁一個沒上鎖的抽屜。']},
 beats:[
  N('A light is flashing in the laboratory. Someone came in last night, and the door log has a name.','實驗室裡有盞燈在閃。昨晚有人進來過，門鎖紀錄上有名字。'),
  S('Daniel','It says I was here at two minutes past midnight. I was not. I was at home!','它說我半夜十二點零二分在這裡。我不在！我在家！'),
  S('Evelyn','The log says otherwise, Daniel. And a page is missing from the card register.','紀錄不是這麼說的，Daniel。而且門卡登記簿少了一頁。'),
  say('Evelyn 已經準備打給主管。你怎麼說？',[
   o('Before we accuse anyone, could we check whether the first record is accurate?',2,['Evelyn','That is reasonable. You have until lunchtime.','有道理。給你到中午。'],'accuse＝指控。whether＝是否。先查證，再下結論。',{fx:{trust:1}}),
   o('Daniel is obviously lying.',0,['Daniel','I thought you were on my side.','我還以為你站在我這邊。'],'obviously 表示「很明顯」，但現在什麼都不明顯。',{fx:{trust:-1,care:-1}}),
   o('Let’s just delete the log and forget about it.',0,['Evelyn','I shall pretend I did not hear that.','我就當作沒聽到。'],'刪掉紀錄等於毀掉證據。',{fx:{care:-2}})]),
  look('先看看現場。五個地方都查。',[
   [29,34,'門邊的登記簿',['Evelyn','Yes. A page is missing. I noticed it this morning.','對，少了一頁。我今天早上發現的。'],'page'],
   [7,33,'讀卡機',['Daniel','Nobody ever reads the notes on that thing.','從來沒人在看那上面的紙條。'],'reader'],
   [40,30,'冷凍櫃',['Daniel','Ten years of samples in there. If it had failed, I would have cried.','裡面有十年的樣本。要是壞了，我會哭。'],'freezer'],
   [6,66,'拖把和水桶',['Evelyn','The cleaners normally finish at ten.','清潔人員平常十點下班。'],'mop'],
   [30,82,'手電筒',['Daniel','That is not mine. Mine has a duck on it.','那不是我的。我的上面有隻鴨子。'],'torch']]),
  read('比較兩份紀錄。大樓紀錄的哪一行，就是門鎖說的「00:02 有人進來」？',LOGS,[1,3],'同一扇門只開過一次：門鎖說 00:02，大樓說 23:02。正好差一小時。',{skill:'cross'}),
  plan('把兩個時鐘對起來。',[['門鎖的時鐘',['慢一小時','準的','快一小時'],2],['真正開門的時間',['22:02','23:02','00:02'],1],['用的是哪張卡',['0417','0552','0981'],0],['Daniel 昨晚離開時用的卡',['0417','0552','0981'],2]],'Evelyn 21:20 離開大樓，門鎖卻記成 22:20，也差一小時。十月調過時間，門鎖沒跟著調。Daniel 有兩張不同號碼的卡。',{docs:LOGS,skill:'cross'}),
  spell('synchronise','使（時鐘）同步','to make two clocks show exactly the same time','Nobody had remembered to synchronise the two clocks.'),
  S('Evelyn','So the door opened at two minutes past eleven. That makes it worse. He could have come back.','所以門是十一點零二分開的。那更糟，他可能又回來了。'),
  ask('Daniel','Daniel 很緊張，問太多他會亂掉。選三個問題。',3,[
   ['How did you get home last night?',['Daniel','By taxi. I have the receipt somewhere. Here! Dropped off at five to eleven.','搭計程車。收據應該在。有了！十點五十五分到家。'],'taxi'],
   ['Why are there two cards in your name?',['Daniel','I handed the old one in, back in March. They gave me 0981 instead.','舊的我三月就交回去了，他們換 0981 給我。'],'oldcard'],
   ['What were you doing at midnight?',['Daniel','I was on a video call with my mother. From half past eleven. She talks a lot.','跟我媽視訊，從十一點半開始。她很會聊。'],'call'],
   ['How many coffees have you had?',['Daniel','Six. Is that relevant?','六杯。這有關係嗎？'],'coffee'],
   ['What happens to old cards?',['Daniel','They go in a drawer by the lift. It has never had a lock.','放在電梯旁的抽屜。那個抽屜從來沒鎖過。'],'drawer']]),
  press('Evelyn','He could have gone out of the front door and been back here by two minutes past eleven.','他可以從大門出去，十一點零二分再回到這裡。',['taxi'],['Evelyn','Dropped off at five to eleven, forty minutes away. Then he cannot have been here.','十點五十五分在四十分鐘車程外下車。那他不可能在這裡。'],'cannot have been＝當時不可能在。視訊是十一點半才開始，證明不了十一點零二分。',{fx:{trust:1},lose:{care:-1},set:'cleared'}),
  press('Evelyn','But it was his card. Only Daniel could have used it.','可是那是他的卡，只有 Daniel 能用。',['oldcard','drawer'],['Evelyn','So anyone who walked past that drawer could have picked it up.','所以任何經過那個抽屜的人都可能拿走。'],'卡片在他名下，不代表是他拿著。',{lose:{care:-1}}),
  fill('advanced','An old access card was used. Which conclusion is supported by the evidence?',['Daniel entered the laboratory.','The door log is completely useless.','Someone used the card; the person is not confirmed.'],2,'不能從「卡被用過」直接推論「本人進來過」。'),
  read('是誰在十一點以後還在這裡？點出最能說明的那條線索。',[['線索本',['One page of the register has been torn out.','A taxi dropped Daniel off at 22.55.','A new sticker on the freezer: “Plug moved, 23.10. M.”','The door log says 00.02.']]],[0,2],'23:10 就在開門和關門之間，簽名是 M。手電筒上寫著清潔組。',{skill:'cross'}),
  N('The night cleaner is called Marta. She is waiting outside, holding her coat very tightly.','晚班清潔員叫 Marta。她在外面等，把外套抓得很緊。'),
  say('你要怎麼開口？',[
   o('You are not in trouble. We would just like to understand what happened.',2,['Marta','Then I will tell you. I have wanted to tell someone all night.','那我說。我整晚都想找個人說。'],'You are not in trouble 先讓對方安心，再請她說明。',{fx:{trust:1},set:'gentle'}),
   o('Why did you break into the laboratory?',0,['Marta','Break in? I have worked here for eleven years.','闖入？我在這裡工作十一年了。'],'break into＝闖入。問題裡已經先定了罪。',{fx:{trust:-2}}),
   o('Were you here last night?',1,['Marta','Yes. I am here every night.','在啊，我每天晚上都在。'],'沒有錯，但她只回答你問的，不會多說。')]),
  hear('Marta','The alarm was screaming, the phone rang and rang, and nobody answered. My own card had stopped working, so I borrowed an old one from the drawer.','Marta 為什麼用別人的卡？',['警報在響、電話沒人接，她自己的卡又失效了','她想趁沒人的時候打掃','有人打電話叫她去拿那張卡'],0,'the phone rang and rang 是她打出去沒人接。had stopped working＝在那之前就壞了。'),
  S('Marta','The power had gone. I moved the plug to the other wall, and I waited until the light turned green.','停電了。我把插頭換到另一面牆，等到燈變綠才走。'),
  line('昨晚的真相。從最早的開始點。',['Daniel leaves the building.','The power fails and the freezer alarm starts.','Marta takes an old card from the drawer.','The laboratory door opens.','Marta moves the plug.','The laboratory door closes.'],'22:05 Daniel 離開、22:50 停電、接著 Marta 拿卡，23:02 開門、23:10 換插頭、23:19 關門。'),
  order('conditionals','If Marta|had not acted,|the samples|would have been ruined.',[3,1,0,2],'要是 Marta 沒有動手，樣本就毀了。','與過去事實相反：If + had p.p.，主句 would have p.p.。'),
  S('Evelyn','There is something else. I tore out the page.','還有一件事。那一頁是我撕的。'),
  hear('Evelyn','I ought to have cancelled that card in March. My signature was on the page, and I panicked.','Evelyn 為什麼撕掉那一頁？',['她忘了註銷舊卡，上面有她的簽名','她想保護 Marta','Daniel 三月拜託她這樣做'],0,'ought to have cancelled＝早該註銷卻沒做。她怕被發現。'),
  say('報告是你要寫的。你怎麼回她？',[
   o('I will have to include it, but I will also say that you told us yourself.',2,['Evelyn','That is fair. Rather fairer than I was to Daniel.','很公平。比我對 Daniel 公平多了。'],'誠實又留餘地：該寫的寫，也寫出她主動承認。',{fx:{trust:1},set:'fair'}),
   o('Don’t worry, I will leave it out.',0,['Evelyn','That is kind. It is also how this started.','你很好心。不過事情就是這樣開始的。'],'leave out＝略過不寫。這又是一份不完整的紀錄。',{fx:{care:-2}}),
   o('You are finished here.',0,['Evelyn','I expect you are right.','我想你說得對。'],'be finished＝完蛋了。你只是寫報告的人，這句話太狠。',{fx:{trust:-1}})]),
  fill('advanced','Choose the most careful sentence for the report.',['The records suggest that an old card was used in an emergency.','An old card was obviously stolen by a cleaner.','Everybody agrees that nothing really happened.'],0,'報告用 suggest 這類謹慎的動詞，只寫證據能支持的事。'),
  wrong('agreement','The evidence|were collected|from two|separate records.',1,'was collected','evidence 不可數，動詞用單數 was。')],
 endings:[
  {id:'truth',stars:3,title:'真相大白',when:s=>s.f.cleared&&s.f.fair&&s.f.gentle&&s.m.care>=3,en:'Daniel buys Marta flowers. Evelyn buys the building a new clock. Your report is two pages long, and every word of it is true.',zh:'Daniel 買花送 Marta，Evelyn 幫大樓買了新時鐘。你的報告只有兩頁，每個字都是真的。'},
  {id:'solved',stars:2,title:'破案了，但…',when:s=>s.f.cleared&&s.f.fair||s.m.care>=1&&(s.f.cleared||s.f.fair),en:'You know what happened. Not everybody is speaking to everybody else, but the samples are safe.',zh:'你知道發生什麼事了。雖然有些人還不太想跟彼此講話，但樣本保住了。'},
  {id:'fog',stars:1,title:'還是一團霧',when:()=>true,en:'The report goes back with a note from the director: “How do we know this?” It is a very good question.',zh:'報告被退回來，主任寫了一句：「我們怎麼知道的？」這是個很好的問題。'}],
 words:[['accuse','v.','to say that someone did something wrong','指控','Before we accuse anyone, check the record.'],['accurate','adj.','correct and exact','準確的','Is the first record accurate?'],['determine','v.','to find out for certain','查明','We must determine what happened.'],['cannot have been','phr.','it was impossible that','當時不可能','He cannot have been here at eleven.'],['leave out','phr. v.','to not include','略過、不寫','Do not leave it out of the report.'],['ought to have','phr.','should have, but did not','早該（卻沒）','I ought to have cancelled the card.']],
 output:{ask:'換你寫：用三句以上重述這件案子。',must:['first','however','finally'],model:'First, Daniel found his name in the security log. However, the two records did not agree, because one clock was an hour fast. Finally, the team learned that a cleaner had used an old access card to save the samples.'}},
{id:'flight',title:'Forty Minutes to Gate C31',zh:'還有四十分鐘登機',level:'B1–B2',play:'限時選擇＋聽廣播',region:'us',art:'flight',
 teaser:'轉機只剩四十分鐘，登機門又改了。每句話、每條路都要花時間。先聽清楚，再跑。',
 meters:[{id:'min',icon:'🕒',zh:'剩餘分鐘',start:40,max:40},{id:'luck',icon:'🍀',zh:'別人的善意',start:2,max:5}],cost:{min:-4},
 beats:[
  N('Your first plane was late. Your sister gets married in Boston tomorrow morning. Boarding closes in forty minutes.','前一班飛機誤點。你妹妹明天早上在波士頓結婚。再四十分鐘就關艙門。'),
  hear('Announcement','Attention, passengers on flight two one eight to Boston. Your gate has been changed from B six to C thirty-one. Boarding will close at five forty.','聽廣播。現在要去哪裡？',['C31','B6','C13'],0,'has been changed from B6 to C31：from 是原本的，to 才是新的。thirty-one 不是 thirteen。'),
  read('三種方法可以到 C 航廈。哪一行說明「搭接駁車會害你重新安檢」？',[['Getting to Terminal C',['On foot: about 15 minutes through the tunnel.','Train: every 4 minutes. The ride takes 3 minutes.','Shuttle bus: leaves from outside the secure area.','Moving walkway: closed for repairs.']]],[0,2],'outside the secure area＝在管制區外。出去了，就要重新排安檢。',{skill:'detail'}),
  say('怎麼去？',[
   o('Take the train.',2,['Announcement','Please hold on. This train is departing.','請抓好扶手，列車即將開動。'],'最多等 4 分鐘，加 3 分鐘車程，比走路的 15 分鐘快。',{fx:{min:-8}}),
   o('Run through the tunnel.',1,['Walt','Slow down! The tunnel isn’t going anywhere!','慢一點！隧道又不會跑掉！'],'可以到，但拖著行李要十五分鐘。',{fx:{min:-15}}),
   o('Take the shuttle bus.',0,['Announcement','Passengers arriving by bus must be screened again.','搭巴士抵達的旅客必須重新接受安檢。'],'剛才那行寫了：巴士在管制區外面。',{fx:{min:-20}})]),
  S('Ruiz','Random bag check. Step over here, please. Did you pack this bag yourself?','隨機抽檢行李，請過來這邊。這是你自己打包的嗎？'),
  say('回答安檢人員。',[
   o('Yes, I packed it myself this morning.',2,['Ruiz','OK. That was the easy one.','好。這是簡單的一題。'],'直接、完整地回答。這題在機場真的會被問到。',{fx:{min:-4}}),
   o('Why? Is there a problem?',1,['Ruiz','I ask the questions here, ma’am.','這裡由我來問問題。'],'反問會拖時間，先回答比較快。',{fx:{min:-7}}),
   o('I think my friend helped me with some of it.',0,['Ruiz','Then we’re going to look at all of it.','那我們就全部檢查一遍。'],'別人幫忙打包的行李會被詳細檢查。不確定的事不要隨口說。',{fx:{min:-11}})]),
  S('Ruiz','There’s something in here the size of a brick. You want to tell me about it?','裡面有個跟磚頭一樣大的東西。要不要跟我說明一下？'),
  say('那是奶奶做的水果蛋糕。',[
   o('It’s a fruit cake. My grandmother made it. I’m happy to open it for you.',2,['Ruiz','My grandmother makes those, too. I’m sorry for both of us.','我奶奶也會做。我為我們兩個感到遺憾。'],'說明是什麼，再主動配合。I’m happy to… 表示很樂意。',{fx:{min:-6,luck:1}}),
   o('Relax, it’s not a bomb.',0,['Ruiz','Ma’am, please sit down over there and wait for my supervisor.','請到那邊坐下，等我的主管來。'],'在機場絕對不要開這種玩笑，真的會被留下來問話。',{fx:{min:-14,luck:-1}}),
   o('I have no idea what that is.',0,['Ruiz','You packed it yourself, and you have no idea.','你自己打包的，然後你不知道。'],'跟剛才的回答對不上，他只好慢慢檢查。',{fx:{min:-11}})]),
  hear('Ruiz','You can keep the cake, but the jam has to go. Anything over three point four ounces counts as a liquid.','哪個東西不能帶？',['果醬','蛋糕','兩個都不能'],0,'has to go＝必須丟掉。果醬超過 3.4 盎司（約 100 毫升），算液體類。'),
  N('There are thirty people between you and the elevator. An old man with a crossword is last in line.','你和電梯之間排了三十個人。隊伍最後面是一位在玩填字遊戲的老先生。'),
  say('請他讓你先過。',[
   o('Excuse me, my flight is about to close. Would you mind if I went ahead of you?',2,['Walt','Go right ahead. On one condition.','請便。不過有個條件。'],'先說原因，再請求。Would you mind if I＋過去式（went）是最客氣的說法。',{fx:{min:-6,luck:1}}),
   o('Move, please. I’m in a hurry.',0,['Walt','Everybody here is in a hurry, honey. It’s an airport.','這裡每個人都很趕啊，親愛的。這可是機場。'],'加了 please 還是命令。',{fx:{min:-14,luck:-1}}),
   o('Can I go first?',1,['Walt','Sure, if you help me with this one.','可以啊，只要你幫我解這題。'],'能溝通，但沒說原因，別人不一定會讓。',{fx:{min:-9}})]),
  spell('impatient','不耐煩的','unable to wait calmly (Walt’s crossword, nine letters)','The passengers grew impatient as the line stopped moving.'),
  S('Walt','Nine letters. It fits! Tell them you’re with me, kid.','九個字母，剛好！跟他們說你是跟我一起的。'),
  S('Denise','You made it. Just. But we have a small situation here.','你趕上了，差一點。不過我們這裡有個小狀況。',s=>s.m.min>0),
  S('Denise','I’m sorry. The doors closed two minutes ago.','很抱歉，艙門兩分鐘前關了。',s=>s.m.min<=0),
  say('飛機還在窗外，但你上不去了。怎麼說？',[
   o('I understand. Is there any way you could put me on the next flight?',2,['Denise','Since you asked nicely, let me see what I can do.','你問得這麼客氣，我看看能怎麼辦。'],'I understand 先接住對方的話。Is there any way you could…? 是請人幫忙想辦法。',{fx:{luck:1},set:'late'}),
   o('This is ridiculous! Open the door!',0,['Denise','I can’t open the door. I can call security, though.','我不能開門。不過我可以叫保全。'],'地勤不能重開艙門。生氣只會少一個願意幫你的人。',{fx:{luck:-2},set:'late'}),
   o('So what should I do now?',1,['Denise','There’s one more flight tonight. You can wait and see.','今晚還有一班，你可以等等看。'],'沒錯，但很被動。直接提出你要的更有用。',{set:'late'})],s=>s.m.min<=0),
  hear('Denise','This flight is oversold. We’re offering a four hundred dollar voucher to anyone willing to give up their seat and take the eight fifteen.','發生什麼事？',['機位賣超過了，徵求願意改搭 8:15 的人','八點十五分的飛機取消，要加收四百元','有四百位旅客在排候補'],0,'oversold＝賣的票比座位多。give up＝讓出。voucher＝抵用券，不是現金。',s=>!s.f.late),
  say('四百美元，晚兩個半小時到。你決定。',[
   o('I’d rather keep my seat, if that’s all right. My sister is getting married.',2,['Denise','Then you go get on that plane, honey.','那你快去搭飛機吧，親愛的。'],'I’d rather＋原形＝我比較想。客氣地拒絕，並給一個理由。',{set:'keep'}),
   o('I might be willing to. Would I have a confirmed seat on the later flight?',2,['Denise','Smart question. Most people don’t ask.','很聰明的問題，大部分的人都沒問。'],'confirmed seat＝保證有位子。先問清楚條件，再答應。',{fx:{luck:1},set:'deal'}),
   o('Four hundred dollars? Yes! Where do I sign?',1,['Denise','Right here. You may want to read it first.','簽這裡。你可能要先讀一下。'],'先答應再看條件，談判的力氣就沒了。',{set:'deal'})],s=>!s.f.late),
  read('讀這張改搭同意書。哪一行表示「不保證有位子」？',[['Voluntary change of flight',['The passenger gives up seat 14A on flight 218.','A travel voucher for $400 will be issued.','The voucher is valid for twelve months.','The passenger will be placed on standby for flight 415.']]],[0,3],'on standby＝候補。有空位才能上。請她改成 confirmed。',{skill:'detail',when:s=>s.f.deal}),
  say('你看到 standby 了。',[
   o('Could you change this to a confirmed seat before I sign?',2,['Denise','Done. Seat 9C. And here’s a meal voucher for being careful.','改好了，9C。你這麼細心，再送你一張餐券。'],'before I sign 說明了順序：先改，再簽。',{fx:{luck:1},set:'confirmed'}),
   o('I guess standby is fine.',0,['Denise','OK. Let’s hope somebody doesn’t show up.','好吧，希望有人沒來搭。'],'明天是婚禮，這個風險太大。')],s=>s.f.deal),
  N('You walk down the aisle to 14A. Somebody is already in it, doing a crossword.','你沿著走道走到 14A。已經有人坐在那裡，正在玩填字遊戲。',s=>s.f.keep),
  say('是 Walt。',[
   o('I think you might be in my seat. I have 14A.',2,['Walt','You’re right, I’m 14B. Shucks. The window’s all yours, partner.','你說得對，我是 14B。哎呀。靠窗的位子歸你，夥伴。'],'I think you might be… 用不確定的語氣指出對方坐錯，不會尷尬。',{fx:{luck:1}}),
   o('Get out of my seat.',0,['Walt','And here I was going to give you a clue.','虧我還想給你一個提示呢。'],'太兇了，而且他剛剛才幫過你。',{fx:{luck:-1}})],s=>s.f.keep),
  hear('Denise','You’re on flight four fifteen, gate C twenty-seven. That’s the flight number, not the time. Boarding starts at seven forty-five.','聽清楚：幾點開始登機？',['7:45','4:15','7:27'],0,'four fifteen 是班機號碼 415，不是時間。',s=>!s.f.keep&&!(s.f.late&&s.m.luck<2)),
  wrong('conditionals','If I|had knew|about the gate change,|I would have run.',1,'had known','與過去事實相反：had＋過去分詞，know 的過去分詞是 known。'),
  order('advanced','Hardly had I|sat down|when the captain|started to apologize.',[2,0,3,1],'我才剛坐下，機長就開始道歉。','Hardly had I… when…＝一…就…。Hardly 放句首要倒裝。')],
 endings:[
  {id:'deal',stars:3,title:'賺到機票的人',when:s=>s.f.deal&&s.f.confirmed,en:'You land at half past ten with a confirmed seat behind you, four hundred dollars in your pocket and one fruit cake. The jam is remembered.',zh:'十點半，你搭著有保證的座位降落，帶著四百美元抵用券和一個水果蛋糕。大家會懷念那罐果醬。'},
  {id:'window',stars:3,title:'靠窗的位子',when:s=>s.f.keep&&s.m.luck>=4,en:'The city lights come up under the wing. Walt is asleep. The last clue was “family”, six letters.',zh:'城市的燈從機翼下亮起來。Walt 睡著了。最後一題的答案是 family，六個字母。'},
  {id:'made',stars:2,title:'總算到了',when:s=>s.f.keep||s.f.late&&s.m.luck>=2,en:'You reach the hotel with your shoes in your hand. Your sister laughs so hard that she has to do her make-up again.',zh:'你提著鞋子走進飯店。妹妹笑到要重新化妝。'},
  {id:'bench',stars:1,title:'機場長椅之夜',when:()=>true,en:'You spend the night on a bench and take the first plane out. You arrive during the vows, holding a cake.',zh:'你在長椅上過夜，搭最早的班機。你抱著蛋糕走進去時，新人正在宣誓。'}],
 words:[['oversold','adj.','with more tickets sold than seats','超賣的','This flight is oversold.'],['voucher','n.','a paper or code you can use instead of money','抵用券','They offered a four hundred dollar voucher.'],['standby','n.','waiting for an empty seat','候補','You will be on standby.'],['confirmed','adj.','certain; officially fixed','已確認的','I would like a confirmed seat.'],['would rather','phr.','would prefer to','寧願','I’d rather keep my seat.'],['give up','phr. v.','to let someone else have','讓出、放棄','Would you give up your seat?']],
 output:{ask:'換你寫：傳訊息給家人，說明飛機為什麼晚到、你現在怎麼辦。',must:['gate','because','i will'],model:'Hi! My first plane was late and the gate changed because of a delay. I ran, but I had to go through security again. I will arrive at half past ten. Please save me some dinner!'}},
{id:'bridge',title:'One Event, Four Levels',zh:'同一件事，四種寫法',level:'A2–C1',play:'編輯台',region:'us',art:'bridge',
 teaser:'今晚你是代班編輯。新人記者把小事寫成大案，十點就要印。查證、改稿，再寫給四種讀者。',
 meters:[{id:'acc',icon:'🎯',zh:'正確度',start:5,max:5},{id:'press',icon:'🗞️',zh:'離印刷',start:8,max:8}],cost:{press:-1},
 clues:{staff:['值班主任說','A member of staff opened the door during a power cut.','停電時是一位員工開的門。'],box:['倉管說','The missing box was found on the wrong shelf at noon.','不見的盒子中午在別的架子上找到了。'],guard:['警衛說','No window or lock was damaged.','沒有窗戶或鎖被破壞。'],rival:['別家網站說','“DEADLY VIRUS STOLEN” — no source is given.','「致命病毒被偷」，沒有寫消息來源。'],lunch:['餐廳說','The soup today was tomato.','今天的湯是番茄湯。']},
 beats:[
  S('Judith','You’re the one covering the desk tonight. Good. We print at ten.','你就是今晚代班的編輯吧。很好，十點付印。'),
  S('Kit','Boss! Boss! I’ve got the story of the year! Thieves! A laboratory! Possibly a virus!','老大！老大！我有年度大新聞！小偷！實驗室！說不定還有病毒！'),
  S('Judith','Possibly. That is the word he always says very quietly.','「說不定」。他每次講這個詞都特別小聲。'),
  read('比對警方聲明和 Kit 的初稿。初稿的哪一句沒有根據？',[...POLICE,...DRAFT],[1,2],'警方說 no signs of forced entry＝沒有強行進入的痕跡，也沒提到什麼幫派。',{skill:'cross'}),
  say('跟 Kit 說這件事。',[
   o('Great energy. Now, where did you get the line about the gang?',2,['Kit','From my, um, imagination. And a man at the bus stop.','從我的，呃，想像。還有公車站的一個人。'],'先肯定，再問來源。問 where did you get… 比說「你亂寫」有用。',{set:'coach'}),
   o('This is garbage. Write it again.',0,['Kit','All of it? Even the date?','全部嗎？連日期也是？'],'沒說哪裡錯，他也不知道要改什麼。',{fx:{press:-1}}),
   o('It’s exciting. Let’s print it.',0,['Judith','Over my dead body.','除非我死了。'],'Over my dead body＝門都沒有。沒查證的內容不能印。',{fx:{acc:-2}})]),
  ask('Judith','付印前只夠打三通電話。要打給誰？',3,[
   ['Call the night manager at the Institute.',['Judith','A member of staff opened that door. There was a power cut.','是一位員工開的門，因為停電。'],'staff'],
   ['Call the storage room about the missing box.',['Judith','They found it at noon. Wrong shelf.','中午就找到了，放錯架子。'],'box'],
   ['Call the security guard about the locks.',['Judith','Nothing was broken. Not a scratch.','什麼都沒壞，連刮痕都沒有。'],'guard'],
   ['Check what the rival website is saying.',['Judith','They say a virus was stolen. They do not say who told them.','他們說病毒被偷了，沒說是誰說的。'],'rival'],
   ['Call the cafeteria.',['Judith','Tomato soup. Why did we call the cafeteria?','番茄湯。我們為什麼要打給餐廳？'],'lunch']]),
  hear('Spokesperson','We can confirm that a door was opened. We cannot confirm that anything was taken, and we would ask reporters not to speculate.','聽發言人說話。他確認了什麼？',['只確認門被打開過','確認有東西被拿走','確認沒有東西被拿走'],0,'cannot confirm 是「無法證實」，不等於「沒有」。speculate＝猜測。'),
  press('Kit','But something was stolen. A box is missing! It’s in the police statement!','可是有東西被偷了啊，少了一個盒子！警方聲明有寫！',['box'],['Kit','On the wrong shelf. My front page was on the wrong shelf.','在別的架子上。我的頭版在別的架子上。'],'could not immediately be located＝一時找不到，不等於 stolen。',{lose:{acc:-1},set:'box'}),
  press('Kit','And they broke in! In the middle of the night!','而且他們是闖進去的！在半夜！',['staff','guard'],['Kit','So it was somebody who works there. Oh. That’s a much shorter story.','所以是裡面的員工。喔，這樣新聞短很多。'],'break in 是強行闖入。員工用卡開門就不算。',{lose:{acc:-1},set:'staff'}),
  fill('vocab','The police statement talks about “the premises”. What are premises?',['A formal promise.','A building and the land around it.','The people who work somewhere.'],1,'premises＝建築和周圍的場地，永遠用複數。'),
  plan('同一件事有四種寫法。每一種給哪些讀者？',[2,0,3,1].map(i=>[FOUR[i],READERS,i]),'句子短、字簡單的給小學生。even though 還很口語，despite＋名詞比較像新聞，preliminary evidence suggested 最謹慎，適合法律場合。',{skill:'register',english:true}),
  fill('vocab','“Preliminary evidence suggested that someone had gained access.” What does preliminary tell the reader?',['The investigation is finished.','The evidence is guaranteed.','The evidence is early and could change.'],2,'preliminary＝初步的，後面可能會改。'),
  order('advanced','Despite|the locked door,|someone had entered|the laboratory overnight.',[2,0,3,1],'儘管門是鎖著的，還是有人在夜裡進了實驗室。','despite 後面接名詞，不接完整句子。'),
  wrong('connectors','Despite|the door was locked,|someone had|entered the lab.',0,'Although','後面 the door was locked 是完整句子，要用 although。'),
  spell('allegedly','據說（尚未證實）','said to be true, but not proved','The box was allegedly stolen, but no one could prove it.'),
  S('Judith','The rival site just put a virus on its front page. Everybody is sharing it.','對手網站剛把病毒放上頭版，大家都在轉發。'),
  say('時間快到了。你怎麼決定？',[
   o('We print only what we can confirm, and we say what we don’t know yet.',2,['Judith','That sentence should be painted on the wall.','這句話應該漆在牆上。'],'寫清楚「已確認」和「還不知道」，是新聞最基本的誠實。',{set:'honest'}),
   o('Let’s say “a virus may have been stolen”. “May” makes it safe.',0,['Judith','“May” is not a magic word.','「可能」不是什麼魔法字。'],'加了 may 還是在散布沒根據的事。謹慎用字不能代替查證。',{fx:{acc:-2}}),
   o('Let’s wait until tomorrow and print nothing.',1,['Judith','Safe. But our readers are asking tonight.','很安全。但讀者今晚就在問了。'],'不會錯，但讀者只剩錯的消息可看。',{fx:{press:-2}})]),
  say('最後一件事：標題。',[
   o('Lab door opened during power cut; no sign of break-in',2,['Judith','Short, true, and it fits. Print it.','短、真實，又放得下。印吧。'],'標題省略冠詞和 be 動詞，分號接第二個重點。每個字都有根據。',{set:'headline'}),
   o('Mystery intruder strikes at midnight',0,['Judith','Which intruder? Which midnight?','哪個入侵者？哪個午夜？'],'intruder、strikes 都暗示犯罪，時間也沒人證實。',{fx:{acc:-2}}),
   o('Something happened at a laboratory',1,['Judith','True. So did Tuesday.','是真的。星期二也發生了。'],'沒有錯，但讀者看完還是不知道什麼事。')],s=>s.f.staff||s.f.box||s.f.honest),
  say('最後一件事：標題。你手上的資料不多。',[
   o('Police look into opened lab door; no arrests made',2,['Judith','It is not much, but every word is solid. Print it.','內容不多，但每個字都站得住腳。印吧。'],'只用警方聲明裡的事實，look into＝調查。',{set:'headline'}),
   o('Virus gang still at large',0,['Judith','There is no virus. There is no gang. There is, however, a lawyer on line two.','沒有病毒，也沒有幫派。不過律師在二線。'],'at large＝在逃。整個標題都是編的。',{fx:{acc:-3}})],s=>!(s.f.staff||s.f.box||s.f.honest)),
  hear('Judith','Kit, you can write. You just can’t wait. Learn to wait, and you’ll be sitting in my chair one day.','Judith 對 Kit 的意思是？',['他文筆不錯，但要學會等查證','他寫得太慢，要快一點','他明天可以坐主編的位子'],0,'You can write 是稱讚。You just can’t wait 是說他沒耐心等。')],
 endings:[
  {id:'front',stars:3,title:'頭版',when:s=>s.f.box&&s.f.staff&&s.f.honest&&s.f.headline&&s.m.acc>=4&&s.m.press>0,en:'By breakfast the rival site has deleted its virus. Your story has not changed by a single word.',zh:'早餐時間，對手網站已經把病毒刪掉。你的報導一個字都不用改。'},
  {id:'page',stars:2,title:'第五版',when:s=>s.m.acc>=3,en:'It runs on page five, under an advert for mattresses. It is correct, which is more than most pages can say.',zh:'新聞登在第五版，上面是床墊廣告。但內容是對的，這點比很多版面強。'},
  {id:'sorry',stars:1,title:'更正啟事',when:()=>true,en:'The next day you write a different kind of story. It begins: “We would like to apologize.”',zh:'隔天你寫了另一種文章，開頭是：「本報在此致歉。」'}],
 words:[['speculate','v.','to guess without enough facts','猜測','Reporters were asked not to speculate.'],['premises','n.','a building and its land','（建築）場所','Someone had entered the premises.'],['preliminary','adj.','coming first; not final','初步的','Preliminary evidence suggested a mistake.'],['unauthorized','adj.','without permission','未經許可的','An unauthorized person entered the lab.'],['forced entry','n.','getting in by breaking something','強行進入','There were no signs of forced entry.'],['locate','v.','to find the exact place of','找到（位置）','The box could not be located.']],
 output:{ask:'換你寫：把「Someone entered the lab last night. The door was locked.」改寫成比較正式的新聞句，兩句以上。',must:['despite|although','laboratory'],model:'Although the door was supposed to be locked, someone entered the laboratory on Monday night. According to police, there were no signs of forced entry.'}}
];
