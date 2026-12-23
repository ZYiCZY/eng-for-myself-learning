// Rooms and cities. Each one is a painting; this file says what in the painting can be used, and where people sit.
import {text} from './kit.js';
import {frame,CREW,size,img} from './sprites.js';
export const FILMS=[
 {id:'film1',title:'Who Ate the Last Scone?',zh:'誰吃掉了最後一顆司康？',shots:[['Midnight. One scone was left on the plate.','午夜。盤子裡只剩一顆司康。'],['Then the lights went out…','然後，燈熄了……'],['In the morning, only crumbs remained.','早上只剩下碎屑。'],['The detective noticed tiny footprints.','偵探注意到小小的腳印。'],['It was the owl all along!','原來一直都是貓頭鷹！'],['Case closed. “Next time,” she said, “just ask.”','結案。「下次，」她說，「直接開口就好。」']]},
 {id:'film2',title:'One Small Step',zh:'一小步',shots:[['She had always dreamed of the moon.','她一直夢想著登上月球。'],['Three. Two. One. Lift-off!','三、二、一，升空！'],['Up here, everything was silent.','在這裡，一切都好安靜。'],['One small step…','一小步……'],['…and one very long-distance call.','……還有一通非常遠的長途電話。'],['“Mum? You won’t believe where I am.”','「媽？妳一定不會相信我在哪裡。」']]}
];
const seat=(x,y,more={})=>({x,y,...more});
const SERIF='"Alegreya","Noto Serif TC",serif';
/* Someone behind a counter: only the part above the counter top is drawn. */
function behind(g,who,x,top,feet,s=.47){g.save();g.beginPath();g.rect(x-120,0,240,top);g.clip();const [a,i]=CREW[who];frame(g,a,i,x,feet,s);g.restore();}
export function places(G){
 const P={};
 const add=(id,o)=>{P[id]={id,w:1280,start:[180,600],lo:530,hi:702,items:[],stand:[],...o};};
 /* item: id, x, y (floor line), box [left,top,right,bottom] for tapping, name, what it does */
 const it=(id,l,t,r,b,name,o)=>({id,x:(l+r)/2,y:b,w:r-l,box:[l,t,r,b],name,...o});
 const out=(l,t,r,b,label='Go out')=>it('exit',l,t,r,b,'出門',{label,go:()=>G.leave()});
 const eatHere=['Sit down','坐下',i=>G.sit(i)];
 add('home',{en:'Home',zh:'我的家',img:'home',start:[190,570],items:[
  out(0,155,105,475),
  it('wardrobe',130,175,280,470,'衣櫃',{acts:[['Get changed','換衣服',()=>G.wardrobe()]]}),
  it('sofa',290,340,640,478,'沙發',{seats:[seat(395,496),seat(515,496)],acts:[eatHere]}),
  it('bed',640,310,880,475,'床',{acts:[['Take a nap','睡一下',i=>G.sleep(i)]]}),
  it('fridge',885,250,965,465,'冰箱',{acts:[['Take some strawberries','拿草莓',()=>G.give('strawberries')],['Take a slice of cake','拿一塊蛋糕',()=>G.give('cake')]]}),
  it('kitchen',970,330,1140,465,'廚房',{acts:[['Make a pot of Earl Grey','泡一壺伯爵茶',()=>G.make('tea','Chloe is making Earl Grey. No sugar.','Chloe 正在泡伯爵茶，不加糖。')],['Bake some scones','烤司康',()=>G.make('scone','Chloe is baking scones.','Chloe 正在烤司康。')]]}),
  it('dining',1150,350,1280,480,'長椅',{seats:[seat(1205,520)],acts:[eatHere]})]});
 const stall=(id,l,r,who,shop,en,zh)=>it(id,l,170,r,525,zh,{who,sign:en,acts:[[`Order at ${en}`,zh+'點餐',()=>G.shop(shop)]]});
 add('food',{en:'Food Street',zh:'美食街',img:'food',start:[200,600],items:[
  out(20,120,170,520),
  stall('fish',185,415,'cook','fishshop','Fish & Chips','炸魚薯條攤'),stall('noodle',430,650,'ramen','noodleshop','Noodles','湯麵攤'),stall('crepe',665,885,'baker','crepeshop','Crêpes','可麗餅攤'),stall('bubble',895,1115,'bubbles','bubbleshop','Bubble Tea','珍奶攤'),
  it('bench',1115,410,1280,535,'長椅',{seats:[seat(1160,556),seat(1240,556)],acts:[eatHere]}),
  it('b1',330,560,560,668,'座位',{prop:1,seats:[seat(395,674),seat(495,674)],acts:[eatHere]}),
  it('b2',730,560,960,668,'座位',{prop:1,seats:[seat(795,674),seat(895,674)],acts:[eatHere]})],
  paint(g){const S=[['cook',290,372,520],['ramen',540,372,520],['baker',790,378,526],['bubbles',1050,372,520]];for(const [w,x,top,f] of S)behind(g,w,x,top,f,.44);for(const [s,x,y,c] of [['FISH & CHIPS',301,205,'#fff8e6'],['NOODLES',541,199,'#8a2f24'],['CRÊPES',778,198,'#a5426a'],['BUBBLE TEA',1007,205,'#2f6b4f']])text(g,s,x,y,25,c,'center',SERIF,800);}});
 add('cafe',{en:'The Copper Kettle',zh:'銅壺咖啡廳',img:'cafe',crop:110,start:[190,590],lo:520,items:[
  out(0,60,150,430),
  it('window',200,190,660,435,'窗邊座位',{seats:[seat(300,456),seat(430,456),seat(560,456)],acts:[eatHere]}),
  it('bench',700,190,940,435,'座位',{seats:[seat(765,456),seat(870,456)],acts:[eatHere]}),
  it('counter',955,60,1280,525,'櫃台',{acts:[['Order something','點餐',()=>G.shop('cafeshop')],['Start a shift','開始打工（賺錢）',()=>G.work()]]})],
  paint(g){behind(g,'barista',1192,292,430,.5);}});
 add('cinema',{en:'The Picture House',zh:'電影院',img:'cinema',start:[190,580],items:[
  out(0,60,190,495),
  it('booth',200,70,405,498,'售票亭',{acts:[['Buy a ticket','買票',()=>G.ticket()]]}),
  it('sofa',430,330,750,490,'沙發',{seats:[seat(520,508),seat(655,508)],acts:[eatHere]}),
  it('snack',770,170,1060,498,'點心櫃台',{acts:[['Get some snacks','買零食',()=>G.shop('popcornshop')]]}),
  it('hall',1068,60,1280,490,'1 號放映廳',{label:'Go into Screen 1',go:()=>G.enterHall()})],
  paint(g){behind(g,'usher',302,306,440,.46);text(g,'TICKETS',302,120,25,'#ffe6a8','center',SERIF,800);}});
 const HX=[96,251,408,563,723,877,1032,1187];
 add('hall',{en:'Screen 1',zh:'1 號放映廳',img:'hall',lo:668,hi:706,start:[640,692],dark:true,items:[
  it('exit',0,40,70,640,'出去',{label:'Leave the cinema hall',go:()=>G.enter('cinema',[1130,570])}),
  it('row',30,440,1250,650,'座位',{seats:HX.map(x=>seat(x,650,{hall:true})),acts:[['Take a seat','入座看電影',i=>G.sit(i)]]})],
  paint(g,t){const f=G.film(),X=269,Y=57,W=750,H=363;g.save();g.beginPath();g.rect(X,Y,W,H);g.clip();if(f){const im=img(f.id),i=f.shot,z=1.04+f.u*.1,sw=512/z,sh=sw*H/W;if(im.ok)g.drawImage(im,(i%3)*512+(512-sw)*(i%2?1-f.u:f.u),Math.floor(i/3)*512+(512-sh)*(.34+.16*f.u),sw,sh,X,Y,W,H);g.fillStyle='rgba(16,10,12,.66)';g.fillRect(X,Y,W,G.zh()?74:48);text(g,f.en,X+W/2,Y+26,27,'#fff7e2','center',SERIF,700);if(G.zh())text(g,f.zh,X+W/2,Y+56,19,'#f0dfbc','center',SERIF,500);const a=Math.max(0,1-f.u*8);if(a){g.fillStyle=`rgba(10,6,8,${a})`;g.fillRect(X,Y,W,H);}}else{text(g,'Please take your seats',X+W/2,Y+H/2-14,40,'#8a6a45','center',SERIF,700);text(g,'請入座，坐下電影就開始',X+W/2,Y+H/2+28,22,'#8a6a45','center',SERIF,500);}g.restore();}});
 add('boutique',{en:'Willow & Thread',zh:'服飾店',img:'boutique',start:[190,590],items:[
  out(0,70,100,510),
  it('rail1',345,140,620,390,'衣架',{y:500,acts:[['Browse the coats','看看外套',()=>G.clothes()]]}),
  it('rail2',645,140,875,480,'衣架',{acts:[['Browse the dresses','看看洋裝',()=>G.clothes()]]}),
  it('pouf',375,395,700,520,'軟凳',{seats:[seat(460,535),seat(610,535)],acts:[['Take a break','坐一下',i=>G.sit(i)]]}),
  it('mirror',895,100,985,460,'鏡子',{acts:[['Look in the mirror','照鏡子換衣服',()=>G.wardrobe()]]}),
  it('till',1125,330,1280,560,'店員',{acts:[['Talk to the shop owner','跟老闆娘說話',()=>G.clothes(true)]]})],
  stand:[['tailor',1075,540]]});
 add('airport',{en:'Island Airport',zh:'機場',img:'airport',start:[190,590],items:[
  out(0,110,160,450),
  it('checkin',230,250,470,470,'報到櫃台',{acts:[['Check in','辦理登機',()=>G.checkin()]]}),
  it('security',520,140,665,465,'安檢',{acts:[['Go through security','過安檢',()=>G.security()]]}),
  it('seats',710,315,1035,462,'候機座位',{seats:[seat(765,484),seat(850,484),seat(935,484)],acts:[['Sit and wait','坐著等',i=>G.sit(i)]]}),
  it('gate',1100,100,1280,450,'7 號登機門',{label:'Board the plane',go:()=>G.board()})],
  stand:[['guard',485,512]],
  paint(g){behind(g,'agent',415,287,430,.46);text(g,'DEPARTURES',378,88,19,'#ffd98a','center',SERIF,700);[['London','LDN 07'],['New York','NYC 07'],['Paris','PAR 07'],['Tokyo','TYO 07']].forEach(([a,b],i)=>{text(g,a,272,112+i*23,16,'#f3ead2','left',SERIF,500);text(g,b,484,112+i*23,16,'#cfe3c4','right',SERIF,500);});}});
 add('library',{en:'The Ivy Library',zh:'常春藤圖書館',img:'library',start:[190,600],items:[
  out(0,130,130,500),
  it('shelves',170,30,420,500,'推理小說書架',{acts:[['Solve a short mystery','讀一篇短推理，找出真相',()=>G.mystery()]]}),
  it('sofa',300,360,790,515,'皮沙發',{seats:[seat(420,530),seat(545,530),seat(670,530)],acts:[eatHere]}),
  it('fire',800,260,985,490,'壁爐',{acts:[['Warm up by the fire','烤火取暖',()=>G.warm()]]}),
  it('desk',1050,350,1280,520,'圖書館員',{acts:[['Talk to the librarian','跟圖書館員說話',()=>G.librarian()]]})],
  paint(g,t){behind(g,'librarian',1150,356,500,.48);const a=.10+Math.sin(t*9)*.025+Math.sin(t*5.3)*.03,r=g.createRadialGradient(866,410,10,866,430,260);r.addColorStop(0,`rgba(255,170,70,${a*2.4})`);r.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=r;g.fillRect(600,170,540,520);g.strokeStyle='rgba(210,228,240,.35)';g.lineWidth=1.4;for(let i=0;i<26;i++){const x=502+(i*47)%196,y=60+((i*83+t*330)%270);g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y+15);g.stroke();}}});
 add('records',{en:'Off the Record',zh:'唱片行',img:'records',start:[190,590],items:[
  out(0,50,125,485),
  it('listen',130,270,470,480,'試聽區',{acts:[['Listen to a record','戴耳機聽唱片',()=>G.listen()]]}),
  it('sofa',470,290,850,480,'沙發',{seats:[seat(585,500),seat(740,500)],acts:[eatHere]}),
  it('piano',915,220,1115,440,'鋼琴',{y:480,acts:[['Play the piano','彈鋼琴',()=>G.piano()]]}),
  it('till',1125,320,1280,560,'老闆',{acts:[['Ask for a tip','請老闆推薦',()=>G.vinyl()]]})],
  paint(g){behind(g,'vinyl',1160,330,470,.48);}});
 const desk=(id,l,r,a,b)=>it(id,l,400,r,560,'書桌',{seats:[seat(a,564,{back:true}),seat(b,564,{back:true})],acts:[eatHere]});
 add('school',{en:'Asterwick Academy',zh:'Asterwick 學院',img:'school',start:[120,640],lo:596,items:[
  out(0,145,78,505),
  desk('desk1',232,450,290,392),desk('desk2',512,698,560,652),desk('desk3',760,980,818,922),
  it('board',470,105,930,365,'黑板',{acts:[['Start a lesson','開始上課',()=>G.lessons()]]}),
  it('teacher',1005,330,1150,585,'老師',{acts:[['Talk to Mrs Thistlewood','跟老師說話',()=>G.teacher()]]}),
  it('notices',1165,60,1280,580,'公告欄',{acts:[['Read the noticeboard','看公告欄',()=>G.courses()]]})],
  stand:[['teacher',1075,584]]});
 const city=(id,en,zh,o)=>add(id,{en,zh,img:id,abroad:true,lo:590,start:[230,640],items:[it('plane',10,o.sy-60,170,560,'回小島的班機',{label:'Fly home',go:()=>G.flyHome()}),it('photo',545,612,655,700,'拍照點',{mark:true,acts:[['Take a photo here','在這裡拍照',()=>G.photo(id)]]}),it('kiosk',...o.kiosk,o.kzh,{acts:[['Buy a treat','買點吃的',()=>G.shop('kiosk:'+o.snack)]]}),it('bench',o.bench[0],440,o.bench[1],o.by,'長椅',{seats:[seat(o.s[0],o.by+18),seat(o.s[1],o.by+18)],acts:[eatHere]}),it('guide',o.gx-45,340,o.gx+45,575,'當地人',{acts:[['Say hello','打招呼',()=>G.local()]]})],stand:[[o.guide,o.gx,578],...(o.seller?[[o.seller,o.sx,580]]:[])],paint(g){text(g,'AIRPORT',o.tx,o.sy,o.ts||16,'#fff7e2','center',SERIF,800);}});
 city('london','London','倫敦',{sy:260,tx:92,kiosk:[735,325,960,532],kzh:'司康攤',snack:'scone',bench:[1000,1270],s:[1075,1195],by:540,gx:500,guide:'lady'});
 city('newyork','New York','紐約',{sy:315,tx:66,ts:12,kiosk:[690,300,910,560],kzh:'紐結餅攤',snack:'pretzel',bench:[990,1270],s:[1065,1190],by:560,gx:520,guide:'newyorker',seller:'cartman',sx:945});
 city('paris','Paris','巴黎',{sy:258,tx:82,kiosk:[785,325,1035,550],kzh:'麵包攤',snack:'croissant',bench:[1035,1270],s:[1095,1210],by:555,gx:500,guide:'painter',seller:'baker',sx:760});
 city('tokyo','Tokyo','東京',{sy:290,tx:108,kiosk:[790,260,1050,555],kzh:'拉麵攤',snack:'onigiri',bench:[1055,1280],s:[1115,1220],by:568,gx:610,guide:'granny',seller:'ramen',sx:760});
 return P;}
