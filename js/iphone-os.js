// Chloe's iPhone 16 Simulator for English Island
// 100% local-first: integrates all 23 island characters, existing Messages/Contacts/Groups,
// Instagram, Threads & X, Phone dialer, Gmail, Netflix (Movies + TV Series), YouTube,
// 5 legal Public Domain / CC BY-SA 4.0 MP3 Music tracks, Island Maps, and Camera & Photos.
import {liveStories,ownFeed,eventFeed,commentsFor,phoneNotifications,renderComposer,renderPhoneSettings,PRIVATE_ACCOUNTS,DAILY_PHOTO_ASSETS,socialPicture,gatheringArt,storyGroups,socialImageURL} from './phone-social.js?v=20261217-rc5.4b';
import { getEpisodeCover } from './episode-covers.js?v=20261215-audio1';
import { MUSIC_TRACKS } from './music-tracks.js?v=20261217-voice2';
import { musicState, controlsHTML } from './music-player.js?v=20261217-voice2';

const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const IG_PROFILES = {
  Draco: { handle: 'draco.malfoy', bio: 'Vinyl, astronomy charts & decent Earl Grey. Do not ask Freddy about finance.', followers: '2.4k', story: 'Someone put milk in the teapot at Copper Kettle. Civilisation is declining.', storyZh: '有人在銅壺咖啡廳把牛奶直接倒進茶壺裡。文明正在倒退。', img: './assets/rooms/friends/draco-manor.webp' },
  Harry: { handle: 'harry.potter', bio: 'Film nights, quiet coffee & keeping everyone out of trouble.', followers: '4.1k', story: 'Popcorn ready at Hearth Cottage. Anyone up for a late movie?', storyZh: '壁爐小屋爆米花準備好了。有人想看晚場電影嗎？', img: './assets/rooms/friends/harry-cottage.webp' },
  Ron: { handle: 'ron.weasley', bio: 'Wizard chess champion (self-declared). Always hungry.', followers: '3.2k', story: 'Accidentally bought twelve jars of marmalade. Open to offers.', storyZh: '不小心買了十二罐橘子果醬。歡迎出價收購。', img: './assets/rooms/friends/ron-cottage.webp' },
  Hermione: { handle: 'hermione.g', bio: 'Books, annotated margins, evidence before assumptions.', followers: '3.9k', story: 'Reading club notes are ready. Please mind your semicolons.', storyZh: '讀書會筆記好了。請注意大家的分號用法。', img: './assets/rooms/friends/hermione-study.webp' },
  Percy: { handle: 'percy.tide', bio: 'Ocean air, blue snacks & surviving Annabeth’s architecture lectures.', followers: '4.8k', story: 'Waves are unreal at Sunset Cove today. Bringing blue cookies!', storyZh: '今天日落灣的浪超讚。我帶了藍色餅乾！', img: './assets/rooms/friends/percy-terrace.webp' },
  Annabeth: { handle: 'annabeth.arch', bio: 'Architecture, blueprints & making sure Percy reads the map.', followers: '3.6k', story: 'Finished sketching the conservatory glass dome. Symmetry matters.', storyZh: '剛畫完溫室玻璃穹頂草圖。對稱很重要。', img: './assets/rooms/friends/annabeth-loft.webp' },
  Luke: { handle: 'luke.travels', bio: 'Maps, midnight tea & stories from the road.', followers: '2.7k', story: 'Found an old postcard from Brighton Pier. Coffee later, sweetheart?', storyZh: '翻到一張布萊頓碼頭的舊明信片。晚點喝杯咖啡嗎？', img: './assets/rooms/friends/luke-map-room.webp' },
  Eddie: { handle: 'eddie.halstead', bio: 'Halstead Estate. Trying to keep my brother away from contracts.', followers: '5.1k', story: 'Another morning, another mystery invoice signed by Freddy.', storyZh: '又一個早晨，又一張 Freddy 簽名的神秘發票。', img: './assets/rooms/friends/eddie-dining.webp' },
  Freddy: { handle: 'freddy.disaster', bio: 'Visionary entrepreneur · Duke-adjacent · 100% legitimate schemes.', followers: '6.3k', story: 'Quick poll: if you accidentally lease a garden shed as an embassy, is that taxable?', storyZh: '快速投票：不小心把花園工具間租成大使館要繳稅嗎？', img: './assets/rooms/friends/freddy-chaos-study.webp' },
  Susie: { handle: 'susie.glass', bio: 'Negotiation, strong espresso & reading the fine print.', followers: '4.9k', story: 'Rule #1: never sign anything before reading the clause after "unless".', storyZh: '第一條規則：沒看清楚「unless」後面的條款前，絕不簽字。', img: './assets/rooms/friends/susie-law-shelf.webp' },
  Theodore: { handle: 'theo.archive', bio: 'Rare manuscripts, rain on glass, quiet evenings.', followers: '1.9k', story: 'Found an uncatalogued margin note in the Reading Room.', storyZh: '在閱覽室發現一段未編目的頁邊批註。', img: './assets/rooms/friends/theodore-archive.webp' },
  Cassian: { handle: 'cassian.gold', bio: 'Warm light, antique editions & keeping an eye on Theo.', followers: '2.1k', story: 'Golden hour hits the archive shelves at 16:30 sharp.', storyZh: '下午四點半整，金色陽光會準時灑在檔案室書架上。', img: './assets/rooms/friends/cassian-study.webp' },
  Adrian: { handle: 'adrian.amber', bio: 'Field sketches, pressed leaves & lemon balm tea.', followers: '2.3k', story: 'Sketched a rare coastal fern by the harbour path today.', storyZh: '今天在港邊小徑速寫了一株稀有的海岸蕨類。', img: './assets/rooms/friends/adrian-journal-desk.webp' },
  Lucian: { handle: 'lucian.midnight', bio: 'Cello after dark, mythology & obsidian collections.', followers: '2.5k', story: 'Moonlight on the sill. Bach Cello Suite No. 1 on repeat.', storyZh: '月光落在窗臺。單曲循環巴哈第一號大提琴組曲。', img: './assets/rooms/friends/lucian-midnight.webp' },
  Clarisse: { handle: 'clarisse.lodge', bio: 'Morning runs, sparring & zero excuses.', followers: '2.8k', story: 'Five miles along the beach before 8 a.m. Don’t skip practice.', storyZh: '早上八點前跑完海灘五英里。別翹掉練習。', img: './assets/rooms/friends/clarisse-private-den.webp' },
  Jason: { handle: 'jason.sky', bio: 'Roman history, open skies & looking out for my sister.', followers: '3.0k', story: 'Clear skies over the pavilion. Grab lunch later, Chloe?', storyZh: '天空亭今天萬里無雲。晚點一起吃午餐嗎，克洛伊？', img: './assets/rooms/friends/jason-roman-study.webp' },
  Pansy: { handle: 'pansy.velvet', bio: 'Tailoring, crisp tea & unfiltered commentary.', followers: '3.7k', story: 'New velvet coat in the Market Street window. Come inspect it with me.', storyZh: '市集街櫥窗來了件新絲絨大衣。陪我去鑑定一下。', img: './assets/rooms/friends/pansy-wardrobe.webp' },
  Fred: { handle: 'fred.mischief', bio: 'Co-founder of totally harmless prototypes. Probably.', followers: '5.4k', story: 'If the teaspoon starts whistling, that’s a feature, not a bug.', storyZh: '如果茶匙開始吹口哨，那是特色功能，不是故障。', img: './assets/rooms/friends/fred-loft.webp' },
  George: { handle: 'george.mischief', bio: 'Keeping Fred’s prototypes under insurance limits.', followers: '5.2k', story: 'We have three intact mugs left in the workshop. New record.', storyZh: '工作室裡還剩下三個完好的馬克杯。破紀錄了。', img: './assets/rooms/friends/george-loft.webp' },
  Riven: { handle: 'riven.harbour', bio: 'Harbour logs, tide charts & late ferries.', followers: '1.8k', story: 'Foghorn over the pier at dusk. Best time to write.', storyZh: '黃昏時碼頭響起霧號。最適合寫字的時候。', img: './assets/rooms/friends/riven-living.webp' },
  Rowan: { handle: 'prof.rowan', bio: 'Grammar Academy · Tense & Timeline Specialist.', followers: '1.6k', story: 'Reminder: past perfect marks the earlier of two past events.', storyZh: '提醒：過去完成式標記兩個過去事件中較早發生的那一個。', img: './assets/posters/grammar-lab.webp' },
  Vale: { handle: 'prof.vale', bio: 'Grammar Academy · Evidence, Clauses & Logic.', followers: '1.5k', story: 'Correlation is not causation — neither in law nor in essays.', storyZh: '相關不等於因果——無論在法律或英文寫作皆然。', img: './assets/posters/press-editorial.webp' },
  Moss: { handle: 'prof.moss', bio: 'Grammar Academy · Conditionals & Subtle Nuance.', followers: '1.7k', story: 'Were you to try inverted conditionals today, your IELTS writing would shine.', storyZh: '要是你今天試試倒裝條件句，雅思寫作會立刻發光。', img: './assets/rooms/windsor-conservatory.webp' }
};

const storyVoice={"Draco":["Someone's stolen my scarf. Again.","有人又把我的圍巾拿走了。"],"Harry":["Rainy afternoon. Think I'll put a film on.","下雨的午後，想找部電影來看。"],"Ron":["Mum's sent enough food for about twelve people. Not complaining.","媽媽寄來大概十二人份的食物。不抱怨。"],"Hermione":["Finally finished it. Rather annoyed by the ending, actually.","終於讀完了。其實對結局有點不滿。"],"Percy":["best part of my day 🌊","今天最棒的時刻。"],"Annabeth":["Still not happy with the stairs. Back to the drawing board.","樓梯還是不滿意。重新畫。"],"Luke":["Needed a little fresh air.","需要出來透透氣。"],"Eddie":["A rare five minutes of peace.","難得五分鐘的清靜。"],"Freddy":["Right. Small problem. Nothing we can't sort out.","好吧。小問題。我們一定能解決。"],"Susie":["Coffee. Phone off for ten minutes.","喝咖啡。手機關十分鐘。"],"Theodore":["Quiet, at last.","終於安靜了。"],"Cassian":["Theo says the lamp is too bright. Theo is wrong.","Theo 說燈太亮。他錯了。"],"Adrian":["Took the long way home.","繞了遠路回家。"],"Lucian":["Out for a bit.","出去一下。"],"Clarisse":["Leg day. Don't ask.","練腿日。別問。"],"Jason":["Actually got some sleep last night.","昨晚居然睡飽了。"],"Pansy":["Absolutely not leaving the house in this weather.","這種天氣絕對不出門。"],"Fred":["George says no. I say we try it.","George 說不行。我說試試看。"],"George":["For the record, I did say no.","先說好，我確實說過不行。"],"Riven":["Fog coming in.","起霧了。"],"Rowan":["An unusually quiet afternoon in the academy.","學院難得安靜的午後。"],"Vale":["Office hours tomorrow.","明天有辦公時間。"],"Moss":["Tea break.","喝茶休息。"]};
for(const [n,[story,storyZh]] of Object.entries(storyVoice)){if(IG_PROFILES[n])Object.assign(IG_PROFILES[n],{story,storyZh});}
export const IG_POSTS = [
  {
    id: 'ig-draco-1', author: 'Draco', loc: 'The Silver Manor · Glass Conservatory', time: '18m ago',
    img: './assets/rooms/friends/draco-conservatory.webp',
    caption: 'Afternoon tea in the glasshouse while Freddy attempts to explain "creative accounting" over the phone. Remarkably soothing. #BritishLife #EarlGrey #NoContracts',
    zh: '在玻璃花房喝下午茶，同時聽 Freddy 在電話裡解釋什麼叫「創意記帳」。意外地很療癒。',
    likes: 142,
    replies: [
      { t: "Save me a scone before you hang up on him!", z: '掛他電話前幫我留一塊司康！', r: "Two scones and clotted cream. Don't be late, Windsor.", rz: '兩塊司康配凝脂奶油。別遲到，溫莎。' },
      { t: "Does 'remarkably soothing' mean you muted him?", z: '「意外療癒」的意思是你把他靜音了嗎？', r: "Naturally. I have standards to maintain.", rz: '當然。我可是有格調要維持的。' }
    ]
  },
  {
    id: 'ig-percy-1', author: 'Percy', loc: 'The Tide House · Ocean Terrace', time: '1h ago',
    img: './assets/rooms/friends/percy-terrace.webp',
    caption: 'Attempted to bake blue chocolate-chip scones to impress the British half of the island. Annabeth says they look "structurally ambitious". #BlueFood #SunsetCove',
    zh: '試著烤藍色巧克力碎片司康想驚豔島上的英國幫。Annabeth 說它們看起來「結構上很有野心」。',
    likes: 238,
    replies: [
      { t: "Structurally ambitious is basically a compliment!", z: '「結構有野心」基本上就是稱讚啦！', r: "THANK YOU! Someone finally appreciates culinary bravery.", rz: '謝謝妳！終於有人欣賞廚藝上的勇氣。' },
      { t: "I'll taste-test one if you promise no seawater.", z: '只要你保證沒加海水，我願意當試吃員。', r: "Deal! 100% fresh water, 200% blue frosting.", rz: '成交！百分之百淡水，百分之兩百藍糖霜。' }
    ]
  },
  {
    id: 'ig-freddy-1', author: 'Freddy', loc: 'The Beautiful Disaster · Study', time: '2h ago',
    img: './assets/rooms/friends/freddy-chaos-study.webp',
    caption: 'People keep calling my desk "chaotic". I prefer the term "organic filing ecosystem". Eddie is visibly twitching. #Entrepreneur #HalsteadStyle #TotallyFine',
    zh: '大家一直說我的書桌「很混亂」。我比較喜歡稱它為「有機歸檔生態系」。Eddie 的眼角明顯在抽動。',
    likes: 319,
    replies: [
      { t: "Freddy, there is literally a teacup on top of a tax bill.", z: 'Freddy，稅單上面真的壓著一個茶杯欸。', r: "Ah, yes — that's my paperweight! Multifunctional!", rz: '啊對——那是我的鎮紙！多功能設計！' },
      { t: "Blink twice if Susie already confiscated your chequebook.", z: '如果 Susie 已經沒收你的支票簿就眨兩下眼。', r: "I am legally advised not to blink on camera.", rz: '我的法律顧問建議我在鏡頭前不要眨眼。' }
    ]
  },
  {
    id: 'ig-hermione-1', author: 'Hermione', loc: 'The Ivory Study · Private Library', time: '3h ago',
    img: './assets/rooms/friends/hermione-study.webp',
    caption: 'Sorted three shelves of British detective fiction and annotated two OECD policy briefs. Coffee count: classified. #DarkAcademia #ReadingRoom #Vocabulary',
    zh: '整理了三排英國偵探小說，還批註了兩篇 OECD 政策簡報。咖啡杯數：最高機密。',
    likes: 196,
    replies: [
      { t: "Save me a detective novel for tonight!", z: '幫我留一本偵探小說今晚看！', r: "Already placed on the front desk with sticky tabs for you.", rz: '已經貼好標籤放在前桌等妳了。' },
      { t: "Classified coffee count means at least four cups.", z: '咖啡杯數列為機密代表至少喝了四杯。', r: "Three and a half, technically — precision matters!", rz: '嚴格來說是三杯半——精準很重要！' }
    ]
  },
  {
    id: 'ig-harry-1', author: 'Harry', loc: 'The Hearth Cottage · Fireside', time: '4h ago',
    img: './assets/rooms/friends/harry-cottage.webp',
    caption: 'Rain outside, fire crackling, and Ron trying to negotiate a rematch in wizard chess. Film night starts at 8 — Chloe picks the movie! #CozyEvening #FilmNight',
    zh: '窗外下雨、壁爐劈啪響，Ron 還在吵著要重賽巫師棋。電影夜八點開場——今天由克洛伊挑片！',
    likes: 284,
    replies: [
      { t: "I'm picking a standalone British mystery film tonight!", z: '我今晚要挑一部單部完結的英式懸疑電影！', r: "Brilliant choice — no cliffhangers keeping us up till 2 a.m.!", rz: '超棒的選擇——這樣就不會被吊胃口熬到凌晨兩點！' },
      { t: "Tell Ron I'm bringing caramel popcorn.", z: '跟 Ron 說我會帶焦糖爆米花。', r: "He just cheered loud enough to startle the chess pieces.", rz: '他剛剛歡呼得超大聲，連棋子都嚇到了。' }
    ]
  },
  {
    id: 'ig-susie-1', author: 'Susie', loc: 'The Glass Residence · Espresso Bar', time: '5h ago',
    img: './assets/rooms/friends/susie-law-shelf.webp',
    caption: 'Two contracts reviewed, one bad deal politely dismantled before noon. Never underestimate a calm voice and a sharp pen. #Negotiation #LondonStyle',
    zh: '中午前審完兩份合約，順手優雅地拆掉一筆爛交易。永遠別低估平靜語氣與犀利筆鋒的威力。',
    likes: 267,
    replies: [
      { t: "Teach me that calm-voice negotiation trick sometime!", z: '改天教我那個平靜語氣談判招式！', r: "Anytime, darling. Come by for espresso and we'll rehearse.", rz: '隨時歡迎，親愛的。來喝杯濃縮，我們一起演練。' },
      { t: "Was the dismantled deal Freddy's again?", z: '被拆掉的那筆又是 Freddy 的嗎？', r: "A lady never tells. (Yes. Obviously.)", rz: '淑女從不透露。（對，這還用問。）' }
    ]
  }
];

