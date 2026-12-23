// The library, the record shop, the airport, the academy and the four cities abroad, all wide, and what is new in them.
const seat=(x,y,more={})=>({x,y,...more}),SERIF='"Alegreya","Noto Serif TC",serif';
export const SHOPS3={
 vending:{who:'Chloe',self:true,en:'Which button shall I press?',zh:'要按哪一個？',menu:[['tea','Bottle of cold tea','瓶裝冷泡茶',2,6],['icedlatte','Iced latte','冰拿鐵',3,8],['cocoa','Hot cocoa','熱可可',3,10]]},
 dutyfree:{who:'Chloe',self:true,en:'Something for the journey?',zh:'帶點什麼上飛機？',menu:[['toffees','Tin of toffees','太妃糖一罐',6,10],['cookies','Box of cookies','一盒餅乾',5,14],['cake','Slice of cake','一塊蛋糕',5,16]]}};
/* The cabinet in the library: read the riddle, name the thing. The right answer comes first. */
export const RIDDLES=[
 {q:'I have hands but no arms, and a face but no eyes.',zh:'我有手，沒有手臂；我有臉，沒有眼睛。',a:[['A clock','時鐘'],['A globe','地球儀'],['A mirror','鏡子']],why:'A clock has “hands” and a “face”.',whyZh:'英文裡指針叫 hands，鐘面叫 face。'},
 {q:'I have cities but no houses, and rivers but no water.',zh:'我有城市沒有房子，有河流沒有水。',a:[['A map','地圖'],['A painting','畫'],['A key','鑰匙']],why:'A map shows every place and holds none of them.',whyZh:'地圖畫出每個地方，但什麼也沒有。'},
 {q:'The more you take away from me, the bigger I get.',zh:'你從我身上拿走越多，我就越大。',a:[['A hole','洞'],['A chest','箱子'],['A debt','債']],why:'“Take away” means remove. Remove more earth and the hole grows.',whyZh:'take away 是拿走；土挖得越多，洞越大。'},
 {q:'I make small things large, but I change nothing.',zh:'我把小東西變大，卻什麼都沒改變。',a:[['A magnifying glass','放大鏡'],['A telescope','望遠鏡'],['A candle','蠟燭']],why:'It only makes things look larger. That’s what “magnify” means.',whyZh:'它只是讓東西「看起來」變大，這就是 magnify。'},
 {q:'I open what I cannot enter.',zh:'我能打開我自己進不去的地方。',a:[['A key','鑰匙'],['A window','窗戶'],['A book','書']],why:'A key opens the door and stays in the lock.',whyZh:'鑰匙打開門，自己卻留在鎖裡。'},
 {q:'You must break me before you can use me.',zh:'你得先打破我，才能用我。',a:[['An egg','蛋'],['A promise','承諾'],['A candle','蠟燭']],why:'You break an egg to cook it. You should never have to break a promise.',whyZh:'煮蛋要先打破蛋；承諾就別打破了。'}];
/* Open mic: put the line in order, then sing it. All of these are our own. */
export const LINES=[
 ['I left my umbrella on the last train home','我把雨傘忘在回家的末班車上'],
 ['There is always one more song before the rain','下雨之前總還有一首歌'],
 ['Meet me by the harbour when the lamps come on','路燈亮起時在港口等我'],
 ['Nobody told the moon that we were leaving','沒人告訴月亮我們要走了'],
 ['She keeps a little summer in her pocket','她在口袋裡留了一點夏天'],
 ['If you get lost just follow the seagulls','如果迷路了，就跟著海鷗走']];
/* What the street map in each city can send you to. */
export const SIGHTS={
 london:[['the museum','博物館'],['the post office','郵局'],['the Tube station','地鐵站'],['the tea room','茶館']],
 newyork:[['the diner','小餐館'],['the subway','地鐵'],['the theatre','劇院'],['the library','圖書館']],
 paris:[['the gallery','美術館'],['the chocolate shop','巧克力店'],['the bridge','橋'],['the hotel','旅館']],
 tokyo:[['the bookshop','書店'],['the bathhouse','澡堂'],['the bus stop','公車站'],['the garden','庭園']]};
