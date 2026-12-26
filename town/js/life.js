// The island day: a clock, where everyone is at each hour, and the messages friends send. All written for this island.
/* ---- clock ----
   Story time runs only while the game is open: one minute a second. Real time follows the zone the island is set to.
   Both are kept as whole minutes from the start of a Monday, so a day number and a weekday can be read from either. */
const DAY=1440;
export const WEEK=[['Monday','星期一'],['Tuesday','星期二'],['Wednesday','星期三'],['Thursday','星期四'],['Friday','星期五'],['Saturday','星期六'],['Sunday','星期日']];
export const day=m=>Math.floor(m/DAY),hour=m=>(m%DAY)/60,weekday=m=>day(m)%7,weekend=m=>weekday(m)>4;
export const two=n=>String(n).padStart(2,'0'),clock=m=>`${Math.floor(hour(m))}:${two(Math.floor(m%60))}`;
/* ---- places a friend can be ---- */
export const WHERE={street:['in the street','在街上'],park:['by the fountain','在噴水池邊'],beach:['on the beach','在沙灘'],pier:['on the pier','在碼頭'],home:['at home','在家'],bed:['asleep','在睡覺'],
 cafe:['at the Copper Kettle','在銅壺咖啡廳'],food:['on Food Street','在美食街'],library:['in the Ivy Library','在常春藤圖書館'],records:['at the record shop','在唱片行'],cinema:['at the Picture House','在電影院'],boutique:['at Willow & Thread','在服飾店'],airport:['at the airport','在機場'],school:['at Asterwick Academy','在 Asterwick 學院'],market:['at Appleby’s, buying groceries','在 Appleby’s 雜貨店買菜'],station:['at the station','在火車站'],clinic:['at the surgery','在診所'],bay:['in Gull Bay','在海鷗灣']};
export const INDOOR=['cafe','food','library','records','cinema','boutique','airport','school','market','station','bay'];
/* Each entry is the hour something starts, then the place. The first line is for weekdays, the second for weekends. */
const PLAN={
 Draco:['0bed 7home 8street 9school 12food 13school 16library 18street 20cinema 23bed','0bed 9home 10street 11boutique 13cafe 15street 17library 20street 22bed'],
 Percy:['0bed 8street 9school 12food 13school 16beach 19street 20records 22bed','0bed 9beach 12food 14bay 18records 19beach 22bed'],
 Luke:['0bed 6pier 8cafe 10airport 13street 16records 18pier 20street 23bed','0bed 7pier 9station 10bay 14records 16airport 18street 20cafe 21pier 23bed'],
 Harry:['0bed 8street 9school 12food 13school 16street 18cafe 20cinema 22bed','0bed 9street 10market 12park 13food 15cinema 18street 20cafe 22bed'],
 Ron:['0bed 8food 9school 12food 13school 16street 17market 18food 20cinema 22bed','0bed 10cafe 11street 13food 15park 18food 20street 22bed'],
 Hermione:['0bed 7cafe 8street 9school 12library 13school 16library 19street 21bed','0bed 8library 11street 13cafe 14library 18street 21bed'],
 Annabeth:['0bed 7park 8street 9school 12park 13school 16library 18street 20records 22bed','0bed 8pier 10bay 13street 14library 17street 20cafe 22bed'],
 Eddie:['0bed 6street 8cafe 11market 13food 14airport 17street 20library 22bed','0bed 8street 10cafe 12street 16library 18street 21bed'],
 Freddy:['0bed 10street 12cafe 14boutique 16street 18records 20cinema 23street','0bed 11street 13food 15boutique 17street 20cinema 23street'],
 Susie:['0bed 6park 7street 9cafe 11library 13cafe 15street 18food 19street 22bed','0bed 8street 11cafe 13market 15street 16boutique 18street 21bed']
};
const parsed=Object.fromEntries(Object.entries(PLAN).map(([n,l])=>[n,l.map(s=>s.split(' ').map(x=>{const [,h,p]=x.match(/^(\d+)(.+)$/);return [+h,p];}))]));
export const NAMES10=Object.keys(PLAN);
/* What a friend is doing at a moment: {place, from, until}, hours of that day. */
// Weekends, and school holidays once the calendar says when they are.
let off=weekend;export const setOff=f=>{off=f;};
let dates=()=>null;export const setDates=f=>{dates=f;}; // evenings arranged with another friend
export function plan(n,m){const l=parsed[n][off(m)?1:0],h=hour(m);let i=l.length-1;while(i>0&&l[i][0]>h)i--;const own={place:l[i][1],from:l[i][0],until:l[i+1]?.[0]??24},w=own.place==='bed'?null:dates(n,m);return w?{place:w.place,from:w.from,until:w.until}:own;}
export const today=(n,m)=>parsed[n][off(m)?1:0];
/* ---- messages ----
   inv: an invitation, {p} becomes the place. yes/no: the reply. here: answer to "Where are you?". late: they were asleep.
   come: they agree to come and find you. busy: they can't. chat: small conversations, each [message, [your line, their answer]...]. */
