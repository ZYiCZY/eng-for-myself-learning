// The old shops made wide: The Copper Kettle, Food Street, The Picture House and Willow & Thread, and what is new in them.
import {table} from './abroad.js?v=20261229-town33';
const seat=(x,y)=>({x,y}),SERIF='"Alegreya","Noto Serif TC",serif';
export const SHOPS2={
 curryshop:{who:'asha',en:'Hello, my dear! How hot do you like it?',zh:'哈囉，親愛的！妳能吃多辣？',menu:[['curry','Vegetable curry','蔬菜咖哩飯',9,40],['samosas','Two samosas','兩個咖哩餃',5,20],['lassi','Mango lassi','芒果優格飲',4,12]]},
 pizzashop:{who:'marco',en:'Ciao! It’s been out of the oven for ten seconds. Maybe eleven.',zh:'嗨！剛出爐十秒，也許十一秒。',menu:[['pizza','Slice of margherita','一片瑪格麗特披薩',7,32],['garlicbread','Garlic bread','大蒜麵包',4,18],['lemonade','Cloudy lemonade','手工檸檬汁',4,10]]},
 giftshop:{who:'tailor',gift:true,en:'A present? Lovely. Who’s it for?',zh:'要送禮嗎？真好，送給誰呢？',menu:[['scarf','Silk scarf','絲巾',14],['sunhat','Straw hat','草帽',12]]}};
export const PRESENTS=['scarf','sunhat'];
/* What each friend says to a present that isn't food. */
export const THANKS={
 Draco:['You chose this yourself? …It’s better than anything I own. Don’t repeat that.','妳自己挑的？……比我所有的都好。不准說出去。'],
 Percy:['For me? I’m never taking this off. Except to swim. Probably.','給我的？我再也不脫下來了。游泳除外，大概吧。'],
 Luke:['Nobody’s bought me anything in ages. Thanks. Really.','好久沒人買東西給我了。謝謝，真的。'],
 Harry:['Wow. I don’t know what to say. Thank you!','哇，我不知道該說什麼。謝謝妳！'],
 Ron:['Is it my birthday? It isn’t, is it? Brilliant!','今天我生日嗎？不是吧？太棒了！'],
 Hermione:['Oh, it’s beautiful! It goes with absolutely everything.','噢，好漂亮！它跟什麼都好搭。'],
 Annabeth:['Practical and pretty. That’s good design. Thank you.','實用又好看，這就是好設計。謝謝妳。'],
 Eddie:['A gift with no form to fill in. How delightful.','不用填表格的禮物，真令人高興。'],
 Freddy:['Darling! I shall wear it at once, and tell everyone it’s from you.','親愛的！我馬上戴，還要告訴大家是妳送的。'],
 Susie:['Good taste. I’m keeping this, and I’m keeping you.','有品味。這個我收下了，妳我也收下了。']};
export const FAV3={Draco:['scarf'],Percy:['pizza'],Luke:['curry','sunhat'],Harry:['curry','samosas'],Ron:['pizza','garlicbread','samosas'],Hermione:['scarf'],Annabeth:['lemonade','sunhat'],Eddie:['lassi'],Freddy:['pizza','scarf'],Susie:['scarf']};
/* The café noticeboard: a short notice, one question. The right answer comes first. */
export const NOTICES=[
 {t:'LOST: one grey cat',en:'Answers to “Biscuit”, or to the sound of a tin being opened. Last seen on the harbour wall on Sunday evening. Please don’t chase him. He thinks it’s a game.',zh:'走失：灰貓一隻。叫「Biscuit」會應，聽到開罐頭聲也會。星期天傍晚最後出現在港口的牆上。請不要追牠，牠會以為在玩。',q:['What should you not do if you see Biscuit?','看到 Biscuit 時不該做什麼？'],a:[['Run after him','追著牠跑'],['Open a tin','開罐頭'],['Call his name','叫牠的名字']]},
 {t:'ROOM TO LET',en:'Small, bright room above the bakery. £90 a week, bills included. Would suit an early riser, as the ovens go on at four. No drummers.',zh:'房間出租：麵包店樓上，小而明亮，一週 £90，含水電。適合早起的人，因為烤箱四點就開。謝絕鼓手。',q:['Why would an early riser like it?','為什麼適合早起的人？'],a:[['The bakery starts work at four','麵包店四點就開工'],['The rent goes up at four','四點房租會漲'],['The room is dark until four','四點前房間很暗']]},
 {t:'BOOK CLUB',en:'We meet on the last Thursday of the month at seven. You needn’t have finished the book, but please don’t tell us who did it before we’ve all sat down.',zh:'讀書會：每月最後一個星期四七點。沒看完也沒關係，但大家坐下來之前，請不要說出兇手是誰。',q:['Who is welcome?','誰可以來？'],a:[['People who haven’t finished the book, too','沒看完書的人也可以'],['Only people who have finished the book','只有看完的人'],['Only people who know who did it','只有知道兇手的人']]},
 {t:'HELP WANTED',en:'The Copper Kettle is looking for someone to work Saturday mornings. Experience would be nice, but a steady hand is essential. Ask at the counter.',zh:'徵人：銅壺咖啡廳找人週六早上上班。有經驗更好，但手一定要穩。請洽櫃台。',q:['What must you have?','一定要有什麼？'],a:[['A steady hand','穩定的手'],['Years of experience','多年經驗'],['Free Saturday nights','週六晚上有空']]},
 {t:'FOR SALE: bicycle',en:'Hardly used. I bought it to get fit and then discovered the hill. £35 or nearest offer. The bell works beautifully.',zh:'出售腳踏車，幾乎沒騎過。原本買來健身，後來發現有那座山坡。£35，可小議價。鈴鐺很好用。',q:['Why is the bicycle for sale?','為什麼要賣？'],a:[['The hill was too much for the owner','那座坡對車主來說太累'],['The bell is broken','鈴鐺壞了'],['It is too old to ride','太舊不能騎']]},
 {t:'BOAT TRIPS CANCELLED',en:'Owing to high winds, there will be no boat trips until further notice. Tickets already bought can be used on any day in spring. Sorry! The seals are sorry too.',zh:'因強風，遊船停駛，恢復時間另行通知。已買的票春天任何一天都能用。抱歉！海豹也很抱歉。',q:['What can you do with an old ticket?','已經買的票可以怎麼用？'],a:[['Use it one day in spring','春天找一天用'],['Get your money back today','今天退錢'],['Give it to the seals','給海豹']]}];
