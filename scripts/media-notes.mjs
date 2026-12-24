// What the browser's own audio did. A song that stops by itself says nothing on the page, so a failed check prints this.
export const watchMedia=context=>context.addInitScript(()=>{
 const notes=window.__media=[],seen=new WeakSet(),play=HTMLMediaElement.prototype.play;
 const say=(m,what)=>{notes.push(`${Math.round(performance.now())} ${what} at ${m.currentTime.toFixed(2)}/${Number(m.duration).toFixed(2)} ready ${m.readyState} net ${m.networkState}${m.error?' error '+m.error.code+' '+m.error.message:''} ${(m.currentSrc||m.src).split('/').pop().slice(-40)}`);if(notes.length>60)notes.shift();};
 HTMLMediaElement.prototype.play=function(...a){
  if(!seen.has(this)){seen.add(this);for(const e of ['playing','pause','ended','error','stalled','waiting','emptied','suspend'])this.addEventListener(e,()=>say(this,e));}
  say(this,'play()');const p=play.apply(this,a);p?.catch(e=>say(this,'refused '+e.name+': '+e.message));return p;
 };
});
export const mediaNotes=async page=>{
 const all=[];for(const f of page.frames())try{all.push(...await f.evaluate(()=>(window.__media||[]).slice(-25)));}catch{}
 return all.length?'\n     audio: '+all.join('\n            '):'';
};