IG_POSTS.push(...[{"id":"ig-life-luke-1","author":"Luke","loc":"English Island","time":"Today","img":"./assets/rooms/friends/luke-map-room.webp","caption":"Found this tucked inside an old book. Funny what you end up keeping.","zh":"在舊書裡翻到這個。人留下的東西還真奇妙。","likes":12,"replies":[{"t":"Can I see it?","z":"可以看看嗎？","r":"Of course, sweetheart. Come by whenever.","rz":"當然，親愛的。有空就來。"}]},{"id":"ig-life-ron-1","author":"Ron","loc":"English Island","time":"Today","img":"./assets/rooms/friends/ron-cottage.webp","caption":"Apparently this is not what a tidy room looks like. Looks fine to me.","zh":"顯然這不叫整齊。我看挺好的。","likes":15,"replies":[{"t":"Ron. The floor.","z":"羅恩。看看地板。","r":"Oh, come off it. There's plenty of floor.","rz":"少來，地板空間多得很。"}]},{"id":"ig-life-annabeth-1","author":"Annabeth","loc":"English Island","time":"Today","img":"./assets/rooms/friends/annabeth-loft.webp","caption":"Three sketches later. Still going with the first one.","zh":"畫了三版。結果還是選第一版。","likes":18,"replies":[{"t":"Show me the first one?","z":"給我看看第一版？","r":"Sure. I want your opinion, actually.","rz":"好啊，其實我想聽聽妳的意見。"}]},{"id":"ig-life-theodore-1","author":"Theodore","loc":"English Island","time":"Today","img":"./assets/rooms/friends/theodore-archive.webp","caption":"No one has bothered me for forty minutes. A personal record.","zh":"四十分鐘沒人來煩我。個人紀錄。","likes":21,"replies":[{"t":"Should I ruin the record?","z":"我要打破你的紀錄嗎？","r":"You don't count.","rz":"妳不算。"}]},{"id":"ig-life-cassian-1","author":"Cassian","loc":"English Island","time":"Today","img":"./assets/rooms/friends/cassian-study.webp","caption":"A perfectly good afternoon to do absolutely nothing.","zh":"非常適合什麼都不做的下午。","likes":24,"replies":[{"t":"Room for one more?","z":"還有我的位子嗎？","r":"Always. I'll put the kettle on.","rz":"當然。我去燒水。"}]},{"id":"ig-life-lucian-1","author":"Lucian","loc":"English Island","time":"Today","img":"./assets/rooms/friends/lucian-midnight.webp","caption":"Leaving this here.","zh":"就放在這裡。","likes":27,"replies":[{"t":"Love the light.","z":"好喜歡這光線。","r":"Thought you might.","rz":"就知道妳可能會喜歡。"}]},{"id":"ig-life-adrian-1","author":"Adrian","loc":"English Island","time":"Today","img":"./assets/rooms/friends/adrian-journal-desk.webp","caption":"A little time to myself.","zh":"一點自己的時間。","likes":30,"replies":[{"t":"Looks peaceful.","z":"看起來很安靜。","r":"It is. You'd like it here.","rz":"是啊。妳會喜歡這裡的。"}]},{"id":"ig-life-clarisse-1","author":"Clarisse","loc":"English Island","time":"Today","img":"./assets/rooms/friends/clarisse-private-den.webp","caption":"Done for the day. Finally.","zh":"今天練完了。終於。","likes":33,"replies":[{"t":"Rest now?","z":"現在休息嗎？","r":"Yeah. You too, idiot.","rz":"對。妳也是，笨蛋。"}]},{"id":"ig-life-jason-1","author":"Jason","loc":"English Island","time":"Today","img":"./assets/rooms/friends/jason-roman-study.webp","caption":"Quiet morning. Might actually finish this book.","zh":"安靜的早晨。也許真的能把這本讀完。","likes":36,"replies":[{"t":"Proud of you, little brother.","z":"真為你驕傲，弟弟。","r":"I'm not THAT slow, Chloe.","rz":"我沒有那麼慢啦，克洛伊。"}]},{"id":"ig-life-pansy-1","author":"Pansy","loc":"English Island","time":"Today","img":"./assets/rooms/friends/pansy-wardrobe.webp","caption":"The coat stays. I don't care what anyone says.","zh":"這件外套留下。我不管別人怎麼說。","likes":39,"replies":[{"t":"Obviously. It's gorgeous.","z":"當然，超漂亮。","r":"Thank you. Someone with taste.","rz":"謝謝。終於有個有品味的人。"}]},{"id":"ig-life-fred-1","author":"Fred","loc":"English Island","time":"Today","img":"./assets/rooms/friends/fred-loft.webp","caption":"Not a word to Mum.","zh":"一個字都別跟媽媽說。","likes":42,"replies":[{"t":"Should I be concerned?","z":"我該擔心嗎？","r":"Not you, no. George, possibly.","rz":"妳不用。George 可能需要。"}]},{"id":"ig-life-george-1","author":"George","loc":"English Island","time":"Today","img":"./assets/rooms/friends/george-loft.webp","caption":"Before anyone asks, it was Fred's idea.","zh":"在大家問之前先說，是 Fred 的主意。","likes":45,"replies":[{"t":"And you helped?","z":"然後你幫忙了？","r":"I'm offended you'd even ask.","rz":"妳居然還問，我很受傷。"}]},{"id":"ig-life-eddie-1","author":"Eddie","loc":"English Island","time":"Today","img":"./assets/rooms/friends/eddie-dining.webp","caption":"Home for once.","zh":"難得在家。","likes":48,"replies":[{"t":"Enjoy the peace while it lasts.","z":"趁清靜還在好好享受。","r":"That's rather the plan.","rz":"我正有此意。"}]},{"id":"ig-life-riven-1","author":"Riven","loc":"English Island","time":"Today","img":"./assets/rooms/friends/riven-living.webp","caption":"The harbour looks different when it's quiet.","zh":"港口安靜下來時看起來不太一樣。","likes":51,"replies":[{"t":"Lovely view.","z":"風景真美。","r":"It is. Worth the walk.","rz":"的確。值得走一趟。"}]}]);
IG_POSTS.unshift(...[{"id":"ig-daily-ron-lunch","author":"Ron","loc":"Copper Kettle","time":"Today","img":"./assets/social/ron-lunch.svg","caption":"That's what I call a proper sandwich.","zh":"這才叫真正的三明治。","likes":21,"replies":[{"t":"Did you leave any for us?","z":"有留給我們嗎？","r":"Er. There might be some crisps left.","rz":"呃，可能還剩一點洋芋片。"}]},{"id":"ig-daily-harry-film","author":"Harry","loc":"Hearth Cottage","time":"Today","img":"./assets/social/harry-movie.svg","caption":"Finally found something everyone agrees on.","zh":"終於找到大家都同意看的片。","likes":19,"replies":[{"t":"Save me some popcorn!","z":"留一點爆米花給我！","r":"Course, Cleo. Your bowl's here.","rz":"當然，Cleo。妳的碗在這。"}]},{"id":"ig-daily-hermione-books","author":"Hermione","loc":"Bookshop","time":"Today","img":"./assets/social/rainy-bookshop.svg","caption":"Went in for one book. Came out with four.","zh":"本來只買一本，結果帶了四本出來。","likes":18,"replies":[{"t":"Only four?","z":"才四本？","r":"I showed considerable restraint, actually.","rz":"其實我已經相當克制了。"}]},{"id":"ig-daily-percy-diner","author":"Percy","loc":"Coastal diner","time":"Today","img":"./assets/social/diner-breakfast.svg","caption":"blueberries count as blue food. case closed","zh":"藍莓算藍色食物。結案。","likes":24,"replies":[{"t":"Absolutely.","z":"絕對。","r":"finally someone gets it","rz":"終於有人懂了。"}]}]);
export const THREADS_POSTS = [
  {
    id: 'th-1', platform: 'threads', author: 'Freddy', time: '12m',
    text: 'Genuine question for the British public: if a contract says "non-refundable", how strongly do they actually mean it? Asking for a close personal acquaintance (me).',
    zh: '誠心問一下英國民眾：如果合約寫著「恕不退款」，他們到底有多認真？幫一位親密友人（我自己）問的。',
    note: 'asking for a friend / acquaintance = 幽默地說「幫朋友問的（其實就是自己）」',
    likes: 88,
    replies: [
      { t: "Eddie is already walking toward your study, isn't he?", z: 'Eddie 已經往你書房走過去了吧？' },
      { t: "Non-refundable means stop signing things without Susie!", z: '恕不退款的意思就是別在沒問 Susie 前亂簽名！' }
    ]
  },
  {
    id: 'th-2', platform: 'threads', author: 'Draco', time: '31m',
    text: 'Overheard someone say "I could care less" in the café. If you COULD care less, you still care. The phrase is "I couldn’t care less." Thank you for attending my seminar.',
    zh: '在咖啡廳聽到有人說「I could care less」。如果你還能更不在乎，那代表你還在乎啊。正確說法是「I couldn’t care less」。感謝蒞臨我的講座。',
    note: 'couldn’t care less = 完全不在乎（英式特別講究這句的邏輯！）',
    likes: 114,
    replies: [
      { t: "Peak Malfoy energy before 10 a.m.", z: '早上十點前就散發滿滿馬爾福能量。' },
      { t: "Noted, Professor Malfoy — I’ll use it in IELTS.", z: '記下來了，馬爾福教授——我雅思會用上。' }
    ]
  },
  {
    id: 'th-3', platform: 'threads', author: 'Percy', time: '54m',
    text: 'Why do British people say "not bad" when they actually mean "this is the greatest masterpiece of the century"? Still trying to decode the island.',
    zh: '為什麼英國人說「not bad（還不賴）」的時候，其實意思是「這是本世紀最偉大的傑作」？我還在努力解碼這座島。',
    note: 'British understatement（英式低調陳述）："not bad" 常等同於「非常棒」！',
    likes: 163,
    replies: [
      { t: "Wait until someone tells you 'that’s quite interesting'!", z: '等你聽到有人說「那挺有趣的」你就懂了！' },
      { t: "It’s called understatement, Percy — welcome to England!", z: '這叫英式輕描淡寫，Percy——歡迎來到英國！' }
    ]
  },
  {
    id: 'th-4', platform: 'threads', author: 'Hermione', time: '1h',
    text: 'Friendly reminder that "affect" is usually a verb and "effect" is usually a noun. Also, do NOT dog-ear borrowed library books. I will know.',
    zh: '友善提醒：affect 通常是動詞，effect 通常是名詞。還有，借來的圖書館書不准折頁角。我會知道的。',
    note: 'dog-ear = 把書頁折角做記號；affect (v.) 影響 vs effect (n.) 效果。',
    likes: 129,
    replies: [
      { t: "Using proper bookmarks only, promise!", z: '保證只用正式書籤！' },
      { t: "Your memory for page corners is terrifyingly sharp.", z: '妳對書頁折痕的記憶力敏銳得可怕。' }
    ]
  },
  {
    id: 'th-5', platform: 'x', author: 'Eddie', time: '19m',
    text: 'Estate update: we now own zero unauthorised embassies, one calmer accountant, and a brother who has temporarily lost pen privileges. #HalsteadEstate',
    zh: '莊園最新進度：目前擁有零座未經授權的大使館、一位情緒較穩定的會計師，以及一位暫時失去用筆權限的哥哥。',
    note: 'unauthorised (UK) = 未經授權的；privileges = 特權／權限。',
    likes: 205,
    replies: [
      { t: "Hiding the pens is honestly brilliant risk management.", z: '把筆藏起來老實說是超聰明的風險控管。' },
      { t: "Need backup at Copper Kettle later?", z: '晚點需要去銅壺咖啡廳支援嗎？' }
    ]
  },
  {
    id: 'th-6', platform: 'x', author: 'Susie', time: '47m',
    text: 'If a client opens a meeting with "Technically speaking...", immediately ask to see the annex. You’re welcome. #BusinessEnglish #TOEIC',
    zh: '如果客戶開場白是「嚴格來說（Technically speaking）…」，立刻要求看附件。不客氣。',
    note: 'annex = 合約附件；technically speaking = 嚴格說起來（常藏著轉折）。',
    likes: 192,
    replies: [
      { t: "Best business English tip on my timeline today.", z: '今天動態牆上最實用的商務英文建議。' },
      { t: "Writing that straight into my TOEIC notes!", z: '直接抄進我的多益筆記！' }
    ]
  },
  {
    id: 'th-7', platform: 'x', author: 'Luke', time: '2h',
    text: 'Best part about English Island: you can take a slow walk by the sea at dusk and nobody asks you to rush. #TravellersRest',
    zh: '英語島最棒的地方：黃昏時你可以沿著海邊慢慢走，沒人催你趕時間。',
    note: 'at dusk = 黃昏時分；rush = 匆忙趕時間。',
    likes: 147,
    replies: [
      { t: "Let's take a coastal walk after tea!", z: '喝完茶我們一起去海邊散步吧！' },
      { t: "That’s exactly why Windsor House feels like home.", z: '這就是為什麼溫莎小屋像家一樣。' }
    ]
  },
  {
    id: 'th-8', platform: 'x', author: 'Ron', time: '3h',
    text: 'My knight refused to move to F3 because he said my strategy was "lacking vision". Imagine getting roasted by your own chess set. #WizardChess',
    zh: '我的騎士拒絕移到 F3，因為他說我的策略「缺乏遠見」。想像一下被自己的西洋棋嗆爆。',
    note: 'get roasted = 被無情吐槽／調侃；lacking vision = 缺乏遠見。',
    likes: 178,
    replies: [
      { t: "Honestly I’m siding with the knight on this one.", z: '老實說這次我站騎士這邊。' },
      { t: "Bring the board over — I want to hear his commentary!", z: '把棋盤帶來——我想聽他的講評！' }
    ]
  }
];

