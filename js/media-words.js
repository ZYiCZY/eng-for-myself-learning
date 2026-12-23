// Words kept while listening to the radio or watching something. They wait here until the study site takes them into the word reviews (js/town-review.js), once each.
export const WORDS_KEY='ecu_media_words_v1';
const LIMIT=300,box=()=>{try{return globalThis.localStorage||null;}catch{return null;}};
export function mediaWords(s=box()){try{const l=JSON.parse(s?.getItem(WORDS_KEY)||'[]');return Array.isArray(l)?l.filter(x=>x&&typeof x==='object'&&typeof x.w==='string'&&x.w):[];}catch{return [];}}
export const hasMediaWord=(w,s=box())=>mediaWords(s).some(x=>x.w===w);
export function keepMediaWord(x,s=box()){
 const l=mediaWords(s);if(l.some(y=>y.w===x.w))return true;
 const t=(v,n)=>typeof v==='string'?v.slice(0,n):'';
 try{s.setItem(WORDS_KEY,JSON.stringify([...l,{w:t(x.w,80),pos:t(x.pos,40),en:t(x.en,300),zh:t(x.zh,120),ex:t(x.ex,300),from:t(x.from,80),d:Date.now()}].slice(-LIMIT)));return true;}catch{return false;}
}
