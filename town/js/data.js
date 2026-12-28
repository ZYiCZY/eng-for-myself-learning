// Words of the town: menus, small talk, errands, orders and travel. All written for this trial.
export const NAMES={teacher:'Mrs Thistlewood',cook:'Street cook',usher:'Box office',tailor:'Miss Willow',agent:'Check-in desk',guard:'Officer',cartman:'Lou',baker:'Baker',ramen:'Noodle chef',barista:'Barista',bubbles:'Bubble Bar',librarian:'Librarian',vinyl:'Record shop owner',lady:'A Londoner',newyorker:'A New Yorker',painter:'A painter',granny:'A lady in Tokyo',grocer:'Mr Appleby',master:'Station master',teller:'Mrs Pennington',adviser:'Mr Adeyemi',doctor:'Dr Moss',reception:'Reception',maggie:'Maggie',sailor:'Old Tom',asha:'Asha',marco:'Marco'};
export const SHOPS={
 fishshop:{who:'cook',en:'Hello, love! What can I get you?',zh:'哈囉！想吃什麼？',menu:[['fish','Fish and chips','炸魚薯條',9,38],['sandwich','Fish finger sandwich','魚條三明治',6,26]]},
 noodleshop:{who:'ramen',en:'Hi there. Hot noodles, just out of the pan!',zh:'嗨，熱騰騰的麵剛起鍋！',menu:[['noodles','Beef noodle soup','牛肉湯麵',10,42],['onigiri','Rice ball','飯糰',4,18]]},
 crepeshop:{who:'baker',en:'Bonjour! Sweet tooth today?',zh:'你好！今天想吃甜的嗎？',menu:[['crepe','Strawberry crêpe','草莓可麗餅',7,24],['cookies','Blue cookies','藍色餅乾',5,16],['cocoa','Hot chocolate','熱可可',4,12]]},
 bubbleshop:{who:'bubbles',en:'Welcome to Bubble Bar! What would you like?',zh:'歡迎光臨！要喝什麼？',menu:[['bubble','Bubble tea','珍珠奶茶',5,14],['icedlatte','Iced latte','冰拿鐵',5,10]]},
 cafeshop:{who:'barista',en:'Morning! What can I get started for you?',zh:'妳好！要幫妳準備什麼？',menu:[['coffee','Flat white','馥列白咖啡',4,8],['espresso','Double espresso','雙份濃縮咖啡',3,6],['tea','Pot of Earl Grey','一壺伯爵茶',3,8],['scone','Scone with jam','果醬司康',3,18],['icedlatte','Iced latte','冰拿鐵',4,10]]},
 icecream:{who:'cook',en:'Ice cream? In this weather? Go on, then!',zh:'這種天氣吃冰？好吧，來一支！',menu:[['icecream','Three-scoop ice cream','三球冰淇淋',5,12]]},
 popcornshop:{who:'usher',en:'Popcorn? The film isn’t the same without it.',zh:'要爆米花嗎？看電影沒有它就少一味。',menu:[['popcorn','Large popcorn','大份爆米花',5,18],['toffees','Bag of toffees','一袋太妃糖',4,12],['cocoa','Hot chocolate','熱可可',4,12]]},
 bayshop:{who:'maggie',en:'Hello, my lovely! Fresh off the boat this morning.',zh:'哈囉，親愛的！今天早上剛上岸的喔。',menu:[['fish','Fish and chips','炸魚薯條',8,38],['sandwich','Crab sandwich','蟹肉三明治',6,26],['icecream','Ice cream','冰淇淋',4,12],['tea','Mug of tea','一大杯茶',2,8]]},
 'kiosk:scone':{who:'cook',en:'Afternoon! Fancy a cream tea?',zh:'午安！來份司康茶點嗎？',menu:[['scone','Scone with jam','果醬司康',4,18],['tea','Cup of tea','一杯茶',3,8]]},
 'kiosk:pretzel':{who:'cartman',en:'Hey, how you doing? Pretzel?',zh:'嘿，妳好嗎？來個紐結餅？',menu:[['pretzel','Salted pretzel','鹹味紐結餅',5,20],['coffee','Regular coffee','美式咖啡',3,8]]},
 'kiosk:croissant':{who:'baker',en:'Bonjour, madame! Fresh from the oven.',zh:'女士您好！剛出爐的喔。',menu:[['croissant','Butter croissant','奶油可頌',4,18],['crepe','Crêpe','可麗餅',7,24]]},
 'kiosk:onigiri':{who:'ramen',en:'Welcome! Salmon or plum?',zh:'歡迎！要鮭魚還是梅子？',menu:[['onigiri','Rice ball','飯糰',3,18],['noodles','Bowl of ramen','拉麵',9,42]]}
};
// How the order is said. The clear, polite one gets a smile; the others are understood too, just less smoothly.
export const ORDER=[
 {ways:(x)=>[[`Could I have the ${x}, please?`,'可以給我……嗎？謝謝。',1],[`Give me ${x}.`,'給我……。',0],[`I am ${x}.`,'我是……。',-1]]},
 {ways:(x)=>[[`I’ll have the ${x}, please.`,'我要……，謝謝。',1],[`I want to be ${x}.`,'我想變成……。',-1],[`${x}. Now.`,'……。現在。',0]]},
 {ways:(x)=>[[`Can I get the ${x}, please?`,'我可以點……嗎？',1],[`You have my ${x}.`,'你拿了我的……。',-1],[`I take ${x}.`,'我拿……。',0]]}
];
export const REPLY={'1':['Lovely, coming right up.','好的，馬上來。','smile'],'0':['Er, sure. A “please” goes a long way, you know.','呃，好。加個 please 會好很多喔。','sad'],'-1':['You ARE one? Ha! I think you mean you’d LIKE one.','妳「是」一份？哈！妳是想說妳「想要」一份吧。','laugh']};
export const ORDERS=[
 ['A flat white and a scone, please.',['coffee','scone'],'一杯馥列白和一個司康，謝謝。'],
 ['Could I get two teas? Actually, one tea and one iced latte.',['tea','icedlatte'],'可以給我兩杯茶嗎？啊，一杯茶、一杯冰拿鐵。'],
 ['Just a muffin for me, thanks. I’ve already had my coffee.',['muffin'],'我只要一個馬芬，謝謝。咖啡我喝過了。'],
 ['Something cold to drink, and a slice of cake.',['icedlatte','cake'],'一杯冰的飲料，還有一片蛋糕。'],
 ['I can’t have dairy, so black tea and a croissant? Oh wait, no croissant.',['tea'],'我不能吃乳製品，那紅茶配可頌？啊等等，可頌不要。'],
 ['A sandwich to go, and whatever hot chocolate you’ve got.',['sandwich','cocoa'],'一份三明治外帶，再來一杯熱可可。'],
 ['Two scones, please. No drink, thank you.',['scone','scone'],'兩個司康，不用飲料，謝謝。'],
 ['I’d like a croissant and a flat white. Skip the muffin.',['croissant','coffee'],'我要可頌和馥列白，馬芬不用。'],
 ['Is the cake fresh? Good. Cake and tea, then.',['cake','tea'],'蛋糕新鮮嗎？好，那就蛋糕配茶。'],
 ['Anything but coffee. A cocoa and a muffin would be perfect.',['cocoa','muffin'],'咖啡以外都行。可可加馬芬最好。']
];
export const CITIES={
 london:{en:'London',zh:'倫敦',fare:30,ask:['What’s the purpose of your visit?','您此行的目的是什麼？'],local:[['Mind the puddles! It’s only drizzling, though. Practically summer.','小心水窪！不過只是毛毛雨，簡直是夏天了。'],['Do you usually queue for everything here?','你們這裡什麼都要排隊嗎？','Of course. I once joined a queue and never found out what it was for.','當然。我有一次排了隊，到最後都不知道在排什麼。'],['Which way to the big clock?','大鐘往哪裡走？','You’re standing next to it, love.','妳就站在它旁邊呀。']]},
 newyork:{en:'New York',zh:'紐約',fare:45,ask:['How long are you staying in the States?','您會在美國待多久？'],local:[['Hey! You’re standing right in the middle of the sidewalk.','嘿！妳站在人行道正中間了。'],['Sorry! I was looking at the buildings.','抱歉！我在看高樓。','Ha, tourists. Okay, fine, they ARE pretty great.','哈，觀光客。好啦，它們確實很讚。'],['Where can I get a good pretzel?','哪裡有好吃的紐結餅？','That cart. Say hi to Lou. Don’t ask him about baseball. Seriously.','那台攤車。跟 Lou 打聲招呼。別問他棒球的事，真的。']]},
 paris:{en:'Paris',zh:'巴黎',fare:30,ask:['Do you have anything to declare?','您有東西要申報嗎？'],local:[['Bonjour! You look a little lost.','妳好！妳看起來有點迷路。'],['A little. But it’s a lovely place to be lost.','有一點，但在這裡迷路也很美。','Now you are speaking like a Parisian.','妳現在說話就像巴黎人了。'],['Could you take my photo, please?','可以幫我拍照嗎？','Of course. Stand on the yellow spot. Chin up!','當然。站到黃色標記上，下巴抬高！']]},
 tokyo:{en:'Tokyo',zh:'東京',fare:45,ask:['Where will you be staying?','您會住在哪裡？'],local:[['Welcome! Is this your first time in Tokyo?','歡迎！第一次來東京嗎？'],['Yes! What should I try first?','對！我應該先試什麼？','A rice ball, a bench and ten quiet minutes.','一顆飯糰、一張長椅，和安靜的十分鐘。'],['I missed the last train once in a dream.','我夢過自己錯過末班車。','We have all had that dream.','我們都做過那個夢。']]}
};
export const BORDER={london:[['I’m here on holiday.','我是來度假的。',1],['I’m a purpose.','我是一個目的。',0]],newyork:[['Just a few days.','只待幾天。',1],['About five feet.','大概五英尺。',0]],paris:[['No, nothing to declare.','沒有，沒有要申報的。',1],['Yes, I declare I’m hungry.','有，我宣布我餓了。',0]],tokyo:[['At a small hotel near the station.','住在車站附近的小旅館。',1],['I will stay very tall.','我會保持很高。',0]]};

