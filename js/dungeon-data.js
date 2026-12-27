// The Endless Stair: three chapters, what lives there, what you can find, and what can happen.
export const CHAPTERS=[
 {id:'forest',en:'The Whispering Forest',zh:'低語森林',art:'forest',level:1,mobs:['slime','wisp','raven','wolf','mimic'],elite:'gargoyle',boss:'sphinx',intro:['The trees are speaking. Unfortunately, they are speaking in grammar.','樹在說話。不幸的是，它們說的是文法。']},
 {id:'coast',en:'The Drowned Coast',zh:'沉沒海岸',art:'coast',level:2,mobs:['siren','mimic','wolf','raven','gargoyle'],elite:'chimera',boss:'hydra',intro:['The tide has gone out, and something has been left behind.','潮水退了，有東西被留了下來。']},
 {id:'labyrinth',en:'The Last Labyrinth',zh:'最後的迷宮',art:'labyrinth',level:3,mobs:['minotaur','specter','gargoyle','chimera','phoenix'],elite:'dragon',boss:'titan',intro:['No one has ever drawn a map of this place. Several people have tried.','從來沒有人畫出這裡的地圖。有好幾個人試過。']}
];
export const NAMES={slime:'模糊史萊姆',wisp:'遺忘幽火',raven:'詭語渡鴉',wolf:'月影魔狼',mimic:'幻形寶箱',gargoyle:'條款石像鬼',siren:'迷音塞壬',chimera:'三首奇美拉',minotaur:'迷宮牛頭怪',specter:'語境幻影',phoenix:'重生火鳳凰',dragon:'句法主權巨龍',sphinx:'謎語斯芬克斯',hydra:'多頭財務海蛇',titan:'語言泰坦'};
// A move is a kind of question. Harder questions hit harder.
export const MOVES={
 fill:{icon:'🗡',name:'斬擊',en:'Slash',what:'填空',dmg:9},
 vocab:{icon:'🔥',name:'火花',en:'Spark',what:'單字選義',dmg:9},
 listen:{icon:'👂',name:'回聲盾',en:'Echo',what:'聽一句話',dmg:6,block:9},
 error:{icon:'🔍',name:'破綻',en:'Expose',what:'抓出錯的地方',dmg:12,breaks:true},
 order:{icon:'🧩',name:'連鎖',en:'Chain',what:'把句子排好',dmg:15},
 type:{icon:'✍',name:'符文',en:'Rune',what:'自己拼出單字',dmg:19}
};
export const RELICS=[
 {id:'ink',icon:'🖋',name:'墨水心臟',en:'Heart of Ink',text:'所有攻擊 +3。'},
 {id:'shell',icon:'🐚',name:'會說話的貝殼',en:'Talking Shell',text:'「回聲盾」多擋 7 點。'},
 {id:'quill',icon:'🪶',name:'渡鴉羽毛',en:'Raven Quill',text:'每場戰鬥開始時先有 8 點護盾。'},
 {id:'apple',icon:'🍎',name:'金蘋果',en:'Golden Apple',text:'生命上限 +10，並立刻補 10。'},
 {id:'purse',icon:'👛',name:'無底錢袋',en:'Bottomless Purse',text:'撿到的銀幣多一半。'},
 {id:'clock',icon:'⏳',name:'倒流沙漏',en:'Backwards Hourglass',text:'每場戰鬥第一次答錯，敵人不會反擊。'},
 {id:'owl',icon:'🦉',name:'貓頭鷹胸針',en:'Owl Brooch',text:'連擊從 1 開始算。'},
 {id:'needle',icon:'🪡',name:'銀針',en:'Silver Needle',text:'「連鎖」多 7 點傷害。'},
 {id:'chalk',icon:'🖍',name:'符文粉筆',en:'Rune Chalk',text:'「符文」命中時回 5 點生命。'},
 {id:'thread',icon:'🧵',name:'同伴之線',en:'Thread of Friends',text:'每位隊友一場可以幫忙兩次。'},
 {id:'lens',icon:'🔎',name:'裂開的放大鏡',en:'Cracked Lens',text:'「破綻」多 7 點傷害。'},
 {id:'ember',icon:'🔥',name:'不滅餘燼',en:'Lasting Ember',text:'打贏一場戰鬥就回 4 點生命。'}
];
export const DIFFICULTY=[
 {id:0,name:'見習',en:'Apprentice',text:'敵人比較弱。第一次來選這個。',foe:.95,gain:1},
 {id:1,name:'冒險者',en:'Adventurer',text:'標準難度，會有壓力。',foe:1.25,gain:1.5},
 {id:2,name:'傳說',en:'Legend',text:'敵人又硬又痛，獎勵兩倍。通關一次後解鎖。',foe:1.55,gain:2.2}
];
// Read, then choose. What happens follows from what the text really says.
// result: [English, 中文, {hp,gold,max,relic}]   good = the choice the text supports
export const EVENTS=[
{id:'well',icon:'🪣',title:['The Polite Well','有禮貌的井'],text:['A sign on the well reads: “Drink freely, but do not take the cup with you. The last person who did is still here.” Beside the sign stands a very realistic statue.','井上的牌子寫著：「請隨意喝，但別把杯子帶走。上一個帶走的人還在這裡。」牌子旁邊有一座非常逼真的雕像。'],
 choices:[[['Drink, and put the cup back.','喝水，然後把杯子放回去。'],['The water is cold and sweet. The statue looks a little jealous.','水又冰又甜。雕像看起來有點羨慕。',{hp:12}],true],[['Take the cup. It is silver.','拿走杯子，是銀的。'],['Your fingers turn grey. You throw the cup back just in time.','你的手指變成灰色。你及時把杯子丟了回去。',{hp:-9}]],[['Leave the well alone.','不要碰這口井。'],['Sensible, if a little thirsty.','很理智，只是有點渴。',{}]]]},
{id:'troll',icon:'🧌',title:['The Honest Troll','誠實的山怪'],text:['“I am not saying the left tunnel is dangerous,” says the troll. “I am only saying that nobody who took it has ever asked me for directions again.”','「我沒說左邊的隧道危險，」山怪說。「我只是說，走進去的人從來沒有再來問過我路。」'],
 choices:[[['Go right.','走右邊。'],['The right tunnel is dull and perfectly safe. Someone has dropped a purse.','右邊的隧道很無聊，也很安全。有人掉了一個錢包。',{gold:22}],true],[['Go left. He said it was not dangerous.','走左邊，他說不危險。'],['He did not say that. You run out with fewer eyebrows.','他沒有那樣說。你逃出來時，眉毛少了一點。',{hp:-10}]]]},
{id:'scales',icon:'⚖️',title:['The Weighing Room','秤重室'],text:['Three boxes stand on a shelf. The gold box is heavier than the silver one. The wooden box is the heaviest of the three. A note says: “Only the box in the middle is safe.”','架上有三個箱子。金箱比銀箱重。木箱是三個裡最重的。紙條寫著：「只有重量排中間的箱子是安全的。」'],
 choices:[[['Open the gold box.','打開金箱。'],['Inside lies something rare, wrapped in blue cloth.','裡面有件稀有的東西，用藍布包著。',{relic:1}],true],[['Open the silver box.','打開銀箱。'],['A cloud of angry moths. Several of them bite.','一團憤怒的飛蛾，有幾隻會咬人。',{hp:-8}]],[['Open the wooden box.','打開木箱。'],['It snaps shut on your sleeve. Then on your hand.','它咬住你的袖子，接著是你的手。',{hp:-8}]]]},
{id:'bard',icon:'🎻',title:['A Bard in Need','落難的吟遊詩人'],text:['“I’ve lost everything except my violin,” sighs the bard. “I’d sell it, but then I couldn’t earn my supper. If only somebody would lend me ten coins until I reach the inn.”','「我除了小提琴什麼都沒了，」詩人嘆氣。「我想賣掉它，可是那樣就賺不到晚餐了。要是有人肯借我十枚銀幣，讓我撐到旅店就好了。」'],
 choices:[[['Lend ten coins.','借十枚銀幣。'],['The bard plays until every wound stops aching, and gives you a lucky pick.','詩人一直演奏到你的傷口都不痛了，還送你一枚幸運撥片。',{gold:-10,hp:10,max:4}],true],[['Offer to buy the violin.','提議買下小提琴。'],['“You weren’t listening, were you?” The bard walks off.','「你根本沒在聽吧？」詩人走掉了。',{}]],[['Walk on.','繼續走。'],['The music behind you is very sad and slightly out of tune.','身後的音樂很悲傷，還有點走音。',{}]]]},
{id:'door',icon:'🚪',title:['The Door That Listens','會聽話的門'],text:['The door has no handle. Carved into it are the words: “I open for those who ask, not for those who order.”','門上沒有把手，刻著一行字：「我為請求的人打開，不為下命令的人打開。」'],
 choices:[[['“Open at once!”','「馬上打開！」'],['The door hits you. It must have been waiting years to do that.','門打了你一下。它一定等這一刻等了好幾年。',{hp:-7}]],[['“Would you mind letting me through?”','「可以麻煩讓我過去嗎？」'],['The door swings open with a pleased creak. There is money on the other side.','門滿意地吱呀一聲打開，另一邊有錢。',{gold:20}],true],[['“You will open now.”','「你現在就會打開。」'],['It will not.','它不會。',{hp:-4}]]]},
{id:'mushroom',icon:'🍄',title:['The Cook’s Notebook','廚師的筆記本'],text:['The page is stained: “Blue mushrooms: fine raw. Red mushrooms: fine if boiled. White ones: I tried them on Monday. Will write more tomorrow.” There is no entry for Tuesday.','紙頁上有污漬：「藍色蘑菇：可以生吃。紅色蘑菇：煮過就可以。白色的：我星期一試了，明天再寫。」沒有星期二的紀錄。'],
 choices:[[['Eat a blue one.','吃藍色的。'],['It tastes of blackberries. You feel much better.','吃起來像黑莓。你覺得好多了。',{hp:14}],true],[['Eat a red one, raw.','生吃紅色的。'],['The word was “boiled”. Your stomach knows that now.','關鍵字是「煮過」。你的胃現在知道了。',{hp:-7}]],[['Eat a white one.','吃白色的。'],['You see several colours that do not exist.','你看到了幾種不存在的顏色。',{hp:-12}]]]},
{id:'ghost',icon:'👻',title:['The Ghost’s Request','幽靈的請求'],text:['“Tell my sister I forgive her,” whispers the ghost. “She lives in the last house but one, by the river.” There are five houses in a row beside the water.','「告訴我妹妹，我原諒她了，」幽靈低聲說。「她住在河邊倒數第二間。」水邊有一排五間房子。'],
 choices:[[['Knock at the fourth house.','敲第四間的門。'],['An old woman opens the door, listens, and cries. She gives you what her brother left behind.','一位老婦人開門，聽完後哭了。她把哥哥留下的東西交給你。',{relic:1}],true],[['Knock at the fifth house.','敲第五間的門。'],['A man with a frying pan does not believe in ghosts.','一個拿著平底鍋的男人不相信有鬼。',{hp:-6}]],[['Knock at the first house.','敲第一間的門。'],['Nobody has lived there for years. The floor gives way.','那裡好幾年沒人住了，地板塌了。',{hp:-6}]]]},
{id:'dice',icon:'🎲',title:['A Fair Game','公平的遊戲'],text:['“You pay ten coins to play,” says the gambler. “If you win, you get fifteen back. If you lose, you get nothing. And I have never lost.”','「玩一次付十枚銀幣，」賭徒說。「你贏了拿回十五枚，輸了什麼都沒有。還有，我從來沒輸過。」'],
 choices:[[['Decline politely.','禮貌地拒絕。'],['“Clever,” she says, and flips you a coin or two for the conversation.','「聰明，」她說，為了這段對話丟給你幾枚銀幣。',{gold:12}],true],[['Play.','玩一次。'],['She has still never lost.','她到現在還是沒輸過。',{gold:-10}]]]},
{id:'library',icon:'📚',title:['The Quiet Shelf','安靜的書架'],text:['A notice: “Books may be read here but not removed. Readers who have finished are kindly requested to say thank you. The shelf is easily offended.”','告示：「書可以在這裡看，但不可帶走。看完的讀者敬請說聲謝謝。這座書架很容易生氣。」'],
 choices:[[['Read for an hour, then say thank you.','讀一小時，然後說謝謝。'],['The shelf purrs. You feel stronger, and slightly cleverer.','書架發出呼嚕聲。你覺得更強壯，也稍微聰明了一點。',{max:6,hp:6}],true],[['Put a book in your bag.','把一本書放進包包。'],['The book bites. So do its friends.','書咬人，它的朋友也是。',{hp:-9}]],[['Read, and leave without a word.','讀完，一句話都不說就走。'],['A heavy dictionary falls on your foot. It may have been an accident.','一本厚字典掉在你腳上。可能是意外吧。',{hp:-4}]]]},
{id:'bridge',icon:'🌉',title:['The Bridge Rules','過橋規則'],text:['“No more than two people may cross at the same time,” says the board. “Heavy bags must be carried across separately.” There are four of you, and your bag is very heavy.','告示板寫著：「同時過橋不得超過兩人。沉重的行李必須分開搬過去。」你們有四個人，你的包包非常重。'],
 choices:[[['Cross in pairs, then go back for the bag.','兩人一組過橋，再回來拿包包。'],['Slow, dull and dry. Under the last plank somebody has hidden some silver.','又慢又無聊，但沒弄濕。最後一塊木板下藏著一些銀幣。',{gold:24}],true],[['All cross together, quickly.','四個人快速一起過。'],['The bridge had a point. The river is freezing.','橋說得有道理。河水冰得要命。',{hp:-10}]],[['Cross in pairs, carrying the bag.','兩人一組，背著包包過。'],['Two people, yes. But the bag was supposed to be separate.','兩個人沒錯，可是包包應該分開搬。',{hp:-6}]]]},
{id:'mirror',icon:'🪞',title:['The Contrary Mirror','唱反調的鏡子'],text:['The frame is engraved: “I always say the opposite of what is true.” Your reflection smiles. “The blue bottle will certainly not poison you,” it says. “The green one is terribly dangerous.”','鏡框上刻著：「我說的永遠和事實相反。」鏡中的你微笑著說：「藍色瓶子絕對不會讓你中毒。綠色的非常危險。」'],
 choices:[[['Drink from the green bottle.','喝綠色瓶子。'],['Mint, honey, and something like courage.','薄荷、蜂蜜，還有某種像勇氣的東西。',{hp:15}],true],[['Drink from the blue bottle.','喝藍色瓶子。'],['The mirror laughs, which is worse than the poison.','鏡子笑了，這比毒還難受。',{hp:-11}]],[['Drink nothing.','都不喝。'],['“Coward,” says the mirror. You decide to take that as a compliment.','「膽小鬼，」鏡子說。你決定把這當成稱讚。',{gold:6}]]]},
{id:'smith',icon:'⚒️',title:['The Impatient Smith','沒耐心的鐵匠'],text:['“I can sharpen your blade or mend your boots, but not both,” says the smith. “The road ahead is mostly swamp, and there’s nothing in it worth fighting.”','「我可以磨你的刀或補你的靴子，但不能兩樣都做，」鐵匠說。「前面的路大多是沼澤，裡面沒什麼值得打的。」'],
 choices:[[['Have your boots mended.','補靴子。'],['Dry feet, warm heart. You could walk for days.','腳是乾的，心是暖的，你可以走上好幾天。',{max:5,hp:8}],true],[['Have your blade sharpened.','磨刀。'],['It is a beautiful blade. It looks lovely in the swamp.','刀真漂亮，在沼澤裡看起來很美。',{hp:-5}]]]}
];