export const TEXTS={
Draco:{inv:['I’m {p}. There’s an empty seat. I’m merely mentioning it.','我{p}。旁邊有空位，我只是提一下。'],yes:['Good. Don’t run. You’ll arrive looking like Ron.','很好。別用跑的，妳到的時候會像 Ron。'],no:['Fine. I had no expectations. Some other time, Lottie.','好吧，我本來就沒期待。改天吧，Lottie。'],here:['I’m {p}, if you must know.','妳非知道不可的話，我{p}。'],late:['It was the middle of the night, Windsor. Normal people sleep.','那是半夜，溫莎。正常人在睡覺。'],come:['Stay where you are. I’ll come to you.','待在原地，我過去找妳。'],busy:['Not now. I’m occupied until {t}.','現在不行，我到 {t} 都有事。'],
 chat:[[['Did you take my umbrella? The black one.','妳拿走我的傘了嗎？黑色那把。'],[['They’re all black, Drae.','你的傘全是黑的，Drae。'],['This one has better posture. Return it when it stops raining.','這把站得比較挺。雨停了再還我。']],[['Yes. Sorry! I’ll bring it back.','對，抱歉！我會拿去還。'],['Keep it. I have five.','留著吧，我有五把。']]],
  [['Settle something. Is a biscuit still a biscuit once it’s been dunked?','幫我評評理。餅乾泡過茶還算餅乾嗎？'],[['Of course it is.','當然算。'],['Thank you. Tell Ron he owes me an apology.','謝謝。去跟 Ron 說他欠我一個道歉。']],[['It depends how long.','看泡多久。'],['A lawyer’s answer. Susie’s been talking to you.','律師的答案。Susie 跟妳聊過了吧。']]]]},
Percy:{inv:['princess!! i’m {p}. get over here before the snacks run out','公主！！我{p}。零食被吃完之前快過來'],yes:['YESSS. saving you a spot','太好了！！我幫妳留位子'],no:['aw okay. next time tho!','喔好吧。下次一定喔！'],here:['{p}! come say hi','我{p}！來找我打招呼'],late:['sorry!! i was SO asleep. what’s up?','抱歉！！我睡超死。怎麼了？'],come:['omw! don’t move','馬上過去！別動'],busy:['can’t till {t}, sorry princess. annabeth is watching me','到 {t} 才有空，抱歉公主。Annabeth 在盯著我'],
 chat:[[['quick question. how long can you leave a sandwich in a backpack','快問，三明治可以在背包裡放多久'],[['A few hours, at most.','最多幾個小時。'],['ok so not since thursday. got it','好，所以不是從星期四開始。懂了']],[['Percy. What have you done?','Percy，你做了什麼？'],['nothing! it’s more what the sandwich is doing','沒什麼！重點是三明治正在做什麼']]],
  [['the ocean’s super calm today. it’s kinda suspicious','今天海超平靜，有點可疑'],[['Maybe it’s just resting.','也許它只是在休息。'],['i like that. i’m gonna tell it you said so','我喜歡這個說法，我去跟它說是妳講的']],[['Did you do something to it?','是不是你對它做了什麼？'],['why does everyone ask me that','為什麼大家都這樣問我']]]]},
Luke:{inv:['I’m {p}. No plans, just quiet. Come by if you want, sweetheart.','我{p}。沒什麼計畫，就是安靜。想來就來，親愛的。'],yes:['Take your time. I’m not going anywhere.','慢慢來，我哪都不去。'],no:['That’s okay. Get some rest, all right?','沒關係。好好休息，好嗎？'],here:['{p}. Everything okay?','我{p}。還好嗎？'],late:['Just saw this. Next time, call. I’ll wake up.','剛看到。下次用打的，我會醒。'],come:['Sit tight. I’m on my way.','在那裡等我，我過去。'],busy:['I’m tied up till {t}. Save me a seat after?','我忙到 {t}。之後幫我留個位子？'],
 chat:[[['Did you eat today? A real meal. Coffee doesn’t count.','今天吃飯了嗎？正餐，咖啡不算。'],[['Yes, I did. Promise.','吃了，我保證。'],['Good. I’m proud of you.','很好，我以妳為榮。']],[['Does cake count?','蛋糕算嗎？'],['No. …What kind of cake?','不算。……什麼蛋糕？']]],
  [['There’s a good sunset coming. Thought you’d want to know.','等等夕陽會很美，想說跟妳講一聲。'],[['Thanks for telling me!','謝謝你告訴我！'],['Best view’s from the end of the pier.','碼頭盡頭看最漂亮。']],[['Take a picture for me?','幫我拍一張？'],['Did. It’s mostly my thumb.','拍了，大部分是我的拇指。']]]]},
Harry:{inv:['Hi Cleo, I’m {p}. Fancy joining? No pressure.','嗨 Cleo，我{p}。要一起嗎？不勉強。'],yes:['Brilliant. See you in a bit!','太好了，等等見！'],no:['No worries at all. Another day.','完全沒關係，改天。'],here:['{p}. Why, what’s happened?','我{p}。怎麼了，出什麼事？'],late:['Sorry, only just woke up. Are you all right?','抱歉，剛睡醒。妳還好嗎？'],come:['Course I will. Two minutes.','當然好，兩分鐘。'],busy:['I can’t get away until {t}. Sorry, Cleo.','我到 {t} 才走得開。抱歉，Cleo。'],
 chat:[[['Is it normal for an owl to steal toast?','貓頭鷹偷吐司，這正常嗎？'],[['Was it good toast?','是好吃的吐司嗎？'],['It was MY toast.','那是「我的」吐司。']],[['She’s sending you a message.','她在傳達訊息。'],['Yeah. The message is “buy more bread”.','對，訊息是「多買點麵包」。']]],
  [['Ron and Draco are arguing about biscuits again. Send help.','Ron 和 Draco 又在為餅乾吵架了，快來救我。'],[['Whose side are you on?','你站哪邊？'],['The side near the door.','靠門的那邊。']],[['Eat the evidence.','把證據吃掉。'],['That’s… actually brilliant.','這……其實很聰明。']]]]},
Ron:{inv:['CLEO. I’m {p} and I’ve ordered too much. Help.','CLEO，我{p}，而且我點太多了。救命。'],yes:['You’re a lifesaver. Hurry, I’m weak.','妳是我的救命恩人。快點，我撐不住。'],no:['Fair enough. I’ll just have to be brave.','好吧，我只好勇敢一點。'],here:['{p}. Obviously.','我{p}。當然啊。'],late:['I was asleep! I was having a dream about pie!','我在睡覺！我正夢到派！'],come:['Coming! Is there food where you are?','來了！妳那邊有吃的嗎？'],busy:['Can’t, not till {t}. It’s a tragedy.','不行，要到 {t}。真是悲劇。'],
 chat:[[['How do you tell someone their cooking is awful but nicely?','要怎麼委婉地告訴別人，他煮的東西很難吃？'],[['“It’s very… original.”','「這很……有創意。」'],['Used it. Got a second helping.','用了，結果又被盛了一碗。']],[['Whose cooking?','誰煮的？'],['Mine. I was asking for Hermione.','我煮的。我是幫 Hermione 問的。']]],
  [['I beat Harry at chess! Well. He fell asleep. It counts.','我下棋贏 Harry 了！嗯，他睡著了。這樣算。'],[['Congratulations, champion!','恭喜，冠軍！'],['I’d like that in writing, please.','麻煩幫我寫成書面證明。']],[['That doesn’t count, Ron.','那不算，Ron。'],['It does if you don’t tell him.','妳不告訴他就算。']]]]},
Hermione:{inv:['Hello, Cleo! I’m {p} until {t}. Would you like to join me?','哈囉 Cleo！我{p}，會待到 {t}。要一起來嗎？'],yes:['Lovely. Bring a pencil. Actually, I’ve got spares.','太好了。帶支鉛筆。算了，我有多的。'],no:['Of course, don’t worry. I’ll share my notes.','當然，別擔心。我再跟妳分享筆記。'],here:['I’m {p}. Is it urgent?','我{p}。急事嗎？'],late:['I’ve just read this. You should have been asleep too, you know!','我剛看到。妳那時候也該睡了，知道嗎！'],come:['I’ll be right there. Where shall we start?','我馬上到。我們從哪裡開始？'],busy:['I’m afraid I’m busy until {t}. Could it wait?','我恐怕要忙到 {t}。可以等等嗎？'],
 chat:[[['Would you say “fewer books” or “less books”?','妳會說 fewer books 還是 less books？'],[['Fewer. You can count books.','Fewer，書可以數。'],['Exactly! There’s a sign in the shop. I’ve had to walk away from it.','沒錯！店裡有張告示寫錯了，我只好走開。']],[['Less books?','Less books？'],['It’s “fewer”, because books are countable. Everybody mixes them up!','是 fewer，因為書可數。大家都會搞混！']]],
  [['I’ve made a revision timetable. It has colours.','我做了一張複習計畫表，有分顏色。'],[['Can I have a copy?','可以給我一份嗎？'],['I’d already made yours. It’s got strawberries on it.','妳的我早就做好了，上面有草莓。']],[['Does it have breaks?','有休息時間嗎？'],['…It does now.','……現在有了。']]]]},
Annabeth:{inv:['I’m {p}. I need a second opinion on something. You in?','我{p}。有件事想聽聽第二個人的意見，來嗎？'],yes:['Good. I’ll explain when you get here.','好，妳到了我再說明。'],no:['Got it. I’ll work around it.','了解，我再調整。'],here:['{p}. What’s the situation?','我{p}。什麼狀況？'],late:['I was asleep. Summarize it for me.','我在睡覺，幫我摘要一下。'],come:['Stay there. I know a faster route.','待著，我知道更快的路。'],busy:['Not before {t}. I made a plan and I’m sticking to it.','{t} 之前不行，我有計畫，要照著走。'],
 chat:[[['Percy says he “fixed” the map. There’s a drawing of a shark on it.','Percy 說他「修好」地圖了。上面多了一隻鯊魚。'],[['Is the shark to scale?','鯊魚有照比例嗎？'],['It’s bigger than the airport.','比機場還大。']],[['It’s useful information.','這是有用的資訊。'],['You two deserve each other.','你們兩個真的很配當朋友。']]],
  [['Three rules for a good plan. What’s your first one?','好計畫的三條規則，妳的第一條是什麼？'],[['Know what you want.','知道自己要什麼。'],['Solid. Mine’s “know where the exits are”.','很實在。我的是「知道出口在哪」。']],[['Bring snacks.','帶零食。'],['That’s Percy’s. All three of his, actually.','那是 Percy 的。其實他三條都是這個。']]]]},
Eddie:{inv:['Good day, Chloe. I’m {p}, and it’s blissfully quiet. You’d be most welcome.','日安，Chloe。我{p}，這裡安靜得令人感動。非常歡迎妳來。'],yes:['Splendid. I’ll ask for a second cup.','好極了，我請他們多拿一個杯子。'],no:['Quite understood. No explanation needed.','完全理解，不必解釋。'],here:['{p}. Is this about my brother?','我{p}。是跟我哥有關嗎？'],late:['Forgive me, I was asleep. It’s a recent hobby.','抱歉，我在睡覺。這是我最近的新嗜好。'],come:['Certainly. Give me a few moments.','當然，給我一點時間。'],busy:['I’m committed until {t}, I’m afraid.','恐怕我到 {t} 都有安排。'],
 chat:[[['Has Freddy mentioned a boat to you? Think carefully.','Freddy 有跟妳提過一艘船嗎？想清楚。'],[['What boat?','什麼船？'],['Good. Let’s keep it that way.','很好，就保持這樣。']],[['He said it was a surprise.','他說那是驚喜。'],['It is. The invoice certainly was.','確實是。帳單尤其驚喜。']]],
  [['A small victory: I finished a cup of coffee while it was still hot.','一個小小的勝利：我趁熱喝完了一杯咖啡。'],[['Congratulations!','恭喜！'],['Thank you. I may have it framed.','謝謝，我可能會把它裱框。']],[['How did you manage that?','你怎麼辦到的？'],['I turned my phone off. Do try it.','我把手機關了，妳也試試。']]]]},
Freddy:{inv:['Darling!! I’m {p} and it’s FABULOUS. Come at once!','親愛的！！我{p}，這裡太棒了。立刻過來！'],yes:['Marvellous! I shall act surprised!','太棒了！我會假裝很驚喜！'],no:['Heartbroken. Devastated. Same time tomorrow?','心碎。崩潰。明天同一時間？'],here:['{p}, darling! If Eddie asks, I’m not.','我{p}，親愛的！Eddie 問的話，我不在。'],late:['Darling, I was asleep! I had a brilliant idea and it’s gone!','親愛的，我在睡！我想到一個絕妙點子，現在忘了！'],come:['Don’t move a muscle! I’m practically there!','一動也別動！我幾乎到了！'],busy:['Tied up until {t}, darling. Not literally. This time.','我忙到 {t}，親愛的。不是真的被綁，這次不是。'],
 chat:[[['Hypothetically, how many jukeboxes is too many?','假設性問題，幾台點唱機算太多？'],[['Two.','兩台。'],['Ah. And hypothetically, how does one un-buy one?','啊。那假設，要怎麼把它變成沒買過？']],[['Ask Eddie.','問 Eddie。'],['Darling, that’s the one thing we mustn’t do.','親愛的，這是我們唯一不能做的事。']]],
  [['I’ve started a business selling umbrellas in the desert. Thoughts?','我開始做在沙漠賣雨傘的生意，妳覺得呢？'],[['It doesn’t rain there, Freddy.','那裡不下雨啊，Freddy。'],['EXACTLY. They’ll last for ever.','沒錯！所以傘永遠不會壞。']],[['They’d work as sunshades.','可以當遮陽傘。'],['Good Lord. It’s a real business.','天啊，這變成真的生意了。']]]]},
Susie:{inv:['I’m {p} till {t}. Come and keep me company, darling.','我{p}，到 {t}。來陪陪我，親愛的。'],yes:['Good. See you there.','很好，到時候見。'],no:['That’s fine. Honest answers save time.','沒事，誠實的回答省時間。'],here:['{p}. Short version?','我{p}。說重點？'],late:['I was asleep. Is anyone in trouble? No? Good.','我在睡覺。有人出事嗎？沒有？那就好。'],come:['On my way. Don’t sign anything.','路上了，什麼都別簽。'],busy:['Back to back till {t}. After that, I’m yours.','行程滿到 {t}，之後都是妳的。'],
 chat:[[['Free advice: always read the last page first.','免費建議：永遠先讀最後一頁。'],[['Of a contract?','合約嗎？'],['Contracts. Not crime novels. I learned that the hard way.','合約，不是推理小說。我是吃過虧才學到的。']],[['Why the last page?','為什麼是最後一頁？'],['That’s where people hide the bill.','因為大家把帳單藏在那裡。']]],
  [['Somebody just told me “trust me” three times in one minute.','剛剛有人一分鐘內跟我說了三次「相信我」。'],[['Was it Freddy?','是 Freddy 嗎？'],['I couldn’t possibly comment.','我不便評論。']],[['So you didn’t.','所以妳沒信。'],['Now you’re learning, darling.','妳開始學到東西了，親愛的。']]]]}
};
export const fill=([en,zh],n,m)=>{const p=plan(n,m),w=WHERE[p.place],t=`${p.until%24}:00`,first=en.startsWith('{p}');let a=en.replaceAll('{p}',w[0]).replaceAll('{t}',t);if(first)a=a[0].toUpperCase()+a.slice(1);return [n==='Percy'&&first?a.toLowerCase():a,zh.replaceAll('{p}',w[1]).replaceAll('{t}',t)];};
/* The same invitation and thanks, worded for the places where the usual words would be untrue. Each is [places, line]. */
export const ELSEWHERE={
 Ron:{inv:[['market'],['CLEO. I’m {p} and I’ve lost Mum’s list. Help.','CLEO，我{p}，而且我把媽的清單弄丟了。救命。']]},
 Eddie:{inv:[['market','food','airport'],['Good day, Chloe. I’m {p}, and it’s anything but quiet. Do come and rescue me.','日安，Chloe。我{p}，這裡一點都不安靜。請來救我。']],
  yes:[['market','airport','library','records','cinema'],['Splendid. I shall look forward to it.','好極了，我很期待。']]}};
