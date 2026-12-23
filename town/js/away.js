// The wide places: the grocer's, the railway station, the doctor's surgery and Gull Bay.
const seat=(x,y)=>({x,y}),SERIF='"Alegreya","Noto Serif TC",serif';
export function outings(add,it,G,out,eatHere,behind,text){
 const base={w:1680,lo:492,hi:704};
 const shelf=(id,l,r,zh,en,k)=>it(id,l,20,r,450,zh,{acts:[[en,zh,()=>G.aisle(k)]]});
 add('market',{...base,en:'Appleby’s',zh:'Appleby’s 雜貨店',img:'market',start:[150,570],items:[out(8,15,200,450),
  shelf('veg',212,505,'蔬菜水果','Choose fruit and vegetables','veg'),shelf('bakery',512,735,'麵包架','Choose something from the bakery','bakery'),shelf('dairy',745,930,'冷藏櫃','Open the fridge','dairy'),shelf('dry',936,1226,'罐頭與烘焙','Look at the jars and tins','dry'),
  it('till',1235,160,1665,462,'結帳櫃台',{acts:[['Pay for my shopping','結帳',()=>G.till()],['Chat to Mr Appleby','跟老闆聊聊',()=>G.grocer()]]})],
  paint(g){behind(g,'grocer',1475,280,420,.5);text(g,'FRESH BREAD',626,42,17,'#6b4426','center',SERIF,800);text(g,'Appleby’s',1460,366,34,'#6b4426','center',SERIF,800);}});
 add('station',{...base,lo:512,en:'Railway Station',zh:'火車站',img:'station',start:[190,600],items:[out(0,185,145,470,'Go out to the street'),
  it('tickets',285,130,485,470,'售票口',{acts:[['Buy a ticket','買車票',()=>G.railTicket()]]}),it('clock',552,120,662,250,'時鐘',{y:478,acts:[['Check the time','看時間',()=>G.clock()]]}),
  it('bench',480,355,790,478,'長椅',{seats:[seat(560,500),seat(705,500)],acts:[['Sit and wait','坐著等車',i=>G.sit(i)]]}),
  it('train',985,190,1600,470,'火車',{label:'Get on the train',go:()=>G.train()})],
  paint(g){g.save();g.beginPath();g.rect(326,232,128,110);g.clip();behind(g,'master',390,341,462,.47);g.restore();text(g,'TICKETS',382,162,24,'#f6e7bd','center',SERIF,800);}});
 add('clinic',{...base,en:'Village Surgery',zh:'診所',img:'clinic',start:[190,570],items:[out(15,55,215,440),
  it('reception',224,230,528,446,'掛號櫃台',{acts:[['Speak to the receptionist','跟櫃台人員說話',()=>G.reception()]]}),
  it('chairs',536,268,894,434,'候診椅',{seats:[583,670,757,848].map(x=>seat(x,452)),acts:[['Take a seat','坐著等',i=>G.sit(i)]]}),
  it('doctor',955,200,1245,480,'醫生',{acts:[['See Dr Moss','看醫生',()=>G.doctor()]]}),
  it('scale',1248,105,1322,428,'身高尺',{acts:[['Measure my height','量身高',()=>G.height()]]}),
  it('eyes',1325,70,1555,440,'視力檢查',{acts:[['Have an eye test','檢查視力',()=>G.eyes()]]})],
  paint(g){behind(g,'reception',392,276,420,.5);behind(g,'doctor',1140,298,430,.5);}});
 add('bay',{...base,abroad:true,en:'Gull Bay',zh:'海鷗灣',img:'bay',start:[230,580],items:[it('train',0,130,195,445,'回小島的火車',{label:'Take the train home',go:()=>G.trainHome()}),
  it('kiosk',405,220,685,445,'海鮮小攤',{acts:[['Buy something to eat','買點吃的',()=>G.shop('bayshop')],['Sell my catch','賣掉釣到的海鮮',()=>G.sellCatch()]]}),
  it('bench',935,370,1180,452,'長椅',{seats:[seat(1000,474),seat(1112,474)],acts:[eatHere]}),
  it('photo',832,612,948,700,'拍照點',{mark:true,acts:[['Take a photo here','在這裡拍照',()=>G.photo('bay')]]}),
  it('rail',1186,345,1360,452,'釣魚',{acts:[['Go fishing','釣魚',()=>G.fish()],['See what I’ve caught','看我的收穫',()=>G.catches()]]}),
  it('hut',1440,275,1535,445,'海灘小屋',{acts:[['Get changed','到小屋換衣服',()=>G.wardrobe()]]}),
  it('wheel',1540,120,1680,445,'摩天輪',{acts:[['Ride the big wheel  £4','坐摩天輪',()=>G.wheel()]]}),
  it('sailor',705,300,795,575,'老水手',{acts:[['Say hello','打招呼',()=>G.local()]]})],stand:[['sailor',750,560]],
  paint(g){g.save();g.beginPath();g.rect(468,278,158,80);g.clip();behind(g,'maggie',546,356,458,.36);g.restore();}});
}
