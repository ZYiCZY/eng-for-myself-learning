// The island outside: painted ground, roads, buildings, traffic, animals and what blocks the way.
import {path,flat,shadow,text,line} from './kit.js';
import {frame,img,size} from './sprites.js?v=20261228-town32';
export const W=3200,H=2400;
const RX=[1120,2080],RY=[900,1650],HALF=66;
const inRR=(x,y,l,t,w,h,r)=>{const dx=Math.max(l+r-x,0,x-(l+w-r)),dy=Math.max(t+r-y,0,y-(t+h-r));return x>=l&&x<=l+w&&y>=t&&y<=t+h&&dx*dx+dy*dy<=r*r;};
/* ---- buildings: x centre, y front edge, door in the middle. i: frame in the buildings sheet ---- */
const B=(id,en,zh,x,y,i,color,s=1)=>({id,en,zh,x,y,i,s,color,sheet:'buildings',w:size('buildings',i)[2]*s,h:size('buildings',i)[3]*s});
const HS=(n,x,y,i,s=.82)=>({id:'house'+n,x,y,i,s,house:true,sheet:'props',w:size('props',i)[2]*s,h:size('props',i)[3]*s});
export const BUILDINGS=[
 B('home','Home','我的家',540,806,0,'#2f6b4f'),B('records','Off the Record','唱片行',900,806,7,'#1f6b73'),B('cinema','Picture House','電影院',1370,806,1,'#8c2d3b'),B('food','Food Street','美食街',1800,806,2,'#b4532f'),
 B('boutique','Willow & Thread','服飾店',2310,806,3,'#b3617c'),B('airport','Island Airport','機場',2690,806,4,'#3a6ea5'),B('cafe','Copper Kettle','銅壺咖啡廳（可打工）',840,1556,5,'#8a5426'),B('library','Ivy Library','常春藤圖書館',2330,1556,6,'#5f6b35'),
 HS(0,700,452,10),{...B('station','Railway Station','火車站',1135,580,1,'#9a4a32',.66),sheet:'shops',w:399*.66,h:366*.66},{...B('bank','Harbour Bank','海港銀行',1590,580,0,'#2b4a78',.72),sheet:'bankhouse',w:size('bankhouse',0)[2]*.72,h:size('bankhouse',0)[3]*.72},{id:'school',en:'Asterwick Academy',zh:'Asterwick 學院',x:2060,y:580,i:0,s:.66,color:'#7a5a1f',sheet:'academy',w:size('academy',0)[2]*.66,h:size('academy',0)[3]*.66},HS(4,2500,452,10),{...B('market','Appleby’s','Appleby’s 雜貨店',548,1556,0,'#2f6b4f',.8),sheet:'shops',w:302*.8,h:370*.8,door:58},{...B('clinic','Village Surgery','診所',2660,1556,2,'#3f7d6a',.86),sheet:'shops',w:297*.86,h:353*.86}
];
export const place=id=>BUILDINGS.find(b=>b.id===id);
export const doorX=b=>b.x+(b.door||0);
const rnd=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5;return v-Math.floor(v);};
/* ---- trees and small things ---- */
export const THINGS=[];
const T=(kind,x,y,more={})=>THINGS.push({kind,x,y,...more});
for(const [x,y] of [[400,560],[350,720],[560,330],[900,470],[900,330],[1340,380],[1370,520],[1830,360],[1830,500],[2280,380],[2290,520],[2720,430],[2860,640],[430,1170],[600,1230],[460,1320],[700,1240],[870,1190],[1000,1330],[2240,1190],[2420,1200],[2640,1180],[2720,1300],[2520,1330],[1250,1215],[1950,1215],[1250,1540],[1950,1540],[1430,1215],[1770,1215]])T('tree',x,y,{r:20,s:.52+rnd(x,y)*.2,i:[0,0,2,1][Math.floor(rnd(y,x)*3.99)]});
for(const x of [720,1140,1590,2060,2500])T('lamp',x,824,{r:8});for(const x of [660,1030,2130,2520])T('lamp',x,1574,{r:8});
for(const [x,y] of [[1350,1240],[1850,1240],[1440,1510],[1760,1510]])T('bench',x,y,{r:0,seat:1});
T('fountain',1600,1330,{r:112});
for(const [x,y] of [[700,1920],[1080,1890],[2080,1900],[2450,1890]])T('sunbed',x,y,{seat:1});
for(const [x,y] of [[430,1900],[880,1890],[1320,1895],[1890,1895],[2260,1890],[2720,1900]])T('palm',x,y,{r:12,s:.72});
for(const [x,y] of [[1340,1120],[1500,1110],[1700,1110],[1860,1120],[1330,1420],[1870,1420]])T('flowers',x,y,{r:0});
T('kiosk',1500,2010,{r:46,shop:'icecream'});
export const seatThings=THINGS.filter(t=>t.seat);
const solid=THINGS.filter(t=>t.r);
export function blocked(x,y){
 const pier=x>1556&&x<1644&&y>2100&&y<2330;
 if(!pier&&!inRR(x,y,190,190,2820,2010,400))return true;
 if(inRR(x,y,340,1060,1,1,0))return true;
 for(const b of BUILDINGS)if(x>b.x-b.w/2-14&&x<b.x+b.w/2+14&&y>b.y-120&&y<b.y+4)return true;
 for(const s of solid){const dx=x-s.x,dy=(y-s.y)*1.6;if(dx*dx+dy*dy<(s.r+12)**2)return true;}
 return false;
}
export const onRoad=(x,y)=>(RY.some(r=>Math.abs(y-r)<HALF)&&x>300&&x<2900)||([...RX,340,2860].some(r=>Math.abs(x-r)<HALF)&&y>834&&y<1716);
/* ---- path finding on a 40px grid ---- */
const C=40,GW=W/C,GH=H/C;let grid=null;
function getGrid(){if(!grid){grid=new Uint8Array(GW*GH);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)grid[j*GW+i]=blocked(i*C+20,j*C+20)?1:0;}return grid;}
export function route(ax,ay,bx,by){
 const G=getGrid(),near=(x,y)=>{let best=-1,d=1e9;const ci=Math.floor(x/C),cj=Math.floor(y/C);for(let j=Math.max(0,cj-6);j<=Math.min(GH-1,cj+6);j++)for(let i=Math.max(0,ci-6);i<=Math.min(GW-1,ci+6);i++)if(!G[j*GW+i]){const q=(i*C+20-x)**2+(j*C+20-y)**2;if(q<d){d=q;best=j*GW+i;}}return best;};
 const s=near(ax,ay),e=near(bx,by);if(s<0||e<0)return [];
 const prev=new Int32Array(GW*GH).fill(-1),q=[s];prev[s]=s;const D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 for(let h=0;h<q.length;h++){const c=q[h];if(c===e)break;const i=c%GW,j=(c-i)/GW;for(const [dx,dy] of D){const a=i+dx,b=j+dy,k=b*GW+a;if(a<0||b<0||a>=GW||b>=GH||G[k]||prev[k]>=0||(dx&&dy&&(G[j*GW+a]||G[b*GW+i])))continue;prev[k]=c;q.push(k);}}
 if(prev[e]<0)return [];
 let out=[];for(let c=e;c!==s;c=prev[c])out.push([c%GW*C+20,Math.floor(c/GW)*C+20]);out.reverse();
 const clear=(p,r)=>{const n=Math.ceil(Math.hypot(r[0]-p[0],r[1]-p[1])/14);for(let i=1;i<=n;i++)if(blocked(p[0]+(r[0]-p[0])*i/n,p[1]+(r[1]-p[1])*i/n))return false;return true;};
 const sm=[];let p=[ax,ay];while(out.length){let k=Math.min(out.length-1,24);while(k>0&&!clear(p,out[k]))k--;p=out[k];sm.push(p);out=out.slice(k+1);}
 if(!blocked(bx,by)&&(!sm.length||clear(sm.at(-1),[bx,by])))sm.push([bx,by]);return sm;
}
/* ---- ground ---- */
const pats=new Map();
function tex(g,name,scale,dx=0,dy=0){const im=img(name);if(!im.ok)return {grass:'#9cc26a',sand:'#efd9a4',cobble:'#b9ab95',water:'#5fb9bd'}[name];let p=pats.get(name);if(!p){p=g.createPattern(im,'repeat');pats.set(name,p);}p.setTransform(new DOMMatrix([scale,0,0,scale,dx,dy]));return p;}
const meadow=(c,o=0)=>{c.beginPath();c.moveTo(600,260-o);c.lineTo(2600,260-o);c.arcTo(2950+o,260-o,2950+o,600,340);c.lineTo(2950+o,1780+o);c.quadraticCurveTo(2300,1830+o,1600,1800+o);c.quadraticCurveTo(900,1770+o,250-o,1800+o);c.lineTo(250-o,600);c.arcTo(250-o,260-o,600,260-o,340);c.closePath();};
function trails(g){g.beginPath();g.moveTo(1600,960);g.lineTo(1600,1590);g.moveTo(1180,1330);g.lineTo(2020,1330);g.moveTo(1600,1700);g.lineTo(1600,2120);g.moveTo(560,540);g.quadraticCurveTo(1100,560,1500,520);g.lineTo(2620,540);g.moveTo(1135,560);g.lineTo(1135,860);g.moveTo(2060,560);g.lineTo(2060,860);g.moveTo(1590,560);g.lineTo(1590,860);g.stroke();}
function roads(g,w,c){g.strokeStyle=c;g.lineWidth=w;g.lineCap='butt';g.lineJoin='round';g.beginPath();g.rect(340,900,2520,750);for(const x of RX){g.moveTo(x,900);g.lineTo(x,1650);}g.stroke();}
export function ground(g,v,t,n){
 const [l,tp,r,b]=v;flat(g,l,tp,r-l,b-tp,tex(g,'water',.8,Math.sin(t*.35)*10,t*3%320));
 const wv=Math.sin(t*1.1)*8;path(g,'rgba(255,255,255,.28)',c=>c.roundRect(150-wv,150-wv,2900+wv*2,2090+wv*2,440),0);path(g,'rgba(255,255,255,.5)',c=>c.roundRect(166-wv*.5,166-wv*.5,2868+wv,2058+wv,424),0);
 path(g,tex(g,'sand',.75),c=>c.roundRect(180,180,2840,2030,410),0);
 g.save();g.globalAlpha=.35;g.fillStyle='#8f9a4a';meadow(g,9);g.fill();g.restore();g.fillStyle=tex(g,'grass',.7);meadow(g);g.fill();
 g.lineCap='round';g.strokeStyle='rgba(110,90,50,.35)';g.lineWidth=74;trails(g);g.strokeStyle=tex(g,'sand',.75);g.lineWidth=64;trails(g);
 g.fillStyle='rgba(110,90,50,.35)';g.beginPath();g.ellipse(1600,1336,206,152,0,0,7);g.fill();g.fillStyle=tex(g,'cobble',.42);g.beginPath();g.ellipse(1600,1334,200,146,0,0,7);g.fill();
 // pavement and road
 roads(g,212,'rgba(90,72,54,.45)');roads(g,204,'#eadcc2');roads(g,204,'rgba(255,255,255,.0)');roads(g,140,'rgba(90,72,54,.5)');roads(g,130,tex(g,'cobble',.42));roads(g,130,'rgba(70,72,92,.26)');
 g.setLineDash([30,34]);g.strokeStyle='rgba(255,247,222,.7)';g.lineWidth=4;g.beginPath();g.rect(340,900,2520,750);for(const x of RX){g.moveTo(x,960);g.lineTo(x,1590);}g.stroke();g.setLineDash([]);
 for(const b of BUILDINGS)if(!b.house&&b.y>700)for(let i=0;i<6;i++)flat(g,doorX(b)-33,(b.y<1000?900:1650)-60+i*21,66,12,'rgba(255,250,236,.82)');for(let i=0;i<6;i++){flat(g,1567,840+i*21,66,12,'rgba(255,250,236,.82)');flat(g,1567,1590+i*21,66,12,'rgba(255,250,236,.82)');}
 for(const s of BUILDINGS)if(!s.house)flat(g,doorX(s)-26,s.y-2,52,26,'rgba(196,164,120,.55)');
 // pier
 for(const q of [2150,2240,2320])for(const x of [1562,1638])flat(g,x-6,q,12,40,'#6d4c36');path(g,'#bd8f61',c=>c.roundRect(1550,2110,100,224,4),2);for(let i=0;i<14;i++)line(g,[[1552,2125+i*16],[1648,2125+i*16]],1.6,'rgba(80,50,30,.5)');
}
/* foot offset and scale for each painted thing: [frame, scale, dy, shadow] */
const THING={lamp:[4,.5,2,12],bench:[5,.4,4,58],fountain:[6,.82,72,0],sunbed:[7,.74,10,70],flowers:[8,.4,6,0],kiosk:[9,.6,6,64]};
export function drawThing(g,o,t){const k=o.kind==='tree'?[o.i,o.s,4,46*o.s*1.6]:o.kind==='palm'?[3,o.s,4,30]:THING[o.kind];if(k[3])shadow(g,o.x,o.y-(o.kind==='bench'?5:0),k[3],k[3]*(o.kind==='bench'?.13:.24));frame(g,'props',k[0],o.x,o.y+k[2],k[1]);
 if(o.kind==='fountain'){g.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<10;i++){const u=(t*.8+i*.37)%1,a=i*2.4;g.beginPath();g.arc(o.x+Math.cos(a)*u*58,o.y-104-Math.sin(u*3.14)*30+u*82+Math.sin(a)*u*14,2.2,0,7);g.fill();}}}
