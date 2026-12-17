// Modular Friends' Residences & Visiting System for English Island.
// Preserves all existing characters, relationships, schedules, and saves.

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const FRIEND_GIFTS = [
  { id: 'tea', zh: '伯爵茶禮盒', en: 'Earl Grey Tea Set', cost: 18, sprite: 'tea', pos: [62, 74] },
  { id: 'cake', zh: '英式手工蛋糕', en: 'Afternoon Cake', cost: 16, sprite: 'cake', pos: [48, 76] },
  { id: 'mug', zh: '手作陶瓷馬克杯', en: 'Ceramic Mug', cost: 14, sprite: 'mug', pos: [38, 74] },
  { id: 'plant', zh: '窗邊綠植盆栽', en: 'Potted Fern', cost: 22, sprite: 'plant', pos: [82, 68] },
  { id: 'vinyl', zh: '黑膠唱片', en: 'Vintage Vinyl', cost: 28, sprite: 'vinyl', pos: [24, 76] },
  { id: 'lamp', zh: '暖光古銅檯燈', en: 'Brass Reading Lamp', cost: 34, sprite: 'lamp', pos: [72, 66] },
  { id: 'poster', zh: '復古框畫', en: 'Framed Print', cost: 26, sprite: 'poster', pos: [54, 34] },
  { id: 'cat', zh: '毛線貓咪靠墊', en: 'Cosy Cat Cushion', cost: 30, sprite: 'cat', pos: [30, 82] }
];

const room = (id, zh, en, desc, artwork = '') => ({ id, zh, en, desc, artwork });
const spot = (id, label, x, y, title, line, zh, reply, replyZh, learnNote, accent = 'en-GB', dramatic = false) => ({
  id, label, x, y, title, line, zh, reply, replyZh, learnNote, accent, dramatic
});

const weasleyRooms = [
  room('workshop', '共享客廳與實驗室', 'Shared Living Workshop', '雙胞胎共用的熱鬧創意客廳：惡作劇商品、點心、唱片與奇怪包裹！'),
  room('fred-room', 'Fred 的私人房間', "Fred's Private Room", '貼滿鬼點子藍圖與大膽配色的 Fred 專屬房間。', 'fred-fred-room'),
  room('george-room', 'George 的私人房間', "George's Private Room", '稍微整齊一點、藏著精密零件與帳本的 George 房間。', 'fred-george-room'),
  room('loft', '秘密包裹閣樓', 'Parcel Loft', '堆滿待測新奇商品與實驗筆記的閣樓。', 'fred-loft'),
];

const nottRooms = [
  room('golden-salon', '暖金客廳', 'Golden Salon', '與 Theodore 相同的雙生拱窗建築骨架，卻換上橄欖綠、奶油白與金色晨光。'),
  room('archive', '靜謐書齋', 'The Quiet Archive', '煙灰護牆板、皮革扶手椅、古籍書牆與黑膠唱盤。', 'theodore-archive'),
  room('reading-alcove', '古籍典藏角', 'Rare Folio Alcove', '珍本古籍與手寫私人筆記，條理井然。', 'theodore-reading-alcove'),
  room('study', '書架與收藏角', 'Porcelain & Folio Corner', '家族古董家具擺得舒展開闊，處處是溫潤瓷器與藏書。', 'cassian-study'),
  room('window-bay', '日光窗台', 'Morning Window Bay', '薄紗窗簾映出柔和光斑。', 'cassian-window-bay'),
  room('courtyard', '霧氣中庭窗景', 'Misty Courtyard', '拱窗外是安靜石板庭院與爬藤。', 'theodore-courtyard'),
  room('bedroom', 'Theodore 的臥室', 'Bedroom', '黑綠與煙灰低飽和色系，極度沉靜。', 'theodore-bedroom'),
  room('cassian-bedroom', 'Cassian 的臥室', 'Sunlit Bedroom', '溫暖亞麻與蜂蜜橡木色調。', 'cassian-bedroom'),
];

