// Drawing kit: small shapes and lettering for the things that are not painted.
export const INK='#4a372c',LW=3;
export function path(g,fill,build,line=LW,stroke=INK){g.beginPath();build(g);if(fill){g.fillStyle=fill;g.fill();}if(line){g.lineWidth=line;g.strokeStyle=stroke;g.lineJoin='round';g.lineCap='round';g.stroke();}}
export const box=(g,x,y,w,h,fill,r=6,line=LW)=>path(g,fill,c=>c.roundRect(x,y,w,h,r),line);
export const oval=(g,x,y,rx,ry,fill,line=LW)=>path(g,fill,c=>c.ellipse(x,y,rx,ry,0,0,7),line);
export const poly=(g,pts,fill,line=LW)=>path(g,fill,c=>{pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();},line);
export const line=(g,pts,w=LW,stroke=INK)=>path(g,null,c=>pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p)),w,stroke);
export const flat=(g,x,y,w,h,fill)=>{g.fillStyle=fill;g.fillRect(x,y,w,h);};
export const shadow=(g,x,y,rx,ry=rx*.2)=>{g.fillStyle='rgba(50,30,20,.2)';g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();};
export function text(g,s,x,y,size=22,fill=INK,align='center',font='"Alegreya Sans","Noto Sans TC",sans-serif',weight=700){g.font=`${weight} ${size}px ${font}`;g.textAlign=align;g.textBaseline='middle';g.fillStyle=fill;g.fillText(s,x,y);}
export function cloud(g,x,y,s=1){path(g,'#ffffff',c=>{c.arc(x,y,22*s,2.2,4.9);c.arc(x+30*s,y-14*s,28*s,3.6,5.8);c.arc(x+64*s,y,22*s,4.7,1);c.closePath();},0);}
export function sky(g,w,h,phase,t){const c={day:['#8fcbe8','#dff1f3'],dusk:['#e79a7c','#fbdcae'],night:['#25315c','#55618f']}[phase],r=g.createLinearGradient(0,0,0,h);r.addColorStop(0,c[0]);r.addColorStop(1,c[1]);g.fillStyle=r;g.fillRect(0,0,w,h);if(phase==='night'){g.fillStyle='#fff6d0';for(let i=0;i<w/38;i++){g.globalAlpha=.4+.5*Math.abs(Math.sin(t*.8+i));g.beginPath();g.arc((i*137)%w,(i*71)%(h*.6),2,0,7);g.fill();}g.globalAlpha=1;oval(g,w*.2,80,30,30,'#fff2c4',0);}else{g.globalAlpha=phase==='dusk'?.6:.95;for(let i=0;i<w/420;i++)cloud(g,((i*430+t*7)%(w+200))-100,60+(i*53)%90,1+(i%3)*.25);g.globalAlpha=1;}}
