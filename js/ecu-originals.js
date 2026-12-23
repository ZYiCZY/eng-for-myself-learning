// ECU Original Music: the user's own AI-generated songs. They join the shared library in music-tracks.js, so the phone and the island's record shop both have them.
// To add a song: put <id>.mp3 and <id>.webp in assets/music/originals/, then give its line `made` (the tool that made the audio) and `duration`.
// Keep the loudness near the rest of the library, about -20 LUFS (they arrive much louder and are turned down without re-encoding).
// A line without `made` has no recording yet. It is only listed as planned and never becomes a button. scripts/ecu-originals-test.mjs checks the files.
export const LABELS={
  thameside_classical:["Thameside Classical","泰晤士古典唱片"],
  fog_and_brass:["Fog & Brass Records","霧與銅管唱片"],
  meridian_soundworks:["Meridian Soundworks","子午線音響工坊"],
  laneway_pop:["Laneway Pop","巷弄流行"]
};
export const ORIGINALS=[
  {id:"windsor-morning",title:"Windsor Morning",artist:"The Windsor Chamber Ensemble",album:"English Country Sketches",label:"thameside_classical",mood:"🌅 清晨 · 現代古典",duration:"2:30",made:"Google Lyria 3.5"},
  {id:"letters-by-the-fireplace",title:"Letters by the Fireplace",artist:"Eleanor Vance",album:"Ink & Ember",label:"thameside_classical",mood:"🔥 壁爐邊 · 音樂盒圓舞曲",duration:"1:05",made:"Google Lyria 3.5"},
  {id:"a-rainy-afternoon-in-london",title:"A Rainy Afternoon in London",artist:"The Soho Quartet",album:"Under the Awning",label:"fog_and_brass",mood:"🌧 倫敦雨天 · 爵士",duration:"2:35",made:"Google Lyria 3.5"},
  {id:"the-midnight-library",title:"The Midnight Library",artist:"Archivist No. 7",album:"Quiet Stacks",label:"fog_and_brass",mood:"🌙 深夜圖書館 · Lo-fi 讀書",duration:"2:34",made:"Google Lyria 3.5"},
  {id:"across-the-atlantic",title:"Across the Atlantic",artist:"Arthur & Co.",album:"Departure Gate 14",label:"meridian_soundworks",mood:"✈️ 旅行 · 電影感"},
  {id:"the-hidden-academy",title:"The Hidden Academy",artist:"The Astral Conservatoire Orchestra",album:"Founders' Bell",label:"meridian_soundworks",mood:"🏛 神祕學院 · 管弦樂"},
  {id:"camp-beneath-the-stars",title:"Camp Beneath the Stars",artist:"Cedar Creek Collective",album:"Firefly Telemetry",label:"meridian_soundworks",mood:"⛺ 星空露營 · 木吉他"},
  {id:"seoul-after-midnight",title:"Seoul After Midnight",artist:"HANNA",album:"Namsan Neon",label:"laneway_pop",mood:"🌃 首爾午夜 · City Pop"},
  {id:"christmas-at-windsor",title:"Christmas at Windsor",artist:"The Windsor Chamber Ensemble",album:"Winter on the Estate",label:"thameside_classical",mood:"🎄 聖誕 · 管弦樂"},
  {id:"somewhere-between-us",title:"Somewhere Between Us",artist:"Claire Lin",album:"Postcards Never Sent",label:"laneway_pop",mood:"💌 英文流行 · 有人聲"}
];
const DIR='./assets/music/originals/';
export const originalTracks=()=>ORIGINALS.filter(o=>o.made).map(o=>({id:'ecu-'+o.id,title:o.title,composer:o.artist+'（虛構藝人）',performer:'AI 生成',mood:o.mood,duration:o.duration,src:DIR+o.id+'.mp3',cover:DIR+o.id+'.webp',album:o.album,label:o.label,original:true,
  license:`AI 生成（${o.made}），為 ECU 製作，不是真人演奏`,sourceUrl:''}));
export const plannedOriginals=()=>ORIGINALS.filter(o=>!o.made);
