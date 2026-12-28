// Chloe's cottage: what can be bought, where it stands, and what each piece does.
export const HOUSE=['home','kitchen','attic','garden'];
/* key: [sheet, frame, English, 中文, price, scale, kind, more]
   kind: floor stands on the ground, rug lies flat, wall hangs. more.seats: [dx] places to sit, lift: how far in front of the piece the feet are. out: may stand in the garden. */
export const GOODS={
 rosesofa:['furniture',0,'Rose velvet sofa','玫瑰絨雙人沙發',45,.72,'floor',{seats:[-46,46]}],
 navysofa:['furniture',1,'Navy buttoned sofa','深藍拉扣三人沙發',68,.74,'floor',{seats:[-84,0,84]}],
 wingchair:['furniture',2,'Mustard wingback chair','芥末黃高背椅',34,.68,'floor',{seats:[0]}],
 greenchair:['furniture',3,'Sage green armchair','鼠尾草綠單人椅',30,.7,'floor',{seats:[0]}],
 coffeetable:['furniture',5,'Oak coffee table','橡木茶几',22,.53,'floor',{act:'tea'}],
 sidetable:['furniture',4,'Side table with peonies','小圓桌與牡丹花',18,.58,'floor',{act:'smell'}],
 bookcase:['furniture',6,'Oak bookcase','橡木書櫃',40,.95,'floor',{act:'read'}],
 lamp:['furniture',7,'Brass standard lamp','黃銅立燈',20,.83,'floor',{act:'lamp'}],
 dresser:['furniture',8,'White dressing table','白色梳妝台',38,.72,'floor',{act:'dress'}],
 piano:['furniture',9,'Upright piano','直立鋼琴',95,.68,'floor',{act:'piano'}],
 fig:['furniture',10,'Fiddle-leaf fig','琴葉榕盆栽',16,.76,'floor',{act:'water',out:1}],
 clock:['furniture',11,'Grandfather clock','老爺鐘',52,.92,'floor',{act:'time'}],
 oakbed:['beds',0,'Oak bed with a patchwork quilt','橡木床與拼布被',48,.76,'floor',{act:'sleep'}],
 berrybed:['beds',1,'White iron bed with strawberries','草莓被白鐵床',60,.73,'floor',{act:'sleep'}],
 posterbed:['beds',2,'Mahogany four-poster bed','紅木四柱大床',110,.8,'floor',{act:'sleep'}],
 wardrobe:['beds',3,'Painted wardrobe','彩繪衣櫃',42,.6,'floor',{act:'dress'}],
 desk:['decor',10,'Writing desk and typewriter','書桌與打字機',46,.7,'floor',{act:'diary'}],
 gramophone:['decor',9,'Brass-horn gramophone','黃銅喇叭留聲機',58,.62,'floor',{act:'music'}],
 telescope:['decor',7,'Brass telescope','黃銅望遠鏡',44,.77,'floor',{act:'stars',out:1}],
 cat:['decor',6,'A tabby cat called Biscuit','虎斑貓 Biscuit（餅乾）',25,.4,'floor',{act:'cat',out:1}],
 tree:['decor',11,'Christmas tree with presents','聖誕樹與禮物',36,.86,'floor',{act:'gift',out:1}],
 bench:['beds',4,'White garden bench','白色花園長椅',32,.47,'floor',{seats:[-42,42],out:1}],
 teatable:['beds',5,'Garden tea table','花園下午茶桌',28,.44,'floor',{act:'tea',out:1}],
 ovalrug:['decor',4,'Braided oval rug','藍白編織橢圓地毯',14,1.1,'rug'],
 persianrug:['decor',5,'Burgundy Persian rug','酒紅波斯地毯',48,1.02,'rug'],
 painting:['decor',0,'Painting of a stormy sea','暴風雨海景油畫',30,.55,'wall'],
 mirror:['decor',1,'Round gilt mirror','鎏金圓鏡',24,.52,'wall',{act:'dress'}],
 prints:['decor',2,'Three strawberry prints','草莓植物畫三幅',15,.55,'wall'],
 shelf:['decor',3,'Shelf with ivy and jars','常春藤層架',18,.62,'wall'],
 curtains:['decor',8,'Floral curtains','碎花窗簾',20,1,'wall']
};
export const SHELVES=[['Seats','椅子和沙發',['rosesofa','navysofa','wingchair','greenchair','bench']],['Beds and wardrobes','床和衣櫃',['oakbed','berrybed','posterbed','wardrobe','dresser']],['Tables and shelves','桌子和櫃子',['coffeetable','sidetable','teatable','desk','bookcase']],['Cosy things','生活小物',['lamp','fig','clock','piano','gramophone','telescope','cat','tree']],['Walls and floors','牆面和地毯',['curtains','painting','mirror','prints','shelf','ovalrug','persianrug']]];
export const PAINTS={cream:['Plain cream','原本的米白',0,''],sage:['Sage green','鼠尾草綠',12,'#c3d3b4'],sky:['Powder blue','粉藍',12,'#bcd6e6'],blush:['Blush pink','腮紅粉',12,'#f3cbc6'],butter:['Butter yellow','奶油黃',12,'#f8e0a0'],lilac:['Lilac','丁香紫',12,'#d8c8e8'],navy:['Midnight blue','午夜藍',18,'#7c93bd']};
/* what comes with the cottage */
export const firstHouse=()=>({n:8,paint:{},paints:['cream'],fire:false,items:[
 {id:1,k:'curtains',r:'home',x:343,y:394},{id:2,k:'rosesofa',r:'home',x:640,y:470},{id:3,k:'coffeetable',r:'home',x:655,y:600},
 {id:4,k:'ovalrug',r:'attic',x:760,y:610},{id:5,k:'oakbed',r:'attic',x:500,y:478},{id:6,k:'wardrobe',r:'attic',x:1120,y:462},{id:7,k:'bookcase',r:'home',x:1238,y:470}]});
