// The Night Bureau: five linked investigations at the academy. All original; every English line is [English, 中文].
// Iris, Theo and Mira are played by whoever is in the player's party (academy-cast.js), so nothing here says he or she about them.
// scripts/night-bureau-test.mjs checks that every case can be solved and that each contradiction points at real evidence.
export const NIGHT_CASES=[
{id:'midnight',img:'tower',place:'鐘塔',level:'B1',minutes:12,title:'The Midnight Incident',zh:'午夜鐘塔事件',tool:'重建時間線',
 teaser:'十一點五十分，全校的鐘同時停了。有人說自己早就離開，紅圍巾卻還掛在鐘塔裡。',
 open:[
  ['Rowan','Miss Windsor. Every clock in the academy stopped at exactly ten to twelve.','溫莎同學，學院裡每一座鐘都在十一點五十分整停了。'],
  ['Chloe','All of them? At the same second?','全部？同一秒？'],
  ['Rowan','All of them. The Night Bureau has one lantern and one rule: evidence first, theories later.','全部。夜間調查局只有一盞燈和一條規則：先有證據，再談理論。'],
  ['Iris','Theo was up here earlier. Theo says it was much earlier.','Theo 稍早來過這裡，而且 Theo 說是「早很多」的時候。']],
 find:[
  {k:'scarf',x:26,y:36,w:9,h:28,ask:['Find something that keeps your neck warm.','找出一樣能讓脖子保暖的東西。']},
  {k:'ledger',x:72,y:45,w:21,h:11,ask:['Find the book where visitors sign in and out.','找出訪客簽到、簽退的簿子。']},
  {k:'prints',x:44,y:66,w:14,h:32,ask:['Find proof that somebody walked in from the rain.','找出有人從雨中走進來的證明。']},
  {k:'watch',x:5,y:83,w:15,h:11,ask:['Find something that tells the time but fits in a pocket.','找出能看時間、又放得進口袋的東西。']},
  {k:'rope',x:90,y:14,w:8,h:80,ask:['Find what you would pull to ring the bell.','找出敲鐘時要拉的東西。']}],
 decor:[
  {x:0,y:0,w:26,h:38,say:['The great gears are perfectly still.','巨大的齒輪完全靜止。']},
  {x:41,y:1,w:40,h:42,say:['The hands point to ten minutes to twelve.','指針停在十一點五十分。']}],
 evidence:{
  scarf:['Red scarf','紅圍巾','A red scarf with the letter T sewn on it. It is completely dry.','一條紅圍巾，上面縫著字母 T，完全是乾的。'],
  ledger:['Gate ledger','出入登記簿','Theo: OUT 11:30 p.m., IN 11:45 p.m. There is no second OUT.','Theo：11:30 離開、11:45 進入。之後沒有再離開的紀錄。'],
  prints:['Wet footprints','濕腳印','Wet footprints lead from the stairs to the railing. The rain did not start until 11:40.','濕腳印從樓梯一路到欄杆。雨到 11:40 才開始下。'],
  watch:['Pocket watch','懷錶','An old brass watch, stopped at 11:50. “For N.” is engraved on the back.','一只舊黃銅懷錶，停在 11:50，背面刻著「給 N.」。'],
  rope:['Bell rope','鐘繩','The rope is covered in thick dust. Nobody has touched it for weeks.','鐘繩蓋著厚厚的灰塵，好幾個星期沒人碰過。']},
 talks:[
  {who:'Theo',title:'Theo 的第一次說詞',lines:[
    ['I signed out of the tower at half past eleven.','我十一點半簽退離開鐘塔。','Half past, yes. I remember because my tea was going cold.','對，十一點半。我記得，因為我的茶快涼了。'],
    ['It was not raining yet when I walked across the courtyard.','我穿過中庭時還沒下雨。','Dry shoes, dry hair. A perfect evening, honestly.','鞋子是乾的，頭髮也是乾的。老實說，很完美的夜晚。'],
    ['After that, I never went back to the tower.','之後我再也沒有回到鐘塔。','Never. Not once. Why would I climb all those stairs twice?','沒有，一次都沒有。我何必爬那麼多樓梯兩次？'],
    ['I had left before the bell rang.','鐘響前我就離開了。','I had left. That part is true, whatever else you find.','我是離開過。不管你找到什麼，這點是真的。']],
   lie:2,proof:'ledger',why:['The ledger says Theo came back in at 11:45. “Had left” does not mean “never returned”.','登記簿寫 Theo 在 11:45 又進來了。had left 只說明之前離開過，不代表沒有回來。'],
   after:['Theo','All right, I came back. It is not a crime to have a bad memory.','好啦，我有回來。記性不好又不犯法。']},
  {who:'Theo',title:'Theo 改口了',lines:[
    ['I came back because I had forgotten my scarf.','我回來是因為忘了圍巾。','My grandmother made it. She counts the stitches when I visit.','那是我奶奶織的，我去看她時她會數針數。'],
    ['But I only stood at the bottom of the stairs and gave up.','但我只站在樓梯底下，然後就放棄了。','I looked up, I counted the steps, I lost the will to live.','我抬頭看，數了數階梯，就失去了求生意志。'],
    ['The bell rang a few minutes later.','幾分鐘後鐘就響了。','It was so loud that I nearly fell over.','聲音大到我差點跌倒。'],
    ['I did not touch the clock.','我沒有碰那座鐘。','I would not know how. It has more wheels than a railway.','我也不會。那東西的輪子比鐵路還多。']],
   lie:1,proof:'prints',why:['The footprints are wet and they reach the railing upstairs. The rain started at 11:40, so they were made on the second visit.','腳印是濕的，而且一路到樓上的欄杆。11:40 才下雨，所以是第二次來的時候留下的。'],
   after:['Theo','Fine. I was up here when it rang. I heard the bell from inside the tower, and nobody was pulling the rope.','好吧，鐘響時我就在上面。我是在鐘塔裡聽到的，而且沒有人在拉繩子。']}],
 puzzle:{type:'clock',intro:['Set the clock for each event. Read carefully: some times are hidden in other sentences.','替每件事把時鐘調到正確時間。仔細讀，有些時間藏在別的句子裡。'],rounds:[
   {en:'Theo had signed out at half past eleven.',zh:'Theo 十一點半簽退。',at:'11:30'},
   {en:'Iris had reached the common room a quarter of an hour before the clocks stopped at ten to twelve.',zh:'Iris 在鐘停（十一點五十分）的一刻鐘前就到了公共休息室。',at:'11:35'},
   {en:'It started to rain ten minutes after Theo had signed out.',zh:'Theo 簽退十分鐘後開始下雨。',at:'11:40'},
   {en:'Theo signed back in when it had been raining for five minutes.',zh:'雨下了五分鐘時，Theo 又簽到進來。',at:'11:45'},
   {en:'The bell rang and every clock stopped, ten minutes before midnight.',zh:'午夜前十分鐘，鐘響了，所有時鐘都停了。',at:'11:50'}]},
 sort:[
  ['Theo came back to the tower before the bell rang.','鐘響前 Theo 回到了鐘塔。',0,'登記簿和濕腳印都能證明。'],
  ['Somebody rang the bell by pulling the rope.','有人拉繩子敲了鐘。',2,'繩子上的灰塵好幾週沒人動過。'],
  ['The footprints were made after 11:40.','腳印是 11:40 之後留下的。',0,'雨 11:40 才開始下，腳印是濕的。'],
  ['Theo stopped the clocks.','是 Theo 讓鐘停下來的。',1,'Theo 在場，但沒有證據說是 Theo 做的。'],
  ['The owner of the pocket watch was in the tower that night.','懷錶的主人當晚在鐘塔。',1,'錶在那裡，不代表人也在。']],
 close:[
  ['Iris','So Theo left, came back, and forgot to mention the second half of the story.','所以 Theo 離開、回來，然後「忘了」說後半段。'],
  ['Theo','A minor editorial decision.','只是小小的刪節。'],
  ['Rowan','A rather important one. But the rope is dusty, so the bell rang by itself.','那可是很重要的刪節。不過繩子積滿灰塵，所以鐘是自己響的。'],
  ['Chloe','Then who is N., and why did their watch stop at the same minute?','那 N. 是誰？為什麼那只錶也停在同一分鐘？']],
 words:[['ledger','n.','a book for written records','帳簿、登記簿'],['railing','n.','a bar that stops people falling','欄杆'],['engrave','v.','to cut words into metal','雕刻'],['alibi','n.','proof that you were somewhere else','不在場證明'],['contradict','v.','to say the opposite of','與……矛盾']],
 piece:['When the clock stops','當鐘停下來']},

{id:'missingpage',img:'library',place:'古籍院圖書館',level:'B1',minutes:12,title:'The Missing Page',zh:'消失的紀錄頁',tool:'拼回撕散的紀錄',
 teaser:'鐘塔的維修紀錄少了一頁。有人一口咬定是圖書館員偷的，但桌上的漿糊還沒乾。',
 open:[
  ['Mira','Could you tell me where page 214 is? Because it is not in the book.','你能告訴我第 214 頁在哪裡嗎？因為它不在書裡。'],
  ['Chloe','What was on it?','那一頁寫了什麼？'],
  ['Mira','The repair records of the clock tower. From the year it was built.','鐘塔的維修紀錄，從建造那年開始的。'],
  ['Theo','The librarian must have stolen it! I have prepared a speech.','一定是圖書館員偷的！我連指控的演講稿都準備好了。']],
 find:[
  {k:'book',x:36,y:36,w:37,h:27,ask:['Find the thing that has lost a part of itself.','找出少了一部分的東西。']},
  {k:'paste',x:3,y:58,w:9,h:23,ask:['Find something sticky that comes with a brush.','找出附刷子、黏黏的東西。']},
  {k:'gloves',x:11,y:69,w:18,h:13,ask:['Find what careful hands wear when they touch old paper.','找出小心的人碰舊紙時會戴的東西。']},
  {k:'receipt',x:84,y:64,w:15,h:14,ask:['Find a note that somebody did not want to blow away.','找出一張有人怕被吹走的紙條。']},
  {k:'key',x:89,y:11,w:8,h:27,ask:['Find something that opens a door, but not this one.','找出能開門、但不是開這扇門的東西。']}],
 decor:[
  {x:16,y:0,w:14,h:62,say:['The ladder has been pushed to the end of the rail.','梯子被推到軌道的盡頭。']},
  {x:49,y:2,w:18,h:30,say:['The window is locked from the inside.','窗戶從裡面鎖著。']}],
 evidence:{
  book:['Repair book','維修紀錄簿','Page 214 is gone. The threads that held it have been untied, not broken.','第 214 頁不見了。固定它的線是被解開的，不是扯斷的。'],
  paste:['Pot of paste','漿糊罐','The paste is still wet. It dries completely within an hour.','漿糊還是濕的。它一小時內就會完全乾掉。'],
  gloves:['White gloves','白手套','Clean cotton gloves. People who repair old books wear them to protect the paper.','乾淨的棉手套。修復古書的人會戴著它保護紙張。'],
  receipt:['Signed receipt','簽收單','“Page 214 was removed for conservation. It will be returned on Friday. — Prof. Vale”','「第 214 頁因修護而取下，將於星期五歸還。——Vale 教授」'],
  key:['Brass key','黃銅鑰匙','A label on the key says: “Conservation Room. Ask before you borrow.”','鑰匙標籤寫著：「修護室。借用前請先詢問。」']},
 talks:[
  {who:'Theo',title:'Theo 的指控',lines:[
    ['Page 214 was here on Monday. Mira and I both saw it.','第 214 頁星期一還在，Mira 和我都看到了。','I even complained about the handwriting.','我還抱怨過上面的字跡。'],
    ['The thief was in a hurry, so the page was ripped out.','小偷很急，所以那一頁是被扯下來的。','Ripped! Torn! You can almost hear it.','扯的！撕的！你幾乎能聽到那個聲音。'],
    ['The window was locked, so nobody climbed in.','窗戶鎖著，所以沒有人爬進來。','I checked it twice. I am extremely thorough.','我檢查了兩次。我非常仔細。'],
    ['The librarian might have a key to every room.','圖書館員可能有每個房間的鑰匙。','Might have. I said might. I am being fair.','我說的是「可能」。我很公平。']],
   lie:1,proof:'book',why:['The threads have been untied, not broken. That takes time and careful hands, so nobody was in a hurry.','線是解開的，不是扯斷的。這需要時間和細心，所以沒有人在趕時間。'],
   after:['Theo','Untied? What sort of thief unties things?','解開的？什麼樣的小偷會「解開」東西？']},
  {who:'Mira',title:'Mira 的回憶',lines:[
    ['The library was closed at six this evening.','圖書館今天傍晚六點就關了。','Six exactly. I was asked to leave. Politely, twice.','六點整。我被請出去了，很客氣，請了兩次。'],
    ['The book was lent to nobody this week.','這本書這週沒有借給任何人。','It is far too old. It is only read here, at this desk.','它太舊了，只能在這張桌子上讀。'],
    ['So nobody can have worked at this table tonight.','所以今晚不可能有人在這張桌子工作過。','Everyone had gone home. I am quite sure. Fairly sure.','大家都回家了。我很確定。算是滿確定的。'],
    ['The gloves are kept in the conservation room.','手套平常放在修護室。','They should not be here at all, now that you mention it.','你這麼一說，它們根本不該在這裡。']],
   lie:2,proof:'paste',why:['The paste is still wet, and it dries within an hour. Somebody was working here very recently.','漿糊還是濕的，而它一小時內就會乾。不久前才有人在這裡工作。'],
   after:['Vale','That would be me. Good evening. I was mending a book, not stealing one.','那個人是我。晚安。我是在修書，不是偷書。']}],
 puzzle:{type:'strips',intro:['The page has been cleaned, but the copy fell apart. Put the strips back in order.','那一頁清理好了，但抄本散成一條一條。把它們排回正確順序。'],rounds:[
   {name:['Professor Vale’s repair notes','Vale 教授的修護筆記'],lines:[
     ['Before a page is removed, the threads must be untied.','取下書頁之前，必須先把線解開。'],
     ['Once it has been taken out, it is cleaned with a soft brush.','取出之後，用軟刷清理。'],
     ['The clean page is then left under glass for two days.','清乾淨的書頁接著壓在玻璃下兩天。'],
     ['After those two days, any holes are filled with thin paper and paste.','兩天之後，用薄紙和漿糊把破洞補起來。'],
     ['Finally, the page is sewn back into the book.','最後，把書頁縫回書裡。']]},
   {name:['Page 214: night log, first winter','第 214 頁：夜間日誌，第一個冬天'],lines:[
     ['Tonight I checked the bell and oiled the main wheel.','今晚我檢查了鐘，也替主輪上了油。'],
     ['While I was doing that, I noticed a small brass relay behind the wheel.','做這些事的時候，我注意到輪子後面有一個小小的黃銅繼電器。'],
     ['It had not been drawn on any of the plans.','任何一張設計圖上都沒有畫它。'],
     ['Therefore, I asked the builder about it the next morning.','因此，隔天早上我去問了建造的人。'],
     ['She only smiled and asked me not to write it down.','她只是微笑，請我不要寫下來。'],
     ['I have written it down anyway. — N.’s assistant','我還是寫下來了。——N. 的助手']]}]},
 sort:[
  ['The page was removed on purpose.','那一頁是刻意取下的。',0,'簽收單和解開的線都能證明。'],
  ['The librarian stole the page.','圖書館員偷了那一頁。',2,'簽收單寫明是 Vale 教授為了修護取下的。'],
  ['Somebody was working at the table less than an hour ago.','不到一小時前有人在桌邊工作。',0,'漿糊還沒乾。'],
  ['There was a relay that was not on the plans.','有一個設計圖上沒有的繼電器。',0,'第 214 頁的日誌親手記下來了。'],
  ['The builder wanted to hide something dangerous.','建造的人想隱瞞危險的東西。',1,'只知道她不想被寫下來，不知道原因。']],
 close:[
  ['Vale','The page was removed for conservation. The receipt was signed. Nobody was arrested.','書頁因修護取下，簽收單也簽了，沒有人被逮捕。'],
  ['Iris','A perfectly ordinary explanation. How terribly disappointing.','非常普通的解釋。真是令人失望。'],
  ['Chloe','Not quite ordinary. There is a relay behind the main wheel, and nobody was supposed to know.','也不算普通。主輪後面有個繼電器，而且本來不該有人知道。'],
  ['Theo','May I still give my speech?','那我還可以發表演講嗎？']],
 words:[['conservation','n.','the work of protecting old things','（文物）修護'],['receipt','n.','a paper that proves you got something','收據、簽收單'],['untie','v.','to open a knot','解開'],['relay','n.','a switch that controls another machine','繼電器'],['accuse','v.','to say that somebody did wrong','指控']],
 piece:['at ten to twelve,','在十一點五十分，']},

{id:'moonlit',img:'potions',place:'魔藥教室',level:'B1–B2',minutes:13,title:'The Moonlit Experiment',zh:'月光魔藥實驗',tool:'照條件句熬魔藥',
 teaser:'鐘塔繼電器裡的銀色粉末，灑滿了魔藥教室的桌子。每個人都說「如果當時……」。',
 open:[
  ['Moss','Mind the table. That powder came from the clock tower, and I was going to test it.','小心桌子。那些粉末是從鐘塔來的，我正打算化驗。'],
  ['Hermione','The vial was sealed at nine. I checked it myself.','瓶子九點時是封好的，我親自檢查過。'],
  ['Moss','If it had stayed sealed, we would not be sweeping the floor.','如果它一直封著，我們現在就不用掃地了。'],
  ['Draco','Before anyone looks at me: I am only here for my gloves.','在有人看向我之前先說：我只是來拿手套的。']],
 find:[
  {k:'powder',x:70,y:61,w:15,h:11,ask:['Find something silver that should be inside a bottle.','找出本來該在瓶子裡的銀色東西。']},
  {k:'seal',x:86,y:59,w:10,h:11,ask:['Find what was broken when the vial was opened.','找出瓶子打開時破掉的東西。']},
  {k:'cloth',x:61,y:74,w:29,h:25,ask:['Find something a person might use to clean up a spill.','找出有人可能拿來擦乾淨的東西。']},
  {k:'notes',x:55,y:49,w:23,h:11,ask:['Find where the results of an experiment are written down.','找出寫下實驗結果的地方。']},
  {k:'window',x:50,y:3,w:19,h:38,ask:['Find how the night air got into the room.','找出夜風是怎麼進到房間的。']}],
 decor:[
  {x:18,y:44,w:24,h:44,say:['The cauldron is half full. The fire has almost gone out.','大釜裝了半滿，火快熄了。']},
  {x:0,y:4,w:26,h:55,say:['Hundreds of bottles, all labelled, all sealed.','幾百個瓶子，全都有標籤，全都封好了。']}],
 evidence:{
  powder:['Silver powder','銀色粉末','A fine grey powder. Where it is damp, it has turned bright silver.','細細的灰色粉末。沾到水的地方變成亮銀色。'],
  seal:['Broken seal','破掉的封蠟','The wax cracked from one side, as if the vial had fallen over.','封蠟從一側裂開，像是瓶子倒下來造成的。'],
  cloth:['Damp cloth','濕布','A damp blue cloth with silver marks. Somebody tried to clean the table.','一塊有銀色痕跡的濕藍布。有人試過把桌子擦乾淨。'],
  notes:['Lab notebook','實驗筆記','“9:00, vial full, seal intact. — H.G.”  “10:00, seal broken. — C.”','「9:00，瓶子是滿的，封蠟完整。——H.G.」「10:00，封蠟破了。——C.」'],
  window:['Open window','打開的窗','The window is wide open. Dead leaves have been blowing in for hours.','窗戶大開，枯葉已經吹進來好幾個小時。']},
 talks:[
  {who:'Moss',title:'Moss 教授的假設',lines:[
    ['I locked the store cupboard just before nine.','我快九點時鎖了儲藏櫃。','The key never leaves my pocket. Well, almost never.','鑰匙從不離身。呃，幾乎從不。'],
    ['The vial must have been empty already when we left it on the table.','我們把瓶子留在桌上時，它一定早就空了。','If it had been full, I would have locked it away too.','如果它是滿的，我也會把它鎖起來。'],
    ['If the powder touches water, it turns silver.','粉末如果碰到水，就會變成銀色。','Every time. That is a rule, not a guess.','每次都會。這是規律，不是猜測。'],
    ['Nobody would have touched it unless they had been curious.','除非好奇，否則沒有人會碰它。','And this academy is full of curious people.','而這間學院到處都是好奇的人。']],
   lie:1,proof:'notes',why:['The notebook says the vial was full and the seal was intact at nine o’clock.','筆記寫著九點時瓶子是滿的，封蠟也完整。'],
   after:['Moss','Then I left a full vial beside an open… Oh dear. Let us talk to Draco.','那我就是把滿滿的瓶子放在打開的……糟了。我們去問問德拉科。']},
  {who:'Draco',title:'德拉科的說詞',lines:[
    ['I came in at half past nine to fetch my gloves.','我九點半進來拿手套。','Dragon leather. One does not simply buy another pair.','龍皮的。不是說買就能再買一雙的。'],
    ['The powder had already been spilt when I arrived.','我到的時候粉末就已經灑了。','It was everywhere. I touched nothing. Almost nothing.','到處都是。我什麼都沒碰。幾乎沒碰。'],
    ['The window was shut, so it cannot have been the wind.','窗戶是關著的，所以不可能是風。','Shut. Quite firmly. Why are you looking at the leaves?','關著，關得很緊。你為什麼在看那些葉子？'],
    ['I could have called a professor, I suppose.','我想我當時可以叫教授來。','Could have. I did not. We all have regrets.','本來可以，但我沒有。人都會有遺憾。']],
   lie:2,proof:'window',why:['Leaves have been blowing in for hours, so the window was open at half past nine.','枯葉已經吹進來好幾個小時，所以九點半時窗戶是開著的。'],
   after:['Draco','Very well. It was open, the vial was on its side, and I tried to wipe the table. Badly.','好吧。窗戶開著，瓶子倒了，我試著擦桌子，擦得很糟。']}],
 puzzle:{type:'brew',intro:['Test the powder. Read the rule, look at the cauldron, and choose what to do.','化驗粉末。讀規則、看大釜現在的樣子，再決定怎麼做。'],rounds:[
   {colour:'#5f8fa8',rule:['If the water is cold, heat it before you add anything.','如果水是冷的，加任何東西之前先加熱。'],now:['The water is ice-cold and clear.','水冰冰的，很清澈。'],opts:[['Add the powder','加入粉末'],['Heat the water','把水加熱'],['Stir it slowly','慢慢攪拌']],a:1,why:'條件成立（水是冷的），所以先加熱。'},
   {colour:'#8a9a6b',rule:['Do not add the powder unless the water is clear.','除非水是清澈的，否則不要加粉末。'],now:['The hot water has become cloudy. Sage makes cloudy water clear.','熱水變濁了。鼠尾草能讓濁水變清。'],opts:[['Add some sage','加一點鼠尾草'],['Add the powder','加入粉末'],['Heat it again','再加熱一次']],a:0,why:'unless = if not。水還不清澈，要先加鼠尾草。'},
   {colour:'#c7d3dc',rule:['As soon as the powder turns silver, take the cauldron off the fire.','粉末一變銀色，就把大釜移開火。'],now:['You added the powder. It is still grey.','你加了粉末，它還是灰色的。'],opts:[['Take it off the fire','移開火'],['Wait and keep stirring','繼續攪拌等待'],['Pour it away','倒掉']],a:1,why:'as soon as 的條件還沒發生，粉末仍是灰色，要等。'},
   {colour:'#eef4f8',rule:['If you had used salt water, the powder would have turned black.','如果你當時用的是鹽水，粉末就會變成黑色。'],now:['The powder has turned silver. What do we know about the water?','粉末變成銀色了。我們知道水的什麼事？'],opts:[['It was salt water.','它是鹽水。'],['It was too cold.','它太冷了。'],['It was not salt water.','它不是鹽水。']],a:2,why:'過去反事實：粉末沒有變黑，代表當時用的不是鹽水。'},
   {colour:'#d9b45c',rule:['Provided that the mixture is silver, one drop of oil will make it hum.','只要混合液是銀色的，一滴油就會讓它發出嗡嗡聲。'],now:['It is silver. The bottle of oil is in your hand.','它是銀色的，油瓶就在你手上。'],opts:[['Add salt','加鹽'],['Heat the water','把水加熱'],['Add one drop of oil','加一滴油']],a:2,why:'provided that = 只要。條件已成立，加一滴油。'}],
   done:['The cauldron hums one long, clear note. It is the same note as the tower bell.','大釜發出一個悠長清亮的音，和鐘塔的鐘聲是同一個音。']},
 sort:[
  ['The seal was broken between nine and ten.','封蠟是在九點到十點之間破的。',0,'筆記在九點和十點各有一筆紀錄。'],
  ['The window was shut all evening.','窗戶整晚都關著。',2,'枯葉吹進來好幾個小時了。'],
  ['The wind knocked the vial over.','風把瓶子吹倒了。',1,'很有可能，但沒有人看見。'],
  ['Somebody used a wet cloth on the powder.','有人用濕布擦過粉末。',0,'布上有銀色痕跡，粉末碰水才會變銀。'],
  ['Draco broke the seal.','德拉科弄破了封蠟。',1,'德拉科來過，但沒有證據證明是誰弄破的。']],
 close:[
  ['Moss','A hypothesis is not a confession, Draco. But next time, call somebody.','德拉科，假設不等於自白。但下次請叫人來。'],
  ['Draco','A pity. I was hoping for something rather more dramatic.','真可惜，我還期待更戲劇化的結局。'],
  ['Hermione','The powder hums the same note as the bell. It was made to answer it.','粉末發出的音和鐘聲一樣，它是做來「回應」鐘聲的。'],
  ['Chloe','Then somebody built a clock that listens.','所以有人造了一座會聆聽的鐘。']],
 words:[['intact','adj.','complete, not damaged','完整無損的'],['spill','v.','to let liquid or powder fall out','灑出'],['hypothesis','n.','an idea that has to be tested','假設'],['unless','conj.','if not','除非'],['provided that','conj.','only if','只要、在……條件下']],
 piece:['listen for the voice','仔細聽那個聲音，']},

{id:'sealed-letter',img:'mail',place:'古籍院檔案室',level:'B2',minutes:13,title:'The Sealed Letter',zh:'未寄出的密信',tool:'轉動密碼輪',
 teaser:'一封從沒寄出的信，收件人是「讓鐘停下來的人」。信封的日期和裡面的信對不上。',
 open:[
  ['Vale','This was found behind a pigeonhole. It is addressed to “whoever stops the clock”.','這是在信件格後面找到的，收件人寫著「讓鐘停下來的人」。'],
  ['Theodore','The date is printed on the envelope. The matter is simple.','日期就印在信封上。事情很單純。'],
  ['Chloe','You sound very certain.','你聽起來很肯定。'],
  ['Cassian','Theodore was born certain. I heard something different, actually.','西奧多天生就很肯定。不過我聽到的不太一樣。']],
 find:[
  {k:'envelope',x:32,y:59,w:13,h:10,ask:['Find something that is closed with red wax.','找出用紅蠟封起來的東西。']},
  {k:'register',x:46,y:56,w:32,h:16,ask:['Find where every letter has to be recorded.','找出每封信都必須登記的地方。']},
  {k:'calendar',x:78,y:7,w:20,h:33,ask:['Find where somebody has drawn a red circle.','找出有人畫了紅圈的地方。']},
  {k:'ink',x:79,y:40,w:11,h:24,ask:['Find what you need before you can write by hand.','找出動筆寫字前需要的東西。']},
  {k:'basket',x:89,y:67,w:11,h:25,ask:['Find where first drafts go to die.','找出「初稿的墳場」。']}],
 decor:[
  {x:0,y:2,w:27,h:66,say:['Forty pigeonholes. One of them has a gap behind it.','四十個信件格，其中一格後面有縫隙。']},
  {x:51,y:0,w:22,h:44,say:['From here you can see the clock tower very clearly.','從這裡可以很清楚看到鐘塔。']}],
 evidence:{
  envelope:['Sealed envelope','封好的信封','The date on the envelope is Tuesday. The wax smells fresh.','信封上的日期是星期二。封蠟聞起來還很新。'],
  register:['Mail register','郵件登記簿','“Tuesday: envelope prepared. Thursday: letter inserted and sealed.”','「星期二：備妥信封。星期四：放入信件並封好。」'],
  calendar:['Wall calendar','牆上月曆','Friday is circled in red: “Tower inspection. DONE. — Vale”','星期五畫了紅圈：「鐘塔檢查，已完成。——Vale」'],
  ink:['New ink','新墨水','The label says: “Opened on Wednesday.” The letter was written with this ink.','標籤寫著：「星期三開封。」那封信就是用這瓶墨水寫的。'],
  basket:['Crumpled draft','揉掉的草稿','“If they inspect the wheel, they will find it. I must explain before Friday.”','「如果他們檢查輪子，就會發現它。我得在星期五之前說明。」']},
 talks:[
  {who:'Theodore',title:'西奧多的推論',lines:[
    ['The envelope was prepared on Tuesday.','信封是星期二備妥的。','It is printed there. I can read a date.','上面印著。日期我還看得懂。'],
    ['So the letter inside must have been written on Tuesday as well.','所以裡面的信一定也是星期二寫的。','One envelope, one letter, one day. It follows.','一個信封、一封信、同一天。理所當然。'],
    ['The writer must have known about the inspection.','寫信的人一定知道檢查的事。','Why else would anyone be in such a hurry?','不然何必這麼急？'],
    ['It might have been put behind the shelf by accident.','它可能是不小心掉到架子後面的。','Might have. I am less certain about that part.','可能。這部分我比較沒把握。']],
   lie:1,proof:'register',also:['ink'],why:['The register shows two different days: the envelope on Tuesday, the letter on Thursday.','登記簿寫了不同的兩天：信封是星期二，信是星期四。'],
   after:['Theodore','I assumed. How embarrassing. Please do not tell Cassian.','我想當然了。真難為情，拜託別告訴卡西安。']},
  {who:'Cassian',title:'卡西安聽來的消息',lines:[
    ['I heard someone talking on the stairs on Thursday night.','星期四晚上，我聽到有人在樓梯上說話。','Two voices. One of them was very old.','有兩個聲音，其中一個非常蒼老。'],
    ['They said that the relay had been there longer than the clock.','他們說那個繼電器比鐘還早就在那裡了。','I thought it was a riddle. Perhaps it still is.','我以為是謎語。也許現在還是。'],
    ['They also said that the inspection had been cancelled.','他們還說檢查已經取消了。','Cancelled, called off, not happening. That is what I heard.','取消、作罷、不辦了。我聽到的是這樣。'],
    ['Then I sneezed, and they stopped talking.','然後我打了個噴嚏，他們就不說了。','It was not my most elegant moment.','那不是我最優雅的時刻。']],
   lie:2,proof:'calendar',why:['The calendar shows that the inspection took place on Friday. What Cassian heard was a report, not a fact.','月曆顯示檢查在星期五完成了。卡西安聽到的是轉述，不是事實。'],
   after:['Cassian','So somebody was wrong on the stairs. Or somebody was lying.','所以樓梯上有人搞錯了，或是有人在說謊。']}],
 puzzle:{type:'cipher',intro:['The letter is in code. Turn the wheel until the words make sense, then say what they mean.','信是用密碼寫的。轉動密碼輪直到看得懂，再說出意思。'],rounds:[
   {plain:'LOOK BEHIND THE MAIN WHEEL',shift:3,hint:['Turn the wheel once for every side of a triangle.','三角形有幾個邊，就轉幾格。'],zh:'看看主輪後面',q:['What does the writer want you to do?','寫信的人要你做什麼？'],opts:[['Stop the main wheel','停下主輪'],['Check the back of the wheel','檢查輪子的後面'],['Buy a new wheel','買一個新輪子']],a:1},
   {plain:'MY RELAY IS OLDER THAN THE CLOCK',shift:7,hint:['Turn it once for every day of the week.','一星期有幾天，就轉幾格。'],zh:'我的繼電器比這座鐘還老',q:['Which was made first?','哪一個先做好？'],opts:[['The clock','鐘'],['The letter','信'],['The relay','繼電器']],a:2},
   {plain:'IT PAUSES THE CLOCK SO THAT WE CAN HEAR',shift:5,hint:['Turn it once for every finger on one hand.','一隻手有幾根手指，就轉幾格。'],zh:'它讓鐘暫停，好讓我們能聽見',q:['Why does the relay stop the clock?','繼電器為什麼要讓鐘停下來？'],opts:[['To save money','為了省錢'],['So that people can listen','讓人們能夠聆聽'],['Because it is broken','因為它壞了']],a:1},
   {plain:'PLEASE DO NOT REPAIR IT',shift:11,hint:['Turn it once for every player in a football team.','一支足球隊有幾個人，就轉幾格。'],zh:'請不要修理它',q:['What is the writer afraid of?','寫信的人擔心什麼？'],opts:[['That somebody will fix it','有人會把它修好'],['That it will rain','會下雨'],['That the letter is too short','信寫得太短']],a:0}]},
 sort:[
  ['The letter was put into the envelope on Thursday.','信是星期四放進信封的。',0,'登記簿有紀錄。'],
  ['The inspection was cancelled.','檢查取消了。',2,'月曆上寫著星期五已完成。'],
  ['The writer knew that the wheel would be inspected.','寫信的人知道輪子會被檢查。',0,'草稿裡提到了星期五的檢查。'],
  ['The person on the stairs wrote the letter.','樓梯上的人就是寫信的人。',1,'時間吻合，但沒有人看見是誰。'],
  ['The letter was written before the ink was opened.','信在墨水開封之前就寫好了。',2,'信是用那瓶墨水寫的。']],
 close:[
  ['Vale','We shall keep the letter, but we will not invent its author.','信我們會保留，但不會憑空編造作者。'],
  ['Theodore','The relay was not a fault. It was a gift.','那個繼電器不是故障，是禮物。'],
  ['Cassian','And tomorrow the clockmaker is going to repair it.','而鐘錶匠明天就要修理它了。'],
  ['Chloe','Then we had better get to the workshop tonight.','那我們最好今晚就去工坊。']],
 words:[['assume','v.','to think something is true without proof','想當然、假定'],['register','n.','an official list','登記簿'],['inspection','n.','a careful official check','檢查'],['draft','n.','a first version of a text','草稿'],['postpone','v.','to move to a later time','延期']],
 piece:['that rang the bell','那敲響鐘聲的聲音，']},

{id:'clock-repair',img:'workshop',place:'鐘塔維修室',level:'B2',minutes:14,title:'The Clockmaker’s Alibi',zh:'鐘錶匠的不在場證明',tool:'誰在哪裡？邏輯地圖',
 teaser:'繼電器燒壞了。最後離開的人是鐘錶匠，但桌上的茶還在冒煙。',
 open:[
  ['Ron','Although I saw someone near the tower, I couldn’t see their face. Sorry.','雖然我看到有人在鐘塔附近，但沒看清臉。抱歉。'],
  ['Chloe','You still saw more than anyone else, Ron.','羅恩，你看到的已經比別人多了。'],
  ['Rowan','The relay has burnt out. The clockmaker will be blamed, I am afraid.','繼電器燒壞了。恐怕大家會怪鐘錶匠。'],
  ['Draco','Naturally. There is always a mysterious clockmaker.','那當然，每次都有個神祕的鐘錶匠。']],
 find:[
  {k:'relay',x:36,y:46,w:21,h:16,ask:['Find a brass machine that has had a very bad night.','找出一台今晚過得很慘的黃銅機器。']},
  {k:'order',x:4,y:11,w:12,h:28,ask:['Find the list of jobs that had to be done.','找出必須完成的工作清單。']},
  {k:'lock',x:83,y:27,w:8,h:18,ask:['Find the thing that remembers who opened the door.','找出會記得誰開過門的東西。']},
  {k:'mug',x:69,y:39,w:11,h:22,ask:['Find something that would be cold if the room had been empty.','找出如果房間一直沒人，早就該涼掉的東西。']},
  {k:'toolbox',x:0,y:62,w:21,h:30,ask:['Find where a careful worker keeps everything.','找出細心的工匠收東西的地方。']}],
 decor:[
  {x:43,y:1,w:24,h:36,say:['Twenty clocks, and every one says ten to twelve.','二十座鐘，每一座都指著十一點五十分。']},
  {x:91,y:12,w:9,h:58,say:['An old brown coat. The pockets are empty.','一件舊棕色大衣，口袋是空的。']}],
 evidence:{
  relay:['Burnt relay','燒壞的繼電器','It was overloaded during a test. A tiny plate says: “N. Nightingale, 1891”.','它在一次測試中過載了。小銘牌寫著：「N. Nightingale，1891」。'],
  order:['Repair order','維修工單','“Inspection finished by 11:20. All parts in good condition. — Clockmaker”','「11:20 以前檢查完畢，所有零件狀況良好。——鐘錶匠」'],
  lock:['Door lock record','門鎖紀錄','“Clockmaker OUT 11:25. Prof. Rowan IN 11:35. No other cards used.”','「鐘錶匠 11:25 離開。Rowan 教授 11:35 進入。沒有其他卡片使用紀錄。」'],
  mug:['Hot tea','熱茶','The tea is still steaming. The letter R is painted under the handle.','茶還在冒煙。把手下方畫著字母 R。'],
  toolbox:['Toolbox','工具箱','Every tool is in its place. Nothing has been used since the inspection.','每件工具都在原位。檢查之後就沒有再用過。']},
 talks:[
  {who:'Ron',title:'羅恩看到了什麼',lines:[
    ['I was in the common room until about a quarter to twelve.','我在公共休息室待到大約十一點四十五分。','I was winning at chess. This is important.','我下棋正在贏。這點很重要。'],
    ['Although the light was poor, I saw someone at the workshop window.','雖然光線很差，我還是看到工坊窗邊有人。','A shadow with a cup. It looked quite relaxed, really.','一個拿著杯子的影子，看起來其實滿悠閒的。'],
    ['It must have been the clockmaker, because nobody else had gone in.','那一定是鐘錶匠，因為沒有別人進去過。','Who else would be up there at that time of night?','那個時間還有誰會在上面？'],
    ['Then the bell rang and everything stopped.','然後鐘響了，一切都停了。','Even my chess clock. I was winning!','連我的棋鐘都停了。我明明在贏！']],
   lie:2,proof:'lock',why:['The lock shows that the clockmaker had left at 11:25 and that somebody else came in at 11:35.','門鎖顯示鐘錶匠 11:25 就離開了，而且 11:35 有另一個人進去。'],
   after:['Ron','Hang on. Professor Rowan?','等一下，Rowan 教授？']},
  {who:'Rowan',title:'Rowan 教授有點緊張',lines:[
    ['A test of the clock had been scheduled for tonight.','今晚本來就排定要測試鐘。','It has been on the notice board for a month. Nobody reads it.','它在公布欄貼了一個月，沒有人看。'],
    ['The clockmaker had finished the inspection by 11:20.','鐘錶匠在 11:20 以前就完成檢查了。','And did it very well. I want that written down.','而且做得很好。我希望這點被寫下來。'],
    ['I have not been in this room at all this evening.','我今天晚上完全沒有進過這個房間。','Not at all. Is it warm in here? I feel rather warm.','完全沒有。這裡很熱嗎？我覺得有點熱。'],
    ['The relay failed at 11:50.','繼電器在 11:50 故障了。','There was a small bang. I mean, I imagine there was.','有一聲小小的爆響。我是說，我猜應該有。']],
   lie:2,proof:'mug',also:['lock'],why:['The tea is still hot, and the mug is marked with an R. Professor Rowan was here a few minutes ago.','茶還是熱的，杯子上有 R。Rowan 教授幾分鐘前還在這裡。'],
   after:['Rowan','I ran the test myself. I pressed the wrong switch. I was too embarrassed to say so.','測試是我自己做的。我按錯了開關，太丟臉了，說不出口。']}],
 puzzle:{type:'map',intro:['Put everyone in the right place. Each room holds one person.','把每個人放到正確的地方。一個地方只有一個人。'],rounds:[
   {when:'11:40',rooms:[['Workshop','工坊'],['Gate','大門'],['Library','圖書館'],['Common room','公共休息室']],people:['Rowan','Ron','Clockmaker','Cassian'],
    clues:[['Neither Ron nor the clockmaker was in the workshop.','羅恩和鐘錶匠都不在工坊。'],['Cassian was surrounded by books.','卡西安四周都是書。'],['The clockmaker had left the tower but was still waiting for a tram outside.','鐘錶匠離開鐘塔了，但還在外面等電車。']],at:{Rowan:0,Ron:3,Clockmaker:1,Cassian:2}},
   {when:'11:50',rooms:[['Workshop','工坊'],['Gate','大門'],['Tram','電車'],['Common room','公共休息室']],people:['Rowan','Ron','Clockmaker','Cassian'],
    clues:[['Rowan had not moved since 11:40.','Rowan 從 11:40 起就沒有移動。'],['By then, the clockmaker had already been travelling for five minutes.','到那時，鐘錶匠已經在路上五分鐘了。'],['Cassian had swapped the books for an armchair by the fire.','卡西安把書換成了爐火邊的扶手椅。']],at:{Rowan:0,Ron:1,Clockmaker:2,Cassian:3}}]},
 sort:[
  ['The clockmaker had left before the relay failed.','繼電器故障前，鐘錶匠已經離開。',0,'門鎖紀錄：11:25 離開，11:50 才故障。'],
  ['Professor Rowan was in the workshop at 11:50.','11:50 時 Rowan 教授在工坊。',0,'門鎖紀錄、熱茶和自己的說法都吻合。'],
  ['The relay was broken before the inspection.','檢查之前繼電器就壞了。',2,'工單寫著所有零件狀況良好。'],
  ['N. Nightingale built the relay.','繼電器是 N. Nightingale 做的。',1,'名字刻在上面，可能是製作者，也可能是主人。'],
  ['Somebody wanted to destroy the clock.','有人想毀掉那座鐘。',2,'是排定的測試中按錯開關，不是蓄意。']],
 close:[
  ['Rowan','At last, a conclusion supported by evidence. Unfortunately, it is about me.','終於有個證據支持的結論了。可惜結論是我。'],
  ['Ron','So no criminal mastermind?','所以沒有幕後黑手？'],
  ['Draco','Tragic.','真是悲劇。'],
  ['Chloe','There is one more thing. Five nights, five pieces of the same sentence.','還有一件事。五個夜晚，同一句話的五個碎片。']],
 words:[['overload','v.','to give a machine too much power','使過載'],['alibi','n.','proof that you were somewhere else','不在場證明'],['embarrassed','adj.','feeling ashamed or shy','難為情的'],['although','conj.','despite the fact that','雖然'],['deliberate','adj.','done on purpose','蓄意的']],
 piece:['before any of us was born.','早在我們出生之前。']}
];
// Opens when all five cases are closed: put the five pieces in order, then read the last letter.
export const EPILOGUE={title:'The Sixth Night',zh:'第六夜',
 open:[['Chloe','Five cases, five scraps of paper. They were never five separate mysteries.','五個案子，五張紙片。它們從來就不是五個分開的謎。'],['Hermione','They are one sentence. Put them in order.','它們是同一句話。把順序排好。']],
 letter:[
  ['To whoever stops the clock,','致讓鐘停下來的人：'],
  ['My name was Nora Nightingale, and I built this tower with my sister.','我叫諾拉．奈丁格爾，這座鐘塔是我和姊姊一起建的。'],
  ['She was the voice of the bell. When she died, I could not bear the noise of the days going on without her.','她就是鐘的聲音。她過世後，我受不了日子照樣喧鬧地往前走。'],
  ['So I hid a relay behind the wheel. Once in a long while, it stops every clock, and the bell sings alone.','所以我在輪子後面藏了一個繼電器。每隔很久，它會讓所有的鐘停下，讓鐘聲獨自歌唱。'],
  ['If you had been busy, you would have missed it. But you came with a lantern, and you listened.','如果你當時在忙，就會錯過它。但你提著燈來了，而且你聽了。'],
  ['Please mend my relay. Then leave it exactly where it is.','請修好我的繼電器，然後讓它留在原處。'],
  ['— Nora','——諾拉']],
 close:[['Rowan','I shall mend it myself. With the correct switch, this time.','我會親自修好它，這次會按對開關。'],['Chloe','Case closed. All five of them.','結案。五件全部。']]};