THREADS_POSTS.push(...[{"id":"social-life-0","platform":"threads","author":"Fred","time":"Today","text":"George has asked me to make a public statement. I regret absolutely nothing.","zh":"George 要我公開聲明。我完全不後悔。","note":"regret nothing = 毫不後悔","likes":7,"replies":[{"t":"Fair enough. 😂","z":"有道理。"}]},{"id":"social-life-1","platform":"threads","author":"George","time":"Today","text":"For legal reasons, I was not in the room.","zh":"出於法律因素，我當時不在房間。","note":"for legal reasons = 出於法律原因","likes":9,"replies":[{"t":"Fair enough. 😂","z":"有道理。"}]},{"id":"social-life-2","platform":"threads","author":"Ron","time":"Today","text":"Why is everyone suddenly an expert on my breakfast?","zh":"為什麼大家突然都成了我的早餐專家？","note":"an expert on = 某事的專家","likes":11,"replies":[{"t":"Fair enough. 😂","z":"有道理。"}]},{"id":"social-life-3","platform":"threads","author":"Pansy","time":"Today","text":"Some of you have never learnt when to stop talking. Fascinating.","zh":"有些人從來沒學會什麼時候該閉嘴。真有趣。","note":"fascinating = 迷人的；此處反諷","likes":13,"replies":[{"t":"Fair enough. 😂","z":"有道理。"}]},{"id":"social-life-4","platform":"threads","author":"Harry","time":"Today","text":"One day we'll manage a film night without an argument over the snacks.","zh":"總有一天電影夜不會因為零食吵架。","note":"manage to = 設法做到","likes":15,"replies":[{"t":"Fair enough. 😂","z":"有道理。"}]},{"id":"social-life-5","platform":"threads","author":"Percy","time":"Today","text":"ok but who decided that breakfast has to stop at 11","zh":"好啦但到底誰規定早餐只能到十一點","note":"who decided = 誰規定","likes":17,"replies":[{"t":"Fair enough. 😂","z":"有道理。"}]},{"id":"social-life-6","platform":"threads","author":"Cassian","time":"Today","text":"Theo has read my message and chosen peace. By which I mean he hasn't replied.","zh":"Theo 已讀後選擇和平。意思是他沒回。","note":"by which I mean = 我的意思是","likes":19,"replies":[{"t":"Fair enough. 😂","z":"有道理。"}]},{"id":"social-life-7","platform":"x","author":"Annabeth","time":"Today","text":"A shortcut is not a shortcut if it takes twice as long.","zh":"如果花兩倍時間，那就不是捷徑。","note":"twice as long = 兩倍時間","likes":21,"replies":[{"t":"Fair enough.","z":"有道理。"}]},{"id":"social-life-8","platform":"x","author":"Theodore","time":"Today","text":"Silence remains vastly underrated.","zh":"安靜依然被嚴重低估。","note":"underrated = 被低估的","likes":23,"replies":[{"t":"Fair enough.","z":"有道理。"}]},{"id":"social-life-9","platform":"x","author":"Clarisse","time":"Today","text":"Practice at eight. Don't be late.","zh":"八點練習。別遲到。","note":"practice = 練習","likes":25,"replies":[{"t":"Fair enough.","z":"有道理。"}]},{"id":"social-life-10","platform":"x","author":"Jason","time":"Today","text":"Clear skies today. Good day to get outside.","zh":"今天晴空萬里。適合出門。","note":"get outside = 到戶外","likes":27,"replies":[{"t":"Fair enough.","z":"有道理。"}]},{"id":"social-life-11","platform":"x","author":"Susie","time":"Today","text":"If it's not in writing, don't count on it.","zh":"沒有白紙黑字就別指望。","note":"count on = 指望","likes":29,"replies":[{"t":"Fair enough.","z":"有道理。"}]},{"id":"social-life-12","platform":"x","author":"Eddie","time":"Today","text":"Turning my phone off for an hour. That is not an invitation to create a crisis.","zh":"手機關一小時。這不是邀請你們製造危機。","note":"invitation = 邀請","likes":31,"replies":[{"t":"Fair enough.","z":"有道理。"}]},{"id":"social-life-13","platform":"x","author":"Lucian","time":"Today","text":"Not everything needs an audience.","zh":"不是所有事情都需要觀眾。","note":"audience = 觀眾","likes":33,"replies":[{"t":"Fair enough.","z":"有道理。"}]}]);
export const GMAIL_INBOX = [
  {
    id: 'mail-eddie', from: 'Eddie Horniman <eddie@halstead-estate.co.uk>', sender: 'Eddie', time: '09:15',
    subject: 'Re: Quarterly Estate Agenda — No Surprises (Hopefully)',
    preview: 'Dear Chloe, thank you for reviewing the lease addendum yesterday...',
    body: "Dear Chloe,\n\nThank you for reviewing the lease addendum yesterday. Your eye for ambiguous wording spared us a rather costly misunderstanding.\n\nCould you join Susie and me at Copper Kettle at 12:30 to finalise the quarterly schedule? I have promised Freddy he may attend only if he leaves his fountain pen at home.\n\nWarm regards,\nEdward Horniman",
    zh: '親愛的克洛伊：\n\n謝謝妳昨天幫忙審閱租約附錄。妳對模糊措辭的敏銳度，替我們免去了一場代價高昂的誤會。\n\n中午 12:30 方便和 Susie 及我在銅壺咖啡廳敲定季度行程嗎？我答應 Freddy 只要把鋼筆留在家裡就可以列席。\n\n誠摯問候，\nEdward Horniman',
    vocab: ['addendum (附錄)', 'ambiguous (模糊不清的)', 'finalise (最終敲定)']
  },
  {
    id: 'mail-susie', from: 'Susie Glass <s.glass@glass-advisory.uk>', sender: 'Susie', time: '10:02',
    subject: 'Quick Note: 3 Clauses Every Negotiator Checks First',
    preview: 'Chloe, since you asked about formal British business correspondence...',
    body: "Chloe,\n\nSince you asked about formal British business correspondence, here are the three clauses I check before anything else:\n\n1. Scope of obligation — what is actually promised versus merely implied.\n2. Termination notice — how quickly either side can walk away without penalty.\n3. Indemnity — who pays if Freddy touches something expensive.\n\nCoffee is on me next time you drop by The Glass Residence.\n\nBest,\nSusie",
    zh: '克洛伊：\n\n既然妳問到正式英式商務書信，這是我最先檢查的三個條款：\n\n1. 義務範圍——哪些是白紙黑字承諾的，哪些只是暗示。\n2. 終止通知——雙方多快能在無違約金下解約。\n3. 賠償條款——如果 Freddy 碰壞昂貴東西，誰來買單。\n\n下次來格拉斯寓所，咖啡我請客。\n\n祝好，\nSusie',
    vocab: ['correspondence (書信往來)', 'obligation (義務)', 'indemnity (損害賠償)']
  },
  {
    id: 'mail-hermione', from: 'Hermione Granger <hermione@ivory-study.uk>', sender: 'Hermione', time: '11:20',
    subject: 'Friday Reading Circle & Feature Film Discussion',
    preview: 'Hello Chloe! I noticed two standalone films just arrived at Picture House...',
    body: "Hello Chloe!\n\nI noticed two standalone feature films just arrived on Netflix and at Picture House — \"The Umbrella at Victoria Station\" and \"Last Train from Brighton Pier\". Both have crisp British dialogue and complete endings in a single sitting!\n\nShall we watch one this week and compare the idioms we collect?\n\nFondly,\nHermione",
    zh: '嗨克洛伊！\n\n我注意到 Netflix 和電影院剛上架兩部單部完結電影——《維多利亞車站的那把傘》與《布萊頓碼頭末班車》。兩部都有俐落的英式對話，而且一次就能看完完整結局！\n\n我們這週選一部來看，順便比較我們收集到的慣用語好嗎？\n\n親切問候，\nHermione',
    vocab: ['standalone (獨立完結的)', 'crisp (俐落清脆的)', 'in a single sitting (一口氣看完)']
  },
  {
    id: 'mail-freddy', from: 'Freddy Horniman <freddy.visionary@halstead.uk>', sender: 'Freddy', time: '13:45',
    subject: 'URGENT: Ground-Floor Opportunity (Do NOT CC Eddie)',
    preview: 'Chloe! Picture this: luxury artisanal toast delivered by vintage bicycle...',
    body: "Chloe!\n\nPicture this: luxury artisanal toast delivered across English Island by vintage bicycle. I'm calling it \"Toastocracy\".\n\nBefore you ask: yes, I have already ordered forty brass bells, and no, I haven't technically run the numbers past Eddie yet. Would you mind drafting a terribly persuasive one-paragraph pitch in posh English?\n\nYours optimistically,\nFreddy",
    zh: '克洛伊！\n\n想像一下：用復古腳踏車在英語島配送奢華手工吐司。我幫它取名「吐司貴族（Toastocracy）」。\n\n在妳發問之前：對，我已經訂了四十個黃銅車鈴；不，我嚴格來說還沒拿數字給 Eddie 看過。妳介意幫我用優雅英式英文草擬一段超有說服力的提案嗎？\n\n樂觀的，\nFreddy',
    vocab: ['artisanal (手工精製的)', 'persuasive (有說服力的)', 'pitch (提案簡報)']
  },
  {
    id: 'mail-rowan', from: 'Professor Rowan <rowan@grammar-academy.edu>', sender: 'Rowan', time: 'Yesterday',
    subject: 'Invitation: Evening Clinic on Storytelling Tenses',
    preview: 'Miss Windsor, your recent progress in the Reading Room has been notable...',
    body: "Dear Miss Windsor,\n\nYour recent progress in the Reading Room has been notable. When watching films or reading novels, notice how speakers shift smoothly between the past simple (completed actions), past continuous (background scene), and past perfect (earlier flashbacks).\n\nPop by the Grammar Academy whenever you would like a ten-minute tune-up.\n\nWarmly,\nProfessor Rowan",
    zh: '親愛的溫莎小姐：\n\n妳近期在閱覽室的進步十分顯著。看電影或讀小說時，可以特別留意說話者如何在過去簡單式（已完成動作）、過去進行式（背景場景）與過去完成式（更早的回溯）之間流暢切換。\n\n隨時歡迎來文法學院做個十分鐘精修。\n\n誠摯問候，\nRowan 教授',
    vocab: ['notable (顯著的)', 'flashback (倒敘／回溯)', 'tune-up (微調精修)']
  }
];