/* The photo booth gives an order; the right face comes first. */
export const BOOTH=[['Big smile! Show me those teeth.','笑開一點！牙齒露出來。','laugh'],['Look surprised. Someone’s eaten your scone!','要很驚訝，有人吃了妳的司康！','wow'],['Now pretend you’re fast asleep.','假裝妳睡得很熟。','sleepy'],['Look cross. The bus has just left.','要生氣，公車剛開走。','angry'],['Think of someone you’re fond of.','想一個妳很喜歡的人。','love'],['Look heartbroken. No more jam.','要心碎，沒有果醬了。','sad']];
/* The arcade machine: catch the word that matches. */
export const WORDS=[['umbrella','雨傘'],['ticket','票'],['luggage','行李'],['receipt','收據'],['kettle','熱水壺'],['pillow','枕頭'],['ladder','梯子'],['candle','蠟燭'],['harbour','港口'],['bakery','麵包店'],['pavement','人行道'],['lift','電梯'],['queue','排隊的隊伍'],['cupboard','櫥櫃'],['curtain','窗簾'],['platform','月台'],['envelope','信封'],['scissors','剪刀'],['towel','毛巾'],['blanket','毯子'],['stamp','郵票'],['necklace','項鍊'],['mirror','鏡子'],['wallet','皮夾'],['bruise','瘀青'],['cough','咳嗽'],['thunder','打雷'],['fog','霧'],['shore','岸邊'],['anchor','船錨']];
export function highstreet(add,it,G,out,eatHere,CREW,frame,text){
 const base={w:1680,lo:492,hi:704};
 /* Someone behind a counter. l,r: the opening; top: the counter; front: things standing on the counter that stay in front. */
 const behind=(g,who,x,feet,s,[l,t,r,b],front=[])=>{g.save();g.beginPath();g.rect(l,t,r-l,b-t);g.clip();for(const [a,c,d,e] of front){g.beginPath();g.rect(l-5,t-5,r-l+10,b-t+10);g.rect(a,c,d-a,e-c);g.clip('evenodd');}const [k,i]=CREW[who];frame(g,k,i,x,feet,s);g.restore();};
 const stall=(id,l,r,who,shop,en,zh)=>it(id,l,175,r,439,zh,{who,sign:en,acts:[[`Order at ${en}`,zh+'點餐',()=>G.shop(shop)]]});
 const STALLS=[['fish',225,436,'cook','fishshop','Fish & Chips','炸魚薯條攤','#22527f'],['noodle',462,670,'ramen','noodleshop','Noodles','湯麵攤','#8a2f24'],['crepe',698,898,'baker','crepeshop','Crêpes','可麗餅攤','#a5426a'],['bubble',918,1111,'bubbles','bubbleshop','Bubble Tea','珍奶攤','#2f6b4f'],['curry',1130,1326,'asha','curryshop','Asha’s Curry','咖哩攤','#a4521a'],['pizza',1350,1544,'marco','pizzashop','Marco’s Pizza','披薩攤','#8a6410']];
 add('food',{...base,en:'Food Street',zh:'美食街',img:'food',start:[170,570],items:[out(5,95,165,435),...STALLS.map(s=>stall(...s)),
  it('bench',1545,350,1680,440,'長椅',{seats:[seat(1605,458)],acts:[eatHere]}),
  ...[330,810,1290].map((x,i)=>table(it,eatHere,'food','b'+(i+1),x,674))],
  paint(g){const top=364;
   behind(g,'cook',318,488,.44,[258,240,436,top],[[240,337,363,370],[364,328,399,370]]);behind(g,'ramen',566,488,.44,[484,240,656,top],[[480,322,540,370],[588,331,656,370]]);
   behind(g,'baker',787,490,.44,[718,240,888,top],[[753,348,823,370],[828,336,888,370]]);behind(g,'bubbles',977,488,.44,[920,240,1070,top],[[932,328,952,370],[954,328,976,370],[992,328,1011,370],[1021,328,1041,370]]);
   behind(g,'asha',1213,492,.44,[1140,240,1315,top],[[1142,334,1183,370],[1185,334,1234,370]]);behind(g,'marco',1424,488,.44,[1360,240,1535,top],[[1362,304,1405,370]]);
   for(const [,l,r,,,en,,c] of STALLS)text(g,en.toUpperCase(),{fish:330,noodle:569,crepe:800,bubble:1020,curry:1229,pizza:1452}[STALLS.find(s=>s[5]===en)[0]],202,en.includes('’')?17:21,c,'center',SERIF,800);}});
 add('cafe',{...base,en:'The Copper Kettle',zh:'銅壺咖啡廳',img:'cafe',start:[180,570],items:[out(5,70,135,417),
  it('window',200,60,552,424,'窗邊座位',{seats:[265,375,480].map(x=>seat(x,444)),acts:[eatHere]}),
  it('fire',645,190,862,430,'壁爐',{acts:[['Warm up by the fire','烤火取暖',()=>G.warm()]]}),
  it('bench',890,300,1130,424,'座位',{seats:[seat(960,444),seat(1065,444)],acts:[eatHere]}),
  it('board',1034,120,1168,258,'公布欄',{y:424,acts:[['Read the noticeboard','看公布欄',()=>G.notices()]]}),
  it('counter',1175,40,1680,439,'櫃台',{acts:[['Order something','點餐',()=>G.shop('cafeshop')],['Start a shift','開始打工（一班最多 £400）',()=>G.work()]]}),
  ...[330,760,1190].map((x,i)=>table(it,eatHere,'cafe','t'+(i+1),x,664))],
  paint(g,t){behind(g,'barista',1449,424,.5,[1380,60,1540,292],[[1335,225,1417,295],[1482,230,1550,295]]);const a=.1+Math.sin(t*9)*.025+Math.sin(t*5.3)*.03,r=g.createRadialGradient(754,375,8,754,390,190);r.addColorStop(0,`rgba(255,170,70,${a*2.2})`);r.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=r;g.fillRect(560,200,390,390);}});
 add('cinema',{...base,en:'The Picture House',zh:'電影院',img:'cinema',start:[170,570],items:[out(45,60,280,424),
  it('booth',322,90,482,433,'售票亭',{acts:[['Buy a ticket','買票',()=>G.ticket()]]}),
  it('sofa',516,305,880,431,'沙發',{seats:[590,700,808].map(x=>seat(x,450)),acts:[eatHere]}),
  it('photos',906,155,1058,433,'快照亭',{acts:[['Use the photo booth  £3','拍快照',()=>G.booth()]]}),
  it('arcade',1070,200,1177,433,'遊戲機',{acts:[['Play Word Catch  £1','玩接單字',()=>G.arcade()]]}),
  it('snack',1184,125,1450,433,'點心櫃台',{acts:[['Get some snacks','買零食',()=>G.shop('popcornshop')]]}),
  it('hall',1470,60,1665,424,'1 號放映廳',{label:'Go into Screen 1',go:()=>G.enterHall()})],
  paint(g){behind(g,'usher',401,402,.44,[356,180,449,311]);text(g,'TICKETS',401,160,18,'#ffe6a8','center',SERIF,800);text(g,'PHOTOS',980,200,17,'#ffe6a8','center',SERIF,800);text(g,'WORD',1123,267,17,'#8a3c22','center',SERIF,800);text(g,'CATCH',1123,286,17,'#8a3c22','center',SERIF,800);}});
 add('boutique',{...base,en:'Willow & Thread',zh:'服飾店',img:'boutique',start:[180,570],items:[out(5,40,132,436),
  it('rail1',438,115,596,403,'衣架',{y:424,acts:[['Browse the coats','看看外套',()=>G.clothes()]]}),
  it('gifts',597,48,747,403,'配件架',{y:424,acts:[['Choose a present','挑一份禮物送朋友',()=>G.shop('giftshop')]]}),
  it('pouf',752,262,992,413,'沙發',{seats:[seat(820,432),seat(925,432)],acts:[['Take a break','坐一下',i=>G.sit(i)]]}),
  it('rail2',995,120,1163,405,'衣架',{y:424,acts:[['Browse the dresses','看看洋裝',()=>G.clothes()]]}),
  it('mirror',1185,95,1252,405,'鏡子',{y:424,acts:[['Look in the mirror','照鏡子',()=>G.wardrobe()]]}),
  it('fitting',1275,45,1402,412,'試衣間',{y:424,acts:[['Use the fitting room','進試衣間換衣服',()=>G.wardrobe()]]}),
  it('till',1420,130,1680,437,'店員',{acts:[['Talk to the shop owner','跟老闆娘說話',()=>G.clothes(true)]]})],
  paint(g){behind(g,'tailor',1625,398,.5,[1540,60,1690,277],[[1645,248,1702,280]]);}});
}
