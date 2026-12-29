// Rooms and cities. Each one is a painting; this file says what in the painting can be used, and where people sit.
import {text} from './kit.js';
import {frame,CREW,size,img} from './sprites.js?v=20261229-town33';
import {rooms} from './house.js?v=20261229-town33';
import {outings} from './away.js';
import {highstreet} from './highstreet.js?v=20261229-town33';
import {abroad} from './abroad.js?v=20261229-town33';
import {bankRoom} from './bankroom.js?v=20261229-town33';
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
 rooms(add,it,G,out,eatHere);outings(add,it,G,out,eatHere,behind,text);highstreet(add,it,G,out,eatHere,CREW,frame,text);abroad(add,it,G,out,eatHere,CREW,frame,text);bankRoom(add,it,G,out,behind,text);
 const HX=[96,251,408,563,723,877,1032,1187];
 add('hall',{en:'Screen 1',zh:'1 號放映廳',img:'hall',lo:668,hi:706,start:[640,692],dark:true,items:[
  it('exit',0,40,70,640,'出去',{label:'Leave the cinema hall',go:()=>G.enter('cinema',[1530,570])}),
  it('row',30,440,1250,650,'座位',{seats:HX.map(x=>seat(x,650,{hall:true})),acts:[['Take a seat','入座看電影',i=>G.sit(i)]]})],
  paint(g,t){const f=G.film(),X=269,Y=57,W=750,H=363;g.save();g.beginPath();g.rect(X,Y,W,H);g.clip();if(f){const im=img(f.id),i=f.shot,z=1.04+f.u*.1,sw=512/z,sh=sw*H/W;if(im.ok)g.drawImage(im,(i%3)*512+(512-sw)*(i%2?1-f.u:f.u),Math.floor(i/3)*512+(512-sh)*(.34+.16*f.u),sw,sh,X,Y,W,H);g.fillStyle='rgba(16,10,12,.66)';g.fillRect(X,Y,W,G.zh()?74:48);text(g,f.en,X+W/2,Y+26,27,'#fff7e2','center',SERIF,700);if(G.zh())text(g,f.zh,X+W/2,Y+56,19,'#f0dfbc','center',SERIF,500);const a=Math.max(0,1-f.u*8);if(a){g.fillStyle=`rgba(10,6,8,${a})`;g.fillRect(X,Y,W,H);}}else{text(g,'Please take your seats',X+W/2,Y+H/2-14,40,'#8a6a45','center',SERIF,700);text(g,'請入座，坐下電影就開始',X+W/2,Y+H/2+28,22,'#8a6a45','center',SERIF,500);}g.restore();}});
 return P;}