export { MUSIC_TRACKS };

const CALL_GREETINGS = {
  Draco: { en: "Windsor? To what do I owe the pleasure of an actual phone call? Don't tell me Freddy's signed another lease.", zh: '溫莎？什麼風把妳吹來親自打電話？別告訴我 Freddy 又簽了什麼租約。' },
  Harry: { en: "Hey Cleo! Just put the kettle on. Fancy coming over to Hearth Cottage for a film later?", zh: '嗨 Cleo！水剛燒開。晚點想來壁爐小屋看部電影嗎？' },
  Ron: { en: "Chloe! Brilliant timing — settle a bet for me: does twelve jars of jam count as 'stocking up'?", zh: '克洛伊！打得太剛好——幫我評評理：買十二罐果醬算「合理囤貨」對吧？' },
  Hermione: { en: "Hi Chloe! I'm right in the middle of an article on coastal accents — shall we read through it together?", zh: '嗨克洛伊！我正讀到一篇關於海岸口音的文章——要一起讀嗎？' },
  Percy: { en: "Yo, Princess! Can you hear the waves? Come down to Sunset Cove before I eat all the blue cookies!", zh: '喲，Princess！聽得到海浪聲嗎？快來日落灣，不然藍色餅乾要被我吃光了！' },
  Annabeth: { en: "Hey Chloe! I've got a new floor-plan sketch for Windsor House if you want to take a look.", zh: '嗨克洛伊！我幫溫莎小屋畫了張新平面草圖，想看的話隨時跟我說。' },
  Luke: { en: "Hey, sweetheart. Good to hear your voice. Taking a breather today, or planning our next outing?", zh: '嘿，親愛的。很高興聽到妳的聲音。今天在休息，還是打算規劃下次出遊？' },
  Eddie: { en: "Chloe, thank goodness — a sensible voice on the line. Tell me you haven't received an email about 'Toastocracy'.", zh: '克洛伊，謝天謝地——總算聽到理智的聲音了。告訴我妳沒收到什麼「吐司貴族」的信。' },
  Freddy: { en: "Chloe! Speak of the devil — I was JUST about to pitch you the investment opportunity of the decade!", zh: '克洛伊！說曹操曹操到——我正準備跟妳提案十年一遇的投資神案！' },
  Susie: { en: "Darling, you've caught me between calls. Everything running smoothly at Windsor House?", zh: '親愛的，剛好在兩通會議之間接到妳。溫莎小屋一切都順利嗎？' },
  Theodore: { en: "Chloe. Quiet afternoon over here — if you'd like to read without anyone chattering, the archive door is open.", zh: '克洛伊。我這邊下午很安靜——如果想找個沒人吵的地方看書，檔案室的門開著。' },
  Cassian: { en: "Hello, Chloe! Just poured tea in the Golden Archive. Drop by whenever you fancy a break.", zh: '嗨，克洛伊！金色檔案室剛泡好茶。想喘口氣時隨時過來。' },
  Adrian: { en: "Hey Chloe! I pressed a few botanical leaves for your study desk. Want me to bring them over?", zh: '嗨克洛伊！我幫妳書桌壓了幾片植物標本葉。要我拿過去嗎？' },
  Lucian: { en: "Chloe. The evening tide is coming in. If you're free after dusk, I've got a new record to share.", zh: '克洛伊。晚潮正在漲上來。黃昏後有空的話，我有張新唱片想分享給妳。' },
  Clarisse: { en: "Hey! Don't tell me you're lounging indoors all day — come spar or jog along the cove!", zh: '嘿！別告訴我妳整天窩在室內——出來練練或去海灣慢跑！' },
  Jason: { en: "Hey Chloe, just checking in on you! Want to grab lunch at Market Street later?", zh: '嗨克洛伊，打來關心一下妳！晚點要不要去市集街吃午餐？' },
  Pansy: { en: "Chloe, darling, tell me you're free for a quick browse on Market Street. I refuse to judge velvet alone.", zh: '克洛伊，親愛的，告訴我妳有空逛一下市集街。我拒絕一個人挑選絲絨外套。' },
  Fred: { en: "Chloe! Quick question: how attached are you to your current eyebrows? Purely hypothetical!", zh: '克洛伊！快問快答：妳對現在的眉毛有多深的感情？純屬假設！' },
  George: { en: "Ignore Fred in the background — the new prototype is completely safe. Mostly. Tea later?", zh: '別理背景裡的 Fred——新原型完全安全。大部分安全。晚點喝茶嗎？' },
  Riven: { en: "Chloe, the evening ferry just docked. Harbour's quiet if you fancy practicing reading aloud by the water.", zh: '克洛伊，晚班渡輪剛靠岸。港邊很安靜，如果想在水邊練朗讀很適合。' },
  Rowan: { en: "Good day, Miss Windsor. Remember: clear sequence of tenses makes every story effortless to follow.", zh: '日安，溫莎小姐。記住：清晰的時態順序能讓每個故事都引人入勝。' },
  Vale: { en: "Miss Windsor. Always a pleasure. Remember to check the evidence before accepting any bold claim.", zh: '溫莎小姐，很高興接到妳的電話。記住，接受任何大膽論點前先檢視證據。' },
  Moss: { en: "Hello, Chloe dear! Suppose we practised a few elegant conditionals over tea this afternoon?", zh: '嗨，親愛的克洛伊！假設我們今天下午邊喝茶邊練幾個優雅的條件句如何？' }
};

for(const [n,[en,zh]] of Object.entries({"Draco":["Lottie? Everything alright?","Lottie？一切都好嗎？"],"Harry":["Hey, Cleo. You alright?","嘿，Cleo。妳還好嗎？"],"Ron":["Oi, Chloe! What's up?","喂，克洛伊！怎麼啦？"],"Hermione":["Hi! Give me a second, I'm just putting my book down. What's up?","嗨！等一下，我先把書放下。怎麼了？"],"Percy":["Hey, Princess! What's up?","嘿，Princess！怎麼啦？"],"Luke":["Hey, sweetheart. What's going on?","嘿，sweetheart。怎麼了？"],"Eddie":["Chloe. Is everything alright?","克洛伊。一切都好嗎？"],"Freddy":["Chloe! Hello! Right, before you ask, I'm absolutely fine.","克洛伊！嗨！好，在妳問之前，我完全沒事。"],"Susie":["Alright, darling? What's up?","還好嗎，親愛的？怎麼了？"],"Annabeth":["Hey. What's up?","嘿。怎麼啦？"],"Fred":["Cleo! If that's Mum, I'm not here.","Cleo！如果是媽媽，我不在。"],"George":["Hello, trouble. What's up?","妳好啊，麻煩精。怎麼啦？"],"Jason":["Hey, sis! Everything okay?","嘿，姊！一切都好嗎？"]}))CALL_GREETINGS[n]={en,zh};
function statusBar(s, clockText, activeTrack) {
  const pillText = activeTrack ? 'English Island' : 'Chloe · iPhone 16';
  return `<div class="iphone16-status">
    <span class="iphone16-time">${esc(clockText(s.minute))}</span>
    <span class="iphone16-island" title="Dynamic Island"><span class="iphone16-island-cam"></span><span class="iphone16-island-txt">${esc(pillText)}</span></span>
    <span class="iphone16-signals"><span>5G</span><span class="iphone16-bat"><span></span></span></span>
  </div>`;
}

function appTopBar(title, subtitle = '', extra = '', back = '') {
  return `<div class="ip-appbar">
    <button type="button" class="ip-back-btn" ${back?`data-phone-app="ig" data-phone-sub="${esc(back)}"`:'data-phone-home="1"'}>‹ ${back?'返回':'桌面'}</button>
    <div class="ip-appbar-title"><strong>${esc(title)}</strong>${subtitle ? `<small>${esc(subtitle)}</small>` : ''}</div>
    <div class="ip-appbar-right">${extra}</div>
  </div>`;
}

const iconPaths={
 threadlibrary:'<path d="M16 8c-4-3-8-3-13-2v19c5-1 9-1 13 2 4-3 8-3 13-2V6c-5-1-9-1-13 2zm0 0v19M6 11h6m-6 5h6m8-5h6m-6 5h6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
 settings:'<path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round"/><circle cx="16" cy="16" r="9" fill="none" stroke="currentColor" stroke-width="3.5"/><circle cx="16" cy="16" r="3" fill="currentColor"/>',
 notifications:'<path d="M7 22h18l-3-4v-6a6 6 0 0 0-12 0v6zM13 25a3 3 0 0 0 6 0" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
 photos:'<g opacity=".88"><ellipse cx="16" cy="9" rx="4" ry="8" fill="#f6cb46"/><ellipse cx="16" cy="9" rx="4" ry="8" fill="#ef6c48" transform="rotate(45 16 16)"/><ellipse cx="16" cy="9" rx="4" ry="8" fill="#ed6699" transform="rotate(90 16 16)"/><ellipse cx="16" cy="9" rx="4" ry="8" fill="#a976d0" transform="rotate(135 16 16)"/><ellipse cx="16" cy="9" rx="4" ry="8" fill="#6d91df" transform="rotate(180 16 16)"/><ellipse cx="16" cy="9" rx="4" ry="8" fill="#62b7c9" transform="rotate(225 16 16)"/><ellipse cx="16" cy="9" rx="4" ry="8" fill="#71bd70" transform="rotate(270 16 16)"/><ellipse cx="16" cy="9" rx="4" ry="8" fill="#a3ce58" transform="rotate(315 16 16)"/></g>',
 ig:'<rect x="4" y="4" width="24" height="24" rx="7" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="16" cy="16" r="5.8" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="23.5" cy="8.8" r="1.8" fill="currentColor"/>',
 threads:'<path d="M25 12c-1-6-4.6-9-9.4-9C8.7 3 5 8.2 5 16s4.1 13 11.1 13c6.5 0 10-3.8 10-8.2 0-4.9-4.1-7.8-10-7.8-4.1 0-6.2 2.1-6.2 4.7 0 2.7 2.3 4.6 5.4 4.6 4.8 0 6.9-4.8 6.1-10.3-.6-3.7-2.6-5.6-5.7-5.6-2.5 0-4.2 1-5.4 2.9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
 x:'<path fill="currentColor" d="M5 4h6.4l6.2 8.3L24.8 4H28L19.1 14.2 29 28h-6.4l-7-9.7L7.1 28H3.8l10.3-11.8L5 4Zm4.7 2.4 14 19.2h2.6L12.2 6.4H9.7Z"/>',
 msg:'<path fill="currentColor" d="M16 5C8.3 5 3 9.5 3 15.1c0 3.1 1.7 5.8 4.5 7.6L6 28l6.1-3.6c1.3.3 2.6.4 3.9.4 7.7 0 13-4.1 13-9.7S23.7 5 16 5Z"/>',
 phone:'<path fill="currentColor" d="M8 3c-2 0-4 2-4 5 0 9 11 20 20 20 3 0 5-2 5-4l-6-4-3 3c-4-2-9-7-11-11l3-3-4-6Z"/>',
 yt:'<rect x="2" y="6" width="28" height="20" rx="6" fill="currentColor"/><path d="m13 11 9 5-9 5Z" fill="#ff0033"/>',
 camera:'<rect x="3" y="8" width="26" height="19" rx="4" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="m10 8 2-4h8l2 4" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="16" cy="17.5" r="5.5" fill="none" stroke="currentColor" stroke-width="2.5"/>',
 music:'<path fill="currentColor" d="M13 6 27 3v19a5 5 0 1 1-3-4.6V10l-8 2v13a5 5 0 1 1-3-4.6Z"/>',
 gmail:'<path d="M3 26V7l13 10L29 7v19" stroke="#4285f4" stroke-width="5" fill="none"/><path d="M3 7l13 10L29 7" stroke="#ea4335" stroke-width="5" stroke-linejoin="round" fill="none"/><path d="M29 12v14" stroke="#34a853" stroke-width="5"/><path d="M3 12v14" stroke="#4285f4" stroke-width="5"/>'
};
const appGlyph=(cls,fallback)=>iconPaths[cls]?'<svg viewBox="0 0 32 32" aria-hidden="true" class="ip-vector-icon">'+iconPaths[cls]+'</svg>':fallback;
function renderPhonePhoto(p,avatar,cls='ip-ig-photo'){return '<div class="ip-picture '+esc(cls)+'"><img src="'+esc(socialImageURL(socialPicture(p)))+'" alt="'+esc(p.loc||p.label||p.name||'English Island')+'" loading="lazy" decoding="async"></div>';}
function renderHomeScreen(ctx) {
  const { s, unreadMsg, unreadMail, activeTrack } = ctx;
  const apps = [
    { id: 'threads', label: 'Threads', glyph: '', cls: 'threads', badge: 0 },
    { id: 'threadlibrary', label: 'Threads Library', glyph: '', cls: 'threadlibrary', badge: 0 },
    {id:'settings',label:'設定',glyph:'⚙',cls:'settings',badge:0},
    {id:'notifications',label:'通知',glyph:'♧',cls:'notifications',badge:ctx.noticeCount},
    {id:'photos',label:'照片',glyph:'✿',cls:'photos',badge:0},
    { id: 'ig', label: 'Instagram', glyph: '', cls: 'ig', badge: 0 },
    { id: 'x', label: 'X', glyph: '', cls: 'x', badge: 0 },
    { id: 'netflix', label: 'Netflix', glyph: 'N', cls: 'netflix', badge: 0 },
    { id: 'youtube', label: 'YouTube', glyph: '▶', cls: 'yt', badge: 0 },
    { id: 'gmail', label: 'Gmail', glyph: 'M', cls: 'gmail', badge: unreadMail },
    { id: 'music', label: '音樂', glyph: '♫', cls: 'music', badge: 0 },
    { id: 'maps', label: '地圖', glyph: '🗺', cls: 'maps', badge: 0 },
    { id: 'camera', label: '相機', glyph: '📷', cls: 'camera', badge: 0 },
    { id: 'messages', label: '訊息', glyph: '💬', cls: 'msg', badge: unreadMsg },
    { id: 'phone', label: '電話', glyph: '📞', cls: 'phone', badge: 0 },
    { id: 'calendar', label: '行事曆', glyph: '📅', cls: 'cal', badge: Object.values(s.appointments || {}).filter(a => a.status === 'planned').length },
    { id: 'homes', label: '朋友家', glyph: '🏡', cls: 'homes', badge: 0 }
  ];
  const dateLabel = `Day ${s.day} · ${['早晨', '下午', '晚上'][s.slot] || '早晨'} · Windsor Island`;
  return `<div class="ip-homescreen">
    <div class="ip-widget-clock">
      <div class="ip-widget-date">${esc(dateLabel)}</div>
      <div class="ip-widget-bigtime">${esc(ctx.clockText(s.minute))}</div>
      <div class="ip-widget-sub">音樂選曲：${esc(activeTrack.title)} · 點圖示開啟 App</div>
    </div>
    <div class="ip-app-grid">
      ${apps.filter(a=>!['phone','messages','ig','music'].includes(a.id)).map(a => {
        const attr = a.id === 'threadlibrary' ? 'data-entry="threads"' : a.id === 'calendar' ? 'data-island-mode="calendar"' : a.id === 'homes' ? 'data-island-mode="homes"' : `data-phone-app="${a.id}"`;
        return `<button type="button" class="ip-app-tile" ${attr} aria-label="${esc(a.label)}"${a.id==='threadlibrary'?' data-thread-library-launcher="1"':''}>
          <span class="ip-app-icon ip-ic-${a.cls}">${appGlyph(a.cls,a.glyph)}${a.badge ? `<span class="ip-badge">${a.badge}</span>` : ''}</span>
          <span class="ip-app-label">${esc(a.label)}</span>
        </button>`;
      }).join('')}
    </div>
    <div class="ip-dock">
      <button type="button" class="ip-app-tile" data-phone-app="phone" aria-label="電話"><span class="ip-app-icon ip-ic-phone">${appGlyph("phone","")}</span></button>
      <button type="button" class="ip-app-tile" data-phone-app="messages" aria-label="訊息"><span class="ip-app-icon ip-ic-msg">${appGlyph("msg","")}${unreadMsg ? `<span class="ip-badge">${unreadMsg}</span>` : ''}</span></button>
      <button type="button" class="ip-app-tile" data-phone-app="ig" aria-label="Instagram"><span class="ip-app-icon ip-ic-ig">${appGlyph("ig","")}</span></button>
      <button type="button" class="ip-app-tile" data-phone-app="music" aria-label="音樂"><span class="ip-app-icon ip-ic-music">${appGlyph("music","")}</span></button>
    </div>
  </div>`;
}