export const RESIDENCES = {
  Draco: {
    name: 'The Silver Manor',
    zh: '銀霜莊園',
    style: '英式貴族莊園 · 古典克制而帶生活氣息',
    palette: ['#244438', '#98a3a8', '#f2efe8', '#4c382c'],
    img: './assets/rooms/friends/draco-manor.webp',
    accent: 'en-GB',
    learningFocus: '學術英文、英式克制語氣與天文詞彙',
    gatherPartner: 'Theodore',
    greeting: {
      en: "Ah, Windsor. Do come in before the mist follows you inside. Tea is already steeped — and no, I didn't make it specially for you.",
      zh: '啊，溫莎。趁霧氣還沒跟著溜進來先進門吧。茶剛泡好——不，我才不是特地為妳泡的。'
    },
    rooms: [
      room('salon', '古典客廳', 'Classical Drawing Room', '深墨綠護牆板、銀灰石壁爐與整齊的胡桃木茶几，窗外是薄霧英式花園。'),
      room('study', '私人書房', 'Private Study', '古老藏書與整齊排列的信件，桌面一塵不染。', 'draco-study'),
      room('bedroom', '臥室', 'Bedroom', '銀灰與象牙白寢具，克制而安靜的私人空間。', 'draco-bedroom'),
      room('conservatory', '玻璃花房', 'Glass Conservatory', '玻璃穹頂下養著耐寒植物，能聽見細雨打在玻璃上的聲音。', 'draco-conservatory'),
      room('terrace', '戶外露台', 'Stone Terrace', '可遠眺莊園草坪與夜空星象的石造露台。', 'draco-terrace')
    ],
    objects: [
      spot('starchart', '🔭 天文星圖', 37, 36, '古老黃銅天文星圖',
        "You've been examining that constellation for five minutes, Lottie. Care to name it before I lose patience?",
        '妳盯著那個星座看了五分鐘了，Lottie。在我失去耐心之前，要不要試著說出它的名字？',
        "Draco points out the faint silver ink marking Draco and Cygnus, switching seamlessly into crisp British academic phrasing.",
        'Draco 指著星圖上細緻的銀墨標記，用俐落的英式學術口吻聊起星座命名與神話詞源。',
        '焦點詞彙：constellation（星座）、celestial（天體的）、care to + V（禮貌帶微挑釁地問「要不要…」）。', 'en-GB', true),
      spot('silver-tea', '🫖 銀製茶具', 27, 62, '銀製下午茶具與整齊信件',
        "Proper loose-leaf Earl Grey. Sit down — you look as though you've been arguing with grammar clauses all morning.",
        '正統散葉伯爵茶。坐吧——妳看起來像是一整早都在跟文法子句吵架。',
        "He pours with practiced composure and slides a folded letter aside so you have room for your cup.",
        '他從容倒茶，順手把桌上那疊整齊的信推開一點，替妳騰出放杯子的空間。',
        '焦點表達：as though + 過去完成進行式（彷彿一直…）、composure（沉著）。', 'en-GB', false),
      spot('vinyl-books', '📀 黑膠與古書架', 82, 46, '黑膠唱片與古老藏書',
        "Classical strings, mostly — though if you touch that lower shelf, I'll know you're snooping through my annotated editions.",
        '大多是古典弦樂——不過妳要是碰最下面那層，我就知道妳在偷看我寫滿批註的版本。',
        "A muted violin concerto fills the drawing room while you inspect his neatly pencilled margin notes.",
        '柔和的小提琴協奏曲在客廳流淌，妳瞥見他在書頁邊緣整齊寫下的英文筆記。',
        '焦點詞彙：annotated（附註釋的）、snoop through（翻看探查）。', 'en-GB', false)
    ],
    keepsakeUnlock: {
      minVisits: 2,
      label: '✨ Chloe 的私人紀念物',
      en: "Tucked beside his silver inkwell is the bookmark you left behind on an earlier visit — placed so neatly it clearly wasn't an accident.",
      zh: '在他銀色墨水瓶旁，整齊放著妳前幾次來訪留下的書籤——擺得那麼端正，顯然不是隨手放的。'
    }
  },
  Harry: {
    name: 'The Hearth Cottage',
    zh: '暖爐鄉村小屋',
    style: '溫暖、舒適、有安全感的英式鄉村住宅',
    palette: ['#7b5236', '#f4ede0', '#385844', '#b88b5a'],
    img: './assets/rooms/friends/harry-cottage.webp',
    accent: 'en-GB',
    learningFocus: '電影劇情討論、真誠日常對話與生活片語',
    gatherPartner: 'Ron',
    greeting: {
      en: "Hey, Cleo! Come on in — I've just put the kettle on and the fire's finally behaving itself.",
      zh: '嘿，Cleo！快進來——我剛燒上熱水，壁爐的火終於乖乖燒起來了。'
    },
    rooms: [
      room('hearth', '壁爐客廳', 'Hearth Living Room', '燃著暖火的石砌壁爐、鋪著格紋毛毯的老沙發與窗台打盹的貓。'),
      room('kitchen', '鄉村廚房', 'Country Kitchen', '木質流理台飄著燉湯與烤吐司香氣，隨時能一起煮飯。', 'harry-kitchen'),
      room('cinema-lounge', '電影休息室', 'Film Lounge', '堆滿經典電影收藏與抱枕的小放映角，最受歡迎的電影夜基地。', 'harry-cinema-lounge'),
      room('bedroom', '臥室', 'Bedroom', '溫暖原木與森林綠被單，窗外看得見小花園。', 'harry-bedroom'),
      room('garden', '小花園', 'Cottage Garden', '種著迷迭香與野花的英式小後院。', 'harry-garden')
    ],
    objects: [
      spot('hearth-photos', '🖼️ 壁爐與朋友合照', 20, 42, '壁爐架上的朋友合照',
        "I keep putting off straightening those frames, and somehow it makes the room feel more like home.",
        '我老是忘了把那些相框擺正，但不知為何這樣反而更有家的感覺。',
        "Warm firelight dances across snapshots of familiar faces, shared dinners, and rainy afternoons.",
        '溫暖火光照在相框上，記錄著大家一起吃飯、避雨和大笑的瞬間。',
        '焦點片語：put off + V-ing（一再拖延做某事）、feel like home（有家的感覺）。', 'en-GB', false),
      spot('sofa-films', '🎬 毛毯沙發與電影收藏', 52, 66, '老舊舒適沙發與電影夜',
        "Grab the tartan blanket. Are we rewatching that British mystery film, or do you want to dissect the dialogue scene by scene?",
        '拿條格紋毛毯吧。今晚重看那部英國懸疑片，還是妳想逐場拆解裡面的對白？',
        "Harry sets two steaming mugs on the coffee table and hands you the remote without hesitation.",
        'Harry 把兩杯冒熱氣的馬克杯放到茶几上，毫不猶豫把遙控器交給妳。',
        '焦點詞彙：dissect（細緻拆解分析）、scene by scene（逐場地）。', 'en-GB', true),
      spot('broomstick', '🧹 門邊飛天掃帚', 88, 60, '靠在窗邊的飛天掃帚',
        "Still works like a charm — though I promised Hermione I wouldn't take it out in gale-force wind again.",
        '飛起來還是順手得很——不過我答應 Hermione 不再在大風天硬飛出去了。',
        "You laugh as Harry explains how he landed in his own hedge last autumn.",
        'Harry 笑著說去年秋天差點降落在自家樹籬裡的糗事。',
        '焦點片語：work like a charm（非常管用）、gale-force wind（強風）。', 'en-GB', false)
    ],
    keepsakeUnlock: {
      minVisits: 2,
      label: '🧣 Chloe 忘記帶走的圍巾',
      en: "Draped neatly over the back of the armchair is the scarf you left after an earlier film night — freshly folded and waiting.",
      zh: '扶手椅背上整齊疊著妳之前看完電影忘記帶走的圍巾——他還細心幫妳摺好了。'
    }
  },
  Ron: {
    name: 'The Copper Cottage',
    zh: '銅光小屋',
    style: '熱鬧、凌亂但溫馨的英式家庭住宅',
    palette: ['#b55d34', '#9e3b2e', '#d69c4e', '#f3eadb'],
    img: './assets/rooms/friends/ron-cottage.webp',
    accent: 'en-GB',
    learningFocus: '英式幽默吐槽、日常口語與雙關玩笑',
    gatherPartner: 'Harry',
    greeting: {
      en: "Brilliant, you made it! Don't mind the biscuits — help yourself before the chess pieces try to nick one.",
      zh: '太好了，妳來了！別管那些餅乾——在西洋棋子偷拿之前趕快自己吃。'
    },
    rooms: [
      room('living', '熱鬧客廳', 'Lively Living Room', '擺著巫師棋盤、零食碗、海報和寫滿字條的軟木留言板。'),
      room('kitchen', '家庭廚房', 'Family Kitchen', '永遠有熱茶、果醬吐司和剛烤好的派。', 'ron-kitchen'),
      room('bedroom', '臥室', 'Bedroom', '貼著魁地奇海報、微微凌亂卻很親切的房間。', 'ron-bedroom'),
      room('yard', '後院草坪', 'Back Garden', '適合午後聊八卦與多人聚會的陽光草地。', 'ron-yard')
    ],
    objects: [
      spot('wizard-chess', '♟️ 巫師棋與零食', 26, 75, '棋局進行中的巫師棋桌',
        "Fair warning: my knight has been in a terrible mood all week. Fancy a match over chocolate biscuits?",
        '先說好：我那隻騎士整個星期心情都很差。配著巧克力餅乾來下一盤嗎？',
        "Ron grins as a tiny carved pawn sighs dramatically and shuffles one square forward.",
        'Ron 笑得一臉得意，棋盤上的小兵還戲劇性地嘆了口氣往前挪了一步。',
        '焦點口語：fair warning（先提醒你一聲）、fancy a match（想不想來一局）。', 'en-GB', true),
      spot('note-board', '📌 手寫留言板與信件', 83, 39, '軟木留言板與堆積信件',
        "Half of these are Fred and George's 'urgent prototypes' — which is code for 'please don't open near curtains.'",
        '這裡一半都是 Fred 跟 George 的「緊急原型機通知」——翻譯過來就是「千萬別在窗簾旁邊拆」。',
        "He reads out a ridiculous handwritten postscript and both of you burst out laughing.",
        '他唸出其中一張荒唐的手寫附註，兩個人當場笑到不行。',
        '焦點表達：be code for...（其實暗指…）、postscript（信末附言 P.S.）。', 'en-GB', false),
      spot('quidditch-wall', '🏆 魁地奇海報與書架', 39, 34, '微歪的書架與海報牆',
        "Okay, yes, the shelf leans slightly to the left, but it hasn't collapsed since November. That counts as structural integrity.",
        '好啦，書架是有點往左歪，但它從十一月到現在都沒塌，這算結構穩固吧。',
        "Ron defends his interior design logic with unstoppable deadpan confidence.",
        'Ron 一本正經替自己的室內擺設辯護，語氣認真到更好笑。',
        '焦點詞彙：structural integrity（結構完整性 — 這裡是英式幽默反差用法）。', 'en-GB', false)
    ]
  },
  Hermione: {
    name: 'The Ivory Study',
    zh: '象牙書齋',
    style: '英式學術住宅 · 整齊、明亮而優雅',
    palette: ['#f2ede2', '#7e947e', '#763442', '#9d744a'],
    img: './assets/rooms/friends/hermione-study.webp',
    accent: 'en-GB',
    learningFocus: '學術外刊討論、文法深度辯論與高階寫作',
    gatherPartner: 'Annabeth',
    greeting: {
      en: "Chloe, lovely! Come in — I've just sorted three press articles by argument structure, and there's fresh jasmine tea by the window.",
      zh: 'Chloe，太好了！快進來——我剛把三篇外刊按論證結構分好類，窗邊有剛泡好的茉莉花茶。'
    },
    rooms: [
      room('library', '私人圖書室', 'Private Library', '頂天橡木書架與滑梯，滿載英文小說、期刊與分類研究資料。'),
      room('study', '書房', 'Writing Study', '寬敞橡木書桌、羽毛筆、報紙剪報與手寫文法筆記。', 'hermione-writing-study'),
      room('tearoom', '陽光茶室', 'Sunlit Tea Nook', '拱形窗邊酒紅坐墊與骨瓷茶具，最適合邊喝茶邊討論文章。', 'hermione-tearoom'),
      room('bedroom', '臥室', 'Bedroom', '象牙白與鼠尾草綠交織的清爽臥室。', 'hermione-bedroom')
    ],
    objects: [
      spot('tall-shelves', '📚 高聳書架與英文小說', 38, 36, '分類整齊的高聳書架',
        "I colour-coded the grammar references and kept the mystery novels at eye level — otherwise I'd never get any work done.",
        '我把文法參考書按色標分類，懸疑小說放在平視高度——不然我真的會忍不住一直看小說。',
        "Hermione pulls down a slim volume and highlights a crisp example of inversion and hedging language.",
        'Hermione 抽出一本精裝書，指給妳看裡面俐落的倒裝句與學術保留語氣範例。',
        '焦點表達：at eye level（與視線齊平）、hedging language（學術審慎措辭）。', 'en-GB', false),
      spot('research-desk', '🪶 羽毛筆與研究筆記', 78, 66, '手寫研究筆記與報紙資料',
        "Look at how this editorial quietly shifts from 'may suggest' to 'proves'. That's a classic IELTS and TOEFL trap — let's tear it apart.",
        '妳看這篇社論怎麼悄悄從「may suggest」偷換成「proves」。這是雅思和托福最愛考的陷阱——我們來拆解它。',
        "You compare two paragraphs side by side, turning an intimidating academic article into crystal-clear logic.",
        '妳們並排比對兩段原文，把原本棘手的學術文章拆得清清楚楚。',
        '焦點詞彙：corroborate（佐證）、overstate（誇大）、unwarranted inference（過度推論）。', 'en-GB', true),
      spot('window-tea', '🫖 窗邊茶桌', 62, 58, '拱窗旁的閱讀茶角',
        "Even serious revision needs a ten-minute tea break. Tell me what you've been reading lately — no marking rubric, I promise.",
        '再認真的複習也需要十分鐘喝茶休息。跟我說說妳最近在讀什麼——我保證不拿評分標準打分數。',
        "Sunlight streams across the burgundy cushion while you chat effortlessly about books in English.",
        '陽光灑在酒紅色窗台座墊上，妳們用英文輕鬆聊起最近讀的小說。',
        '焦點詞彙：revision（英式：複習）、marking rubric（評分規準）。', 'en-GB', false)
    ]
  },
  Percy: {
    name: 'The Tide House',
    zh: '潮汐海景屋',
    style: '海岸住宅 · 自然、輕鬆、有夏日氣息',
    palette: ['#5f8da8', '#d6c7b0', '#f6f5f1', '#e4d8be'],
    img: './assets/rooms/friends/percy-tide.webp',
    accent: 'en-US',
    learningFocus: '自然美式口語、連音節奏與輕鬆生活敘事',
    gatherPartner: 'Annabeth',
    greeting: {
      en: "Hey, Princess! Kick your shoes off — the ocean breeze is doing all the air-conditioning today, and I saved you the good blue snacks.",
      zh: '嘿，Princess！鞋子直接踢掉就好——今天海風就是最強冷氣，我還幫妳留了最好吃的藍色零食。'
    },
    rooms: [
      room('sea-living', '海景客廳', 'Ocean-View Living Room', '法式落地窗直接通往海景露台與沙灘小徑，滿室清爽海風。'),
      room('kitchen', '開放式廚房', 'Open Coastal Kitchen', '淺色漂流木中島，專門研發各種藍色鬆餅與海鹽點心。', 'percy-kitchen'),
      room('terrace', '海景露台', 'Sea-View Terrace', '木質甲板與躺椅，聽著海浪聲最容易放鬆。', 'percy-terrace'),
      room('bedroom', '臥室', 'Coastal Bedroom', '白亞麻窗簾隨海風輕飄，窗台放著貝殼與海玻璃。', 'percy-bedroom'),
      room('beach-path', '通往海灘的小徑', 'Path to the Beach', '穿過沙丘與海草就能踩進溫涼海水的小路。', 'percy-beach-path')
    ],
    objects: [
      spot('sea-glass', '🐚 窗台海玻璃與貝殼', 26, 48, '裝滿海玻璃的透明玻璃罐',
        "Found that cobalt piece after last month's storm. Funny how the ocean turns broken glass into something smooth if you give it enough time.",
        '那塊鈷藍色海玻璃是上個月暴風雨後撿到的。大海很奇妙，只要時間夠長，碎玻璃也能磨成溫潤的寶石。',
        "Percy holds a sea-green shard up to the sunlight; the salt breeze drifts straight through the open French doors.",
        'Percy 把一片海綠色玻璃舉到陽光下，鹹鹹的海風從法式玻璃門輕輕吹進來。',
        '焦點美式口語：turn A into B（把 A 變成 B）、drift through（飄過）。', 'en-US', true),
      spot('blue-snacks', '🫐 藍色零食茶几', 50, 74, '藍色點心碗與隨性沙發',
        "Don't judge until you try one. Blue blueberry scones — technically British, spiritually Camp Half-Blood.",
        '吃過再評價！藍色藍莓司康——形式上是英式，靈魂上是混血營出品。',
        "You trade American vs. British snack words (cookies vs. biscuits, fries vs. chips) and laugh over the overlap.",
        '妳們順口聊起英美零食字眼差異（cookies/biscuits、chips/crisps），笑成一團。',
        '焦點詞彙：spiritually（在精神上）、don’t judge until you try（試過再下定論）。', 'en-US', false),
      spot('ocean-map', '🗺️ 海洋地圖與衝浪板', 12, 28, '海圖與復古衝浪板',
        "That cove around the headland has the calmest water at sunset. Wanna walk down once the light turns gold?",
        '岬角後面那個小海灣傍晚水面最平靜。等陽光變金黃色的時候要不要走下去看看？',
        "He traces the coastline on the framed chart with easy, unhurried energy.",
        '他手指沿著海圖上的海岸線滑過，整個人自在又陽光。',
        '焦點美式連音：wanna（want to 自然口語連讀）、headland（岬角）。', 'en-US', false)
    ]
  },
  Annabeth: {
    name: "The Architect's Loft",
    zh: '建築師閣樓',
    style: '古希臘建築元素結合現代英式學術住宅',
    palette: ['#e8e5dd', '#c7c1b4', '#cbb079', '#2b4260'],
    img: './assets/rooms/friends/annabeth-loft.webp',
    accent: 'en-US',
    learningFocus: '邏輯闡述、問題解決與空間建築詞彙',
    gatherPartner: 'Percy',
    greeting: {
      en: "Hey, Chloe — perfect timing. I was just comparing two floorplans and needed a second pair of sharp eyes.",
      zh: '嘿，Chloe——時機剛好。我剛在比對兩份平面圖，正需要一雙敏銳的眼睛幫我看看。'
    },
    rooms: [
      room('studio', '建築工作區', 'Drafting Loft', '古典凹槽壁柱、天窗採光、大型繪圖桌與微縮希臘神殿模型。'),
      room('living', '客廳角落', 'Reading Corner', '深藍單人扶手椅與希臘神話藏書架。', 'annabeth-living'),
      room('archive', '地圖與策略角', 'Strategy Corner', '釘著路線圖、建築比例尺與冒險筆記。', 'annabeth-archive'),
      room('bedroom', '臥室', 'Loft Bedroom', '石灰白與淡金點綴的俐落臥室。', 'annabeth-bedroom')
    ],
    objects: [
      spot('drafting-table', '📐 大型工作桌與平面圖', 38, 72, '手繪平面圖與建築模型',
        "See how shifting the window three feet west doubles the winter sunlight? Good design solves a problem before you even notice it exists.",
        '妳看把窗戶往西移三英尺，冬天採光直接翻倍。好的設計會在妳察覺問題之前就先把問題解決掉。',
        "Annabeth hands you a brass compass and invites you to critique the room layout — in natural, structured English.",
        'Annabeth 遞給妳一支黃銅圓規，邀妳用清晰條理的英文提出空間動線意見。',
        '焦點表達：a second pair of eyes（另一雙幫忙把關的眼睛）、solve a problem upfront（預先解決問題）。', 'en-US', true),
      spot('greek-bust', '🦉 古希臘雕塑與神話書架', 54, 48, '大理石貓頭鷹與神話典籍',
        "Proportion and balance — that's what the Greeks understood best. Same thing applies to writing a solid essay, actually.",
        '比例與平衡——那是古希臘人最懂的事。其實寫一篇紮實的英文文章也一模一樣。',
        "She links architectural symmetry directly to essay thesis-and-evidence balance.",
        '她把建築對稱跟英文論說文的「論點與證據平衡」巧妙連在一起。',
        '焦點詞彙：proportion（比例）、symmetry（對稱）、apply to（適用於）。', 'en-US', false)
    ]
  },
  Luke: {
    name: "The Traveller's Rest",
    zh: '旅人歸處',
    style: '溫暖復古、安靜而有歸屬感的旅者住宅',
    palette: ['#6d7673', '#2e5242', '#d29848', '#4d3625'],
    img: './assets/rooms/friends/luke-rest.webp',
    accent: 'en-US',
    learningFocus: '深度故事敘述、情緒表達與深夜長談',
    gatherPartner: 'Percy',
    greeting: {
      en: "Hey, sweetheart. Come on in out of the breeze. Tea's warm, fire's steady — no rush tonight.",
      zh: '嘿，親愛的。別站在風口了，快進來。茶還是熱的，爐火也穩——今晚不用趕時間。'
    },
    rooms: [
      room('living', '暖燈客廳', 'Amber Living Room', '森林綠護牆板、復古世界地圖、舊皮箱與溫暖壁爐。'),
      room('map-room', '地圖與收藏室', 'Map & Keepsake Room', '貼滿各地明信片、裝備收藏與朋友信件的專屬空間。', 'luke-map-room'),
      room('kitchen', '廚房', 'Quiet Kitchen', '木質餐桌與溫熱茶壺，讓人卸下防備的角落。', 'luke-kitchen'),
      room('bedroom', '臥室', 'Bedroom', '深木色與暖灰織品，安穩而有歸屬感。', 'luke-bedroom'),
      room('night-terrace', '夜間露台', 'Evening Terrace', '望向松林與暮色的木造露台，最適合深夜談心。', 'luke-night-terrace')
    ],
    objects: [
      spot('travel-map', '🗺️ 釘滿明信片的旅行地圖', 32, 32, '旅行地圖與明信片',
        "I used to think a map was only good for figuring out how to leave a place. Turns out the best pins are the ones that remind you where home is.",
        '我以前總覺得地圖只用來算怎麼離開一個地方。結果最珍貴的圖釘，是提醒你家在哪裡的那幾顆。',
        "Luke points to a weathered postcard tucked near the corner and shares a quiet, vivid story from the road.",
        'Luke 指著角落一張微微泛黃的明信片，低聲說起一段路上遇見的真實故事。',
        '焦點片語：turn out（結果發現）、figure out（摸索出）。', 'en-US', true),
      spot('vintage-trunks', '🧳 舊行李箱與裝備收藏', 35, 62, '疊放的復古皮箱與黃銅望遠鏡',
        "Every scratch on that leather trunk has a story — and half of them start with someone ignoring my warning.",
        '這個皮箱上的每道刮痕都有故事——而且一半都從「有人不聽我的警告」開始。',
        "He smiles warmly, handing you a brass compass from the top trunk.",
        '他露出讓人安心的微笑，把箱子上的黃銅羅盤遞給妳把玩。',
        '焦點詞彙：weathered（歷經風霜的）、keepsake（紀念物）。', 'en-US', false),
      spot('amber-chair', '🛋️ 暖燈扶手椅與熱茶', 80, 68, '落地燈旁的深夜茶角',
        "You've been running hard all week, Chloe. Sit down, tell me what's actually on your mind — in English, slowly, no pressure.",
        '妳這整個星期都太拚了，Chloe。坐下來，慢慢用英文跟我說說心裡在想什麼，沒壓力。',
        "The amber lamp softens the room into a calm refuge where speaking feels completely unhurried.",
        '琥珀色燈光把房間烘得溫柔安靜，開口說英文變得毫無負擔。',
        '焦點表達：on one’s mind（掛在心上）、no rush（不必趕）。', 'en-US', false)
    ],
    keepsakeUnlock: {
      minVisits: 2,
      label: '🧭 與 Chloe 的共同路線標記',
      en: "A fresh amber pin now marks English Island right at the centre of Luke's map — tied with a tiny thread to your last conversation.",
      zh: 'Luke 地圖正中央多了一顆新的琥珀圖釘，標記著英語島——那是妳們上次深談之後才別上去的。'
    }
  },
  Theodore: {
    name: 'Nott House',
    zh: '諾特家・典藏宅邸',
    style: '低調英式暗黑學術風 · 安靜而有秩序',
    palette: ['#4b5553', '#49382d', '#25352f', '#8b7e6d'],
    img: './assets/rooms/friends/cassian-archive.webp',
    accent: 'en-GB',
    learningFocus: '內斂觀察、古典詞彙與精準語意辨析',
    gatherPartner: 'Cassian',
    greeting: {
      en: "Come in quietly. The courtyard rain is just starting, and I've kept the room peaceful for reading.",
      zh: '安靜進來吧。中庭剛開始飄雨，我把房間維持在最適合閱讀的安靜狀態。'
    },
    rooms: nottRooms,
    objects: [
      spot('leather-chair', '🪑 皮革扶手椅與老檯燈', 35, 62, '古董檯燈與私人筆記',
        "People mistake silence for emptiness. Usually it's the only time you can actually hear what a sentence means.",
        '人們總把安靜誤以為是空洞。其實往往只有安靜時，妳才聽得見一句話真正的意思。',
        "Theodore pours two dark cups and listens with calm, perceptive attention.",
        'Theodore 靜靜倒了茶，以他一貫沉靜敏銳的眼神專注聽妳說話。',
        '焦點詞彙：mistake A for B（把 A 誤認為 B）、perceptive（敏銳有洞察力的）。', 'en-GB', true),
      spot('vinyl-stack', '🎶 黑膠與古董書架', 48, 63, '黑膠收藏與珍本古籍',
        "Cassian always tells me this room needs more sunlight. I tell him his room has enough for both of us.",
        'Cassian 總說我這間房需要多一點陽光。我跟他說他那邊的陽光夠我們兩個分了。',
        "A faint, dry smile touches his expression as he lowers the needle onto a cello record.",
        '他唇邊浮現極淡的笑意，把唱針輕輕放到大提琴唱片上。',
        '焦點語氣：understated British wit（不動聲色的英式冷幽默）。', 'en-GB', false)
    ]
  },
  Cassian: {
    name: 'Nott House',
    zh: '諾特家・典藏宅邸',
    style: '與 Theodore 共享雙生家族建築美學，但更明亮溫暖親近',
    palette: ['#cfa45a', '#7c8b68', '#f4efe3', '#8b6540'],
    img: './assets/rooms/friends/cassian-archive.webp',
    accent: 'en-GB',
    learningFocus: '溫和社交對話、細節描寫與英式待客語氣',
    gatherPartner: 'Theodore',
    greeting: {
      en: "There you are, Chloe. Come sit by the sunlit window — I opened the curtains just for the morning light.",
      zh: '妳來了，Chloe。來陽光灑進來的窗邊坐吧——我特地拉開窗簾迎晨光。'
    },
    rooms: nottRooms,
    objects: [
      spot('camel-chair', '☀️ 暖金日光扶手椅與茶具', 31, 63, '陽光茶角與家族瓷器',
        "Same family bones as Theo's archive, completely different atmosphere. Amazing what opening a curtain and moving two chairs can do.",
        '跟我弟那邊是一模一樣的家族建築骨架，氣氛卻完全不同。拉開窗簾、挪動兩張椅子就能改變整個空間，很神奇吧。',
        "Cassian smiles warmly — calm, approachable, and genuinely glad to have company.",
        'Cassian 笑起來溫柔又可靠，讓整個房間顯得特別輕鬆自在。',
        '焦點表達：completely different atmosphere（截然不同的氛圍）、approachable（平易近人的）。', 'en-GB', false),
      spot('twin-shelves', '🏺 雙生書櫃與收藏', 50, 48, '家族書櫃與古董瓷器',
        "If Theo lends you a brooding nineteenth-century treatise, come over here afterwards for tea and something readable.",
        '如果 Theo 借妳一本深沉的十九世紀論文，之後記得過來我這裡喝杯茶、換點好讀的書。',
        "You compare the twin brothers' contrasting habits using neat English comparison structures.",
        '妳們笑著聊起雙胞胎截然不同的生活習慣，自然練到英文對比句型。',
        '焦點詞彙：brooding（沉鬱深思的）、contrasting（形成對比的）。', 'en-GB', true)
    ]
  },
  Lucian: {
    name: 'The Midnight Residence',
    zh: '午夜星邸',
    style: '冥界神話、古典學術與夜色浪漫（典雅而非恐怖）',
    palette: ['#1e3048', '#23242b', '#4d3556', '#b8c0cb'],
    img: './assets/rooms/friends/lucian-midnight.webp',
    accent: 'en-GB',
    learningFocus: '神話典故、詩意敘事與沉穩對話語調',
    gatherPartner: 'Draco',
    greeting: {
      en: "Evening, Chloe. The moonlight hits the floorboards just right at this hour — come in, the candles are already lit.",
      zh: '晚安，Chloe。這時分的月光剛好灑在地板上——進來吧，燭台已經點亮了。'
    },
    rooms: [
      room('midnight-salon', '午夜沙龍', 'Midnight Salon', '午夜藍護牆板、銀色燭台、星月拱窗與深色綠植，靜謐而浪漫。'),
      room('myth-study', '神話古籍室', 'Mythology Archive', '整牆神話古籍、黑曜石標本與古老星圖卷軸。', 'lucian-myth-study'),
      room('bedroom', '臥室', 'Nocturnal Bedroom', '深藍絲絨與銀線刺繡，安靜卻不陰冷。', 'lucian-bedroom'),
      room('moon-window', '月光窗景', 'Moonlit Window', '仰望靜謐星空的弧形窗景。', 'lucian-moon-window')
    ],
    objects: [
      spot('obsidian-shelf', '🖤 黑曜石與神話古籍', 37, 46, '神話典籍與黑曜石收藏',
        "People assume dark places must be grim. Look closer at obsidian under candlelight — it reflects far more light than you'd expect.",
        '大家總以為幽暗的地方一定陰森。燭光下仔細看黑曜石——它折射出的微光比想像中多得多。',
        "Lucian speaks softly, turning mythological themes into calm, memorable English metaphors.",
        'Lucian 語聲清冷溫和，把神話意象化成令人難忘的英文比喻。',
        '焦點詞彙：grim（陰森嚴峻的）、reflect（折射／反映）、far more... than you’d expect（遠比預想中更…）。', 'en-GB', true),
      spot('moon-seat', '🌙 月光絲絨椅與燭台', 52, 62, '月光窗前的閱讀角',
        "No need to hurry through the chapter. Night is made for unhurried conversations and honest questions.",
        '不必急著把這章讀完。夜晚本來就是留給從容對話和誠實提問的。',
        "Silver moonlight and warm candlelight balance each other effortlessly across the parquet.",
        '銀白月光與暖黃燭火在木地板上交會，氛圍典雅又令人安心。',
        '焦點詞彙：unhurried（不疾不徐的）、nocturnal（夜間的）。', 'en-GB', false)
    ]
  },
  Adrian: {
    name: 'The Amber Residence',
    zh: '琥珀宅邸',
    style: '明亮而成熟的英式古典私人生活感',
    palette: ['#c98c44', '#f7f1e3', '#5a3e2b', '#8d9b77'],
    img: './assets/rooms/friends/adrian-journal-desk.webp',
    accent: 'en-GB',
    learningFocus: '自然生活觀察、溫暖細膩表達與英式日常閒聊',
    gatherPartner: 'Cassian',
    greeting: {
      en: "Chloe! Perfect timing — the afternoon sun just reached the tea table. Come sit down and catch your breath.",
      zh: 'Chloe！時機真好——午後陽光剛照到茶几上。過來坐著喘口氣吧。'
    },
    rooms: [
      room('amber-parlour', '琥珀客廳', 'Amber Parlour', '琥珀金日光、暖白護牆板、綠植與溫潤茶香，開朗又成熟。'),
      room('journal-desk', '觀察筆記書桌', 'Field Journal Desk', '擺滿手繪素描、旅遊筆記與自然標本小收藏。', 'adrian-journal-desk'),
      room('bedroom', '臥室', 'Bedroom', '暖白與胡桃木交織的舒適臥室。', 'adrian-bedroom'),
      room('balcony', '植物陽台', 'Botanical Balcony', '陽光充足的綠植小陽台。', 'adrian-balcony')
    ],
    objects: [
      spot('amber-tea', '🫖 陽光茶桌', 52, 68, '午後茶桌與田野筆記',
        "I sketched three different birds by the harbour this morning and still managed to get tea on page four. Classic me.",
        '我今早在港邊素描了三種不同的鳥，結果還是把茶滴到第四頁。超像我會做的事。',
        "Adrian grins easily, making even simple daily storytelling sound vivid and effortless.",
        'Adrian 笑得開朗自然，連最日常的小事都能說得生動迷人。',
        '焦點口語：manage to（設法／居然還是做到了）、classic me（超像我的作風）。', 'en-GB', false),
      spot('amber-owl', '🦉 窗邊收藏與綠植', 82, 48, '生態素描與小收藏',
        "Notice how much more you remember a new English word when you tie it to something you actually saw today?",
        '妳有沒有發現，把一個新英文單字跟今天真正看到的畫面連起來，記憶會深很多？',
        "He shares a thoughtful, grounded observation — easygoing on the surface, quietly attentive underneath.",
        '他看似隨意，觀察卻總是細膩溫柔。',
        '焦點片語：tie A to B（把 A 與 B 連結起來）。', 'en-GB', false)
    ]
  },
  Fred: {
    name: 'Weasley House',
    zh: '衛斯理家・惡作劇工坊宅',
    style: '熱鬧、荒謬、充滿創意的雙胞胎住宅與實驗工作室',
    palette: ['#b96436', '#c94c2c', '#295544', '#dfb14d'],
    img: './assets/rooms/weasley-invention-workshop.webp',
    accent: 'en-GB',
    learningFocus: '英文雙關語（Puns）、機智接梗與高能量口語',
    gatherPartner: 'George',
    greeting: {
      en: "Welcome to headquarters, Windsor! Step over the ticking parcel — it's probably harmless. Mostly harmless.",
      zh: '歡迎來到總部，溫莎！跨過那個滴答響的包裹——它大概是無害的。大致無害。'
    },
    rooms: weasleyRooms,
    objects: [
      spot('mischief-gadgets', '🎁 惡作劇商品與雙關遊戲', 68, 72, '未完成發明與搞笑包裹',
        "Alright, Windsor, pitch time: if we sell a quill that corrects bad grammar by making a sarcastic cough, what do we call it? 'The Proof-Rude'?",
        '好，溫莎，提案時間：如果我們賣一支看到爛文法就會嘲諷咳嗽的羽毛筆，該取什麼名字？「毒舌校對筆（Proof-Rude）」怎樣？',
        "Fred grins like a villain while George calls from the next room that the trademark is already taken.",
        'Fred 露出一臉策劃惡作劇的燦笑，隔壁還傳來 George 吐槽這名字太危險的聲音。',
        '雙關拆解：proofread（校對）× rude（無禮）→ Proof-Rude！英文雙關最愛玩諧音字。', 'en-GB', true),
      spot('mischief-vinyl', '🎵 實驗室黑膠與貓', 46, 80, '沙發旁的黑膠與打盹橘貓',
        "Don't worry, the cat is our head of quality control. If he doesn't flinch when a prototype pops, it passes inspection.",
        '別擔心，那隻貓是我們的品管長。只要原型機碰一聲他沒嚇跳，就算通過檢驗。',
        "The cat opens one lazy golden eye and immediately goes back to sleep.",
        '橘貓懶洋洋睜開一隻眼，立刻繼續倒頭大睡。',
        '焦點詞彙：quality control（品質控管）、flinch（退縮／嚇得一抖）。', 'en-GB', false)
    ]
  },
  George: {
    name: 'Weasley House',
    zh: '衛斯理家・惡作劇工坊宅',
    style: '與 Fred 共享創意工坊住宅，但更有條理、幽默細心',
    palette: ['#b96436', '#6d7f4b', '#c94c2c', '#dfb14d'],
    img: './assets/rooms/weasley-invention-workshop.webp',
    accent: 'en-GB',
    learningFocus: '機智反諷、創意提案與英式口語互動',
    gatherPartner: 'Fred',
    greeting: {
      en: "Ah, Chloe — glad it's you. Fred just tried to test something in the hallway, so I've moved the tea safely over here.",
      zh: '啊，Chloe——太好了是妳。Fred 剛剛又想在走廊試新發明，所以我先把茶移到安全區了。'
    },
    rooms: weasleyRooms,
    objects: [
      spot('george-notes', '📓 實驗筆記與雙關命名', 24, 38, '雙胞胎研發筆記',
        "Fred handles the dramatic explosions; I handle making sure we still have a roof afterwards. Fancy helping us name our next line of study-break sweets?",
        'Fred 負責戲劇性爆炸；我負責確保爆炸完我們還有屋頂。要不要幫我們下一批讀書解壓糖取個雙關名？',
        "George raises an amused eyebrow as you brainstorm clever English wordplay together.",
        'George 笑著挑眉，和妳一起腦力激盪超有梗的英文雙關命名。',
        '焦點表達：handle（負責處理）、brainstorm（腦力激盪）。', 'en-GB', true),
      spot('george-tea', '🍰 隱藏版安全茶點', 68, 72, '沒被加料的正經蛋糕與熱茶',
        "Scout's honour — this slice is completely prank-free. Mostly because I baked it after Fred went out.",
        '我發誓——這塊蛋糕完全沒加惡作劇機關。主要是趁 Fred 出門後我偷偷烤的。',
        "You enjoy genuinely delicious cake while trading dry jokes about the island's residents.",
        '妳安心吃著超好吃的手工蛋糕，兩人愉快吐槽島上各種趣事。',
        '焦點片語：Scout’s honour（我發誓／說真的）、prank-free（無惡作劇的）。', 'en-GB', false)
    ]
  },
  Clarisse: {
    name: "The Warrior's Lodge",
    zh: '戰士木屋',
    style: '俐落有力量感，同時保有溫暖舒適的私人空間',
    palette: ['#7e2d2d', '#a66d3e', '#9c968b', '#4b3628'],
    img: './assets/rooms/friends/clarisse-private-den.webp',
    accent: 'en-US',
    learningFocus: '直率果斷口語、行動動詞與鼓勵表達',
    gatherPartner: 'Luke',
    greeting: {
      en: "Hey, Windsor. Don't stand in the doorway — come in. Grab a seat on the sofa; I'm off training duty for the evening.",
      zh: '嘿，溫莎。別站在門口——進來吧。沙發隨便坐，我今晚收工不練了。'
    },
    rooms: [
      room('lodge', '主客廳與壁爐', 'Main Lodge', '深紅與古銅色調，兼顧訓練架、戰利品與超舒服的沙發暖爐。'),
      room('gear-corner', '裝備與戰利品區', 'Gear & Trophy Wall', '擦得發亮的裝備、冒險紀錄與朋友送的禮物。', 'clarisse-gear-corner'),
      room('private-den', '私人休息室', 'Private Den', '出乎意料舒適安靜的私人閱讀與休息角。', 'clarisse-private-den'),
      room('porch', '木屋露台', 'Timber Porch', '吹晚風舒緩筋骨的木造露台。', 'clarisse-porch')
    ],
    objects: [
      spot('trophies', '🛡️ 戰利品與冒險紀錄', 26, 36, '壁爐上的戰利品與冒險紀錄',
        "People think strength is about never messing up. Wrong. It's about taking the hit, standing back up, and hitting the next round smarter.",
        '大家以為強大就是從不出錯。錯。是挨了一記之後站起來，下一回合打得更聰明。',
        "Clarisse's direct honesty makes even tough exam mistakes feel like training drills you can beat.",
        'Clarisse 直率又有力的話，連考卷上的錯題聽起來都變成可以攻克的訓練關卡。',
        '焦點美式片語：mess up（搞砸）、take the hit（承受打擊）。', 'en-US', true),
      spot('lodge-sofa', '🛋️ 舒適沙發與朋友禮物', 54, 70, '放鬆沙發與溫暖壁爐',
        "Yeah, I own a soft sofa. What, you thought I slept on a pile of shields? Sit down — want some hot cider?",
        '對啦，我有買軟沙發。怎樣，妳以為我睡在盾牌堆上嗎？坐吧——要不要喝杯熱蘋果酒？',
        "She smirks, clearly amused at subverting everyone's assumptions.",
        '她挑眉一笑，顯然很享受打破別人的刻板印象。',
        '焦點詞彙：subvert assumptions（打破刻板印象）。', 'en-US', false)
    ]
  },
  Jason: {
    name: 'The Sky Pavilion',
    zh: '晴空閣',
    style: '羅馬古典、天空明亮而安靜的住宅',
    palette: ['#6fa3cb', '#f3efe6', '#d6bc7e', '#8f98a1'],
    img: './assets/rooms/friends/jason-roman-study.webp',
    accent: 'en-US',
    learningFocus: '穩重清晰敘述、規劃討論與神話歷史詞彙',
    gatherPartner: 'Annabeth',
    greeting: {
      en: "Hey, Chloe. Good to see you — come on in. The sky's completely clear through the tall windows today.",
      zh: '嘿，Chloe。很高興見到妳——請進。今天從高窗看出去天空萬里無雲。'
    },
    rooms: [
      room('pavilion', '晴空客廳', 'Sky Pavilion', '天空藍、象牙白與淡金色柱廊，明亮開闊而令人心靜。'),
      room('roman-study', '羅馬書房', 'Classical Study', '羅馬神話典籍、舊營地紀念品與路線地圖。', 'jason-roman-study'),
      room('sky-window', '天空觀景窗', 'Sky Window Alcove', '視野最好的高拱窗，陽光灑滿整片橡木地板。', 'jason-sky-window'),
      room('bedroom', '臥室', 'Bedroom', '清爽整齊的藍白臥室。', 'jason-bedroom')
    ],
    objects: [
      spot('sky-view', '☁️ 天空觀景窗與地圖', 68, 42, '高拱天空窗與行前地圖',
        "Whenever a schedule gets overwhelming, I just look out here for two minutes and pick the one thing that actually matters next.",
        '每次行程滿到讓人喘不過氣時，我就看窗外兩分鐘，只挑接下來真正重要的一件事先做。',
        "Jason pours tea calmly, radiating steady, grounded reliability.",
        'Jason 從容倒茶，整個人散發讓人安心的穩重氣質。',
        '焦點詞彙：overwhelming（壓得喘不過氣的）、grounded（踏實沉穩的）。', 'en-US', false),
      spot('camp-keepsakes', '🏛️ 羅馬典籍與營地紀念物', 36, 68, '書架與朋友紀念品',
        "I keep the old camp tokens beside the books — good reminder of who had my back before things got easy.",
        '我把舊營地信物放在書旁邊——提醒自己一路走來是誰一直挺我。',
        "You chat about leadership, responsibility, and staying calm under pressure.",
        '妳們聊起責任、信任與在壓力下保持冷靜的方法。',
        '焦點片語：have someone’s back（當某人的後盾／力挺某人）。', 'en-US', true)
    ]
  },
  Eddie: {
    name: 'The Halstead Estate',
    zh: '霍斯泰德莊園',
    style: '英國鄉間貴族莊園 · 成熟、沉穩、精緻',
    palette: ['#244434', '#6d2530', '#4c3526', '#c59d54'],
    img: './assets/rooms/friends/eddie-dining.webp',
    accent: 'en-GB',
    learningFocus: '正式英式社交、商業談判與優雅克制語氣',
    gatherPartner: 'Susie',
    greeting: {
      en: "Good of you to drop by, Chloe. Do come in — for once, the estate is remarkably free of Freddy's latest financial emergencies.",
      zh: '謝謝妳順道來訪，Chloe。請進——難得莊園今天完全沒有 Freddy 最新的財務危機。'
    },
    rooms: [
      room('drawing', '正式客廳', 'Formal Drawing Room', '深綠護牆板、胡桃木古董家具、英式銀茶具與古典鋼琴。'),
      room('study', '私人書房', 'Estate Study', '整齊歸檔的商業文件與莊園管理紀錄。', 'eddie-study'),
      room('dining', '莊園餐廳', 'Formal Dining Room', '可舉行多人正式晚餐與英式社交對談的典雅長桌。', 'eddie-dining'),
      room('boardroom', '會議室', 'Estate Meeting Room', '談判與審閱契約的嚴謹空間。', 'eddie-boardroom'),
      room('garden', '莊園花園', 'Estate Grounds', '清晨散步與午後對談的英式庭園。', 'eddie-garden')
    ],
    objects: [
      spot('estate-tea', '🫖 莊園正式茶桌與餐廳', 50, 68, '英式茶具與正式晚宴籌備',
        "Shall we practise a proper formal dinner exchange? In British circles, 'That's an interesting proposal' usually translates to 'Absolutely not.'",
        '我們來練習一下正式晚宴的英式交際嗎？在英國圈子裡，「這是個有趣的提案」通常翻譯成「絕對不行」。',
        "Eddie delivers the line with impeccable aristocratic composure and the faintest amused smile.",
        'Eddie 用無可挑剔的紳士克制語氣說完這句，嘴角帶著極微妙的笑意。',
        '英式社交翻譯機：interesting proposal ≈ 委婉拒絕；with all due respect ≈ 我完全不同意。', 'en-GB', true),
      spot('estate-piano', '🎹 古董鋼琴與莊園管理紀錄', 77, 62, '古董家具與商業文件',
        "Every clause in an estate ledger matters — miss one word today, and you spend three months untangling the consequences.",
        '莊園帳冊上的每一條條款都很關鍵——今天漏看一個字，接下來三個月都得善後。',
        "He shows you how crisp formal English avoids ambiguity in contracts and correspondence.",
        '他向妳示範俐落的正式商務英文如何避免契約與書信中的模糊地帶。',
        '焦點詞彙：ledger（帳冊）、untangle（釐清解開）、ambiguity（含糊不清）。', 'en-GB', false)
    ]
  },
  Freddy: {
    name: 'The Beautiful Disaster',
    zh: '華麗災難豪宅',
    style: '原本高級精緻，卻被主人弄得一團混亂的英式豪宅（可幫他整理！）',
    palette: ['#7b2633', '#243a58', '#d0a24b', '#f2ebdc'],
    img: './assets/rooms/friends/freddy-chaos-study.webp',
    tidyImg: './assets/rooms/friends/eddie-study.webp',
    accent: 'en-GB',
    learningFocus: '英式反諷、情緒起伏、荒謬商業危機與緊急求助',
    gatherPartner: 'Eddie',
    greeting: {
      en: "Chloe! Thank heavens — you're a lifesaver. Look, ignore the crooked painting, the coat, and the... seven unpaid envelopes. Let me explain!",
      zh: 'Chloe！謝天謝地——妳根本是救星。聽著，先別管那幅歪掉的畫、沙發上的外套，還有那……七封未拆帳單。聽我解釋！'
    },
    rooms: [
      room('disaster-salon', '華麗災難客廳', 'The Beautiful Disaster Salon', '昂貴家具配上歪斜畫框、隨手丟的外套與神秘帳單——幫他整理後真的會變整齊！'),
      room('chaos-study', '帳單與奇異收藏室', 'Questionable Acquisitions Room', '塞滿「絕佳投資」與沒拆封收據的書房。', 'freddy-chaos-study'),
      room('bedroom', '豪宅臥室', 'Master Bedroom', '天鵝絨床單與散落的高級襯衫。', 'freddy-bedroom'),
      room('terrace', '露台', 'Mansion Terrace', 'Freddy 躲著不接 Eddie 電話的專用露台。', 'freddy-terrace')
    ],
    objects: [
      spot('mystery-bills', '📜 桌上的神秘帳單', 51, 74, '不知從哪冒出來的帳單與餅乾罐收據',
        "Technically, I didn't 'lose' the invoices — I stored them creatively in a vintage biscuit tin. Now tell me honestly: does 'binding liability' sound urgent?",
        '嚴格說來，我沒「弄丟」發票——我只是很有創意地把它們收在復古餅乾罐裡。老實告訴我：「binding liability」聽起來很緊急嗎？',
        "Freddy's eyebrows shoot halfway up his forehead as you translate the commercial English disaster into plain action steps.",
        '妳把商業英文條文翻成白話解救步驟時，Freddy 的眉毛簡直要挑到髮際線了。',
        '緊急商務英文：binding liability（具法律約束力的債務）、overdue notice（逾期通知）。', 'en-GB', true),
      spot('tossed-coat', '🧥 隨手丟的昂貴外套與歪畫', 38, 42, '失控的上流品味現場',
        "It's called 'curated spontaneity', darling. Though if Eddie drops by at five, I might owe you dinner if we straighten the paintings first.",
        '這叫「精心策劃的隨性美學」，親愛的。不過如果 Eddie 五點過來，我們先把畫扶正的話我請妳吃晚餐。',
        "Pointing the clean-up button below actually straightens the paintings, clears the extra mugs, and restores his mansion!",
        '按下方「幫 Freddy 整理豪宅」按鈕，房間畫面真的會瞬間變整齊！',
        '焦點詞彙：curated（精心策展的）、spontaneity（隨性自發）。', 'en-GB', false)
    ]
  },
  Susie: {
    name: 'The Glass Residence',
    zh: '格拉斯現代寓所',
    style: '現代英式精緻住宅 · 俐落、優雅、有掌控感',
    palette: ['#22354f', '#3d4147', '#f1ece2', '#ba9451'],
    img: './assets/rooms/friends/susie-law-shelf.webp',
    accent: 'en-GB',
    learningFocus: '商業與法律英文、談判交鋒與俐落英式幽默',
    gatherPartner: 'Eddie',
    greeting: {
      en: "Come in, Chloe. Espresso's fresh, the desk is clear, and I have twenty minutes before my next call. Tell me what you're working on.",
      zh: '進來吧，Chloe。義式濃縮剛萃好，書桌也很乾淨，我離下通電話還有二十分鐘。說說妳最近在忙什麼。'
    },
    rooms: [
      room('office-salon', '私人辦公與客廳', 'Private Office & Salon', '深藍護牆板、黃銅檯燈、整齊工作文件與俐落現代英式品味。'),
      room('coffee-bar', '咖啡吧角', 'Espresso Bar', '講究的義式咖啡器具與骨瓷杯。', 'susie-coffee-bar'),
      room('law-shelf', '商業與法律書牆', 'Commercial & Legal Library', '精裝商法、談判案例與外刊專題。', 'susie-law-shelf'),
      room('bedroom', '臥室', 'Bedroom', '炭灰與奶油白極簡優雅空間。', 'susie-bedroom')
    ],
    objects: [
      spot('legal-files', '💼 整齊的工作文件與契約', 46, 66, '法律與談判草案',
        "Rule one of negotiation: never sign a clause you couldn't explain in one plain sentence. Read paragraph two aloud — spot the loophole.",
        '談判第一條：永遠別簽一條妳無法用一句白話解釋清楚的條款。把第二段唸出來——找出裡面的漏洞。',
        "Susie leans back with a knowing half-smile as you pinpoint the hedged obligation in seconds.",
        'Susie 帶著看穿一切的微笑靠回椅背，看妳幾秒內就點出條款裡藏的責任漏洞。',
        '焦點商法詞彙：loophole（漏洞）、disclose（揭露）、binding clause（具約束力條款）。', 'en-GB', true),
      spot('espresso-corner', '☕ 咖啡器具與談心', 54, 60, '義式咖啡角',
        "Half of London mistakes volume for authority. Keep your voice calm, land your final consonants cleanly, and everyone listens.",
        '半個倫敦都把大聲當成威嚴。把聲音放穩、把字尾子音收乾淨，所有人自然會聽妳說。',
        "Practical, sharp speaking advice delivered over a genuinely brilliant flat white.",
        '配著一杯超順口的澳白咖啡，她給的口說建議既犀利又實用。',
        '口說技巧：clear final consonants（清晰收尾子音）能立刻提升英文專業度。', 'en-GB', false)
    ]
  },
  Pansy: {
    name: 'The Velvet Townhouse',
    zh: '絲絨聯排宅',
    style: '優雅講究的倫敦絲絨聯排寓所',
    palette: ['#5d3952', '#e8dfd1', '#49372d', '#b89462'],
    img: './assets/rooms/friends/pansy-wardrobe.webp',
    accent: 'en-GB',
    learningFocus: '英式時尚品味、機鋒對答與社交措辭',
    gatherPartner: 'Draco',
    greeting: {
      en: "Darling, finally. Come in — I need an honest opinion on this autumn coat, and you're the only one here with functioning taste.",
      zh: '親愛的，總算來了。進來吧——我需要有人對這件秋裝外套給點誠實意見，這裡只有妳的品味正常。'
    },
    rooms: [
      room('velvet-salon', '絲絨客廳', 'Velvet Parlour', '古典穿衣鏡、絲絨沙發、精選大衣與精緻茶點。'),
      room('wardrobe', '穿搭間', 'Dressing Room', '陳列著當季剪裁大衣與絲巾配件。', 'pansy-wardrobe'),
      room('bedroom', '臥室', 'Bedroom', '香檳色與梅子絲絨交織的典雅臥室。', 'pansy-bedroom')
    ],
    objects: [
      spot('velvet-mirror', '🪞 古董穿衣鏡與穿搭', 22, 48, '倫敦穿搭品味與詞彙',
        "Never say something is simply 'nice'. Is it tailored? Understated? Effortlessly chic? Precision matters, Windsor.",
        '別只會說某件衣服「nice」。是剪裁俐落（tailored）？低調優雅（understated）？還是毫不費力的時髦？精準用字很重要，溫莎。',
        "Pansy turns an afternoon tea catch-up into an effortlessly memorable lesson in exact adjectives.",
        'Pansy 邊喝下午茶邊把形容詞升級成超道地的英式高階用字。',
        '焦點形容詞：tailored（剪裁合身）、understated（內斂雅緻）、chic（時髦雅致）。', 'en-GB', false),
      spot('velvet-tea', '🫖 下午茶與英式機鋒', 50, 74, '絲絨沙發茶會',
        "Oh, Draco acts terribly aloof, of course — yet he somehow remembers which tea you take. Funny, that.",
        '喔，Draco 當然老是裝得高冷——不過他倒是記得妳喝哪種茶。真有趣呢。',
        "She raises her porcelain teacup with an impeccably timed wink.",
        '她端起骨瓷茶杯，眼神狡黠得剛剛好。',
        '英式口語尾綴：Funny, that.（真有意思呢 — 道地英式口語結構）。', 'en-GB', true)
    ]
  },
  Riven: {
    name: 'The Harbour Flat',
    zh: '港灣研究寓所',
    style: '低調冷靜的海岸研究員書齋',
    palette: ['#4b606e', '#d9d4ca', '#58483c', '#8ea0aa'],
    img: './assets/rooms/friends/riven-living.webp',
    accent: 'en-GB',
    learningFocus: '推理分析、資料核實與冷靜精準敘述',
    gatherPartner: 'Hermione',
    greeting: {
      en: "Come in, Chloe. Harbour fog's rolling in — I've got black tea going and a quiet desk if you want to compare notes.",
      zh: '進來吧，Chloe。港邊起霧了——紅茶剛煮好，想核對筆記的話書桌空著。'
    },
    rooms: [
      room('harbour-study', '港灣書房', 'Harbour Study', '霧藍色護牆板、靠窗書桌、整牆檔案與港灣海景。'),
      room('living', '客廳', 'Quiet Lounge', '沉靜低調的休息區，聽得見遠方海鷗聲。', 'riven-living'),
      room('bedroom', '臥室', 'Bedroom', '石板藍與原木色調的簡潔臥室。', 'riven-bedroom')
    ],
    objects: [
      spot('harbour-desk', '📑 港灣調查檔案桌', 28, 66, '線索整理與冷靜推理',
        "When two accounts contradict each other, don't pick the louder one — check the timestamps first.",
        '當兩份說法互相矛盾時，別選比較大聲的那一方——先核對時間戳記。',
        "Riven taps a neat column of notes, showing how disciplined phrasing clarifies tricky reading passages.",
        'Riven 輕點整齊的筆記欄，示範怎麼用冷靜條理拆解最愛設陷阱的閱讀題。',
        '焦點詞彙：contradict（矛盾）、timestamp（時間戳記）、verify（核實）。', 'en-GB', false),
      spot('harbour-shelf', '📚 檔案書櫃與夜茶', 78, 56, '港灣資料架',
        "Quiet evenings are underrated. Take a break whenever you need one — the door's open.",
        '安靜的夜晚總被低估。什麼時候想透透氣，這裡的門都開著。',
        "Steady, low-key hospitality with zero pressure.",
        '低調卻讓人安心的待客之道。',
        '焦點詞彙：underrated（被低估的）。', 'en-GB', false)
    ]
  }
};

