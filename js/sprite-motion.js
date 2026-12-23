// Gives the existing 160×220 resident sprites moving legs without redrawing the artwork.
const SW=160,SH=220,LEG=181;
function drawStep(ctx,img,step){
 const swing=Math.sin(step*Math.PI*2),left=Math.max(0,swing)*11,right=Math.max(0,-swing)*11,bob=Math.abs(Math.cos(step*Math.PI*2))*3,h=SH-LEG+4;
 ctx.drawImage(img,0,LEG-4,SW/2,h,swing*3,LEG-4-left,SW/2,h);
 ctx.drawImage(img,SW/2,LEG-4,SW/2,h,SW/2+swing*3,LEG-4-right,SW/2,h);
 ctx.drawImage(img,0,0,SW,LEG,0,-bob,SW,LEG);
}

// Swaps a resident's still image for a canvas of the same class and size, so every existing style still applies.
// Call the result with a 0–1 step while walking, or null to stand still.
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
  if(step===null)ctx.drawImage(img,0,0,SW,SH);else drawStep(ctx,img,Number(frame)/8);
 };
}