// Story order is fixed when the feed is shown; marking a story as seen must not move it while the viewer is open.
let storyOrder=[];
function keepStoryOrder(ordered,openId){
  if(!openId)storyOrder=ordered.map(x=>x.id);
  else if(!storyOrder.includes(openId)){const open=ordered.find(x=>x.id===openId);if(open)storyOrder=[...ordered.filter(x=>x.author===open.author),...ordered.filter(x=>x.author!==open.author)].map(x=>x.id);}
  const rank=x=>{const i=storyOrder.indexOf(x.id);return i<0?storyOrder.length:i;};
  return [...ordered].sort((a,b)=>rank(a)-rank(b));
}
function renderInstagram(ctx) {
  const { s, ui, P, LOCS, RESIDENCES, npcLocation, avatar, translation } = ctx;
  const sub = ui.phoneSub || 'feed';
  const allNames = Object.keys(P);
  const storyName = sub.startsWith('story:') ? sub.slice(6) : '';
  const live=liveStories(s,P,npcLocation,RESIDENCES,IG_PROFILES),groups=storyGroups(live,s.phoneSocial.seen),ordered=keepStoryOrder(groups.flatMap(g=>g.items),sub.startsWith('storyid:')?sub.slice(8):''),highlights=s.phoneSocial.stories.filter(x=>s.phoneSocial.highlights[x.id]&&!s.phoneSocial.archive[x.id]),stories=[...ordered,...highlights.filter(x=>!live.some(y=>y.id===x.id))],story=stories.find(x=>x.id===sub.slice(8))||stories.find(x=>x.author===storyName),posts=[...ownFeed(s),...eventFeed(s,RESIDENCES)].sort((a,b)=>b.day-a.day||b.minute-a.minute).concat(IG_POSTS);
  const followingCounts={Chloe:486,Draco:219,Harry:374,Ron:562,Hermione:318,Percy:683,Annabeth:426,Luke:352,Eddie:187,Freddy:812,Susie:263,Theodore:114,Cassian:326,Adrian:285,Lucian:132,Clarisse:298,Jason:409,Pansy:531,Fred:647,George:618,Riven:204,Rowan:186,Vale:152,Moss:228};const profile=n=>n==='Chloe'?{handle:'chloe.windsor',bio:'English Island · little things',followers:'5,284',following:followingCounts.Chloe}:{...(IG_PROFILES[n]||{handle:n.toLowerCase(),bio:'',followers:'—'}),following:followingCounts[n]??'—'};
  if(sub==='dm')return renderMessagesApp(ctx);

  const icon=(name)=>'<svg viewBox="0 0 24 24" class="ip-line-icon" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+({home:'<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z"/>',search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',plus:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 7v10M7 12h10"/>',heart:'<path d="M20.8 4.8a5.5 5.5 0 0 0-8 0l-.8.9-.8-.9a5.5 5.5 0 0 0-8 7.6l8.8 8.3 8.8-8.3a5.5 5.5 0 0 0 0-7.6z"/>',send:'<path d="m22 2-7 20-4-9-9-4zM11 13 22 2"/>',comment:'<path d="M21 11.5a9 9 0 0 1-9 9c-1.4 0-2.7-.3-3.8-.9L3 21l1.4-5A9 9 0 1 1 21 11.5z"/>'}[name]||'')+'</svg>';
  const nav='<nav class="ip-ig-bottom"><button data-phone-app="ig" data-phone-sub="feed" aria-label="動態牆">'+icon('home')+'</button><button data-phone-app="ig" data-phone-sub="people" aria-label="搜尋好友">'+icon('search')+'</button><button data-phone-app="ig" data-phone-sub="compose" aria-label="新增貼文">'+icon('plus')+'</button><button data-phone-app="ig" data-phone-sub="activity" aria-label="活動通知">'+icon('heart')+'</button><button data-phone-app="ig" data-phone-sub="profile:Chloe" aria-label="我的個人檔案">'+avatar('Chloe')+'</button></nav>';
  const tabs='<div class="ip-ig-mast"><strong>Instagram</strong><div><button data-phone-app="ig" data-phone-sub="compose" aria-label="新增">'+icon('plus')+'</button><button data-phone-app="ig" data-phone-sub="activity" aria-label="活動通知">'+icon('heart')+'</button><button data-phone-app="ig" data-phone-sub="dm" data-island-chat="contacts" aria-label="私訊">'+icon('send')+'</button></div></div>';
  const photo=(p,cls='ip-ig-photo')=>renderPhonePhoto(p,avatar,cls);
  if(sub==='activity'){const notices=ctx.notices.filter(n=>n.app==='ig');return '<div class="ip-ig-mast ip-ig-internal"><button type="button" data-phone-app="ig" data-phone-sub="feed" aria-label="返回動態牆">‹</button><strong>通知</strong></div><div class="ip-body ip-ig-activity">'+(notices.length?notices.map(n=>'<div class="ip-notice-row"><button type="button" class="ip-notice-main" data-phone-app="ig" data-phone-sub="'+esc(n.sub||'feed')+'" data-social-notice="'+esc(n.id)+'">'+(P[n.n]?avatar(n.n):'')+'<span><strong>'+esc(n.n)+'</strong><small>'+esc(n.text)+'</small></span></button></div>').join(''):'<p class="muted">目前沒有新活動。</p>')+'</div>'+nav;}
  if(sub==='compose')return appTopBar('新增貼文','Instagram','','feed')+renderComposer(ctx)+nav;
  const own=groups.find(g=>g.author==='Chloe'),storyButton=(g,mine=false)=>'<button class="ip-ig-story" data-phone-app="ig" data-phone-sub="storyid:'+esc(g.first.id)+'" data-story-seen="'+esc(g.first.id)+'"><span class="ip-ig-ring '+(g.close?'close ':'')+(mine?'own-active ':'')+(g.seen?'seen':'')+'">'+avatar(g.author)+(mine?'<i>+</i>':'')+'</span><small>'+esc(mine?'你的限動':g.author)+'</small></button>';
  const storiesRow='<div class="ip-ig-stories" aria-label="限時動態">'+(own?storyButton(own,true):'<button class="ip-ig-story" data-phone-app="ig" data-phone-sub="compose"><span class="ip-ig-ring own">'+avatar('Chloe')+'<i>+</i></span><small>你的限動</small></button>')+groups.filter(g=>g.author!=='Chloe').map(g=>storyButton(g)).join('')+'</div>';
  if(story){
    const i=stories.findIndex(x=>x.id===story.id),prev=stories[i-1],next=stories[i+1],same=stories.filter(x=>x.author===story.author),pos=same.findIndex(x=>x.id===story.id);
    const go=(st,label)=>!st?'<button class="ip-story-nav" data-phone-app="ig" data-phone-sub="feed" aria-label="返回動態牆">'+label+'</button>':'<button class="ip-story-nav" data-phone-app="ig" data-phone-sub="storyid:'+esc(st.id)+'" data-story-seen="'+esc(st.id)+'" aria-label="'+label+'">'+label+'</button>';
    return '<div class="ip-fullstory '+(story.close?'close':'')+'">'+photo(story,'ip-fullstory-photo')+'<div class="ip-story-progress">'+same.map((x,j)=>'<span style="opacity:'+(j<=pos?1:.35)+'"></span>').join('')+'</div><div class="ip-fullstory-top">'+avatar(story.author)+'<div><strong>'+esc(profile(story.author).handle)+'</strong><small>'+ (story.close?'★ Close Friends':'限時動態')+'</small></div><button data-phone-app="ig" data-phone-sub="feed" aria-label="關閉">×</button></div><div class="ip-story-arrow">'+go(prev,'‹')+go(next,'›')+'</div><div class="ip-story-text">'+esc(story.text||story.caption)+(story.author!=='Chloe'&&(story.text||story.caption)?'<button type="button" class="btn sm" data-speak="'+esc(story.text||story.caption)+'" data-speak-character="'+esc(story.author)+'" aria-label="聽限時動態">🔊</button>':'')+translation(story.zh,s.lang)+'</div><div class="ip-story-foot">'+(story.author==='Chloe'?'<button data-phone-app="ig" data-phone-sub="compose">新增</button><button data-island-action="social-highlight" data-island-value="'+esc(story.id)+'">'+(s.phoneSocial.highlights[story.id]?'移除精選':'加入精選')+'</button><button data-island-action="social-delete" data-island-value="'+esc(story.id)+'">刪除</button>':'<button data-phone-app="ig" data-phone-sub="dm" data-island-chat="contact:'+esc(story.author)+'">傳送訊息…</button><button class="'+(s.phoneSocial.reactions[story.id]?'liked':'')+'" data-island-action="social-react" data-island-value="'+esc(story.id)+'">'+(s.phoneSocial.reactions[story.id]?'♥':'♡')+'</button>')+'</div></div>';
  }
  if(sub.startsWith('profile:')&&(P[sub.slice(8)]||sub.slice(8)==='Chloe')){
    const n=sub.slice(8),prof=profile(n),mine=n==='Chloe',minePosts=posts.filter(p=>p.author===n||p.collabs?.includes(n)),isPrivate=mine?s.phoneSocial.settings.private:PRIVATE_ACCOUNTS.includes(n),st=stories.find(x=>x.author===n);
    return appTopBar('@'+prof.handle,isPrivate?'私人帳號 · 已核准追蹤':'個人檔案','','feed')+'<div class="ip-body ip-profile"><div class="ip-profile-top">'+avatar(n)+'<div class="ip-profile-count"><span><strong>'+minePosts.length+'</strong>貼文</span><span><strong>'+esc(prof.followers)+'</strong>粉絲</span><span><strong>'+esc(prof.following)+'</strong>追蹤中</span></div></div><strong>'+esc(n==='Chloe'?'Chloe Windsor':P[n].zh)+'</strong><p>'+esc(prof.bio)+'</p><div class="row">'+(mine?'<button class="btn" data-phone-app="settings">編輯設定</button><button class="btn" data-phone-app="ig" data-phone-sub="archive">典藏</button><button class="btn" data-phone-app="ig" data-phone-sub="saved">收藏</button><button class="btn primary" data-phone-app="ig" data-phone-sub="compose">新增貼文</button>':'<button class="btn" data-phone-app="ig" data-phone-sub="dm" data-island-chat="contact:'+esc(n)+'">傳送訊息</button>')+(st?'<button class="btn" data-phone-app="ig" data-phone-sub="storyid:'+esc(st.id)+'" data-story-seen="'+esc(st.id)+'">限時動態</button>':'')+'</div>'+(mine&&highlights.length?'<h4>精選限動</h4><div class="ip-ig-stories">'+highlights.map(st=>'<button class="ip-ig-story" data-phone-app="ig" data-phone-sub="storyid:'+esc(st.id)+'"><span class="ip-ig-ring">'+photo(st,'ip-profile-photo')+'</span><small>回憶</small></button>').join('')+'</div>':'')+'<div class="ip-profile-grid">'+(minePosts.map(p=>'<button data-phone-app="ig" data-phone-sub="post:'+esc(p.id)+'">'+photo(p,'ip-profile-photo')+'</button>').join('')||'<p>尚未發文</p>')+'</div></div>'+nav;
  }
  if(sub==='archive'||sub==='saved'){const list=sub==='archive'?[...ownFeed(s,true),...s.phoneSocial.stories].filter(x=>s.phoneSocial.archive[x.id]):posts.filter(x=>s.phoneSocial.saved[x.id]);return appTopBar(sub==='archive'?'典藏':'已收藏','','','profile:Chloe')+'<div class="ip-body">'+(list.map(p=>'<article class="ip-ig-post">'+photo(p)+'<p>'+esc(p.caption||p.text)+'</p>'+(sub==='archive'?'<button class="btn" data-island-action="social-archive" data-island-value="'+esc(p.id)+'">移回個人檔案</button>':'<button class="btn" data-phone-app="ig" data-phone-sub="post:'+esc(p.id)+'">查看貼文</button>')+'</article>').join('')||'<p>尚未有內容。</p>')+'</div>'+nav;}
  if (sub === 'people') {
    return `${appTopBar('搜尋好友', '島內聯絡人帳號','','feed')}
      <div class="ip-body ip-people-body">
        <p class="small muted">點選朋友的頭像看限動、個人資料或私訊。</p>
        <div class="ip-ig-people">
          ${allNames.map(n => {
            const prof = IG_PROFILES[n] || { handle: n.toLowerCase(), bio: '', followers: '1k' };
            const hasHome = Boolean(RESIDENCES[n]);
            return `<article class="ip-ig-person">
              <div class="row between" style="gap:8px;align-items:center">
                <div class="row" style="gap:8px;align-items:center">${avatar(n)}<div><strong>${esc(P[n].zh)} · ${esc(n)}</strong><div class="small muted">@${esc(prof.handle)} · ${esc(prof.followers)}</div></div></div>
                <span class="tag neutral">${esc(P[n].accent)}</span>
              </div>
              <p class="small muted mt-sm mb-0">${esc(prof.bio)}</p>
              <div class="row mt-sm" style="gap:6px">
                <button type="button" class="btn sm" data-phone-app="ig" data-phone-sub="profile:${esc(n)}">個人檔案</button>
                <button type="button" class="btn sm primary" data-phone-app="ig" data-phone-sub="dm" data-island-chat="contact:${esc(n)}">私訊 DM</button>
                ${hasHome ? `<button type="button" class="btn sm" data-island-action="friend-request-visit" data-island-value="${esc(n)}">🚪 拜訪</button>` : ''}
              </div>
            </article>`;
          }).join('')}
        </div>
      </div>${nav}`;
  }

  const feedHtml = posts.filter(p=>!sub.startsWith('post:')||p.id===sub.slice(5)).map(post => {
    const prof = profile(post.author),mine=post.author==='Chloe',comments=[...commentsFor(post,s),...(s.phoneSocial.freeComments[post.id]||[])];
    const liked = Boolean(s.igLikes?.[post.id]);
    const pickedIdx = Number.isInteger(s.igReplies?.[post.id]) ? s.igReplies[post.id] : null;
    const picked = pickedIdx !== null ? post.replies[pickedIdx] : null;
    const accent = P[post.author]?.accent === '美式' ? 'en-US' : 'en-GB';
    return `<article class="ip-ig-post">
      <div class="ip-ig-post-head">
        <button type="button" class="ip-ig-author" data-phone-app="ig" data-phone-sub="profile:${esc(post.author)}">${avatar(post.author)}<span><strong>@${esc(prof.handle)}${post.collabs?.length?' · '+post.collabs.map(n=>esc(profile(n).handle)).join(' &amp; '):''}</strong><small>${esc(post.loc)} · ${esc(post.time)}</small></span></button>
        <button type="button" class="btn sm" data-speak="${esc(post.caption.replace(/#\S+/g, ''))}" data-speak-character="${esc(post.author)}" data-speak-accent="${accent}">🔊</button>
      </div>
      ${photo(post)}
      <div class="ip-ig-actions">
        <button type="button" class="ip-icon-act ${liked ? 'liked' : ''}" data-island-action="ig-like" data-island-value="${esc(post.id)}">${liked ? '♥' : '♡'} ${post.likes + (liked ? 1 : 0)}</button>
        <button class="ip-icon-act" data-island-action="social-save" data-island-value="${esc(post.id)}" aria-label="收藏">${s.phoneSocial.saved[post.id]?'▣':'▢'}</button>${mine?`<button class="ip-icon-act" data-island-action="social-archive" data-island-value="${esc(post.id)}">典藏</button><button class="ip-icon-act" data-island-action="social-delete" data-island-value="${esc(post.id)}">刪除</button>`:`<button type="button" class="ip-icon-act" data-phone-app="ig" data-phone-sub="dm" data-island-chat="contact:${esc(post.author)}">${icon("send")}</button>`}
      </div>
      <p class="ip-ig-cap"><strong>@${esc(prof.handle)}</strong> ${esc(post.caption)}</p>
      ${translation(post.zh, s.lang)}${post.audience==="close"?'<small class="ip-close-label">★ 摯友</small>':""}${post.tags?.length?`<p class="small muted">標註：${post.tags.map(n=>"@"+esc(profile(n).handle)).join(" · ")}</p>`:""}${comments.length?`<details class="ip-social-comments"><summary>查看 ${comments.length} 則留言</summary>${comments.map(c=>`<p><strong>@${esc(profile(c.n).handle)}</strong> ${esc(c.t)}${c.n!=='Chloe'?`<button type="button" class="btn sm" data-speak="${esc(c.t)}" data-speak-character="${esc(c.n)}" aria-label="聽留言">🔊</button>`:''}${translation(c.z,s.lang)}</p>`).join("")}</details>`:""}
      ${freeCommentBox(post.id,post.author)}
      ${mine?"":picked ? `<div class="ip-ig-comment">
        <div><strong>@chloe.windsor</strong> ${esc(picked.t)}</div>
        <div class="mt-sm"><strong>@${esc(prof.handle)}</strong> ${esc(picked.r)}</div>
        ${translation(picked.rz, s.lang, '查看回覆中文')}
      </div>` : `<details class="ip-social-comments"><summary>新增留言</summary><div class="ip-ig-reply-box">
        ${post.replies.map((r, i) => `<button type="button" class="ip-reply-chip" data-island-action="ig-reply" data-island-value="${esc(post.id)}|${i}">${esc(r.t)}</button>`).join('')}
      </div></details>`}
    </article>`;
  }).join('');

  return `${tabs}
    <div class="ip-body">
      ${sub.startsWith('post:')?'<button class="btn sm" data-phone-app="ig" data-phone-sub="feed">← 動態牆</button>':storiesRow}
      ${feedHtml}
    </div>${nav}`;
}

