// Painted sprites: loading, cutting frames out of the sheets and placing people so their feet stay on the floor.
import {ATLAS} from './atlas.js';
const IM=new Map();
/* Room paintings are about 5 MB each once decoded. Only the last few stay in memory, or an iPad runs out; `warm` keeps the rest in the browser's cache. */
const WIDE=new Set(['sitting','kitchen','attic','garden','food','cafe','cinema','library','school','records','boutique','airport','hall','film1','film2','london','newyork','paris','tokyo','market','station','clinic','bay','ride','bank']),KEEP=5;
export const warm=n=>WIDE.has(n)?(IM.has(n)?Promise.resolve():fetch(`art/${n}.webp`).then(r=>r.arrayBuffer()).catch(()=>{})):img(n).ready;
export const held=()=>[...IM.keys()].filter(n=>WIDE.has(n));
export function img(name){let i=IM.get(name);if(WIDE.has(name)&&i){IM.delete(name);IM.set(name,i);}if(i)return i;if(WIDE.has(name)){const h=held();if(h.length>=KEEP)IM.delete(h[0]);}i=new Image();IM.set(name,i);i.crossOrigin='anonymous'; // keeps the canvas readable, so postcards can be saved
 i.ready=new Promise(r=>{let again=false;i.onload=()=>{i.ok=true;r();};i.onerror=()=>{if(again)return r();again=true;i.removeAttribute('crossorigin');i.src=`art/${name}.webp?again`;};});i.src=`art/${name}.webp`;return i;}
export const load=names=>Promise.all(names.map(n=>img(n).ready));
export const size=(sheet,i)=>ATLAS[sheet][i];
// First eight poses share the old outfit indices. Keep the original sheet as
// a fallback while the optional watercolour artwork loads or is offline.
function chloe(g,i,x,y,s,flip,name='chloe-watercolour',columns=6){
 const art=img(name);
 if(!art.ok)return false;
 const h=466*s,w=h*254/344;
 g.save();g.translate(x,y);g.scale(flip?-1:1,1);
 g.drawImage(art,i%columns*256+1,Math.floor(i/columns)*352+4,254,344,-w/2,-h,w,h);
 g.restore();return true;
}
const leisure='chloe-leisure';
const boutique=new Set(['hoodie','dress','trench','coat','gown']);
export function outfitImage(sheet){
 if(boutique.has(sheet))return img('chloe-'+sheet);
 if(sheet==='pyjamas')return img(leisure);
 if(sheet==='cardigan')return img('chloe-watercolour');
 return img(sheet);
}
const hotDrinks=new Set(['tea','coffee','espresso','cocoa']);
function paintLeisure(g,o){
 const casual=boutique.has(o.sheet);
 const pj=o.sheet==='pyjamas'||casual;
 const source=casual?'chloe-'+o.sheet:leisure;
 const {x,y,s,t,step=0,remaining=0}=o;
 if(!img(source).ok)return false;
 let i,flip=false,lift=0;
 if(o.seat&&o.eat&&hotDrinks.has(o.item)){
  const sip=remaining%3>.7&&remaining%3<2;
  i=pj?(sip?9:8):(sip?3:2);
 }else if(o.seat&&o.pose==='reading'&&!o.eat){
  i=pj?10:(t%3.6<.55?1:0);
 }else if(!pj)return false;
 else if(o.seat)i=8;
 else if(o.moving){
  const beat=Math.floor(step*2)%2;
  i=o.vert?(o.vert<0?7:4):5+beat;
  flip=o.vert?!!beat:o.dir<0;
  // The side drawings already have a planted shoe. Only the single-view
  // front and back poses need a small continuous rise between steps.
  if(o.vert)lift=4*Math.sin(step*Math.PI)**2;
 }else if(['wave','cheer','dance'].includes(o.pose)){
  i=11;
  if(o.pose!=='wave')lift=Math.abs(Math.sin(t*7))*27;
 }else i=o.back||o.vert<0?7:4;
 chloe(g,casual?i-4:i,x,y-lift*s,s,flip,source,casual?4:6);
 if(o.eat&&o.item&&!(o.seat&&hotDrinks.has(o.item))&&bit(o.item)[1]>=0)
  food(g,o.item,x+15*s,y-192*s,80*s);
 return true;
}
function outfitFrame(g,sheet,i,x,y,s,flip){
 if(boutique.has(sheet))return chloe(g,[0,1,2,3,4,4,7,0][i]??0,x,y,s,flip,'chloe-'+sheet,4);
 if(sheet==='pyjamas')return chloe(g,[4,5,6,7,8,8,11,4][i]??4,x,y,s,flip,leisure);
 return sheet==='cardigan'&&chloe(g,i,x,y,s,flip);
}
function paintCardigan(g,o){
 if(!img('chloe-watercolour').ok)return false;
 const {x,y,s,t,vert,step=0}=o;
 let i=0,flip=o.dir<0,lift=0;
 if(o.seat){i=o.eat&&o.item==='sandwich'?5:4;flip=false;}
 else if(o.moving){
  i=vert?(vert<0?20:16)+Math.floor(step*2)%4:8+Math.floor(step*4)%8;
  if(vert)flip=false;
 }else if(o.pose==='wave')i=6;
 else if(o.pose==='gasp'||o.mood==='wow')i=7;
 else if(o.pose==='dance'){const n=Math.floor(t*3.2);i=[6,0,6,7][n%4];flip=n%2===1;lift=Math.abs(Math.sin(t*3.2*Math.PI))*26;}
 else if(o.pose==='cheer'){i=6;lift=Math.abs(Math.sin(t*7))*46;}
 else if(o.back||vert<0){i=3;flip=false;}
 else if(vert>0){i=2;flip=false;}
 chloe(g,i,x,y-lift*s,s,flip);
 if(o.eat&&o.item&&i!==5&&bit(o.item)[1]>=0){
  const reach=o.seat?0:(flip?-46:46);
  food(g,o.item,x+reach*s,y-(o.seat?188:182)*s,80*s);
 }
 return true;
}
/* One frame with its foot point at (x,y). */
export function frame(g,sheet,i,x,y,s=1,flip=false){
 if(sheet==='bedsleep'&&img('chloe-shift').ok){
  const [,,w,h,ax]=ATLAS[sheet][i];
  g.drawImage(img('chloe-shift'),i*400,356,w,h,x-ax*s,y-h*s,w*s,h*s);
  return;
 }
 if(outfitFrame(g,sheet,i,x,y,s,flip))return;const im=img(sheet);if(!im.ok)return;const [a,b,w,h,ax]=ATLAS[sheet][i];g.save();g.translate(x,y);g.scale(flip?-s:s,s);g.drawImage(im,a,b,w,h,-ax,-h,w,h);g.restore();}