export function getResidence(name) {
  return RESIDENCES[name] || null;
}

export function isFriendAtHome(name, s, npcLocation) {
  return npcLocation(name, s) === 'house-' + name;
}

export function renderFriendDirectory(s, P, HOME_NAMES, LOCS, npc, npcLocation, btn) {
  const atHome = [];
  const away = [];
  for (const name of HOME_NAMES) {
    const res = RESIDENCES[name];
    if (!res) continue;
    const locId = npcLocation(name, s);
    const home = locId === 'house-' + name;
    (home ? atHome : away).push({ name, res, locId, home });
  }
  const renderCard = ({ name, res, locId, home }) => {
    const locName = LOCS.find(x => x.id === locId)?.name || '私人行程中';
    const visits = Number(s.friendVisits?.[name] || 0);
    const giftCount = (s.friendGifts?.[name] || []).length;
    const img = (name === 'Freddy' && s.freddyClean && res.tidyImg) ? res.tidyImg : res.img;
    const swatches = res.palette.map(c => '<span class="res-swatch" style="background:' + c + '"></span>').join('');
    return '<article class="card friend-res-card">'
      + '<div class="friend-res-thumb">'
      + '<img src="' + esc(img) + '" alt="' + esc(res.name) + '" loading="lazy" decoding="async">'
      + '<span class="friend-res-status ' + (home ? 'home' : 'away') + '">' + (home ? '🏠 在家 · 可直接拜訪' : '📍 ' + esc(locName)) + '</span>'
      + '</div>'
      + '<div class="friend-res-body">'
      + npc(name, s)
      + '<div class="friend-res-title"><strong>' + esc(res.name) + '</strong><small class="muted"> · ' + esc(res.zh) + '</small></div>'
      + '<p class="small muted mb-0">' + esc(res.style) + '</p>'
      + '<div class="row mt-sm" style="gap:6px;align-items:center">' + swatches + '<span class="small muted">' + res.rooms.length + ' 間房 · 造訪 ' + visits + ' 次' + (giftCount ? ' · 🎁 ' + giftCount : '') + '</span></div>'
      + '<div class="row mt-sm" style="gap:6px">'
      + (home
        ? btn('data-island-action="go" data-island-value="house-' + esc(name) + '"', '🚪 進入拜訪', 'primary sm')
        : btn('data-island-action="friend-request-visit" data-island-value="' + esc(name) + '"', '💬 傳訊約回家拜訪', 'primary sm'))
      + btn('data-island-chat="contact:' + esc(name) + '"', '聯絡', 'sm')
      + '</div></div></article>';
  };
  return '<section class="card">'
    + '<div class="row between"><div><div class="eyebrow">FRIENDS\' RESIDENCES · 水彩住宅與拜訪系統</div><h2 style="margin:0">朋友的住處（共 ' + HOME_NAMES.length + ' 處水彩住宅）</h2><p class="small muted mt-sm">每位朋友都有與溫莎小屋同世界觀的英式水彩住宅、多房間切換、專屬互動物品與禮物陳設。朋友不在家時，直接點「💬 傳訊約回家拜訪」即可相約立刻開門見面！</p></div>'
    + '<span class="tag ok">目前 ' + atHome.length + ' 位在家</span></div>'
    + (atHome.length ? '<h3 class="mt-md">🏠 現在在家（可直接登門拜訪）</h3><div class="friend-res-grid">' + atHome.map(renderCard).join('') + '</div>' : '')
    + (away.length ? '<h3 class="mt-md">📍 目前在島上其他地方（可傳訊約回家拜訪）</h3><div class="friend-res-grid">' + away.map(renderCard).join('') + '</div>' : '')
    + '</section>';
}