function freeCommentBox(id,author){return '<div class="ip-free-compose"><input class="field" maxlength="500" placeholder="留言…" aria-label="留言"><button type="button" data-island-action="social-free-comment" data-island-value="'+esc(JSON.stringify({id,author}))+'">送出</button></div>';}
function renderThreadsX(ctx) {
  const { s, ui, P, avatar, translation } = ctx;
  const tab = ui.phoneApp === 'x' ? 'x' : 'threads';
  const posts = [...s.phoneSocial.micro.filter(p=>p.platform===tab).slice().reverse(),...THREADS_POSTS.filter(p => p.platform === tab)];
  return `<div class="ip-micro-mast"><button data-phone-home="1" aria-label="返回桌面">‹</button><span class="ip-micro-logo">${appGlyph(tab,'')}</span><small>${tab==='threads'?'Threads':'X'}</small></div><div class="ip-social-head"><span>${tab==='threads'?'For you · 日常':'Following · 正在追蹤'}</span><small>English Island</small></div>
    <div class="ip-body">${tab==='threads'?'<button type="button" class="ip-thread-library-link" data-entry="threads"><strong>Threads Library</strong><small>串文閱讀 · 收藏與私人書架 →</small></button>':''}<div class="ip-free-compose ip-micro-compose"><textarea class="field" maxlength="${tab==='x'?280:500}" placeholder="${tab==='x'?'What’s happening?':'Start a thread…'}" aria-label="發文"></textarea><button data-island-action="social-text-post" data-island-value="${tab}">發佈</button></div>
      ${posts.map(p => {
        const prof = IG_PROFILES[p.author] || { handle: p.author==='Chloe'?'chloe.windsor':p.author.toLowerCase() };
        const liked = Boolean(s.threadLikes?.[p.id]);
        const replyIdx = Number.isInteger(s.threadReplies?.[p.id]) ? s.threadReplies[p.id] : null;
        const accent = P[p.author]?.accent === '美式' ? 'en-US' : 'en-GB';
        return `<article class="ip-thread-card">
          <div class="row between" style="gap:8px;align-items:center">
            <div class="row" style="gap:8px;align-items:center">${avatar(p.author)}<div><strong>${esc(p.author)}</strong> <span class="small muted">@${esc(prof.handle)} · ${esc(p.time)}</span></div></div>
            <button type="button" class="btn sm" data-speak="${esc(p.text.replace(/#\S+/g, ''))}" data-speak-character="${esc(p.author)}" data-speak-accent="${accent}">🔊</button>
          </div>
          <p class="ip-thread-text">${esc(p.text)}</p>
          ${translation(p.zh, s.lang)}${(s.phoneSocial.freeComments[p.id]||[]).map(c=>`<p class="small"><strong>${esc(c.n)}</strong> ${esc(c.t)}${c.n!=='Chloe'?`<button type="button" class="btn sm" data-speak="${esc(c.t)}" data-speak-character="${esc(c.n)}" aria-label="聽留言">🔊</button>`:''}${translation(c.z,s.lang)}</p>`).join('')}${freeCommentBox(p.id,p.author)}
          ${p.note?`<details class="ip-social-learn"><summary>語感筆記</summary><div class="ip-vocab-tip">${esc(p.note)}</div></details>`:''}
          <div class="row mt-sm" style="gap:8px">
            <button type="button" class="ip-icon-act ${liked ? 'liked' : ''}" data-island-action="thread-like" data-island-value="${esc(p.id)}">${liked ? '♥' : '♡'} ${p.likes + (liked ? 1 : 0)}</button>
            ${replyIdx !== null ? '<span class="small muted">已回覆</span>' : ''}
          </div>
          ${p.author==='Chloe'?'':replyIdx !== null
            ? `<div class="ip-ig-comment"><strong>@chloe.windsor</strong> ${esc(p.replies[replyIdx].t)}${translation(p.replies[replyIdx].z, s.lang, '中文')}</div>`
            : `<details class="ip-social-comments"><summary>回覆</summary><div class="ip-ig-reply-box">${p.replies.map((r, i) => `<button type="button" class="ip-reply-chip" data-island-action="thread-reply" data-island-value="${esc(p.id)}|${i}">${esc(r.t)}</button>`).join('')}</div></details>`}
        </article>`;
      }).join('')}
    </div>`;
}

function renderMessagesApp(ctx) {
  const { s, ui, P, EVENTS, deliveredMessages, findMessage, conversation, renderContacts, renderGroups, avatar, clockText } = ctx;
  const chat = String(ui.islandChat || '');
  const messages = deliveredMessages(s);
  let body = '';
  if (chat === 'contacts' || chat.startsWith('contact:')) {
    body = `${chat==='contacts'?'<div class="mb-sm"><button type="button" class="btn sm" data-island-chat="">← 全部訊息</button></div>':''}${renderContacts(s, ui)}`;
  } else if (chat.startsWith('group')) {
    body = renderGroups(s, ui);
  } else {
    const selected = findMessage(s, chat);
    body = `<div class="row mb-sm" style="gap:6px">
      <button type="button" class="btn sm primary" data-island-chat="contacts">👥 23 位聯絡人</button>
      <button type="button" class="btn sm" data-phone-app="ig" data-phone-sub="people">📸 切到 IG 好友</button>
    </div>
    ${selected
      ? `<div class="mb-sm"><button type="button" class="btn sm" data-island-chat="">← 全部訊息</button></div>${conversation(selected.ev, s, 'msg', selected)}`
      : `<div class="stack">${messages.map(([key, info]) => {
          const ev = EVENTS.find(x => x.id === info.id);
          return `<button type="button" class="island-message" data-island-chat="${esc(key)}">${avatar(ev.n)}<span><strong>${esc(ev.n)}${s.read[key] ? '' : ' · 未讀'}</strong><small>Day ${info.day} · ${clockText(info.minute)} · ${esc(ev.t)}</small></span><span>›</span></button>`;
        }).join('')}</div>`}
    <div class="mt-md">${renderGroups(s, ui)}</div>`;
  }
  return `${appTopBar(ui.phoneApp==='ig'?'Instagram Direct':'訊息',ui.phoneApp==='ig'?'島內私訊 · 與訊息共用紀錄':'朋友與群組','',ui.phoneApp==='ig'?'feed':'')}${ui.phoneApp==='ig'?'<div class="ip-segbar"><button class="ip-seg" data-phone-app="ig" data-phone-sub="feed">← 動態牆</button><button class="ip-seg active" data-phone-app="ig" data-phone-sub="dm" data-island-chat="contacts">私訊</button></div>':''}
    <div class="ip-body">${body}${chat.startsWith('contact:')||(/^group:/.test(chat))?`<div class="ip-free-compose ip-chat-compose"><input class="field" maxlength="1000" aria-label="輸入訊息" placeholder="Message…"><button type="button" data-island-action="phone-free-message" data-island-value="${esc(chat)}">↑</button></div>`:''}</div>`;
}

