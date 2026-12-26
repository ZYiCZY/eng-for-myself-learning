// Friends with each other: who meets whom in the evening, what they say when they do, and what each of them remembers about Chloe. All written for this island.
import {dice,day} from './life.js?v=20261226-town30';
const s=(a,b,about,aboutZh,at,lines,sides)=>({a,b,about,aboutZh,at,lines,sides});
/* lines: [who, English, 中文]. sides: what Chloe can say: [English, 中文, who likes it, who answers, English, 中文]. */
export const SCENES=[
s('Ron','Harry','chess','下棋',['cafe','cinema'],[['Ron','You moved my queen when I sneezed.','我打噴嚏的時候，你動了我的皇后。'],['Harry','I moved it back! Mostly.','我有放回去！大概啦。'],['Ron','Mostly isn’t a square, Harry.','「大概」不是棋盤上的格子，Harry。']],
 [['Let’s start again, and I’ll watch.','重新開始吧，我來看著。','Ron','Ron','A referee. Finally, some justice.','有裁判了。終於有天理。'],['It was a very big sneeze.','那個噴嚏真的很大。','Harry','Harry','Thank you. The whole board shook.','謝謝。整個棋盤都在晃。']]),
s('Ron','Hermione','a timetable','時間表',['library','food'],[['Hermione','You’ve coloured the whole timetable orange.','你把整張時間表都塗成橘色了。'],['Ron','Orange means food.','橘色代表吃東西。'],['Hermione','You’ve got food until Thursday.','你從現在吃到星期四。'],['Ron','I’m a very organised person.','我是個很有計畫的人。']],
 [['Put one hour of reading between meals.','每餐中間放一小時閱讀。','Hermione','Hermione','A compromise! Write that down, Ron.','折衷方案！記下來，Ron。'],['Thursday does sound hungry.','星期四聽起來確實會餓。','Ron','Ron','See? She understands me.','看吧？她懂我。']]),
s('Percy','Annabeth','a sandcastle','沙堡',['bay','beach'],[['Annabeth','It needs a stronger wall on the left.','左邊的牆要再厚一點。'],['Percy','It’s a sandcastle, not a bank.','這是沙堡，不是銀行。'],['Annabeth','The tide doesn’t know that.','海浪又不知道。'],['Percy','I could ask it nicely.','我可以好好拜託它。']],
 [['Build a second wall, just in case.','再蓋一道牆，以防萬一。','Annabeth','Annabeth','See? Planning.','看吧？這就叫計畫。'],['Let the sea have a turn.','讓大海也玩一下。','Percy','Percy','That’s what I’ve been saying!','我就是這個意思！']]),
s('Percy','Luke','a late dinner','太晚吃的晚餐',['food','pier'],[['Luke','When did you last eat something green?','你上次吃綠色的東西是什麼時候？'],['Percy','The candy was green.','那顆糖是綠的。'],['Luke','I’m getting you a salad.','我去買沙拉給你。'],['Percy','Can the salad be fries?','沙拉可以是薯條嗎？']],
 [['Half salad, half fries.','一半沙拉、一半薯條。','Percy','Percy','You should run the world.','妳應該來管理世界。'],['Luke’s right, you know.','Luke 說得對喔。','Luke','Luke','Two against one, kid. Eat.','二比一，小子。吃吧。']]),
s('Draco','Harry','a race','比賽',['records','park'],[['Draco','You won because of the wind.','你會贏是因為風。'],['Harry','There wasn’t any wind.','那天沒有風。'],['Draco','Exactly. I’m used to some.','沒錯。我習慣有一點風。']],
 [['Then race again tomorrow.','那明天再比一次。','Draco','Draco','Seven o’clock. Don’t be late, Potter.','七點。別遲到，Potter。'],['Harry was faster, Drae.','Harry 就是比較快啊，Drae。','Harry','Draco','Et tu, Windsor?','連妳也這樣，溫莎？']]),
s('Draco','Hermione','a library book','圖書館的書',['library','cafe'],[['Hermione','You’ve had that book for three weeks.','那本書你借了三個禮拜。'],['Draco','I’m reading it slowly. It’s called enjoyment.','我在慢慢讀。這叫享受。'],['Hermione','There’s a list of people waiting.','後面還有一排人在等。'],['Draco','Is your name on it?','名單上有妳嗎？'],['Hermione','…It might be first.','……可能是第一個。']],
 [['You could read it together.','你們可以一起看啊。','Hermione','Hermione','I read faster than he does. But all right.','我看得比他快。不過好吧。'],['Give him one more week.','再給他一個禮拜嘛。','Draco','Draco','A reasonable woman. At last.','終於有個講道理的人。']]),
s('Eddie','Freddy','the accounts','帳目',['cafe','cinema'],[['Eddie','Why is there a line here that just says “swans”?','為什麼這裡有一行只寫了「天鵝」？'],['Freddy','It’s an investment.','那是一項投資。'],['Eddie','How many swans, Freddy?','幾隻天鵝，Freddy？'],['Freddy','Define “how many”.','你先定義一下「幾隻」。']],
 [['Tell him the number, Freddy.','跟他說幾隻吧，Freddy。','Eddie','Freddy','Eleven. But one of them is mostly decorative.','十一隻。不過有一隻主要是裝飾用。'],['Swans are very elegant.','天鵝很優雅啊。','Freddy','Freddy','Thank you! Somebody has vision.','謝謝！總算有人有眼光。']]),
s('Eddie','Susie','a contract','合約',['library','cafe'],[['Susie','Page nine. Read it out loud.','第九頁，唸出來。'],['Eddie','“The buyer accepts all noises.” All noises?','「買方接受所有噪音。」所有噪音？'],['Susie','That’s why we read page nine.','所以我們才要讀第九頁。']],
 [['What kind of noises?','什麼樣的噪音？','Susie','Susie','Good question. Nobody sells a quiet house like that.','問得好。安靜的房子不會這樣賣。'],['Maybe it’s haunted.','也許是鬧鬼。','Eddie','Eddie','I’d prefer a ghost. Ghosts don’t send invoices.','我寧願是鬼，鬼不會寄帳單。']]),
s('Freddy','Susie','a surprise party','驚喜派對',['boutique','food'],[['Freddy','It’s a surprise party. For everyone.','這是驚喜派對，給每個人的。'],['Susie','Who’s coming?','誰會來？'],['Freddy','That’s the surprise.','這就是驚喜所在。'],['Susie','You haven’t invited anybody, have you?','你誰都沒邀，對吧？']],
 [['I’ll help with the invitations.','我來幫忙寫邀請函。','Freddy','Freddy','Darling! You’re head of paper.','親愛的！妳就是紙類總監。'],['Start with a list, Freddy.','先列名單，Freddy。','Susie','Susie','Listen to her. She’s learning from me.','聽她的，她有學到我的精髓。']]),
s('Luke','Annabeth','an old photo','舊照片',['pier','records'],[['Annabeth','Is that us? I look so serious.','這是我們嗎？我看起來好嚴肅。'],['Luke','You were seven. You’d just drawn a better door.','妳那時七歲，剛畫好一扇更棒的門。'],['Annabeth','It WAS a better door.','那扇門真的比較棒。']],
 [['Can I see the door?','我可以看那扇門嗎？','Annabeth','Annabeth','I still have the drawing. Obviously.','圖我還留著，當然。'],['You two look happy there.','你們在照片裡看起來很開心。','Luke','Luke','Yeah. We were, champ.','嗯，那時候很開心，小傢伙。']]),
s('Luke','Eddie','travel plans','旅行計畫',['airport','library'],[['Eddie','You packed one bag for a whole month?','你一整個月只帶一個包？'],['Luke','You packed four for a weekend.','你一個週末帶了四個。'],['Eddie','One of them is only for the hats.','其中一個只是裝帽子。']],
 [['One bag is easier to carry.','一個包比較好拿。','Luke','Luke','And you never lose it.','而且不會弄丟。'],['A good hat needs its own bag.','好帽子值得自己的箱子。','Eddie','Eddie','Finally, a civilised opinion.','終於聽到一句文明的話。']]),
s('Harry','Hermione','an exam','考試',['library','cafe'],[['Hermione','Close the book. What’s the answer?','把書闔上。答案是什麼？'],['Harry','I knew it when it was open.','打開的時候我知道。'],['Hermione','That’s called reading, Harry.','那叫做閱讀，Harry。']],
 [['Ask him one he knows.','問他一題會的。','Harry','Harry','Yes! Ask me about owls.','對！問我貓頭鷹的。'],['Try saying it in your own words.','試著用自己的話說。','Hermione','Hermione','Exactly. That’s how it stays in.','沒錯，這樣才記得住。']]),
s('Ron','Draco','biscuits','餅乾',['food','cafe'],[['Ron','You can’t eat a biscuit with a fork.','沒有人用叉子吃餅乾。'],['Draco','I just did.','我剛剛就吃了。'],['Ron','That should be against the law.','這應該要違法。'],['Draco','Then call a lawyer. We know one.','那去找律師啊，我們認識一個。']],
 [['Forks are for cake, Drae.','叉子是吃蛋糕用的，Drae。','Ron','Ron','HA. Case closed.','哈。結案。'],['At least there are no crumbs.','至少不會掉屑屑。','Draco','Draco','Precisely. Clean hands, clean mind.','正是。手乾淨，心也乾淨。']]),
s('Percy','Ron','the last slice','最後一片披薩',['food','cinema'],[['Percy','Rock, paper, scissors for the last slice?','最後一片，猜拳決定？'],['Ron','I always lose at that.','我每次都輸。'],['Percy','Great. Let’s play.','太好了，來吧。']],
 [['Cut it in half!','切一半啦！','Ron','Ron','A hero. An actual hero.','英雄，真正的英雄。'],['Best of three!','三戰兩勝！','Percy','Percy','You heard her. No hiding.','聽到沒，別想躲。']]),
s('Annabeth','Susie','a good argument','怎麼把道理講清楚',['park','cafe'],[['Annabeth','I start with the strongest point.','我會先講最有力的論點。'],['Susie','I save it for last.','我會留到最後。'],['Annabeth','What if they stop listening?','要是他們不聽了呢？'],['Susie','Darling, nobody stops listening to me.','親愛的，沒有人敢不聽我說話。']],
 [['Start strong and end strong.','開頭和結尾都要強。','Annabeth','Annabeth','And put the weak one in the middle. Nice.','弱的放中間，不錯。'],['I’d listen to Susie.','我會聽 Susie 的。','Susie','Susie','Smart girl.','聰明的女孩。']]),
s('Freddy','Percy','a boat','一艘船',['pier','bay'],[['Freddy','It’s a splendid boat. It only needs a floor.','這艘船棒極了，只差船底。'],['Percy','Dude. That’s the main part.','老兄，那是最重要的部分。'],['Freddy','Is it? Nobody told me.','是嗎？沒人跟我說。']],
 [['Don’t put it in the water yet.','先別放進水裡。','Percy','Percy','Yes. Listen to her. Please.','對，拜託聽她的。'],['It could be a very nice flowerpot.','可以當很漂亮的花盆。','Freddy','Freddy','A floating garden! No? A standing one, then.','漂浮花園！不行？那就放地上吧。']])
];
/* ---- evenings together: two or three pairs a day, the same for everyone who asks ---- */
const cache={};
export function meetups(d){if(cache[d])return cache[d];const out=[],busy=new Set();for(const x of [...SCENES].map((x,i)=>[dice('pair',d,i),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])){if(busy.has(x.a)||busy.has(x.b))continue;busy.add(x.a);busy.add(x.b);out.push({s:x,place:x.at[Math.floor(dice('at',d,x.a,x.b)*x.at.length)],from:18+out.length%2,until:20+out.length%2});if(out.length===3)break;}const k=Object.keys(cache);if(k.length>40)delete cache[k[0]];return cache[d]=out;}
export function together(n,m){const h=m%1440/60;return meetups(day(m)).find(x=>(x.s.a===n||x.s.b===n)&&h>=x.from&&h<x.until)||null;}
export const pair=(a,b)=>[a,b].sort().join('|');
/* ---- remembering. {x} is the thing they shared. ---- */
export const RECALL={
Draco:['I haven’t forgotten {x}, you know. Not that I keep a list. …It’s alphabetical.','我沒忘記{x}。不是說我有列清單。……是照字母排的。'],
Percy:['Dude, I still think about {x}. Best thing all week.','我到現在還會想到{x}，那是那週最棒的事。'],
Luke:['I still smile about {x}. Thanks for that, sweetheart.','想到{x}我還是會笑。謝謝妳，親愛的。'],
Harry:['I was just thinking about {x}. That was a good day.','我剛剛才想到{x}。那天很開心。'],
Ron:['Remember {x}? I told everyone. Twice.','記得{x}嗎？我跟大家都講了，講了兩遍。'],
Hermione:['I wrote about {x} in my diary. In pen.','我把{x}寫進日記了，用鋼筆寫的。'],
Annabeth:['For the record, {x} meant a lot.','我要正式說，{x}對我很重要。'],
Eddie:['I often think of {x}. You’re very kind, Chloe.','我常想起{x}。妳人真好，Chloe。'],
Freddy:['Darling, {x}! I’ve told it so often it has a second act.','親愛的，說到{x}！我講了太多遍，現在都有第二幕了。'],
Susie:['I remember {x}. I remember everything, but that one I like.','我記得{x}。我什麼都記得，但這件我喜歡。']};
export const LET_DOWN=['You said you’d come {x}, and I waited. Never mind. Tell me next time, all right?','妳說會來{x}，我等了一下。沒關係，下次跟我說一聲，好嗎？'];
export const TRUST=[['Still finding out','還在認識妳'],['Believes you','相信妳說的話'],['Counts on you','有事會想到妳'],['Trusts you with anything','什麼都能交給妳']],FUN=[['A bit shy together','在一起還有點拘謹'],['Easy company','相處很自在'],['Always laughing','在一起總是在笑'],['Endless stories','聊不完的故事']];
export const step=v=>v>=12?3:v>=6?2:v>=2?1:0;