const visitVoices = {
  "Draco": [
    "Mind the silver. It's older than either of us.",
    "小心那件銀器。它的年紀比我們兩個都大。"
  ],
  "Harry": [
    "That chair's yours. I'll put the kettle on.",
    "那張椅子給你，我去燒水。"
  ],
  "Ron": [
    "Last biscuit. Chess for it?",
    "最後一塊餅乾。下盤棋決定？"
  ],
  "Hermione": [
    "Give me a pencil. I think I can show you why.",
    "借我一枝鉛筆，我應該可以畫給你看。"
  ],
  "Percy": [
    "Anyone else smell the tide coming in?",
    "只有我聞到漲潮的味道嗎？"
  ],
  "Annabeth": [
    "Look at the joinery. Whoever built this understood weight.",
    "看那個接榫。做這個的人很懂承重。"
  ],
  "Luke": [
    "Take your time. I'll keep an eye on the door.",
    "慢慢來，門口我看著。"
  ],
  "Theodore": [
    "Listen. You can hear the paper turn from across the room.",
    "聽。隔著整間房都聽得見翻頁聲。"
  ],
  "Cassian": [
    "Turn the cup over. The maker signed the base.",
    "把杯子翻過來。底下有工匠的落款。"
  ],
  "Lucian": [
    "Leave the lamp low. The shadows suit the story.",
    "燈暗一點吧。這故事配影子剛好。"
  ],
  "Adrian": [
    "Hold this leaf to the light. See the veins?",
    "把葉子朝光舉起來。看見葉脈了嗎？"
  ],
  "Fred": [
    "I've had an idea. George calls that a warning.",
    "我有個點子。George 管這句話叫警報。"
  ],
  "George": [
    "Fred calls it a prototype. I've kept the receipt.",
    "Fred 說那叫原型。我把收據留著了。"
  ],
  "Clarisse": [
    "Pull up a chair. You've earned a breather.",
    "拉張椅子來。你可以喘口氣了。"
  ],
  "Jason": [
    "I'll take the seat by the door. Habit.",
    "我坐靠門的位置。習慣了。"
  ],
  "Eddie": [
    "We can spare ten minutes. I'll deal with the estate after tea.",
    "十分鐘還抽得出來。莊園的事喝完茶我來處理。"
  ],
  "Freddy": [
    "Before Eddie asks, this was an investment.",
    "趁 Eddie 還沒問，我先聲明，這是一筆投資。"
  ],
  "Susie": [
    "One espresso. Then tell me exactly what you're proposing.",
    "先來杯濃縮。然後告訴我，你的提案到底是什麼。"
  ],
  "Pansy": [
    "Sit by the window. That colour deserves better light.",
    "坐窗邊。這顏色值得好一點的光線。"
  ],
  "Riven": [
    "Hear the bell? The fishing boats are back.",
    "聽見鐘聲了嗎？漁船回來了。"
  ]
};
export function giftRoom(res, gift) {
  if(['cat','poster'].includes(gift.id)){
    const bedrooms={George:'george-room',Fred:'fred-room',Theodore:'bedroom',Cassian:'cassian-bedroom'};
    const owner=Object.keys(bedrooms).find(n=>RESIDENCES[n]===res);
    if(owner)return res.rooms.find(r=>r.id===bedrooms[owner]);
  }
  const preference = {tea:/tea|kitchen|salon/i,cake:/kitchen|dining/i,mug:/study|desk|kitchen/i,plant:/garden|balcony|window|terrace/i,vinyl:/lounge|living|salon/i,lamp:/study|reading|desk/i,poster:/bedroom|private room/i,cat:/bedroom|den/i};
  return res.rooms.find(r=>preference[gift.id]?.test(r.en)) || res.rooms[0];
}