/* One frame centred in a box, for buttons and icons. */
export function icon(g,sheet,i,x,y,w,h){
 if(outfitFrame(g,sheet,i,x+w/2,y+h,Math.min(w/190,h/466),false))return;
 const im=img(sheet);if(!im.ok)return;const [a,b,fw,fh]=ATLAS[sheet][i],k=Math.min(w/fw,h/fh);g.drawImage(im,a,b,fw,fh,x+(w-fw*k)/2,y+(h-fh*k)/2,fw*k,fh*k);}
export const FOODS=['fish','sandwich','noodles','onigiri','crepe','cocoa','bubble','icedlatte','coffee','tea','scone','icecream','popcorn','pretzel','croissant','muffin','cake','toast','cookies','espresso','strawberries','toffees','book','shell'];
export const LARDER=['apples','bananas','carrots','potatoes','onions','leeks','garlic','bread','milk','butter','cheese','eggs','flour','sugar','pasta','tomatoes','soup','spaghetti','omelette','crumble','macaroni','pancakes','carrotcake','bananabread'];
export const CAUGHT=['mackerel','crab','starfish','boot','lobster','bottle','seaweed','tin'];
export const TREATS=['curry','samosas','lassi','pizza','garlicbread','lemonade','scarf','sunhat'];
/* which sheet and frame a thing you can hold is painted on */
export const bit=k=>FOODS.includes(k)?['snacks',FOODS.indexOf(k)]:LARDER.includes(k)?['larder',LARDER.indexOf(k)]:TREATS.includes(k)?['treats',TREATS.indexOf(k)]:['catch',CAUGHT.indexOf(k)];
export const food=(g,k,x,y,s=44)=>icon(g,...bit(k),x-s/2,y-s,s,s);
export const FACES=['smile','happy','laugh','wow','sad','angry','love','sleepy'];
/* People who work on the island or live in the cities. */
export const CREW={teacher:['teacher',0],cook:['staff',0],usher:['staff',1],tailor:['staff',2],agent:['staff',3],guard:['staff',4],cartman:['staff',5],baker:['staff',6],ramen:['staff',7],barista:['crew',0],bubbles:['crew',1],librarian:['crew',2],vinyl:['crew',3],lady:['crew',4],newyorker:['crew',5],painter:['crew',6],granny:['crew',7],grocer:['locals',0],master:['locals',1],doctor:['locals',2],reception:['locals',3],maggie:['locals',4],sailor:['locals',5],asha:['vendors',0],marco:['vendors',1],teller:['bankers',0],adviser:['bankers',1]};
/* Portrait for dialogue: painted bust for Chloe, the platform's portraits for friends, a head-and-shoulders crop for staff. */
export function bust(cv,who,mood='smile'){const g=cv.getContext('2d'),W=cv.width,H=cv.height;const draw=()=>{g.clearRect(0,0,W,H);g.imageSmoothingQuality='high';
 if(who==='Chloe'){const im=img('faces'),[a,b,w,h]=ATLAS.faces[Math.max(0,FACES.indexOf(mood))],k=Math.max(W/w,H/h);g.drawImage(im,a,b,w,h,(W-w*k)/2,H-h*k,w*k,h*k);}
 else if(CREW[who]){const [s,i]=CREW[who],im=img(s),[a,b,w,h,ax]=ATLAS[s][i],c=h*.34,cw=c*W/H;g.drawImage(im,Math.max(a,a+ax-cw/2),b,Math.min(cw,w),c,Math.max(0,(cw/2-ax)/cw*W),H*.05,Math.min(cw,w)/cw*W,H*.95);}
 else{const im=img('p-'+who.toLowerCase()),k=Math.max(W/im.naturalWidth,H/im.naturalHeight);g.drawImage(im,(W-im.naturalWidth*k)/2,0,im.naturalWidth*k,im.naturalHeight*k);}};
 const im=who==='Chloe'?img('faces'):CREW[who]?img(CREW[who][0]):img('p-'+who.toLowerCase());cv.dataset.w=who+mood;if(im.ok)draw();else im.ready.then(()=>{if(cv.dataset.w===who+mood&&im.ok)draw();});}