/* a place by the kitchen door for a bookcase, if she has none and nothing stands there */
export function bookcaseFor(h){if(h.items.some(i=>i.k==='bookcase'||i.r==='home'&&GOODS[i.k][6]==='floor'&&i.x>1080&&i.x<1400&&i.y<540))return false;h.items.push({id:h.n++,k:'bookcase',r:'home',x:1238,y:470});return true;}
export const allowed=(k,r)=>{const g=GOODS[k];return r!=='garden'||!!g[7]?.out;};
/* keep a loaded house usable whatever the file says */
export function tidy(h){const f=firstHouse();if(!h||!Array.isArray(h.items))return f;const items=h.items.filter(i=>i&&GOODS[i.k]&&(i.r===''||HOUSE.includes(i.r)&&allowed(i.k,i.r))&&Number.isFinite(i.x)&&Number.isFinite(i.y));
 return {n:Math.max(7,...items.map(i=>+i.id+1||0)),paint:Object.fromEntries(Object.entries(h.paint||{}).filter(([r,c])=>HOUSE.includes(r)&&PAINTS[c])),paints:['cream',...(h.paints||[]).filter(c=>PAINTS[c]&&c!=='cream')],fire:!!h.fire,items};}
export const bounds=k=>GOODS[k][6]==='wall'?[70,1610,150,425]:GOODS[k][6]==='rug'?[180,1500,500,712]:[60,1620,454,700];
/* what a friend says the first time they see the place */
export const VISIT={Draco:['It’s small. It’s also… annoyingly comfortable.','有點小。但也……舒服得讓人不爽。'],Percy:['Whoa, this is all yours? Dibs on the sofa.','哇，這整間都是妳的？沙發我先佔了。'],Luke:['Nice place. Feels like somebody actually lives here.','不錯的地方，感覺真的有人在過日子。'],Harry:['It’s brilliant. It smells like toast in here.','太棒了，這裡聞起來有吐司的味道。'],Ron:['Is that the kitchen? I’ll just have a quick look.','那是廚房嗎？我就看一下下。'],Hermione:['Oh, it’s lovely! Where do you keep your books?','噢，好溫馨！妳的書都放在哪裡？'],Annabeth:['Good beams. Whoever built this knew what they were doing.','梁柱很好，蓋這房子的人很懂。'],Eddie:['How very peaceful. May I sit by the fire?','真是寧靜。我可以坐在壁爐旁邊嗎？'],Freddy:['Darling, it’s divine! It needs one enormous chandelier.','親愛的，太美了！就差一盞超大的水晶燈。'],Susie:['Good light, solid door. You chose well.','採光好，門也牢靠。妳選得很好。']};
const seat=(x,y)=>({x,y});
/* the parts of the house that are painted in */
export function rooms(add,it,G,out,eatHere){
 const go=(id,l,t,r,b,zh,label,to,at)=>it(id,l,t,r,b,zh,{label,go:()=>G.enter(to,at)});const base={w:1680,lo:496,hi:704,house:true};
 add('home',{...base,en:'Home',zh:'我的家：客廳',img:'sitting',wall:'sitting-wall',start:[190,570],fixed:[out(24,110,185,446),
  it('fire',875,255,1140,450,'壁爐',{acts:[]}),go('tokitchen',1363,105,1525,450,'廚房','Go into the kitchen','kitchen',[150,560]),go('upstairs',1560,150,1680,470,'上樓','Go upstairs','attic',[190,560])]});
 add('kitchen',{...base,en:'The kitchen',zh:'廚房',img:'kitchen',start:[150,560],fixed:[go('tohome',20,80,220,460,'客廳','Go back to the sitting room','home',[1440,560]),
  it('fridge',240,150,372,470,'冰箱',{door:[0,305,470,.615,.557],acts:[['Open the fridge','打開冰箱',i=>G.fridge(i)]]}),
  it('pantry',376,300,476,470,'食材櫃',{door:[2,420,471,.44,.49],acts:[['Open the pantry cupboard','打開食材櫃',i=>G.pantry(i)]]}),
  it('treats',616,300,744,470,'點心櫃',{door:[2,682,471,.5,.49],acts:[['Open the biscuit cupboard','打開點心櫃',i=>G.treats(i)]]}),
  it('sink',478,115,615,470,'水槽',{acts:[['Do the washing-up','洗碗',()=>G.wash()]]}),
  it('range',761,60,970,475,'爐台',{acts:[['Cook a proper meal','照食譜做菜',()=>G.cook()],['Make a pot of Earl Grey','泡一壺伯爵茶',()=>G.make('tea','Chloe is making Earl Grey. No sugar.','Chloe 正在泡伯爵茶，不加糖。')],['Bake some scones','烤司康',()=>G.make('scone','Chloe is baking scones.','Chloe 正在烤司康。')]]}),
  it('settle',1078,290,1425,475,'長椅',{seats:[seat(1165,492),seat(1330,492)],acts:[eatHere]}),
  go('togarden',1448,95,1600,470,'花園','Go out to the garden','garden',[236,560])]});
 add('attic',{...base,en:'The bedroom',zh:'樓上臥室',img:'attic',wall:'attic-wall',start:[190,560],fixed:[go('downstairs',0,250,262,480,'下樓','Go downstairs','home',[1590,560]),
  it('window',650,110,905,430,'窗戶',{acts:[['Look out to sea','看看海',()=>G.look('window')]]}),it('balcony',1366,120,1628,465,'陽台',{acts:[['Get some fresh air','到陽台吹吹風',()=>G.look('balcony')]]})]});
 add('garden',{...base,en:'The garden',zh:'後花園',img:'garden',start:[236,560],fixed:[go('inside',150,140,322,430,'廚房','Go back into the kitchen','kitchen',[1520,560]),
  it('berries',725,310,1068,440,'草莓圃',{acts:[['Pick some strawberries','採草莓',()=>G.pick()]]}),it('glass',1080,130,1405,440,'溫室',{acts:[['Water the plants','幫植物澆水',()=>G.water()]]}),
  it('swing',1560,120,1680,460,'鞦韆',{seats:[{x:1619,y:421,swing:true}],acts:[['Sit on the swing','坐鞦韆',i=>G.sit(i)]]})]});
}
