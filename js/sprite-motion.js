// Gives the existing 160×220 resident sprites a walk, a seat and a pillow without redrawing the artwork.
const SW=160,SH=220,FEET=214,LEG=181;
export const spriteSrc=name=>`./assets/sprites/${name.toLowerCase()}.webp?v=20261213-pixel2`;

// x,y = where the feet touch the floor; h = drawn height of the full 220px frame.
export function drawSprite(ctx,img,{x,y,h,face=1,step=null,pose='stand',lift=0}){
 if(!img?.complete||!img.naturalWidth)return;
 const k=h/SH;
 ctx.save();
 ctx.translate(x,y);ctx.scale(face<0?-k:k,k);
 ctx.imageSmoothingEnabled=k*(ctx.getTransform?.().d||1)<1;
 const part=(sx,sy,sw,sh,dx,dy,dw=sw,dh=sh)=>ctx.drawImage(img,sx,sy,sw,sh,dx-SW/2,dy-FEET,dw,dh);
 if(pose==='sleep'){
  part(0,0,SW,98,0,0);
  // Close the eyes: skin over each one, then a lash line.
  for(const ex of [57,86]){ctx.fillStyle='#f3cdb2';ctx.fillRect(ex-SW/2,63-FEET,16,17);ctx.fillStyle='#4a3830';ctx.fillRect(ex+1-SW/2,74-FEET,14,3);}
 }
 else if(pose==='sit'){
  part(0,LEG-14,SW,FEET-LEG+14,0,FEET-24,SW,24);
  part(0,0,SW,LEG-13,0,FEET-24-(LEG-14));
 }else if(step===null){part(0,0,SW,SH,0,-lift);}
 else{
  const swing=Math.sin(step*Math.PI*2),left=Math.max(0,swing)*11,right=Math.max(0,-swing)*11,bob=Math.abs(Math.cos(step*Math.PI*2))*3;
  part(0,LEG-4,SW/2,SH-LEG+4,swing*3,LEG-4-left);
  part(SW/2,LEG-4,SW/2,SH-LEG+4,SW/2+swing*3,LEG-4-right);
  part(0,0,SW,LEG,0,-bob);
 }
 ctx.restore();
}

// Swaps a map resident's still image for a canvas of the same class and size, so every existing style still applies.
export function animateResident(el){
 const img=el.querySelector('img.em-pixel-sprite');if(!img)return ()=>{};
 let canvas=null,last='';
 return step=>{
  if(!canvas){
   if(!img.complete||!img.naturalWidth)return;
   canvas=document.createElement('canvas');canvas.width=SW;canvas.height=SH;canvas.className=img.className;img.replaceWith(canvas);
  }
  const frame=step===null?'still':String(Math.floor(step*8)%8);if(frame===last)return;last=frame;
  const ctx=canvas.getContext('2d');ctx.clearRect(0,0,SW,SH);
  drawSprite(ctx,img,{x:SW/2,y:FEET,h:SH,step:step===null?null:Number(frame)/8});
 };
}
