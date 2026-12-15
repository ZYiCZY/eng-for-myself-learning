// Shared key for pre-voiced sentences: the generator script and the player both use this,
// so a sentence always finds its MP3. Same normalisation as the audio player's matcher.
export const normLine=x=>String(x??'').normalize('NFC').trim().replace(/[‘’]/g,"'").replace(/\s+/g,' ').replace(/[.?!]+$/,'').toLowerCase();
export function lineKey(text){
 const s=normLine(text);if(!s)return '';
 let h=0x811c9dc5,g=0x01000193;
 for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h=Math.imul(h^c,16777619)>>>0;g=Math.imul(g^c,2246822519)>>>0;}
 return h.toString(36).padStart(7,'0')+g.toString(36).padStart(7,'0').slice(-4)+s.length.toString(36);
}