/* A person. o: sheet, x,y feet, s scale, step, dir, vert, moving, seat, back, eat, pose, t */
export function person(g,o){
 if(o.sheet==='apron'&&chloe(g,o.shiftPose??0,o.x,o.y,o.s,false,'chloe-shift'))return;
 if((boutique.has(o.sheet)||o.sheet==='pyjamas'||o.sheet==='cardigan')&&paintLeisure(g,o))return;
 if(o.sheet==='cardigan'&&paintCardigan(g,o))return;
 const {sheet,x,y,s,t}=o;let f=0,flip=o.dir<0,dy=0;const beat=Math.floor((o.step||0)*2.6)%2,b2=Math.floor((o.step||0)*3)%2;
 if(o.seat){f=o.eat?5:4;flip=false;}
 else if(o.moving){if(o.vert<0){f=3;flip=!!b2;}else if(o.vert>0){f=0;flip=!!b2;}else f=beat?1:2;dy=(o.vert?b2:beat)?0:-7*s;}
 else if(o.pose==='wave')f=6;
 else if(o.pose==='gasp'||o.mood==='wow')f=7;
 else if(o.pose==='dance'){const n=Math.floor(t*3.2);f=[6,0,6,7][n%4];flip=n%2===1;dy=-Math.abs(Math.sin(t*3.2*Math.PI))*26*s;}
 else if(o.pose==='cheer'){f=6;dy=-Math.abs(Math.sin(t*7))*46*s;}
 else if(o.pose==='work')f=5;
 else{f=o.back?3:0;flip=false;}
 const br=o.moving?1:1+Math.sin(t*2+x)*.004;g.save();g.translate(x,y+dy);g.scale(1,br);frame(g,sheet,f,0,0,s,flip);g.restore();}