const worded=(n,k,place)=>ELSEWHERE[n]?.[k]?.[0].includes(place)?ELSEWHERE[n][k][1]:TEXTS[n][k];
export const yesAt=(n,place)=>worded(n,'yes',place);
export const invite=(n,m)=>fill(worded(n,'inv',plan(n,m).place),n,m);
/* Small conversations that belong to a part of the day: [from, until]. */
const HOURS={Luke:{1:[15,19]}};
const fits=(n,c,at)=>{const h=HOURS[n]?.[c],t=hour(at);return !h||t>=h[0]&&t<h[1];};
export const otherChat=(n,c,at)=>{const l=TEXTS[n].chat.length;for(let k=1;k<l;k++){const o=(c+k)%l;if(fits(n,o,at))return o;}return c;};
/* A steady little dice, so the same hour always brings the same message. */
export const dice=(...k)=>{let h=2166136261;for(const c of k.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}h^=h>>>13;h=Math.imul(h,0x5bd1e995);return ((h^h>>>15)>>>0)/4294967296;};
/* The message, if any, that arrives during one hour (counted from minute 0). */
export function arriving(h){const m=h*60,hr=h%24;if(hr<8||hr>21||dice('mail',h)>.46)return null;
 const awake=NAMES10.filter(n=>!['bed','home'].includes(plan(n,m).place)),n=awake[Math.floor(dice('who',h)*awake.length)],p=plan(n,m);if(!n)return null;
 const at=m+Math.floor(dice('min',h)*24)+2;
 if(INDOOR.includes(p.place)&&p.place!=='school'&&p.until-hr>=2&&dice('kind',h)<.6){const [en,zh]=invite(n,m);return {id:'inv'+h,n,at,en,zh,ask:'inv',place:p.place,until:h-hr+p.until};}
 let c=Math.floor(dice('chat',h)*TEXTS[n].chat.length);if(!fits(n,c,at))c=otherChat(n,c,at);const [[en,zh]]=TEXTS[n].chat[c];return {id:'chat'+h,n,at,en,zh,ask:'chat',c};}
