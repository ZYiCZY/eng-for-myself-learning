// Prints a request for every spoken line on the world map whose character uses an approved Kokoro voice and has no recording yet.
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
const {storyLines}=await import('../js/map-story.js'),{QUESTS}=await import('../js/place-quests.js'),{characterVoice}=await import('../js/human-audio.js'),{CHARACTER_RECORDINGS}=await import('../js/character-recordings.js'),{CHARACTER_AUDIO}=await import('../js/character-voice-catalog.js'),{lineKey,normLine}=await import('../js/voice-key.js');
const all=[...storyLines(),...Object.values(QUESTS).flatMap(q=>q.beats.filter(b=>b.who&&b.who!=='Chloe'))],out=new Map();
for(const {who,en} of all){
 const p=characterVoice(who);if(!p||Object.hasOwn(CHARACTER_RECORDINGS,who))continue;
 if(CHARACTER_AUDIO.some(x=>x.character===who&&x.voice===p.voice&&!x.expression&&normLine(x.text)===normLine(en)))continue;
 const id=who.toLowerCase()+'-map-'+lineKey(en);out.set(id,{id,character:who,text:en,accent:p.accent,gender:p.gender,voice:p.voice,speed:p.speed,source:'World map'});
}
console.log(JSON.stringify([...out.values()]));