function renderPhoneDialer(ctx) {
  const { s, ui, P, RESIDENCES, avatar, portrait, translation } = ctx;
  const calling = ui.phoneSub && Object.hasOwn(P, ui.phoneSub) ? ui.phoneSub : '';
  if (calling) {
    const g = CALL_GREETINGS[calling] || { en: "Hey Chloe! Lovely to hear from you.", zh: '嗨克洛伊！很高興接到妳的電話。' };
    const accent = P[calling].accent === '美式' ? 'en-US' : 'en-GB';
    return `${appTopBar('通話中', P[calling].zh + ' · ' + P[calling].accent)}
      <div class="ip-body ip-call-screen">
        <div class="ip-call-portrait">${portrait(calling)}</div>
        <h3>${esc(calling)} · ${esc(P[calling].zh)}</h3>
        <div class="small muted">English Island Voice · ${esc(P[calling].accent)}口音</div>
        <div class="ip-call-quote">“${esc(g.en)}”</div>
        ${translation(g.zh, s.lang)}
        <div class="row mt-md" style="justify-content:center;gap:8px">
          <button type="button" class="btn primary sm" data-speak="${esc(g.en)}" data-speak-character="${esc(calling)}" data-speak-accent="${accent}">播放語音示範</button>
          <button type="button" class="btn sm" data-act="openPronunciation" data-shadow-text="${esc(g.en)}" data-shadow-zh="${esc(g.zh)}" data-shadow-accent="${accent}" data-shadow-character="${esc(calling)}" data-shadow-title="${esc(calling + ' 電話口說練習')}">🎙 跟讀錄音</button>
          ${RESIDENCES[calling] ? `<button type="button" class="btn sm" data-island-action="friend-request-visit" data-island-value="${esc(calling)}">🚪 去他家</button>` : ''}
        </div>
        <button type="button" class="ip-hangup-btn" data-phone-app="phone" data-phone-sub="">📵 結束通話</button>
      </div>`;
  }
  return `${appTopBar('電話 Phone', '聯絡人 · 模擬通話')}
    <div class="ip-body">
      <p class="small muted">點選聯絡人開始模擬通話。語音示範不代表角色的真人聲音。</p>
      <div class="ip-contact-list">
        ${Object.keys(P).map(n => `<div class="ip-contact-row">
          <div class="row" style="gap:8px;align-items:center">${avatar(n)}<div><strong>${esc(s.phoneSocial.settings.nicknames[n]||P[n].zh)} · ${esc(n)}</strong><div class="small muted">${esc(P[n].accent)} · @${esc(IG_PROFILES[n]?.handle || n.toLowerCase())}</div></div></div>
          <button type="button" class="btn sm primary" data-phone-app="phone" data-phone-sub="${esc(n)}">📞 撥打</button>
        </div>`).join('')}
      </div>
    </div>`;
}

function renderGmail(ctx) {
  const { s, ui, avatar, translation } = ctx;
  const openMail = GMAIL_INBOX.find(m => m.id === ui.phoneSub);
  if (openMail) {
    return `${appTopBar('Gmail', '商務與生活英文信箱')}
      <div class="ip-body">
        <button type="button" class="btn sm mb-sm" data-phone-app="gmail" data-phone-sub="">← 收件匣</button>
        <div class="ip-mail-view">
          <h3 style="margin:0 0 6px">${esc(openMail.subject)}</h3>
          <div class="row" style="gap:8px;align-items:center;margin-bottom:10px">${avatar(openMail.sender)}<div class="small muted"><strong>${esc(openMail.from)}</strong><br>${esc(openMail.time)}</div></div>
          <pre class="ip-mail-body">${esc(openMail.body)}</pre>
          ${translation(openMail.zh, s.lang, '查看整封信中文')}
          <div class="ip-vocab-tip mt-sm">📌 本信實用商務／生活詞：${esc(openMail.vocab.join(' · '))}</div>
          <div class="row mt-sm" style="gap:6px">
            <button type="button" class="btn sm primary" data-speak="${esc(openMail.body)}" data-speak-character="${esc(openMail.sender)}" data-speak-accent="en-GB">🔊 朗讀整封信</button>
            <button type="button" class="btn sm" data-phone-app="messages" data-island-chat="contact:${esc(openMail.sender)}">↩ 回訊給 ${esc(openMail.sender)}</button>
          </div>
        </div>
      </div>`;
  }
  return `${appTopBar('Gmail', '收件匣 · ' + GMAIL_INBOX.length + ' 封')}
    <div class="ip-body">
      <p class="small muted">用道地英式商務與生活書信練習 TOEIC / IELTS 閱讀語感！</p>
      <div class="stack">
        ${GMAIL_INBOX.map(m => {
          const read = Boolean(s.gmailRead?.[m.id]);
          return `<button type="button" class="ip-mail-row ${read ? 'read' : 'unread'}" data-phone-app="gmail" data-phone-sub="${esc(m.id)}" data-island-action="gmail-read" data-island-value="${esc(m.id)}">
            ${avatar(m.sender)}
            <div class="ip-mail-meta">
              <div class="row between"><strong>${esc(m.sender)}${read ? '' : ' · 新信'}</strong><small class="muted">${esc(m.time)}</small></div>
              <div class="ip-mail-subj">${esc(m.subject)}</div>
              <small class="muted">${esc(m.preview)}</small>
            </div>
          </button>`;
        }).join('')}
      </div>
    </div>`;
}

function renderNetflix(ctx) {
  const { store, ui } = ctx;
  const tab = ui.phoneSub === 'series' ? 'series' : 'movies';
  const lessons = store.getCurriculum().lessons.filter(l => l.kind !== 'press' && !/^press-lab-|^LAB-/i.test(l.id + ' ' + l.episode));
  const movies = lessons.filter(l => /^film-|^STORY-|^BRIT-/i.test(l.id + ' ' + l.episode) || /FEATURE FILM|單部完結/i.test(l.series || ''));
  const series = lessons.filter(l => !movies.includes(l));
  const list = tab === 'movies' ? movies : series;

  return `${appTopBar('NETFLIX', '追劇＆單部完結電影練英文')}
    <div class="ip-nf-wrap">
      <div class="ip-nf-hero">
        <span class="ip-nf-logo">NETFLIX · ENGLISH CINEMA</span>
        <h3>${tab === 'movies' ? '🎬 單部完結電影（一次看完結局！）' : '📺 英文原創連續劇集（分集追劇）'}</h3>
        <p class="small" style="opacity:.86;margin:4px 0 0">${tab === 'movies'
          ? '全新收錄 2 部完整結局獨立電影（FILM-01 / FILM-02）＋ 單篇短片，點開就能邊看劇情、點字查詞、聽朗讀與做測驗！'
          : '全新推出 2 部新影集首播《Baker Street & Beyond》與《Pacific Daylight》，連同《The Gentlemen》與《The Experiment》都能直接追！'}</p>
      </div>
      <div class="ip-segbar ip-nf-seg">
        <button type="button" class="ip-seg ${tab === 'movies' ? 'active' : ''}" data-phone-app="netflix" data-phone-sub="movies">🎬 單部電影 (${movies.length})</button>
        <button type="button" class="ip-seg ${tab === 'series' ? 'active' : ''}" data-phone-app="netflix" data-phone-sub="series">📺 連續影集 (${series.length})</button>
      </div>
      <div class="ip-nf-grid">
        ${list.map(l => {
          const cov = getEpisodeCover(l.episode) || { src: './assets/posters/royal-delusion.webp', teaser: l.subtitle || '' };
          const done = Boolean(store.getProgress().reading?.[l.id]?.done);
          return `<button type="button" class="ip-nf-card" data-open-lesson="${esc(l.id)}" data-target-view="cinema">
            <div class="ip-nf-thumb"><img src="${esc(cov.src)}" alt="${esc(l.title)}" loading="lazy" decoding="async"><span class="ip-nf-ep">${esc(l.episode || l.id)}</span>${done ? '<span class="ip-nf-done">✓ 已看</span>' : ''}</div>
            <div class="ip-nf-meta">
              <strong>${esc(l.title)}</strong>
              <small>${esc(l.series || 'Cinema')} · ${(l.words || []).length} 詞 · ${(l.quiz || []).length} 題</small>
            </div>
          </button>`;
        }).join('')}
      </div>
    </div>`;
}

function renderYouTube() {
  const channels = [
    { title: 'THE ACTING LAB · 14 幕短篇劇場與跟讀錄音', ch: 'Acting Lab Studio · 含逐字稿＋錄音匯出', thumb: './assets/posters/royal-delusion.webp', entry: 'acting', badge: '🎙 口說跟讀' },
    { title: '79 檔真人英美原聲庫（The North Wind RP ＋ 經典短篇）', ch: 'Human Audio Vault · 100% 真人錄音', thumb: './assets/posters/everyday-stories.webp', entry: 'listening', badge: '🎧 真人原聲' },
    { title: 'TOEFL 美式校園講座與學術對話聽力', ch: 'US Academic Channel · 鎖定 en-US 美式口音', thumb: './assets/posters/press-editorial.webp', entry: 'toefl', badge: '🇺🇸 美式聽力' },
    { title: '英式英文反諷、低調幽默與 Mayfair 社交課', ch: 'British Club · 鎖定 en-GB 英式口音', thumb: './assets/covers/story-001.webp', entry: 'british', badge: '🇬🇧 英式幽默' }
  ];
  return `${appTopBar('YouTube', '聽力、短篇劇場與英美發音頻道')}
    <div class="ip-body">
      <div class="stack">
        ${channels.map(c => `<button type="button" class="ip-yt-card" data-entry="${esc(c.entry)}">
          <div class="ip-yt-thumb"><img src="${esc(c.thumb)}" alt="${esc(c.title)}" loading="lazy" decoding="async"><span>${esc(c.badge)}</span></div>
          <div class="ip-yt-info"><strong>${esc(c.title)}</strong><small class="muted">${esc(c.ch)}</small></div>
        </button>`).join('')}
        <details class="media-fold"><summary>貼上 YouTube 連結播放與收藏</summary><section data-pocket-media="youtube" class="stack"></section></details>
      </div>
    </div>`;
}

const musicCredit=t=>[t.composer,t.performer].filter(Boolean).join(' · ');
// The player keeps running without a page render, so the "now playing" card is updated in place when the song changes.
export function syncMusicCard(){
  const card=document.querySelector('[data-music-card]'),{track:t,playing}=musicState();
  document.querySelectorAll('.vinyl').forEach(v=>{
    if(v.classList.contains('playing')!==playing)v.classList.toggle('playing',playing);
    const img=v.querySelector('img');if(img.getAttribute('src')!==t.cover){img.src=t.cover;img.alt=t.title;}
    const pick=v.parentElement.querySelector('[aria-label="選擇唱片"]');if(pick&&pick.value!==t.id&&document.activeElement!==pick)pick.value=t.id;
  });
  if(!card||card.dataset.musicCard===t.id)return;
  card.dataset.musicCard=t.id;
  const link=card.querySelector('[data-music-source]');
  card.querySelector('.ip-music-meta .tag').textContent=t.mood;
  card.querySelector('.ip-music-meta h3').textContent=t.title;
  card.querySelector('[data-music-credit]').textContent=musicCredit(t);
  card.querySelector('[data-music-license]').textContent=t.license;
  link.hidden=!t.sourceUrl;link.href=t.sourceUrl||'';
}
function renderMusic(ctx) {
  // Uses the shared music player: songs keep playing when you leave this screen or the phone.
  const activeTrack = musicState().track;
  return `${appTopBar('音樂 Music', MUSIC_TRACKS.length + ' 首合法免費古典名曲')}
    <div class="ip-body">
      <div class="ip-music-now" data-music-card="${esc(activeTrack.id)}">
        <div class="vinyl"><div class="vinyl-disc" aria-hidden="true"></div><img class="ip-music-cover" src="${esc(activeTrack.cover)}" alt="${esc(activeTrack.title)}" loading="eager" decoding="async"></div>
        <div class="ip-music-meta">
          <span class="tag ok">${esc(activeTrack.mood)}</span>
          <h3 style="margin:6px 0 2px">${esc(activeTrack.title)}</h3>
          <div class="small muted" data-music-credit>${esc(musicCredit(activeTrack))}</div>
        </div>
        ${controlsHTML()}
        <div class="small muted mt-sm">授權：<span data-music-license>${esc(activeTrack.license)}</span> <a href="${esc(activeTrack.sourceUrl||'')}" target="_blank" rel="noopener noreferrer" data-music-source ${activeTrack.sourceUrl?'':'hidden'}>來源 ↗</a>　·　地圖上的「♫ 音樂」也是同一個播放器。</div>
      </div>
      <section data-pocket-media="apple" class="stack"></section>
      <h4>全部曲目（${MUSIC_TRACKS.length} 首）</h4>
      <div class="ip-music-list">
        ${MUSIC_TRACKS.map((t, i) => `<button type="button" class="ip-track-row ${t.id === activeTrack.id ? 'active' : ''}" data-music-track="${esc(t.id)}">
          <span class="ip-track-num">${i + 1}</span>
          <span class="ip-track-info"><strong>${esc(t.title)}</strong><small class="muted">${esc(t.composer)} · ${esc(t.mood)}</small></span>
          <span class="small muted">${esc(t.duration)}</span>
        </button>`).join('')}
      </div>
    </div>`;
}