export function visitSpots(name, room) {
  const res = RESIDENCES[name];
  const [line, translation] = visitVoices[name];
  const objects = res.objects.filter(obj => obj.id !== 'george-notes');
  if (res.rooms === weasleyRooms && room.id === 'loft') {
    objects.push(RESIDENCES.George.objects.find(obj => obj.id === 'george-notes'));
  }
  return [...objects,
    spot('room-'+room.id,'🔎 看看四周',24,48,room.zh,room.en,room.zh,'',room.desc,'空間詞彙：'+room.en,res.accent),
    spot('visit-chat','💬 和 '+name+' 聊聊',72,57,'拜訪閒聊',line,translation,'','','跟讀這句話，留意主人停頓的位置。',res.accent)
  ];
}

export function renderFriendResidence(name, s, P, npc, avatar, translation, btn, clockText, activity = () => '') {
  const res = RESIDENCES[name];
  if (!res) return '';
  const activeRoomId = s.friendRooms?.[name] && res.rooms.some(r => r.id === s.friendRooms[name])
    ? s.friendRooms[name]
    : res.rooms[0].id;
  const activeRoom = res.rooms.find(r => r.id === activeRoomId) || res.rooms[0];
  const timeClass = ['room-time-morning', 'room-time-afternoon', 'room-time-evening'][s.slot] || 'room-time-morning';
  const timeLabel = ['☀️ 早晨窗光', '🌤 午後暖光', '🌙 夜色燈火'][s.slot] || '☀️ 日間窗光';
  const baseImg = activeRoom.artwork
    ? './assets/rooms/friends/' + activeRoom.artwork + '.webp'
    : (name === 'Freddy' && s.freddyClean && res.tidyImg ? res.tidyImg : res.img);
  const visits = Number(s.friendVisits?.[name] || 0);
  const gifts = Array.isArray(s.friendGifts?.[name]) ? s.friendGifts[name] : [];
  const activeEventKey = s.friendActiveSpot?.[name] || '';
  const spots = visitSpots(name, activeRoom);
  const activeObj = spots.find(o => o.id === activeEventKey) || null;
  const seenEvents = s.friendEvents?.[name] || [];
  const gathering = s.friendGatherings?.[s.day + ':' + name] || null;
  const keepsakeReady = res.keepsakeUnlock && visits >= res.keepsakeUnlock.minVisits;

  const household=Object.keys(RESIDENCES).filter(n=>RESIDENCES[n].rooms===res.rooms);
  const giftsHere=household.flatMap(owner=>{
    const ids=s.friendGifts?.[owner];
    if(!Array.isArray(ids))return [];
    return ids.map(id=>FRIEND_GIFTS.find(g=>g.id===id))
      .filter(g=>g&&giftRoom(RESIDENCES[owner],g).id===activeRoom.id)
      .map(g=>({owner,g}));
  });
  const giftSprites = giftsHere.map(({owner,g}, idx) => {

    const gx = Math.min(86, Math.max(14, g.pos[0] + (household.indexOf(owner) ? 8 : -4)));
    const gy = Math.min(84, Math.max(36, g.pos[1] - household.indexOf(owner)*12));
    return '<div class="room-decor-item friend-gift-item" style="--fx:' + gx + '%;--fy:' + gy + '%;--fw:9%;--fscale:1;--fz:' + (20 + idx) + '" title="妳送的禮物：' + esc(g.zh) + '"><img src="./assets/furniture/' + esc(g.sprite) + '.webp" alt="' + esc(g.zh) + '" loading="lazy" decoding="async"><span class="friend-gift-tag">🎁 ' + esc(owner+' · '+g.zh) + '</span></div>';
  }).join('');

  const objectHotspots = spots.map(obj => {
    const seen = seenEvents.includes(obj.id);
    const active = activeObj?.id === obj.id;
    return '<button type="button" class="room-hotspot friend-obj-hotspot ' + (active ? 'active' : '') + '" style="--rx:' + obj.x + '%;--ry:' + obj.y + '%" data-island-action="friend-spot" data-island-value="' + esc(name + '|' + obj.id) + '">' + (seen ? '✓ ' : '') + esc(obj.label) + '</button>';
  }).join('');

  const roomTabs = res.rooms.map(r => btn(
    'data-island-action="friend-room" data-island-value="' + esc(name + '|' + r.id) + '" aria-pressed="' + (r.id === activeRoom.id) + '"',
    r.zh,
    r.id === activeRoom.id ? 'primary sm' : 'sm'
  )).join('');

  const swatches = res.palette.map(c => '<span class="res-swatch" style="background:' + c + '"></span>').join('');

  const giftButtons = FRIEND_GIFTS.map(g => {
    const given = gifts.includes(g.id);
    if(given){
      const room=giftRoom(res,g);
      return btn('data-show-gift data-island-action="friend-room" data-island-value="'+esc(name+'|'+room.id)+'"', '✓ '+g.zh+' · '+room.zh, 'sm');
    }
    const canAfford = s.cash >= g.cost;
    return '<button type="button" class="btn sm" data-island-action="friend-gift" data-island-value="' + esc(name + '|' + g.id) + '" ' + (!canAfford ? 'disabled' : '') + '>' + ('🎁 £' + g.cost + ' ') + esc(g.zh) + '</button>';
  }).join('');

  const freddyTidyBar = name === 'Freddy'
    ? '<div class="callout ' + (s.freddyClean ? 'ok' : 'info') + ' mt-sm"><div class="row between"><div><strong>' + (s.freddyClean ? '✨ 豪宅已恢復整齊！' : '🌪️ 豪宅目前一團亂（外套、茶杯、歪畫到處都是）') + '</strong><p class="small mb-0">' + (s.freddyClean ? 'Freddy 感動地發誓至少維持整齊 48 小時（可隨時切換回混亂現場）。' : '幫 Freddy 收拾客廳，房間水彩畫面真的會恢復整齊，並獲得 +£25 感謝費！') + '</p></div>' + btn('data-island-action="freddy-tidy" data-island-value="' + (s.freddyClean ? 'mess' : 'clean') + '"', s.freddyClean ? '還原災難現場' : '🧹 幫 Freddy 整理豪宅 (+£25)', 'primary sm') + '</div></div>'
    : '';

  const partnerName = res.gatherPartner && P[res.gatherPartner] ? res.gatherPartner : null;
  const gatherBlock = partnerName
    ? '<div class="room-cabinet mt-sm"><div class="row between"><div><h3>🫖 多人聚會與串門</h3><p class="small muted mb-0">邀請 ' + esc(partnerName) + ' 一起加入 ' + esc(res.zh) + '，或邀請 ' + esc(name) + ' 到溫莎小屋作客。</p></div><div class="row" style="gap:6px">'
      + btn('data-island-action="friend-gather" data-island-value="' + esc(name + '|' + partnerName) + '"', gathering ? '✓ ' + partnerName + ' 已在場' : '✨ 邀 ' + partnerName + ' 加入聚會', gathering ? 'sm' : 'primary sm')
      + btn('data-island-action="friend-invite-home" data-island-value="' + esc(name) + '"', '🏡 邀 ' + name + ' 去溫莎小屋', 'sm')
      + '</div></div>'
      + (gathering ? '<div class="mt-sm">' + gathering.lines.map(l => '<div class="island-group-line">' + avatar(l.n) + '<div class="island-bubble ' + (l.n === 'Chloe' ? 'self' : '') + '"><strong>' + esc(l.n) + '</strong>: ' + esc(l.t) + '<div class="mt-sm">' + btn('data-speak="' + esc(l.t) + '" data-speak-character="' + esc(l.n) + '"', '🔊 朗讀', 'sm') + '</div>' + translation(l.z, s.lang) + '</div></div>').join('') + '</div>' : '')
      + '</div>'
    : '';

  const spotDialogue = activeObj
    ? '<section class="card friend-spot-card mt-sm">'
      + '<div class="row between"><div><div class="eyebrow">ENVIRONMENTAL STORYTELLING · 物品互動</div><h3 style="margin:0">' + esc(activeObj.title) + '</h3></div><span class="tag ok">' + (activeObj.accent === 'en-GB' ? '🇬🇧 英式語境' : '🇺🇸 美式語境') + '</span></div>'
      + '<div class="island-conversation mt-sm">' + npc(name, s)
      + '<div class="island-bubble">' + esc(activeObj.line)
      + '<div class="row mt-sm" style="gap:6px">'
      + btn('data-speak="' + esc(activeObj.line) + '" data-speak-character="' + esc(name) + '"', '🔊 聽這段英文', 'sm')
      + btn('data-act="openPronunciation" data-shadow-text="' + esc(activeObj.line) + '" data-shadow-character="' + esc(name) + '" data-shadow-accent="' + esc(activeObj.accent) + '" data-shadow-title="' + esc(name + ' · ' + activeObj.title) + '" data-shadow-zh="' + esc(activeObj.zh) + '"', '🎭 送到短篇劇場／跟讀錄音', 'primary sm')
      + '</div>'
      + translation(activeObj.zh, s.lang)
      + '</div>'
      + '<p class="small mt-sm mb-0">' + esc(activeObj.reply) + '</p>'
      + translation(activeObj.replyZh, s.lang, '場景中文')
      + '<div class="callout info mt-sm mb-0"><strong>💡 自然融入的英文亮點：</strong>' + esc(activeObj.learnNote) + '</div>'
      + '</div></section>'
    : '<p class="small muted mt-sm">👆 點擊上方水彩房間中的發光物品標籤（例如星圖、書架、茶具、海玻璃、帳單）即可觸發專屬互動對話，並可將喜歡的台詞一鍵送到短篇劇場跟讀錄音！</p>';

  const pastGiftMemory = gifts.length
    ? '<div class="callout ok mt-sm mb-0"><strong>🎁 房內的禮物記憶：</strong>' + esc(name) + ' 把妳送的「' + gifts.map(id => FRIEND_GIFTS.find(g => g.id === id)?.zh || id).join('、') + '」好好擺在房間裡了！（共造訪 ' + visits + ' 次）</div>'
    : '';

  const keepsakeBlock = keepsakeReady
    ? '<div class="callout info mt-sm mb-0"><strong>' + esc(res.keepsakeUnlock.label) + '（依真實拜訪紀錄解鎖）：</strong><p class="mt-sm mb-0">' + esc(res.keepsakeUnlock.en) + '</p>' + translation(res.keepsakeUnlock.zh, s.lang) + '</div>'
    : '';

  return '<div class="windsor-home friend-residence">'
    + '<div class="row between mb-sm">'
    + '<div><div class="eyebrow">FRIEND\'S RESIDENCE · ' + esc(res.name.toUpperCase()) + '</div><h2 style="margin:0">' + esc(name) + ' 的家 — ' + esc(res.zh) + '</h2><p class="small muted mb-0">' + esc(res.style) + ' · 自然練習：' + esc(res.learningFocus) + '</p></div>'
    + '<div class="row" style="gap:6px">' + swatches + btn('data-island-mode="homes"', '← 全部朋友住處', 'sm') + btn('data-island-action="go" data-island-value="home"', '🏡 回溫莎小屋', 'sm') + '</div>'
    + '</div>'
    + '<div class="room-switcher"><small class="muted">🚪 切換房間（' + esc(activeRoom.zh) + ' · ' + esc(activeRoom.en) + '）：' + esc(activeRoom.desc) + '</small><div class="room-switcher-tabs">' + roomTabs + '</div></div>'
    + '<div class="room-stage ' + timeClass + '">'
    + '<img class="room-stage-img" src="' + esc(baseImg) + '" alt="' + esc(res.zh + ' · ' + activeRoom.zh) + '" loading="eager" decoding="async">'
    + '<div class="room-stage-veil"></div>'
    + '<div class="room-topbar"><span class="room-pill">' + timeLabel + ' · ' + clockText(s.minute) + '</span><span class="room-pill">🏠 ' + esc(res.name) + ' · ' + esc(activeRoom.zh) + '</span></div>'
    + giftSprites
    + '<div class="visit-objects">'+objectHotspots+'</div>'
    + '<div class="room-caption"><div class="room-caption-copy"><strong>' + esc(res.greeting.en) + '</strong>' + translation(res.greeting.zh, s.lang) + '</div><div class="row" style="gap:6px">' + btn('data-speak="' + esc(res.greeting.en) + '" data-speak-character="' + esc(name) + '"', '🔊 聽招呼', 'sm') + btn('data-act="openPronunciation" data-shadow-text="' + esc(res.greeting.en) + '" data-shadow-character="' + esc(name) + '" data-shadow-accent="' + esc(res.accent) + '" data-shadow-title="' + esc(name + ' · 進門問候') + '" data-shadow-zh="' + esc(res.greeting.zh) + '"', '🎙 跟讀', 'sm') + '</div></div>'
    + '</div>'
    + activity(activeRoom)
    + freddyTidyBar
    + spotDialogue
    + pastGiftMemory
    + keepsakeBlock
    + '<div class="room-cabinet mt-sm"><div class="room-cabinet-head"><div><h3>🎁 送禮物給 ' + esc(name) + '（會實際擺進對方房間！）</h3><small class="muted">送出的禮物不只增加好感，還會直接陳設在 ' + esc(res.zh) + ' 畫面裡，之後再來拜訪依然看得到 · 目前現金 £' + s.cash + '</small></div></div><div class="row mt-sm" style="gap:6px">' + giftButtons + '</div></div>'
    + gatherBlock
    + '</div>';
}