export function drawBuilding(g,b,t,n,fade){g.save();if(fade)g.globalAlpha=.42;g.fillStyle='rgba(50,35,25,.2)';g.beginPath();g.ellipse(b.x,b.y,b.w*.52,15,0,0,7);g.fill();frame(g,b.sheet,b.i,b.x+(size(b.sheet,b.i)[4]-size(b.sheet,b.i)[2]/2)*b.s,b.y+5,b.s);const S={records:[.411,21],boutique:[.407,19],airport:[.275,20],market:[.47,15],bank:[.442,14]}[b.id];if(S)text(g,b.en,b.x,b.y+5-b.h*S[0],S[1]-(b.en.length>12?3:0),b.color,'center','"Alegreya",serif',800);g.restore();}
/* ---- traffic: c lists the side, front and back frames ---- */
const loops=[[340,900,2860,1650],[1120,900,2080,1650]];
export const cars=[];
[[0,4,5],[1,6,7],[2,12,14],[3,13,15],[0,4,5],[2,12,14]].forEach((c,i)=>cars.push({c,loop:loops[i%2],cw:i%4<2,u:i*830,v:0,x:0,y:0,dx:1,dy:0}));
export function moveCars(dt,people){
 for(const c of cars){
  const [l,t,r,b]=c.loop,o=c.cw?-32:32,L=l-o*-1*1,q=[l+(c.cw?-32:32)*1,t+(c.cw?-32:32),r+(c.cw?32:-32),b+(c.cw?32:-32)],w=q[2]-q[0],h=q[3]-q[1],P=2*(w+h);
  const at=u=>{u=((u%P)+P)%P;if(u<w)return [q[0]+u,q[1],1,0];u-=w;if(u<h)return [q[2],q[1]+u,0,1];u-=h;if(u<w)return [q[2]-u,q[3],-1,0];u-=w;return [q[0],q[3]-u,0,-1];};
  const s=c.cw?1:-1,[ax,ay]=at(c.u+s*95);let stop=people.some(p=>Math.hypot(p.x-ax,p.y-ay)<58||Math.hypot(p.x-c.x,p.y-c.y)<50)||cars.some(k=>k!==c&&Math.hypot(k.x-ax,k.y-ay)<64);
  c.wait=stop?(c.wait||0)+dt:0;if(c.wait>5&&!people.some(p=>Math.hypot(p.x-c.x,p.y-c.y)<90))stop=false; // two cars nose to nose never lock the road
  c.v+=((stop?0:190)-c.v)*Math.min(1,dt*(stop?9:2));c.u+=s*c.v*dt;const [x,y,dx,dy]=at(c.u);c.x=x;c.y=y;c.dx=dx*s;c.dy=dy*s;
 }
}
export function drawCar(g,c,n){const y=c.y+18;shadow(g,c.x,y,c.dx?62:40,13);if(c.dx){frame(g,'vehicles',c.c[0],c.x+(size('vehicles',c.c[0])[4]-size('vehicles',c.c[0])[2]/2)*.54*c.dx,y+4,.54,c.dx<0);if(n){g.fillStyle='rgba(255,236,170,.28)';g.beginPath();g.moveTo(c.x+60*c.dx,y-24);g.lineTo(c.x+190*c.dx,y-44);g.lineTo(c.x+190*c.dx,y+12);g.closePath();g.fill();}}else frame(g,'vehicles',c.c[c.dy>0?1:2],c.x,y+6,.5);}
/* vert: 1 towards the viewer, -1 away. rider: the painted Chloe with her helmet on. */
export function drawScooter(g,x,y,dir,rider,vert=0){shadow(g,x,y,vert?18:40,8);const f=rider?(vert>0?10:vert<0?11:9):8,z=size('vehicles',f);frame(g,'vehicles',f,x+(vert?0:(z[4]-z[2]/2)*.44*dir),y+5,.44,!vert&&dir<0);}
export function minimap(g,w,h){const s=w/W;g.save();g.scale(s,s);g.imageSmoothingQuality='high';ground(g,[0,0,W,H],0,false);const all=[...BUILDINGS,...THINGS.filter(t=>['tree','palm','fountain','sunbed'].includes(t.kind))].sort((a,b)=>a.y-b.y);for(const b of all)b.sheet?drawBuilding(g,b,0,false):drawThing(g,b,0);g.restore();}