function renderMapsApp(ctx) {
  const { s, P, LOCS, RESIDENCES, npcLocation, avatar } = ctx;
  const curLoc = LOCS.find(l => l.id === s.place);
  const publicLocs = LOCS.filter(l => !l.host);
  return `${appTopBar('地圖 Maps', '英語島即時定位 · 23 位好友')}
    <div class="ip-body">
      <div class="ip-map-banner">
        <strong>📍 Chloe 目前位於：${esc(curLoc?.name || '溫莎小屋')}</strong>
        <div class="small muted">${esc(curLoc?.en || 'Windsor House')} · Day ${s.day} ${ctx.clockText(s.minute)}</div>
      </div>
      <h4 class="mt-md mb-sm">公共地點快速移動</h4>
      <div class="row" style="gap:6px">
        ${publicLocs.map(l => `<button type="button" class="btn sm ${s.place === l.id ? 'primary' : ''}" data-island-action="go" data-island-value="${esc(l.id)}">${esc(l.name)}</button>`).join('')}
      </div>
      <h4 class="mt-md mb-sm">朋友們現在在哪裡</h4>
      <div class="ip-contact-list">
        ${Object.keys(P).map(n => {
          const lid = npcLocation(n, s);
          const loc = LOCS.find(x => x.id === lid);
          const hasHome = Boolean(RESIDENCES[n]);
          return `<div class="ip-contact-row">
            <div class="row" style="gap:8px;align-items:center">${avatar(n)}<div><strong>${esc(P[n].zh)} · ${esc(n)}</strong><div class="small muted">📍 ${esc(loc?.name || '私人休息中')}</div></div></div>
            ${hasHome ? `<button type="button" class="btn sm" data-island-action="friend-request-visit" data-island-value="${esc(n)}">🚪 拜訪</button>` : (loc && !loc.host ? `<button type="button" class="btn sm" data-island-action="go" data-island-value="${esc(loc.id)}">前往</button>` : '')}
          </div>`;
        }).join('')}
      </div>
    </div>`;
}

function renderCameraApp(ctx) {
  const { s, store, LOCS, ROOM_THEMES, RESIDENCES } = ctx;
  const loc = LOCS.find(l => l.id === s.place);
  let viewImg = './assets/rooms/windsor-bedroom-furnished.webp';
  let sceneLabel = 'Windsor House · 溫莎小屋';
  if (s.place === 'home' && ROOM_THEMES[s.roomTheme]) {
    viewImg = ROOM_THEMES[s.roomTheme].img;
    sceneLabel = ROOM_THEMES[s.roomTheme].name;
  } else if (loc?.host && RESIDENCES[loc.host]) {
    const res = RESIDENCES[loc.host];
    const r = res.rooms.find(x => x.id === s.friendRooms?.[loc.host]) || res.rooms[0];
    viewImg = r?.img || res.img;
    sceneLabel = `${res.zh} · ${r?.zh || ''}`;
  } else if (loc?.art) {
    viewImg = `./assets/posters/${loc.art}.webp`;
    sceneLabel = loc.name;
  }
  if(s.place==='cafe'){viewImg='./assets/social/afternoon-tea.svg';sceneLabel='Copper Kettle · 下午茶';}else if(s.place==='beach'){viewImg='./assets/social/blue-lemonade.svg';sceneLabel='海邊 · 日常';}else if(s.place==='cinema'){viewImg='./assets/social/movie-night-preview.svg';sceneLabel='電影夜';}
  const photos = Array.isArray(s.phonePhotos) ? s.phonePhotos : [];
  const photoMode=ctx.ui.phoneSub||'scene';
  const tickets = Object.keys(s.tickets || {});
  const memories=Object.values(s.phoneSocial.memory).filter(m=>m.day<s.day||m.day===s.day&&m.minute<=s.minute).sort((a,b)=>b.day-a.day||b.minute-a.minute);
  const memoryLabels={birthday:'生日',festival:'節慶',appointment:'赴約',movie:'電影',gather:'聚會','home-activity':'居家活動','study-circle':'共同學習'};
  const memoryCategory=photoMode.startsWith('memories:')?photoMode.split(':')[1]:'all';
  const selectedMemories=memories.filter(m=>memoryCategory==='all'||(memoryCategory==='study'?m.kind==='study-circle':memoryCategory==='home'?['home-activity','gather'].includes(m.kind):['birthday','festival','appointment','movie'].includes(m.kind)));
  const photoTabs=ctx.ui.phoneApp==='photos'?'<div class="ip-segbar">'+[['','相簿'],['memories','共同回憶'],['library','日常素材庫']].map(([id,label])=>'<button class="ip-seg '+((['memories','library'].find(k=>photoMode.startsWith(k))||'')===id?'active':'')+'" data-phone-app="photos" data-phone-sub="'+id+'">'+label+'</button>').join('')+'</div>':'';
  if(ctx.ui.phoneApp==='photos'&&(photoMode==='memories'||photoMode.startsWith('memories:')))return appTopBar('共同回憶')+photoTabs+'<div class="ip-body"><div class="ip-segbar">'+[['all','全部'],['study','陪讀'],['home','居家'],['events','活動']].map(([id,label])=>'<button class="ip-seg '+(memoryCategory===id?'active':'')+'" data-phone-app="photos" data-phone-sub="memories:'+id+'">'+label+'</button>').join('')+'</div><p class="small muted">回憶只在本機顯示；插圖為情境示意，不會自動發文。私人學習內容不會帶入相簿。</p>'+(selectedMemories.map(m=>'<article class="ip-ig-post">'+renderPhonePhoto({...m,img:m.kind==='gather'?gatheringArt(m.people?.[1],m.people?.[2],m.day):m.img,subjects:m.people},ctx.avatar)+'<p>'+esc(m.label)+'</p><small>'+esc(memoryLabels[m.kind]||'回憶')+' · '+(m.illustration?'情境插圖 · ':'')+'Day '+m.day+' · '+m.people.map(esc).join(' · ')+'</small><button class="btn" data-island-action="social-memory-photo" data-island-value="'+esc(m.id)+'" '+(photos.some(p=>p.memoryId===m.id)?'disabled':'')+'>加入相簿</button></article>').join('')||'<p>完成邀約或聚會後，回憶將顯示於此。</p>')+'</div>';
  if(ctx.ui.phoneApp==='photos'&&photoMode==='library')return appTopBar('日常素材庫')+photoTabs+'<div class="ip-body"><p class="small muted">Figma 日常照片素材。可加入相簿再發文；素材是情境插畫，並非實際發生的活動。</p><div class="ip-photo-grid">'+DAILY_PHOTO_ASSETS.map(p=>'<figure class="ip-photo-card">'+renderPhonePhoto(p,ctx.avatar,'ip-album-photo')+'<figcaption>'+esc(p.name)+'<button class="btn sm" data-island-action="social-library-photo" data-island-value="'+esc(p.img)+'" '+(photos.some(x=>x.libraryAsset===p.img)?'disabled':'')+'>加入相簿</button></figcaption></figure>').join('')+'</div></div>';
  return `${appTopBar(ctx.ui.phoneApp==='photos'?'照片':'相機', '英語島日常')}${photoTabs}
    <div class="ip-body">
      ${ctx.ui.phoneApp==="photos"?"":`<div class="ip-cam-finder">
        <img src="${esc(socialImageURL(viewImg))}" alt="${esc(sceneLabel)}" loading="eager" decoding="async">
        <div class="ip-cam-overlay"><span>1× · PHOTO</span><span>${esc(sceneLabel)}</span></div>
      </div>
      <div class="row mt-sm" style="justify-content:center">
        <button type="button" class="ip-shutter-btn" data-island-action="phone-snap" data-island-value="${esc(JSON.stringify({img:viewImg,label:sceneLabel,mode:photoMode}))}" aria-label="拍下此刻">●</button>
      </div><div class="ip-segbar">${[['scene','場景'],['group','共同回憶']].map(([k,t])=>'<button class="ip-seg '+(photoMode===k?'active':'')+'" data-phone-app="camera" data-phone-sub="'+k+'">'+t+'</button>').join('')}</div><button class="btn" data-phone-app="photos">開啟相簿</button>`}
      <h4 class="mt-md mb-sm">我的相簿（${photos.length} 張）</h4><button class="btn sm" data-phone-app="ig" data-phone-sub="compose">分享到 Instagram</button>
      ${photos.length ? `<div class="ip-photo-grid">
        ${photos.slice().reverse().map(ph => `<figure class="ip-photo-card">${renderPhonePhoto(ph,ctx.avatar,"ip-album-photo")}<figcaption><strong>${esc(ph.label)}</strong><small>Day ${ph.day} · ${esc(ph.time)} · ${esc(ph.note)}${ph.subjects?.length?' · 同行：'+ph.subjects.map(esc).join('、'):''}</small></figcaption></figure>`).join('')}
      </div>` : ctx.ui.phoneApp==='photos' ? '<p class="small muted">相簿還沒有照片。用相機拍下此刻，或從日常素材庫加入。</p><button class="btn sm primary" data-phone-app="camera">開啟相機</button>' : '<p class="small muted">按下上方快門，就能把溫莎小屋、朋友家或海灘的瞬間存進 iPhone 相簿！</p>'}
      ${tickets.length ? `<h4 class="mt-md mb-sm">🎟 收藏電影票根（${tickets.length}）</h4><div class="ticket-wall">${tickets.map(id => {
        const l = store.getCurriculum().lessons.find(x => x.id === id);
        return `<span class="ticket-stub">🎟 ${esc(l?.episode || id)}</span>`;
      }).join('')}</div>` : ''}
    </div>`;
}

function renderLockScreen(ctx){const {s,notices,clockText}=ctx,settings=s.phoneSocial.settings;return '<div class="ip-lockscreen"><div class="ip-lock-date">English Island · Day '+s.day+'</div><div class="ip-lock-time">'+esc(clockText(s.minute))+'</div><div class="ip-lock-notices">'+(!settings.dnd&&settings.notify&&notices.length?notices.slice(0,3).map(n=>'<button data-phone-app="'+esc(n.app)+'" data-phone-sub="'+esc(n.sub||'')+'" '+(n.chat?'data-island-chat="'+esc(n.chat)+'" ':'')+'data-social-notice="'+esc(n.id)+'"><strong>'+esc(n.n)+'</strong><span>'+esc(settings.preview?n.text:'新通知')+'</span></button>').join(''):'<small>'+ (settings.dnd?'勿擾模式':'沒有新通知')+'</small>')+'</div><button class="ip-unlock" data-phone-home="1">向上開啟　⌃</button></div>';}
function renderNotifications(ctx){const {s,notices,avatar}=ctx;return appTopBar('通知中心',s.phoneSocial.settings.dnd?'勿擾模式已開啟':'English Island')+'<div class="ip-body">'+(notices.length?notices.map(n=>'<div class="ip-notice-row"><button class="ip-notice-main" data-phone-app="'+esc(n.app)+'" data-phone-sub="'+esc(n.sub||'')+'" '+(n.chat?'data-island-chat="'+esc(n.chat)+'" ':'')+'data-social-notice="'+esc(n.id)+'">'+(ctx.P[n.n]?avatar(n.n):'')+'<span><strong>'+esc(n.n)+'</strong><small>'+esc(n.text)+'</small></span></button><button class="btn sm" data-island-action="social-notice" data-island-value="'+esc(n.id)+'">清除</button></div>').join(''):'<p>目前沒有新通知。</p>')+'</div>';}
export function renderIPhone16(ctx) {
  const { s, ui, deliveredMessages, clockText } = ctx;
  const app = ui.phoneApp || 'home';
  const unreadMsg = deliveredMessages(s).filter(([key]) => !s.read[key]).length;
  const unreadMail = GMAIL_INBOX.filter(m => !s.gmailRead?.[m.id]).length;
  const activeTrack = musicState().track;
  const notices=phoneNotifications(s,{...ctx,profiles:IG_PROFILES}),quiet=s.phoneSocial.settings.dnd||!s.phoneSocial.settings.notify;
  const fullCtx = { ...ctx, unreadMsg:quiet?0:unreadMsg, unreadMail:quiet?0:unreadMail, activeTrack,noticeCount:quiet?0:notices.length,notices };

  let screen = '';
  if(app==='lock')screen=renderLockScreen(fullCtx);
  else if (app === 'ig') screen = renderInstagram(fullCtx);
  else if (app === 'threads' || app === 'x') screen = renderThreadsX(fullCtx);
  else if (app === 'messages') screen = renderMessagesApp(fullCtx);
  else if (app === 'phone') screen = renderPhoneDialer(fullCtx);
  else if (app === 'gmail') screen = renderGmail(fullCtx);
  else if (app === 'netflix') screen = renderNetflix(fullCtx);
  else if (app === 'youtube') screen = renderYouTube(fullCtx);
  else if (app === 'music') screen = renderMusic(fullCtx);
  else if (app === 'maps') screen = renderMapsApp(fullCtx);
  else if (app === 'camera' || app === 'photos') screen = renderCameraApp(fullCtx);
  else if(app==='settings')screen=appTopBar('設定')+renderPhoneSettings(fullCtx);
  else if(app==='notifications')screen=renderNotifications(fullCtx);
  else screen = renderHomeScreen(fullCtx);

  let fixedNav='';if(app==='ig'){const navStart=screen.lastIndexOf('<nav class="ip-ig-bottom">');if(navStart>=0){fixedNav=screen.slice(navStart);screen=screen.slice(0,navStart);}}
  const wallpaper=s.phoneSocial.settings.wallpaper,photo=s.phonePhotos.at(-1),wallStyle=wallpaper==='photo'&&photo?' style="--ip-wall-photo:url(\''+esc(socialImageURL(photo.img))+'\')"':'';
  return `<section class="iphone16-stage ${ui.phoneFullscreen??s.phoneSocial.settings.fullscreen?'phone-fullscreen':''}"><div class="ip-device-tools"><button class="btn sm" data-phone-expand="1">${ui.phoneFullscreen??s.phoneSocial.settings.fullscreen?'退出全螢幕':'全螢幕'}</button><button class="btn sm" data-phone-app="lock">鎖定</button><button class="btn sm" data-island-mode="map">返回英語島</button></div>
    <div class="iphone16-bezel">
      <div class="iphone16-screen ip-theme-${esc(app)} ip-wall-${esc(wallpaper)}"${wallStyle}>
        ${statusBar(s, clockText, activeTrack)}
        <div class="iphone16-viewport" data-phone-screen="${esc(app+":"+String(ui.phoneSub||"")+":"+String(ui.islandChat||""))}">${screen}</div>${fixedNav}
        <div class="iphone16-homewrap">
          <button type="button" class="iphone16-homebar" data-phone-home="1" aria-label="回到 iPhone 主畫面" title="回到 iPhone 主畫面"></button>
        </div>
      </div>
    </div>
  </section>`;
}