export function buildGatherDialogue(host, guest, res) {
  const pairLines = {
    'Draco|Theodore': [
      { n: 'Chloe', t: "Thought the two of you might appreciate a civilised cup of tea without anyone shouting across the corridor.", z: '我想你們兩位大概會喜歡安靜喝杯茶，不用聽走廊有人大喊大叫。' },
      { n: 'Draco', t: "A rare moment of peace. Theo, do tell Windsor she still hasn't finished that chapter.", z: '難得的平靜時刻。Theo，快告訴溫莎她那章還沒讀完。' },
      { n: 'Theodore', t: "I'm staying out of it — though I did bring the annotated edition just in case.", z: '我不插手——不過以防萬一，我確實把附註版帶來了。' }
    ],
    'Harry|Ron': [
      { n: 'Chloe', t: "Feels like a proper evening once you're both arguing over snacks by the fire.", z: '你們兩個在壁爐邊搶零食拌嘴，這才像真正的夜晚嘛。' },
      { n: 'Ron', t: "It's not arguing, it's strategic biscuit allocation.", z: '那不叫吵架，那叫策略性餅乾分配。' },
      { n: 'Harry', t: "Whatever you call it, save some for Cleo before the film starts.", z: '隨便你怎麼說，電影開始前先幫 Cleo 留幾塊。' }
    ],
    'Eddie|Susie': [
      { n: 'Chloe', t: "Should I take notes, or is this officially off the clock?", z: '我需要做筆記嗎，還是今天正式下班不談公事？' },
      { n: 'Susie', t: "Off the clock — unless Freddy calls in the next ten minutes.", z: '下班時間——除非 Freddy 在接下來十分鐘內打來求救。' },
      { n: 'Eddie', t: "Please don't tempt fate, Susie. Pour the tea.", z: '拜託別立旗了，Susie。倒茶吧。' }
    ],
    'Percy|Annabeth': [
      { n: 'Chloe', t: "Sea breeze, blue cookies, and blueprints on the coffee table — peak coastal hangout.", z: '海風、藍色餅乾，茶几上還攤著藍圖——最頂配的海邊聚會。' },
      { n: 'Annabeth', t: "I promised I'd put the plans away after five minutes. Mostly.", z: '我答應過五分鐘後就把設計圖收起來。大概啦。' },
      { n: 'Percy', t: "Progress! Chloe, you're officially invited every week.", z: '有進步！Chloe，妳正式獲邀每週都來。' }
    ]
  };
  const key = host + '|' + guest;
  const rev = guest + '|' + host;
  if (pairLines[key]) return pairLines[key];
  if (pairLines[rev]) return pairLines[rev];
  return [
    { n: 'Chloe', t: "Thanks for letting us turn " + res.name + " into tonight's hangout spot!", z: '謝謝讓我們把' + res.zh + '變成今晚的聚會基地！' },
    ...[host, guest].map(n => ({n, t:visitVoices[n][0], z:visitVoices[n][1]}))
  ];
}