export const TURNS=[['first','第一個'],['second','第二個'],['third','第三個']],SIDES=[['left','左'],['right','右']],ENDS=[['on the corner','就在轉角'],['at the end of the street','在那條街的盡頭']];
/* Tables. Each kind: chair (frame, scale, how far apart), table (frame, scale), and how far in front of the people the table stands. */
export const SETS={cafe:{chair:[0,.5],gap:70,table:[1,.46],front:8},garden:{chair:[2,.5],gap:72,table:[5,.6],front:8},food:{chair:[2,.5],gap:52,table:[3,.72],front:10},read:{chair:[0,.5],gap:52,table:[4,.68],front:10},desk:{chair:[7,.5],gap:52,table:[6,.6],back:true}};
/* A table at x whose people sit with their feet at y. */
export const table=(it,eatHere,kind,id,x,y,zh='桌子')=>{const S=SETS[kind];return it(id,x-S.gap-55,y-130,x+S.gap+55,y,zh,{y:y-6,set:kind,seats:[seat(x-S.gap,y,{back:S.back}),seat(x+S.gap,y,{back:S.back})],acts:[eatHere]});};
export function abroad(add,it,G,out,eatHere,CREW,frame,text){
 const behind=(g,who,x,feet,s,[l,t,r,b],front=[])=>{g.save();g.beginPath();g.rect(l,t,r-l,b-t);g.clip();for(const [a,c,d,e] of front){g.beginPath();g.rect(l-5,t-5,r-l+10,b-t+10);g.rect(a,c,d-a,e-c);g.clip('evenodd');}const [k,i]=CREW[who];frame(g,k,i,x,feet,s);g.restore();};
 const base={w:1680,lo:500,hi:704},tb=(...a)=>table(it,eatHere,...a);
 add('library',{...base,en:'The Ivy Library',zh:'常春藤圖書館',img:'library',start:[170,580],items:[out(10,60,150,432),
  it('shelves',200,30,396,436,'推理小說書架',{acts:[['Solve a short mystery','讀一篇短推理，找出真相',()=>G.mystery()]]}),
  it('sofa',439,315,785,440,'皮沙發',{seats:[528,609,692].map(x=>seat(x,460)),acts:[eatHere]}),
  it('fire',792,220,1068,446,'壁爐',{acts:[['Warm up by the fire','烤火取暖',()=>G.warm()]]}),
  it('cabinet',1086,65,1247,440,'珍奇櫃',{acts:[['Open the cabinet of riddles','打開謎語櫃',()=>G.riddles()]]}),
  it('desk',1284,240,1667,449,'圖書館員',{acts:[['Talk to the librarian','跟圖書館員說話',()=>G.librarian()]]}),
  tb('read','t1',400,664,'閱讀桌'),tb('read','t2',930,664,'閱讀桌')],
  paint(g,t){behind(g,'librarian',1490,460,.49,[1390,120,1600,326]);const a=.10+Math.sin(t*9)*.025+Math.sin(t*5.3)*.03,r=g.createRadialGradient(928,376,10,928,396,260);r.addColorStop(0,`rgba(255,170,70,${a*2.4})`);r.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=r;g.fillRect(660,150,540,540);g.strokeStyle='rgba(210,228,240,.35)';g.lineWidth=1.4;for(let i=0;i<30;i++){const x=486+(i*47)%194,y=60+((i*83+t*330)%225);g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y+14);g.stroke();}}});
 add('records',{...base,w:2100,en:'Off the Record',zh:'唱片行',img:'records',start:[210,580],items:[out(45,85,195,420),
  it('listen',211,85,730,440,'試聽區',{acts:[['Listen to a record','戴耳機聽唱片',()=>G.listen()],['Try the radio','聽電臺、Podcast 或看 YouTube',()=>G.air()]]}),
  it('sofa',732,280,1130,432,'沙發',{seats:[820,932,1043].map(x=>seat(x,446)),acts:[eatHere]}),
  it('stage',1131,30,1428,432,'小舞台',{acts:[['Sing at the open mic','上台唱一句',()=>G.sing()]]}),
  it('piano',1435,215,1642,446,'鋼琴',{acts:[['Play the piano','彈鋼琴',()=>G.piano()]]}),
  it('till',1660,220,2092,474,'老闆',{acts:[['Ask for a tip','請老闆推薦',()=>G.vinyl()]]}),
  tb('cafe','t1',560,664),tb('cafe','t2',1280,664)],
  paint(g){behind(g,'vinyl',1900,480,.5,[1822,60,1978,312]);}});
 add('airport',{...base,w:1900,en:'Island Airport',zh:'機場',img:'airport',start:[200,580],items:[out(10,140,310,440),
  it('checkin',355,240,790,454,'報到櫃台',{acts:[['Check in','辦理登機',()=>G.checkin()]]}),
  it('security',891,215,1015,454,'安檢',{acts:[['Go through security','過安檢',()=>G.security()]]}),
  it('seats',1044,345,1392,452,'候機座位',{seats:[1080,1148,1215,1283,1350].map(x=>seat(x,470)),acts:[['Sit and wait','坐著等',i=>G.sit(i)]]}),
  it('dutyfree',1456,115,1680,448,'免稅店',{acts:[['Buy something for the journey','買點東西帶上飛機',()=>G.shop('dutyfree')]]}),
  it('gate',1738,195,1895,440,'7 號登機門',{label:'Board the plane',go:()=>G.board()}),tb('cafe','t1',560,664),tb('cafe','t2',1420,664)],
  stand:[['guard',846,476]],
  paint(g){behind(g,'agent',574,496,.47,[508,240,630,338]);text(g,'WAY OUT',155,88,24,'#f3ead2','center',SERIF,700);text(g,'DUTY FREE',1566,159,19,'#2c4a73','center',SERIF,800);text(g,'GATE 7',1812,165,24,'#f3ead2','center',SERIF,700);
   text(g,'DEPARTURES',590,103,17,'#ffd98a','center',SERIF,700);[['London','LDN 07','10:40'],['New York','NYC 07','11:15'],['Paris','PAR 07','12:05'],['Tokyo','TYO 07','13:30']].forEach(([a,b,c],i)=>{const y=127+i*28;text(g,a,418,y,19,'#f3ead2','left',SERIF,500);text(g,c,620,y,19,'#ffd98a','center',SERIF,500);text(g,b,764,y,19,'#cfe3c4','right',SERIF,500);});}});
 add('school',{...base,lo:512,en:'Asterwick Academy',zh:'Asterwick 學院',img:'school',start:[120,610],items:[out(20,130,185,464),
  it('board',612,86,1080,360,'黑板',{y:464,acts:[['Start a lesson','開始上課',()=>G.lessons()],['Practise speaking','跟讀和口說練習',()=>G.speak()]]}),
  it('teacher',1087,240,1364,480,'老師',{acts:[['Talk to Mrs Thistlewood','跟老師說話',()=>G.teacher()]]}),
  it('notices',1366,120,1476,304,'公告欄',{y:466,acts:[['Read the noticeboard','看公告欄',()=>G.courses()]]}),
  it('fish',1477,240,1645,466,'魚缸',{acts:[['Feed the fish','餵魚',()=>G.feed()]]}),
  tb('desk','desk1',360,664,'書桌'),tb('desk','desk2',690,664,'書桌'),tb('desk','desk3',1020,664,'書桌')],
  paint(g){behind(g,'teacher',1250,500,.5,[1160,120,1320,355],[[1080,250,1216,360]]);const t=G.today();text(g,'Today’s lesson',846,150,26,'#cfe0cf','center',SERIF,500);text(g,t.title,846,196,40,'#f6f3e4','center',SERIF,700);text(g,t.zh,846,244,24,'#cfe0cf','center',SERIF,500);}});
 const city=(id,en,zh,o)=>add(id,{w:1900,lo:530,hi:704,en,zh,img:id,abroad:true,start:[210,620],items:[it('plane',10,o.sign[1]-60,155,512,'回小島的班機',{label:'Fly home',go:()=>G.flyHome()}),it('photo',545,612,655,700,'拍照點',{mark:true,acts:[['Take a photo here','在這裡拍照',()=>G.photo(id)]]}),
  it('guide',o.guide[1]-45,330,o.guide[1]+45,560,'當地人',{acts:[['Say hello','打招呼',()=>G.local()]]}),it('streetmap',...o.map,'街道地圖',{acts:[['Find the way on the map','看地圖找路',()=>G.streetMap(id)]]}),
  it('kiosk',...o.kiosk,o.kzh,{acts:[['Buy a treat','買點吃的',()=>G.shop('kiosk:'+o.snack)]]}),it('bench',o.bench[0],390,o.bench[1],o.bench[2],'長椅',{seats:o.s.map(x=>seat(x,o.bench[2]+18)),acts:[eatHere]}),...(o.more||[])],
  stand:[[o.guide[0],o.guide[1],564],...(o.seller||[])],paint(g){o.paint?.(g);text(g,'AIRPORT',o.sign[0],o.sign[1],o.sign[2],o.sign[3]||'#fff7e2','center',SERIF,800);}});
 city('london','London','倫敦',{sign:[80,239,19],guide:['lady',450],map:[829,230,954,512],kiosk:[1007,195,1300,512],kzh:'司康攤',snack:'scone',bench:[1561,1888,516],s:[1650,1790],
  more:[it('phonebox',668,250,775,514,'電話亭',{acts:[['Ring a friend','打電話給朋友',()=>G.phone()]]}),tb('garden','t1',1170,672)],
  paint(g){behind(g,'cook',1186,537,.44,[1088,318,1246,417]);text(g,'SCONES & TEA',1165,226,25,'#f2dca4','center',SERIF,800);}});
 city('newyork','New York','紐約',{sign:[100,231,20],guide:['newyorker',450],map:[691,220,830,513],kiosk:[850,255,1086,513],kzh:'紐結餅攤',snack:'pretzel',bench:[1596,1885,517],s:[1680,1800],seller:[['cartman',1092,532]],
  more:[it('bookshop',1161,120,1590,495,'書店',{acts:[['Read a short mystery','在書店讀一篇短推理',()=>G.mystery()]]}),tb('garden','t1',1290,672)],
  paint(g){text(g,'CORNER BOOKS',1387,160,30,'#5a4334','center',SERIF,800);}});
 city('paris','Paris','巴黎',{sign:[77,303,16],guide:['painter',360],map:[543,230,760,504],kiosk:[815,100,1280,492],kzh:'麵包店',snack:'croissant',bench:[1617,1883,509],s:[1700,1800],
  more:[it('flowers',1324,230,1596,498,'花攤',{acts:[['Smell the tulips','聞聞鬱金香',()=>G.smell()]]}),tb('garden','t1',900,672),tb('garden','t2',1280,672)],
  paint(g){behind(g,'baker',1043,500,.44,[1001,240,1190,386],[[1084,345,1200,392]]);text(g,'BOULANGERIE',1027,135,29,'#f6e2b0','center',SERIF,800);}});
 city('tokyo','Tokyo','東京',{sign:[69,350,14,'#5a4030'],guide:['granny',455],map:[700,215,905,488],kiosk:[908,170,1274,492],kzh:'拉麵攤',snack:'onigiri',bench:[1639,1883,495],s:[1710,1815],
  more:[it('torii',150,50,420,474,'鳥居',{acts:[['Make a wish  £1','投幣許願',()=>G.wish()]]}),it('vending',505,275,665,478,'販賣機',{acts:[['Get a drink','買一瓶飲料',()=>G.shop('vending')]]}),tb('food','t1',1090,672)],
  paint(g){behind(g,'ramen',1066,530,.44,[1012,308,1232,389],[[1125,350,1240,392]]);}});
}