/* Errands. goal: what must happen, target: where the arrow points. */
export const MISSIONS={
 coffee:{who:'Eddie',title:'Coffee for Eddie',zh:'幫 Eddie 買咖啡',pay:140,kind:'bring',item:'coffee',from:'cafe',todo:['Buy a flat white at the Copper Kettle, then take it to Eddie.','到銅壺咖啡廳買一杯馥列白，拿給 Eddie。'],
  ask:['I’ve been up since five, reading what my brother calls “a business plan”. Might I trouble you for a flat white?','我五點就起來看我哥所謂的「商業計畫」。能麻煩妳幫我買杯馥列白嗎？'],end:['Civilisation is restored. I’m in your debt, Chloe. A real one, not one of Freddy’s.','文明恢復了。我欠妳一次，Chloe。真的欠，不是 Freddy 那種。']},
 chips:{who:'Ron',title:'Emergency chips',zh:'緊急炸魚薯條',pay:160,kind:'bring',item:'fish',from:'food',todo:['Buy fish and chips on Food Street, then find Ron.','到美食街買炸魚薯條，再去找 Ron。'],
  ask:['Cleo, I’m starving. Properly starving. I had lunch, but that was ages ago. Fish and chips?','Cleo，我好餓，真的超餓。午餐吃過了，但那是很久以前。幫我買炸魚薯條？'],end:['You beauty! Don’t tell Hermione I had lunch twice. Want a chip? One chip.','妳太棒了！別跟 Hermione 說我吃兩頓午餐。要吃薯條嗎？一根喔。']},
 shells:{who:'Percy',title:'Six shells',zh:'六個貝殼',pay:150,kind:'collect',mark:'shell',todo:['Pick up six shells along the south beach, then go back to Percy.','在南邊沙灘撿六個貝殼，再回去找 Percy。'],spots:[[620,1930],[930,2010],[1260,1960],[1890,2020],[2230,1950],[2560,2000]],
  ask:['Princess! My mom’s birthday’s coming up and I wanna make her a shell frame. Help me find six?','公主！我媽生日快到了，我想幫她做貝殼相框。陪我找六個？'],end:['These are awesome. She’s gonna cry. In a good way. You’re the best, Princess.','超棒的，她一定會哭，好的那種。妳最好了，公主。']},
 book:{who:'Hermione',title:'Overdue!',zh:'快逾期了！',pay:180,kind:'race',to:'Annabeth',time:24,todo:['Get the book to Annabeth before the time runs out. A scooter helps!','在時間內把書送給 Annabeth。騎機車比較快！'],
  ask:['Cleo! Annabeth needs this book before her deadline, and I’ve promised to stay with my notes. Could you run?','Cleo！Annabeth 截止前需要這本書，可是我答應要顧筆記。妳可以跑一趟嗎？'],end:['With seconds to spare. Good route choice, too. Tell Hermione I owe her one.','剛好趕上，路線也選得好。跟 Hermione 說我欠她一次。']},
 owl:{who:'Harry',title:'The runaway owl',zh:'逃跑的貓頭鷹',pay:180,kind:'chase',todo:['Get close to the white owl three times. It flies off when it sees you!','靠近那隻白色貓頭鷹三次。牠一看到妳就會飛走！'],
  ask:['Cleo, my owl’s in a sulk and won’t come down. She likes you better than me. Would you try?','Cleo，我的貓頭鷹在鬧脾氣，不肯下來。她比較喜歡妳，妳可以試試嗎？'],end:['There you are! Thanks. She only sulks when I forget the biscuits.','妳在這裡啊！謝謝。我忘了給餅乾她才會鬧脾氣。']},
 bell:{who:'Susie',title:'The Vanishing Bell',zh:'消失的銅鈴（推理）',pay:280,kind:'clues',mark:'clue',todo:['Look for three clues marked with a magnifying glass, then tell Susie who did it.','找出三個放大鏡標記的線索，再告訴 Susie 是誰做的。'],spots:[[1010,1600],[1600,1520],[1240,850]],
  ask:['Someone’s taken the café’s brass bell. Three suspects, three stories, nothing in writing. Find me some evidence, darling?','有人拿走咖啡廳的銅鈴。三個嫌疑人、三種說法、沒有白紙黑字。幫我找點證據好嗎，親愛的？'],
  clues:[['Behind the café: a trail of popcorn, still buttery.','咖啡廳旁：一排爆米花，還油油的。'],['By the fountain, a note: “Borrowed, NOT stolen. We need a real one for the last scene.”','噴水池邊的紙條：「是借的，不是偷的。最後一幕需要真的鈴。」'],['By the kerb, a witness says: “They crossed the road and went in without paying. They had a key.”','路邊的目擊者說：「那個人過了馬路，沒付錢就進去了。那個人有鑰匙。」']],
  q:['So? Who took the bell?','所以，是誰拿走銅鈴？'],suspects:[['The chip-shop cook. He works late.','炸魚店廚師，他很晚下班。',0],['The projectionist at the Picture House.','電影院的放映師。',1],['The pilot. She flew out at dawn.','飛行員，她清晨就飛走了。',0]],
  no:['Hm. Popcorn, a “last scene”, and a key. Think again.','嗯。爆米花、「最後一幕」，還有鑰匙。再想想。'],end:['Popcorn, a last scene and a key. That would stand up anywhere. I’d hire you, darling.','爆米花、最後一幕、鑰匙。這到哪裡都站得住腳。我會僱用妳，親愛的。']},
 dress:{who:'Draco',title:'Dressed for it',zh:'穿得體面一點',pay:200,kind:'wear',wear:['gown','trench','coat'],todo:['Wear the trench coat, the wine coat or the evening gown, then talk to Draco.','穿上風衣、酒紅大衣或晚宴禮服，再去找 Draco。'],
  ask:['Windsor. I’ve two seats for the pictures tonight. You are not coming in that. Find something decent.','溫莎。今晚我有兩張電影票。妳不能穿這樣來，去找件像樣的。'],end:['Acceptable. …More than acceptable, Lottie. Don’t repeat that. Your ticket.','還可以。……不只還可以，Lottie。別說出去。這是妳的票。']},
 postcard:{who:'Freddy',title:'Wish you were here',zh:'寄張明信片',pay:450,kind:'photo',todo:['Fly anywhere, take a photo on the yellow spot, then show Freddy.','搭飛機去任何城市，在黃色標記拍照，再拿給 Freddy 看。'],
  ask:['Darling, a tiny favour. I’ve told Eddie I’m abroad. I need a photograph. Any country will do!','親愛的，小小幫個忙。我跟 Eddie 說我在國外，我需要一張照片，哪一國都行！'],end:['Magnificent. That is clearly me, just out of frame.','太好了。那顯然是我，只是剛好沒入鏡。']},
 soup:{who:'Luke',title:'Something hot',zh:'來碗熱湯',pay:260,kind:'bring',item:'soup',cook:'soup',todo:['Buy leeks, potatoes and butter at Appleby’s, cook the soup at home, then take it to Luke.','到 Appleby’s 買韭蔥、馬鈴薯和奶油，回家煮成濃湯，再拿給 Luke。'],
  ask:['I’m on nights this week, and I keep having toast for dinner. You don’t happen to cook, do you?','我這禮拜值夜班，晚餐一直吃吐司。妳該不會剛好會煮飯吧？'],end:['You made this? From scratch? …Nobody’s done that for me in a long time. Thank you.','妳自己煮的？從頭開始煮？……很久沒有人為我這樣做了。謝謝。']},
 lighthouse:{who:'Annabeth',title:'The lighthouse at Gull Bay',zh:'海鷗灣的燈塔',pay:300,kind:'photo',at:'bay',from:'station',todo:['Take the train to Gull Bay, photograph the lighthouse from the marked spot, then show Annabeth.','搭火車到海鷗灣，在標記處拍燈塔，再拿給 Annabeth 看。'],
  ask:['I’m writing about lighthouses and I need a reference photo of the one at Gull Bay. Are you up for a train ride?','我在寫燈塔的報告，需要海鷗灣那座的參考照片。想搭趟火車嗎？'],end:['The angle’s perfect. You can even see how the wall takes the waves. You’re in my acknowledgments.','角度太完美了，連牆怎麼擋浪都看得到。我會把妳寫進致謝。']}
};
