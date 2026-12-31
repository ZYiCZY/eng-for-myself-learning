// ECU University Press: catalogue, contents and chapter pages for the original textbooks in books/press/.
// The address (#/university/<book>/<chapter>) decides what is shown, so Back and reload keep the reader's place.
import {parseVolume,volumePages,volumeWords} from './press-format.js?v=20261225-press10';
import {examCard,mountExam,subjectFor} from './exam-line.js?v=20261224-safe1';
import {figureSvg} from './press-figures.js?v=20261231-ship1';
export const VOLUMES=[
 {slug:'how-memory-works',topics:['心理學'],level:'B1',subject:'心理學',colour:'#5b4a7d',title:'How Memory Works',subtitle:'Psychology for Better Learning',zh:'記憶怎麼運作，怎麼讀才記得久'},
 {slug:'information-systems-in-practice',topics:['資訊','商管'],level:'B2',subject:'資訊管理',colour:'#1f5b73',title:'Information Systems in Practice',subtitle:'People, Processes, Data and Technology',zh:'跟著一間虛構書店學流程、SQL、資安與評估'},
 {slug:'designing-research',topics:['科學'],level:'C1',subject:'研究方法',colour:'#7a4b2a',title:'Designing Research You Can Defend',subtitle:'From a First Question to a Final Defence',zh:'題目、測量、抽樣到口試答辯'},
 {slug:'reading-the-scene',topics:['推理','科學'],level:'B1',subject:'鑑識科學',colour:'#36573f',title:'Reading the Scene',subtitle:'Forensic Science for Mystery Readers',zh:'古琴在暴風夜失蹤，用指紋、DNA 和玻璃破案'},
 {slug:'the-unreliable-witness',topics:['推理','心理學'],level:'B2',subject:'犯罪心理',colour:'#6b2f45',title:'The Unreliable Witness',subtitle:'Psychology for Detectives',zh:'十二個人都在場，為什麼沒人看見？'},
 {slug:'secrets-in-plain-sight',topics:['推理','資訊'],level:'B2',subject:'密碼學',colour:'#2d3e63',title:'Secrets in Plain Sight',subtitle:'Codes and Ciphers for Mystery Readers',zh:'燈塔、密信和被改過的日誌，程式可以自己跑'},
 {slug:'inside-computer-networks',topics:['資訊'],level:'B1',subject:'計算機網路',colour:'#1d6a5f',title:'Inside Computer Networks',subtitle:'How a Message Finds Its Way',zh:'海邊旅館每晚兩點十三分斷網，從封包查到憑證'},
 {slug:'understanding-operating-systems',topics:['資訊'],level:'B2',subject:'作業系統',colour:'#8a4a1f',title:'Understanding Operating Systems',subtitle:'The Manager Nobody Sees',zh:'博物館售票機每天同一分鐘卡死，還弄丟一筆捐款'},
 {slug:'the-art-of-data-structures',topics:['資訊'],level:'B2',subject:'資料結構',colour:'#7b2d3a',title:'The Art of Data Structures',subtitle:'A Place for Everything',zh:'紅色行李箱被冒領，用雜湊表、樹和圖找出內應'},
 {slug:'following-the-money',topics:['商管','推理'],level:'B2',subject:'會計與舞弊偵查',colour:'#3d5a2a',title:'Following the Money',subtitle:'Accounting for Detectives',zh:'帳面賺八萬卻發不出薪水，跟著鑑識會計師數箱子'},
 {slug:'why-we-buy',topics:['商管','心理學'],level:'B1',subject:'行銷與行為經濟',colour:'#a03c5a',title:'Why We Buy',subtitle:'Marketing and the Mind of the Customer',zh:'茶葉網店訂閱暴增七倍，老顧客卻都跑了'},
 {slug:'the-clockmakers-computer',topics:['資訊'],level:'B1',subject:'計算機概論',colour:'#4a5a23',title:'The Clockmaker’s Computer',subtitle:'How Computers Work, from Switches to Learning Machines',zh:'鐘錶匠留下八個上鎖的抽屜，從二進位一路解到機器學習'},
 {slug:'the-night-train-database',topics:['資訊'],level:'B2',subject:'資料庫',colour:'#27476e',title:'The Night Train Database',subtitle:'How to Store the Truth Once',zh:'同一個臥鋪賣給兩個人，廚房卻多送了十一份早餐'},
 {slug:'the-shortest-way-home',topics:['資訊'],level:'B2',subject:'演算法',colour:'#8b3f1d',title:'The Shortest Way Home',subtitle:'Algorithms for People Who Want to Know Why',zh:'古書每週送修都輕了十一公克，用二分搜尋一路追到圖論'},
 {slug:'what-the-numbers-admit',topics:['科學'],level:'B2',subject:'統計學',colour:'#5c2f6b',title:'What the Numbers Admit',subtitle:'Statistics for People Who Have to Decide',zh:'小鎮摸彩老是大號碼中獎，是運氣還是有人早就知道'},
 {slug:'good-morning-rosa',topics:['生活'],chapters:6,level:'A1',subject:'日常生活',colour:'#b5562f',title:'Good Morning, Rosa',subtitle:'A First Book for New Readers',zh:'Rosa 六十二歲開始學英文，買菜、煮湯、找鑰匙'},
 {slug:'my-first-trip',topics:['旅遊'],chapters:6,level:'A1',subject:'旅遊',colour:'#1f6f8b',title:'My First Trip',subtitle:'Easy English for the Airport, Hotel and Street',zh:'第一次自己出國：過海關、住旅館、點餐、問路'},
 {slug:'how-do-you-feel',topics:['健康'],chapters:6,level:'A1',subject:'健康',colour:'#2f7d5b',title:'How Do You Feel Today?',subtitle:'Easy English about Your Body and Health',zh:'身體不舒服、看醫生、拿藥、睡好覺怎麼說'},
 {slug:'who-took-the-cake',topics:['推理'],chapters:6,level:'A1',subject:'推理故事',colour:'#7a2f4f',title:'Who Took the Cake?',subtitle:'A Very Easy Mystery',zh:'奶奶的生日蛋糕不見了，家裡誰最可疑？'},
 {slug:'a-year-in-the-garden',topics:['自然'],chapters:6,level:'A1',subject:'自然',colour:'#4f7a28',title:'A Year in the Garden',subtitle:'Easy English about Plants, Weather and Seasons',zh:'一顆種子的一年：天氣、植物和小動物'},
 {slug:'what-feelings-tell-us',topics:['心理學'],chapters:5,level:'A2',subject:'心理學',colour:'#6a4c93',title:'What Feelings Tell Us',subtitle:'Easy Psychology for Every Day',zh:'把「還好」換成更準確的字，也學會安慰別人'},
 {slug:'animals-that-travel',topics:['自然'],chapters:6,level:'A2',subject:'自然',colour:'#2b6777',title:'Animals That Travel',subtitle:'Long Journeys by Air, Land and Sea',zh:'一年飛八萬公里的鳥，和走不完旅程的蝴蝶'},
 {slug:'small-questions-about-the-sky',topics:['科學'],chapters:6,level:'A2',subject:'科學',colour:'#34508c',title:'Small Questions about the Sky',subtitle:'Easy Science for Curious People',zh:'天空為什麼藍？打雷為什麼慢半拍？'},
 {slug:'five-pictures',topics:['藝術'],chapters:6,level:'A2',subject:'藝術',colour:'#a0522d',title:'Five Pictures and Their Stories',subtitle:'Easy English for Looking at Art',zh:'向日葵、大浪、珍珠耳環：看畫可以怎麼說'},
 {slug:'the-little-tea-shop',topics:['商管'],chapters:5,level:'A2',subject:'商管',colour:'#8c5a16',title:'The Little Tea Shop',subtitle:'How a Small Business Works',zh:'店裡坐滿人卻賠錢，跟著 Hana 算成本和利潤'},
 {slug:'safe-online',topics:['資訊','生活'],chapters:5,level:'A2',subject:'資訊',colour:'#2a5d8f',title:'Safe Online',subtitle:'Easy English for Phones, Passwords and Scams',zh:'假簡訊、密碼、詐騙電話，看懂手機上的英文'},
 {slug:'travel-without-the-rush',topics:['旅遊'],chapters:5,level:'B1',subject:'旅遊',colour:'#1b6b63',title:'Travel without the Rush',subtitle:'How to See Less and Enjoy More',zh:'五天六個城市之後，他們只記得火車站'},
 {slug:'how-a-vote-counts',topics:['政治','時事'],chapters:5,level:'B1',subject:'政治',colour:'#7d2e2e',title:'How a Vote Counts',subtitle:'Elections and Power in Plain English',zh:'三成五的選票，怎麼拿到六成五的席次？'},
 {slug:'the-body-keeps-time',topics:['健康','科學'],chapters:6,level:'B2',subject:'健康醫學',colour:'#2c3e66',title:'The Body Keeps Time',subtitle:'The Science of Sleep and the Inner Clock',zh:'生理時鐘、睡眠壓力和一杯咖啡的研究'},
 {slug:'behind-the-headline',topics:['時事'],chapters:5,level:'B2',subject:'時事',colour:'#444b54',title:'Behind the Headline',subtitle:'How to Read the News without Being Read by It',zh:'標題、民調、通膨、假新聞，怎麼讀才不被牽著走'},
 {slug:'who-owns-a-masterpiece',topics:['藝術'],chapters:6,level:'C1',subject:'藝術',colour:'#6e3b1f',title:'Who Owns a Masterpiece?',subtitle:'Theft, Forgery, Empire and the Law of Beautiful Things',zh:'失竊的蒙娜麗莎、假維梅爾和貝寧青銅器'},
 {slug:'what-experts-mean-by-maybe',topics:['時事','政治'],chapters:6,level:'C2',subject:'時事',colour:'#3a3f58',title:'What Experts Mean by "Maybe"',subtitle:'On Uncertainty, Trust and the Words between Yes and No',zh:'「很可能」到底是幾成？從情報到地震審判'},
 {slug:'the-detectives-fallacy',topics:['推理'],chapters:6,level:'C2',subject:'推理與邏輯',colour:'#4a1f2e',title:'The Detective’s Fallacy',subtitle:'Essays on Clues, Certainty and Sherlock Holmes',zh:'福爾摩斯說他從不猜，其實他一直在猜'},
 {slug:'the-quiet-army',topics:['健康','科學'],level:'B1',subject:'健康醫學',colour:'#7a3340',title:'The Quiet Army',subtitle:'How Your Body Fights Back',zh:'安靜的軍隊：發燒、抗體、疫苗，和一場四十人的晚餐'},
 {slug:'how-clever-is-a-crow',topics:['自然','心理學'],level:'B1',subject:'動物行為',colour:'#2f4a3a',title:'How Clever Is a Crow?',subtitle:'Animal Minds and How We Test Them',zh:'烏鴉、章魚、蜜蜂有多聰明？先問測驗公不公平'},
 {slug:'learning-to-look',topics:['藝術'],level:'B2',subject:'藝術',colour:'#8a5a1c',title:'Learning to Look',subtitle:'How Paintings Work on You',zh:'一張明信片上的影子，教你看懂構圖、光線和顏色'},
 {slug:'the-long-way-round',topics:['旅遊'],level:'B2',subject:'旅遊與文化',colour:'#1d5f8a',title:'The Long Way Round',subtitle:'Why We Travel and What It Does to Us',zh:'一本 1962 年的旅行日記，用時鐘和地圖找出它去過哪'},
 {slug:'who-keeps-the-keys',topics:['政治','時事'],level:'B2',subject:'政治學',colour:'#5a2a2a',title:'Who Keeps the Keys?',subtitle:'Power, Rules and How Democracies Hold Together',zh:'新憲法印出來少了三個字，是誰刪的？'},
 {slug:'what-the-feed-wants',topics:['時事','資訊','心理學'],level:'C1',subject:'時事與媒體',colour:'#2b3a4a',title:'What the Feed Wants',subtitle:'Attention, Outrage and the News in Your Pocket',zh:'一則「別喝自來水」一夜瘋傳，往回追是誰寫的'},
 {slug:'the-kitchen-detective',topics:['生活','科學','健康'],level:'B1',subject:'食物科學',colour:'#9a4a1f',title:'The Kitchen Detective',subtitle:'Why Food Does What It Does',zh:'食譜沒改，外婆的番茄湯卻變了味道，查出是誰動了手腳'},
 {slug:'the-light-on-the-panel',topics:['心理學'],level:'C1',subject:'社會心理學',colour:'#2f4a6d',title:'The Light on the Panel',subtitle:'How Situations Shape What We Do',zh:'警示燈亮了十九分鐘，十一個人都看見了，為什麼沒人開口'},
 {slug:'a-perfectly-reasonable-mistake',topics:['商管','心理學'],level:'C1',subject:'管理決策',colour:'#6b3a2e',title:'A Perfectly Reasonable Mistake',subtitle:'Why Sensible Companies Make Foolish Decisions',zh:'一本紅色筆記：十一個都很合理、卻差點害公司倒閉的決定'},
 {slug:'the-house-beyond-the-tide',topics:['推理','科學','心理學'],level:'B2',subject:'推理小說',colour:'#1f4a57',title:'The House Beyond the Tide',subtitle:'A Murder Mystery in Eight Clues',zh:'潮水圍住的莊園，主人死在溫室裡，用月亮、體溫和知更鳥自己破案'},
 {slug:'the-week-the-money-ran-out',topics:['時事','商管','推理'],level:'B2',subject:'經濟學',colour:'#6a4b16',title:'The Week the Money Ran Out',subtitle:'Reading the Economy Like a Detective',zh:'兩句匿名訊息讓全島擠兌，從新聞標題一路查到帳本裡的洞'},
 {slug:'the-second-signature',topics:['法律','推理'],level:'B2',subject:'法律學',colour:'#5b2440',title:'The Second Signature',subtitle:'The Law, One Small Case at a Time',zh:'麵包師傅留下兩份遺囑，簽名是真的，哪裡不對？'},
 {slug:'the-grave-with-two-dates',topics:['歷史','科學','推理'],level:'B2',subject:'考古學',colour:'#7a3b1e',title:'The Grave with Two Dates',subtitle:'One Case, Five Kinds of Expert',zh:'一座墳墓測出兩個年代，要靠五種專家才拼得出誰在說謊'},
 {slug:'nobody-signed-it',topics:['語言','心理學','推理'],level:'B2',subject:'語言學',colour:'#1f4f5c',title:'Nobody Signed It',subtitle:'Catching a Writer by the Smallest Words',zh:'全鎮都說匿名信是園丁寫的，語言學家卻從最小的字聽出別的聲音'},
 {slug:'eleven-past-midnight',topics:['時事','科學','資訊','推理'],level:'B2',subject:'電力系統',colour:'#6b4a12',title:'Eleven Minutes Past Midnight',subtitle:'Who Switched Off a City?',zh:'全島半夜停電，部長說是駭客；電力、資安、經濟和聲音要拼起來才知道真相'},
 {slug:'the-supper-nobody-remembered',topics:['健康','心理學','科學','自然','推理'],level:'B2',subject:'流行病學',colour:'#8a3b2a',title:'The Supper Nobody Remembered',subtitle:'A Mystery of Memory, Numbers and the Sea',zh:'一場晚宴後好幾個人記不住新的事，有人趁機拿走一塊地；答案藏在海裡和數字裡'},
 {slug:'the-white-that-came-too-early',topics:['藝術','科學','歷史','推理'],level:'B2',subject:'藝術鑑定',colour:'#4a3b6b',title:'The White That Came Too Early',subtitle:'A Painting, a Lie and a Girl Under the Trees',zh:'失蹤百年的名畫裡有一種太早出現的白色，X 光照下去，樹底下還有一張臉'},
 {slug:'the-bridge-that-sang',topics:['科學','時事','心理學','推理'],level:'B2',subject:'工程與聲學',colour:'#1f5a5e',title:'The Bridge That Sang',subtitle:'A Wrong Note, a Silent Man and Four Thousand Lanterns',zh:'會唱歌的橋走音了，唯一知道原因的人不會說話、只會唱；四天後有四千人要走上去'},
 {slug:'the-village-that-voted-in-circles',topics:['政治','自然','科學','推理'],level:'B2',subject:'政治與生態',colour:'#2f5d3a',title:'The Village That Voted in Circles',subtitle:"A Green Lake, an Honest Count and a Stone in a Fish's Head",zh:'一張票都沒算錯，卻沒有人要這個結果；隔天湖面浮滿死魚，有人早就知道原因'},
 {slug:'the-song-that-two-people-wrote',topics:['藝術','法律','心理學','推理'],level:'B2',subject:'音樂與著作權',colour:'#8a3b52',title:'The Song That Two People Wrote',subtitle:'Eight Bars, a Missing Breath and a Night on Ward Six',zh:'兩個人都說那首歌是自己寫的，而且兩個人都沒有說謊；錄音的開頭少了一口氣'},
 {slug:'the-camera-in-the-ice',topics:['科學','自然','心理學','推理'],level:'B2',subject:'天文與冰河',colour:'#2f5f7a',title:'The Camera in the Ice',subtitle:'Two Climbers, a Clean Cut and Nine Points of Light',zh:'冰河吐出六十一年前的登山者和相機；繩子是刀切的，活著的那個人說是他切的，星星卻不同意'},
 {slug:'the-wheat-that-was-too-young',topics:['自然','科學','歷史','推理'],level:'B2',subject:'農業與遺傳學',colour:'#8a6414',title:'The Wheat That Was Too Young',subtitle:'A Sealed Tube, a Hole in the Map and Eleven Grains',zh:'1974 年封好的玻璃管裡，裝著 1988 年才問世的小麥；封條沒有破，種子卻比封條還年輕'},
 {slug:'the-runner-who-went-too-far',topics:['健康','科學','心理學','推理'],level:'B2',subject:'運動科學與遺傳',colour:'#a8452f',title:'The Runner Who Went Too Far',subtitle:'A Missing Checkpoint, Too Much Blood and 640 Metres',zh:'馬拉松冠軍被取消，因為檢查站沒看見她、血又太濃；三十七年後，孫女驗出一樣的數字'},
 {slug:'the-house-that-held-its-breath',topics:['科學','健康','藝術','推理'],level:'B2',subject:'建築與環境健康',colour:'#4f6f73',title:'The House That Held Its Breath',subtitle:'A Grey Nurse, Four Rooms and Ninety Missing Centimetres',zh:'老療養院換了新窗戶就開始鬧鬼，出事的房間全在同一直線上；量一量，房子外面比裡面多了九十公分'},
 {slug:'the-class-that-was-too-good',topics:['心理學','科學','健康','推理'],level:'B2',subject:'教育學與統計',colour:'#7a5a8c',title:'The Class That Was Too Good',subtitle:'Nineteen Pupils, a Rubber and a Tin That Nobody Would Open',zh:'十九人的小班突然考進全國最前面，答案卷滿是擦改痕跡，還有匿名信說老師考前「發了東西」'},
 {slug:'what-the-bees-said',topics:['商管','科學','自然','推理'],level:'B2',subject:'食品科學與供應鏈',colour:'#a8742a',title:'What the Bees Said',subtitle:'False Honey, an Honest Woman and Twelve Hives of Witnesses',zh:'老蜂農的金牌蜂蜜被驗出糖漿，最便宜的超市蜂蜜卻過關；蜂箱每到星期天就不變重，而花是不放假的'},
 {slug:'the-street-that-wasnt-there',topics:['資訊','科學','健康','推理'],level:'B2',subject:'地理資訊與城市',colour:'#3f7a6b',title:'The Street That Wasn\'t There',subtitle:'A Wall, a Pram and a Lane Called Larkspur',zh:'救護車照導航開進一條小巷，盡頭是一面牆，隔天那條街從地圖上消失；三十多年前的舊地圖裡卻有它'},
 {slug:'the-coat-nobody-claimed',topics:['科學','資訊','心理學','推理'],level:'B2',subject:'紡織科學與隱私',colour:'#6d5a86',title:'The Coat Nobody Claimed',subtitle:'Two Rows a Day and a Question Only One Person Can Answer',zh:'車站撿到一件摺得整整齊齊的大衣，怪圍巾其實是火車誤點日記；有人上門，問的卻不是大衣'},
 {slug:'the-fire-that-told-two-stories',topics:['科學','法律','心理學','推理'],level:'B2',subject:'火災科學與司法',colour:'#b0532f',title:'The Fire That Told Two Stories',subtitle:'Three Signs, One Theatre and a Man Who Was Never Wrong',zh:'首演前一晚劇院燒掉，從不出錯的老調查員憑三個跡象斷定縱火；新人卻發現那三個跡象什麼都證明不了'},
 {slug:'the-machine-that-was-never-tired',topics:['資訊','健康','心理學','推理'],level:'B2',subject:'人工智慧與護理',colour:'#3f7d8c',title:'The Machine That Was Never Tired',subtitle:'One Night Ward, One Clever Program and a Nurse with a Bad Feeling',zh:'得獎的醫院 AI 給一位差點沒命的老太太亮了綠燈，而緊急狀況總發生在同一位護理師值班時；是她有鬼，還是機器偷看了什麼'},
 {slug:'the-ship-in-two-places',topics:['時事','科學','法律','推理'],level:'B2',subject:'海運、海洋與海事法',colour:'#2f6f8f',title:'The Ship in Two Places',subtitle:'An Empty Freighter, a Cook\'s Recipes and Sixteen People Who Were Already Dead',zh:'空無一人的貨船擱淺在小島，追蹤訊號卻說它停在三千公里外；線索在一個算錯的號碼、船底的藤壺和一本份量怪怪的食譜裡'}
];
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const books=new Map();
async function load(slug){
 if(!books.has(slug)){
  const pending=fetch('./books/press/'+slug+'.txt?v=20261225-shelf1').then(r=>{if(!r.ok)throw Error('下載失敗（'+r.status+'）');return r.text();}).then(parseVolume);
  books.set(slug,pending);pending.then(b=>books.set(slug,b),()=>books.delete(slug));
 }
 return books.get(slug);
}
const key=(slug,ch)=>'press:'+slug+':'+ch;
const link=(slug,ch)=>'#/university'+(slug?'/'+slug:'')+(ch?'/'+ch:'');
export function chapterState(log,slug,ch){
 const s=log[key(slug,ch)]||{};
 return {answers:s.answers&&typeof s.answers==='object'?s.answers:{},writing:typeof s.writing==='string'?s.writing:'',done:!!s.done};
}
export function volumeProgress(log,slug){
 const entries=Object.entries(log).filter(([k])=>k.startsWith('press:'+slug+':')).map(([k,s])=>({ch:Number(k.split(':')[2]),done:!!s?.done,at:s?.updatedAt||''})).filter(x=>x.ch>0);
 return {done:entries.filter(x=>x.done).length,last:entries.sort((a,b)=>b.at.localeCompare(a.at))[0]?.ch||0};
}
const easy=v=>/^A/.test(v.level);
const CHINESE='ecu_press_chinese_v1';
const chineseOn=()=>{try{return localStorage.getItem(CHINESE)!=='off';}catch{return true;}};
const zhLine=(text,tag='p')=>text?'<'+tag+' class="up-zh" lang="zh-Hant">'+e(text)+'</'+tag+'>':'';
const cover=v=>'<span class="up-cover" style="--press:'+v.colour+'" aria-hidden="true"><b>'+v.level+'</b><strong>'+e(v.title)+'</strong><small>ECU University Press</small></span>';
const words=text=>text.split(/([A-Za-z][A-Za-z'’-]*)/).map((part,i)=>i%2?'<span data-press-word="'+e(part.replace(/’/g,"'").replace(/['-]+$/,''))+'">'+e(part)+'</span>':e(part).replace(/\[(\d+)\]/g,'<a class="up-cite" href="#up-ref-$1" data-press-ref="$1" aria-label="參考文獻 $1">[$1]</a>')).join('');
export const spoken=text=>text.replace(/\s*\[\d+\]/g,'');
const listen=(text,kind='text')=>'<button type="button" class="up-listen" data-press-listen="'+kind+'" data-speak="'+e(spoken(text))+'" aria-label="'+(kind==='text'?'朗讀這一段':'朗讀 '+e(text))+'">▶</button>';
const paragraph=text=>'<p>'+words(text)+' '+listen(text)+'</p>';
// The shelf: every subject has books in it, and a choice that would leave nothing is switched off.
export const TOPICS=['生活','旅遊','健康','心理學','語言','推理','藝術','自然','科學','資訊','商管','政治','法律','歷史','時事'];
export const LEVELS=[['A1','剛開始'],['A2','基礎'],['B1','中級'],['B2','中高級'],['C1','高級'],['C2','精通']];
const chaptersOf=v=>v.chapters||8;
const chosen={level:'',topic:''};
let shelved=new Set();
export const pickVolumes=({level='',topic=''})=>VOLUMES.filter(v=>(!level||v.level===level)&&(!topic||v.topics.includes(topic))).sort((a,b)=>a.level.localeCompare(b.level));
function card(v,log){
 const p=volumeProgress(log,v.slug),n=chaptersOf(v);
 return '<a class="card up-volume" href="'+link(v.slug)+'" data-press-volume="'+v.slug+'" style="--press:'+v.colour+'">'+cover(v)+'<span class="up-about"><small>'+v.level+' · '+v.subject+' · '+n+' 章'+(easy(v)?' · 附中文':'')+'</small><strong>'+e(v.title)+'</strong><span>'+e(v.zh)+'</span>'+(p.last?'<small class="up-count">已完成 '+p.done+'／'+n+' 章</small>':'')+(shelved.has(shelfId(v.slug))?'<small class="up-count">✓ 已在書架</small>':'')+'</span></a>';
}
function shelfHtml(log){
 const chip=(kind,value,label)=>{const on=chosen[kind]===value,n=pickVolumes({...chosen,[kind]:value}).length;return '<button type="button" data-press-'+kind+'="'+value+'" aria-pressed="'+on+'"'+(n||on?'':' disabled')+'>'+label+'</button>';};
 const row=(kind,label,items)=>'<div class="up-chips" role="group" aria-label="'+label+'">'+chip(kind,'','全部')+items.map(([v,t])=>chip(kind,v,t)).join('')+'</div>';
 const list=pickVolumes(chosen),shelf=books=>'<div class="up-shelf">'+books.map(v=>card(v,log)).join('')+'</div>';
 // With no subject chosen each book stands under its main subject, once.
 const body=chosen.topic?shelf(list):TOPICS.map(t=>[t,list.filter(v=>v.topics[0]===t)]).filter(([,b])=>b.length).map(([t,b])=>'<h3 class="up-topic">'+t+'</h3>'+shelf(b)).join('');
 return '<div class="up-filter"><b>程度</b>'+row('level','程度',LEVELS.map(([l,t])=>[l,l+' '+t]))+'<b>分類</b>'+row('topic','分類',TOPICS.map(t=>[t,t]))+'<p class="small muted" role="status">'+(chosen.level||chosen.topic?[chosen.level,chosen.topic].filter(Boolean).join(' · ')+'：':'全部 ')+list.length+' 本</p></div>'+body;
}
export function mountShelf(host,log=()=>({})){
 host.innerHTML=shelfHtml(log());
 host.onclick=event=>{
  const d=event.target.closest('button')?.dataset||{},kind=d.pressLevel!==undefined?'level':d.pressTopic!==undefined?'topic':'';
  if(!kind)return;
  chosen[kind]=kind==='level'?d.pressLevel:d.pressTopic;host.innerHTML=shelfHtml(log());
  host.querySelector('[data-press-'+kind+'="'+chosen[kind]+'"]').focus({preventScroll:true});
 };
}
function catalogue(log){
 return '<section class="card up-head"><div class="eyebrow">ECU UNIVERSITY PRESS</div><h1>自編教材</h1><p>從 A1 到 C2。A1、A2 每一段都附中文，可以打開或藏起來；B1 以上是全英文。點任何英文字可以查，段落後的 ▶ 可以聽。</p></section>'+examCard(log)+'<div data-press-shelf></div><section class="card"><h2>計算機科學精簡版</h2><p>網路、作業系統與資料結構的完整版在上面的「資訊」；原本的三篇短文仍可在圖書館 3F 閱讀。</p><button type="button" class="btn" data-entry="reading">前往圖書館</button></section>';
}
const shelfId=slug=>'ecu-press-'+slug;
const shelfState=(slug,ids)=>ids.has(shelfId(slug))?'<b>✓ 已加入書架</b><button type="button" class="btn" data-open-book="'+shelfId(slug)+'">打開書架上的這本</button>':'<button type="button" class="btn" data-open-press="'+slug+'">加入書架</button>';
function contents(v,book,log){
 const exam=subjectFor(v.slug),p=volumeProgress(log,v.slug),next=p.last&&!chapterState(log,v.slug,p.last).done?p.last:Array.from({length:book.chapters.length},(_,i)=>i+1).find(i=>!chapterState(log,v.slug,i).done)||1;
 return '<a class="btn" href="'+link()+'">← 全部教材</a><section class="card up-title" style="--press:'+v.colour+'">'+cover(v)+'<div><div class="eyebrow">'+v.level+' · '+v.subject+'</div><h1>'+e(book.title)+'</h1><p class="up-sub">'+e(book.subtitle)+'</p><p>'+e(book.intro)+'</p><p class="small muted">'+book.chapters.length+' 章，約 '+(easy(v)?Math.round(volumeWords(book)/100)*100+' 個英文字':volumePages(book)+' 頁（以每頁 300 個英文字估算）')+'</p><div class="row"><a class="btn primary" href="'+link(v.slug,next)+'">'+(p.last?'繼續第 '+next+' 章':'開始閱讀')+'</a><span class="up-onshelf" data-press-onshelf role="status"></span>'+(exam?'<a class="btn" href="#/university/exam/'+exam.id+'">中文重點與練習</a>':'')+'</div></div></section><section class="card"><h2>Contents</h2><ol class="up-contents">'+book.chapters.map((c,i)=>'<li><a href="'+link(v.slug,i+1)+'"><b>'+(i+1)+'</b><span>'+e(c.title)+zhLine(c.zh,'i')+'</span>'+(chapterState(log,v.slug,i+1).done?'<small>已完成</small>':'')+'</a></li>').join('')+'</ol></section>'+references(book.refs)+'<p class="small muted">本書由 ECU 以 AI 協助編寫，尚未經專家審訂。書中人物、公司與案例'+(book.refs.length?'除有註明來源者外為虛構，事實與研究結果請以所列來源原文為準。':'為虛構。')+(v.topics.includes('健康')?'本書不是醫療建議，身體不舒服請看醫生。':'')+'</p>';
}
const references=refs=>!refs.length?'':'<details class="card up-refs"><summary>References · 參考文獻（'+refs.length+'）</summary><ol>'+refs.map(r=>'<li id="up-ref-'+r.n+'" value="'+r.n+'" tabindex="-1">'+e(r.text)+(r.url?' <a href="'+e(r.url)+'" target="_blank" rel="noopener noreferrer">開啟來源 ↗</a>':'')+'</li>').join('')+'</ol></details>';
function quizItem(q,i,pick){
 const done=Number.isInteger(pick);
 return '<fieldset class="up-question" data-press-question="'+i+'"><legend>'+(i+1)+'. '+e(q.prompt)+zhLine(q.promptZh,'span')+'</legend>'+q.options.map((o,n)=>'<button type="button" class="up-option'+(done&&n===q.answer?' is-right':done&&n===pick?' is-wrong':'')+'" data-press-pick="'+n+'"'+(done?' disabled':'')+'>'+e(o)+(done&&n===q.answer?' <b>✓ 正解</b>':done&&n===pick?' <b>你的答案</b>':'')+'</button>').join('')+(done?'<p class="up-why" role="status">'+(pick===q.answer?'答對了。':'再看一次。')+e(q.why)+'</p>':'')+'</fieldset>';
}
function chapterHtml(v,book,ch,log){
 const c=book.chapters[ch-1],s=chapterState(log,v.slug,ch);let figure=0,table=0;
 const plain=zh=>easy(v)?' <small lang="zh-Hant">'+zh+'</small>':'',bilingual=c.blocks.some(b=>b.zh),shown=chineseOn();
 const block=(b,at)=>{switch(b.type){
  case 'section':return '<h2>'+e(b.title)+'</h2>';
  case 'p':return paragraph(b.text)+zhLine(b.zh);
  case 'figure':return '<figure class="up-fig">'+figureSvg(b.id,b.caption)+'<figcaption><b>Figure '+ch+'.'+(++figure)+'</b> '+e(b.caption)+'</figcaption></figure>';
  case 'table':return '<figure class="up-tablewrap"><figcaption><b>Table '+ch+'.'+(++table)+'</b> '+e(b.caption)+'</figcaption><table class="up-table"><thead><tr>'+b.head.map(h=>'<th scope="col">'+e(h)+'</th>').join('')+'</tr></thead><tbody>'+b.rows.map(r=>'<tr>'+r.map((x,i)=>'<td data-label="'+e(b.head[i])+'">'+words(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></figure>';
  case 'code':return b.lang==='output'?'<div class="up-code is-output"><small>Output</small><pre tabindex="0">'+e(b.text)+'</pre></div>':'<div class="up-code"><small>'+e(b.lang==='python'?'Python':b.lang)+'<button type="button" data-press-copy="'+at+'">複製</button></small><pre tabindex="0"><code>'+e(b.text)+'</code></pre></div>';
  case 'key':return '<aside class="up-key"><b>Key idea</b>'+b.lines.map(paragraph).join('')+'</aside>';
  case 'case':return '<section class="up-case"><small>Case · 虛構案例</small><h3>'+e(b.title)+'</h3>'+b.lines.map(paragraph).join('')+'</section>';
  case 'words':return '<section class="up-part"><h2>Vocabulary'+plain('單字')+'</h2><ul class="up-words">'+b.items.map((w,i)=>'<li><div><strong>'+e(w.word)+'</strong> <small>'+e(w.pos)+'</small> '+listen(w.word,'word')+'<button type="button" class="btn sm" data-press-save="'+i+'" aria-label="把 '+e(w.word)+' 加入單字庫">加入單字庫</button></div><p>'+e(w.zh)+'</p><p>'+e(w.en)+'</p><p class="up-coll">'+e(w.coll)+'</p></li>').join('')+'</ul></section>';
  case 'quiz':return '<section class="up-part"><h2>Check your understanding'+plain('小測驗')+'</h2><div data-press-quiz>'+b.items.map((q,i)=>quizItem(q,i,s.answers[i])).join('')+'</div><button type="button" class="btn sm" data-press-retry>重新作答</button></section>';
  case 'write':return '<section class="up-part"><h2>Write'+plain('寫一寫')+'</h2><p>'+words(b.prompt)+'</p>'+zhLine(b.promptZh)+'<textarea class="field" data-press-writing aria-label="你的英文回答" placeholder="Write 2 to 4 sentences." maxlength="6000">'+e(s.writing)+'</textarea><p class="small muted" data-press-saved role="status">'+(s.writing?'已存在這台裝置':'會自動存在這台裝置')+'</p><details class="up-model"><summary>看參考寫法</summary>'+paragraph(b.model)+'</details></section>';
  default:return '';
 }};
 const nav='<nav class="up-nav" aria-label="章節">'+(ch>1?'<a class="btn" href="'+link(v.slug,ch-1)+'">← 上一章</a>':'<span></span>')+(ch<book.chapters.length?'<a class="btn" href="'+link(v.slug,ch+1)+'">下一章 →</a>':'<a class="btn" href="'+link(v.slug)+'">回目錄</a>')+'</nav>';
 return '<a class="btn" href="'+link(v.slug)+'">← 目錄</a><article class="card up-chapter'+(bilingual?' is-easy'+(shown?'':' no-zh'):'')+'" lang="en" data-press-title="'+e(book.title)+'" style="--press:'+v.colour+'"><header><small>'+e(book.title)+' · Chapter '+ch+'</small><h1>'+e(c.title)+zhLine(c.zh,'span')+'</h1>'+(bilingual?'<button type="button" class="btn up-zh-toggle" data-press-chinese aria-pressed="'+shown+'">'+(shown?'藏起中文':'顯示中文')+'</button>':'')+'<div class="up-goals"><b>In this chapter you will</b><ul>'+c.goals.map((g,i)=>'<li>'+e(g)+zhLine(c.goalsZh[i],'span')+'</li>').join('')+'</ul></div></header>'+c.blocks.map(block).join('')+'<div class="up-finish"><button type="button" class="btn primary" data-press-done aria-pressed="'+s.done+'">'+(s.done?'已完成（點一下取消）':'完成本章')+'</button></div>'+nav+'</article>'+references(book.refs);
}
// The sentence of this chapter that uses the word, so the saved card has a real context.
export function exampleFor(chapter,word){
 const stem=word.toLowerCase().replace(/(e|y)$/,''),find=/[^.!?]*[.!?]+["”’]?/g;
 for(const b of chapter.blocks)for(const t of b.type==='p'?[b.text]:b.lines||[])for(const s of spoken(t).match(find)||[])if(s.toLowerCase().split(/[^a-z-]+/).some(w=>w.startsWith(stem)))return s.trim();
 return '';
}
export function mountUniversity(root,{log,save,addWord,notify,stopAudio,speaking=()=>false,shelf=async()=>new Set()}){
 let parts;try{parts=decodeURIComponent(location.hash).slice(2).split('/');}catch{parts=[];}
 if(parts[1]==='exam'){mountExam(root,parts.slice(2),{log,save,notify,volumes:VOLUMES});return;}
 const v=VOLUMES.find(x=>x.slug===parts[1]),wanted=Number(parts[2])||0;
 if(!v){root.innerHTML=catalogue(log());mountShelf(root.querySelector('[data-press-shelf]'),log);
  shelf().then(ids=>{const host=root.querySelector('[data-press-shelf]');if(host&&VOLUMES.some(x=>ids.has(shelfId(x.slug)))){shelved=ids;host.innerHTML=shelfHtml(log());}});return;}
 const show=book=>{
  if(!root.isConnected)return;
  const ch=Number.isInteger(wanted)&&wanted>=1&&wanted<=book.chapters.length?wanted:0;
  root.innerHTML=ch?chapterHtml(v,book,ch,log()):contents(v,book,log());
  bind(root,v,book,ch,{log,save,addWord,notify,stopAudio,speaking});
  const paint=()=>shelf().then(ids=>{shelved=ids;const spot=root.querySelector('[data-press-onshelf]');if(spot)spot.innerHTML=shelfState(v.slug,ids);});
  if(!ch){void paint();root.addEventListener('ecu:shelf',paint);}
 };
 const ready=books.get(v.slug);
 if(ready&&!(ready instanceof Promise)){show(ready);return;}
 root.innerHTML='<section class="card"><p role="status">教材載入中…</p></section>';
 load(v.slug).then(show).catch(err=>{
  console.warn('Textbook unavailable',err);if(!root.isConnected)return;
  root.innerHTML='<section class="card"><p role="status">教材沒有載入成功，學習紀錄沒有變動。</p><div class="row"><button type="button" class="btn primary">再試一次</button><a class="btn" href="'+link()+'">全部教材</a></div></section>';
  root.querySelector('button').onclick=()=>mountUniversity(root,{log,save,addWord,notify,stopAudio,speaking,shelf});
 });
}
function bind(root,v,book,ch,{log,save,addWord,notify,stopAudio,speaking}){
 const refs=root.querySelector('.up-refs');
 const chapter=book.chapters[ch-1],quiz=chapter?.blocks.find(b=>b.type==='quiz')?.items||[],vocabulary=chapter?.blocks.find(b=>b.type==='words')?.items||[];
 const store=data=>{const ok=save(key(v.slug,ch),{kind:'press',...data});if(!ok)notify('沒有存成功，請確認瀏覽器的儲存空間');return ok;};
 // Opening a chapter is what makes it the place to resume.
 if(ch)save(key(v.slug,ch),{kind:'press'});
 const paint=(i,pick)=>{const old=root.querySelector('[data-press-question="'+i+'"]');old.outerHTML=quizItem(quiz[i],i,pick);};
 let timer=0;
 const quiet=()=>{clearInterval(timer);root.querySelectorAll('.up-listen.is-playing').forEach(b=>{b.classList.remove('is-playing');b.textContent='▶';});};
 const playing=b=>{quiet();b.classList.add('is-playing');b.textContent='■';const since=Date.now();timer=setInterval(()=>{if(!b.isConnected||Date.now()-since>2500&&!speaking())quiet();},500);};
 root.onclick=async event=>{
  const t=event.target,b=t.closest('button,a'),d=b?.dataset||{};
  if(d.pressRef){event.preventDefault();refs.open=true;const item=root.querySelector('#up-ref-'+d.pressRef);item.scrollIntoView({block:'center'});item.focus({preventScroll:true});return;}
  if(d.pressChinese!==undefined){
   const on=!chineseOn();try{localStorage.setItem(CHINESE,on?'on':'off');}catch{notify('這台裝置沒有記住這個選擇');return;}
   b.setAttribute('aria-pressed',String(on));b.textContent=on?'藏起中文':'顯示中文';root.querySelector('.up-chapter').classList.toggle('no-zh',!on);return;
  }
  if(d.pressListen!==undefined&&b.classList.contains('is-playing')){event.stopPropagation();quiet();stopAudio();return;}
  if(d.pressListen==='text')playing(b);
  if(d.pressPick!==undefined){
   const i=Number(b.closest('[data-press-question]').dataset.pressQuestion),pick=Number(d.pressPick),answers=chapterState(log(),v.slug,ch).answers;
   if(!Number.isInteger(answers[i])&&store({answers:{...answers,[i]:pick}}))paint(i,pick);
   return;
  }
  if(d.pressRetry!==undefined){if(store({answers:{}}))quiz.forEach((q,i)=>paint(i));return;}
  if(d.pressSave!==undefined){
   const w=vocabulary[Number(d.pressSave)],r=addWord({...w,example:exampleFor(chapter,w.word),bookTitle:book.title});
   if(r.ok){b.textContent='已加入';b.disabled=true;}else notify(r.error);
   return;
  }
  if(d.pressCopy!==undefined){try{await navigator.clipboard.writeText(chapter.blocks[Number(d.pressCopy)].text);notify('已複製程式碼');}catch{notify('瀏覽器不允許複製，請長按選取');}return;}
  if(d.pressDone!==undefined){const done=!chapterState(log(),v.slug,ch).done;if(store({done})){b.setAttribute('aria-pressed',String(done));b.textContent=done?'已完成（點一下取消）':'完成本章';}}
 };
 const writing=root.querySelector('[data-press-writing]');
 if(writing)writing.oninput=()=>{root.querySelector('[data-press-saved]').textContent=store({writing:writing.value})?'已存在這台裝置':'沒有存成功';};
}
