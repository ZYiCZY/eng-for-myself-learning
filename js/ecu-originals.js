// ECU Original Music: the user's own AI-generated songs. They join the shared library in music-tracks.js, so the phone and the island's record shop both have them.
// To add a song: put <id>.mp3 and <id>.webp in assets/music/originals/, then give its line `made` (the tool that made the audio) and `duration`.
// Keep the loudness near the rest of the library, about -20 LUFS (they arrive much louder and are turned down without re-encoding).
// A short preview can go with it as <id>-preview.mp3, with its length in seconds as `sample`; the shop then offers it before she buys.
// A line without `made` has no recording yet. It is only listed as planned and never becomes a button. scripts/ecu-originals-test.mjs checks the files.
export const LABELS={
  thameside_classical:["Thameside Classical","泰晤士古典唱片"],
  fog_and_brass:["Fog & Brass Records","霧與銅管唱片"],
  meridian_soundworks:["Meridian Soundworks","子午線音響工坊"],
  laneway_pop:["Laneway Pop","巷弄流行"]
};
export const ORIGINALS=[
  {id:"windsor-morning",title:"Windsor Morning",artist:"The Windsor Chamber Ensemble",album:"English Country Sketches",label:"thameside_classical",mood:"🌅 清晨 · 現代古典",duration:"2:30",sample:30,made:"Google Lyria 3.5"},
  {id:"letters-by-the-fireplace",title:"Letters by the Fireplace",artist:"Eleanor Vance",album:"Ink & Ember",label:"thameside_classical",mood:"🔥 壁爐邊 · 音樂盒圓舞曲",duration:"1:05",sample:30,made:"Google Lyria 3.5"},
  {id:"a-rainy-afternoon-in-london",title:"A Rainy Afternoon in London",artist:"The Soho Quartet",album:"Under the Awning",label:"fog_and_brass",mood:"🌧 倫敦雨天 · 爵士",duration:"2:35",sample:30,made:"Google Lyria 3.5"},
  {id:"the-midnight-library",title:"The Midnight Library",artist:"Archivist No. 7",album:"Quiet Stacks",label:"fog_and_brass",mood:"🌙 深夜圖書館 · Lo-fi 讀書",duration:"2:34",sample:30,made:"Google Lyria 3.5"},
  {id:"coffee-before-nine",title:"Coffee Before Nine",artist:"The Soho Quartet",album:"Copper Kettle Sessions",label:"fog_and_brass",mood:"☕ 早晨咖啡館 · 爵士鋼琴三重奏",duration:"2:08",sample:30,made:"Google Lyria 3.5"},
  {id:"above-the-clouds",title:"Above the Clouds",artist:"Arthur & Co.",album:"Across the Atlantic",label:"meridian_soundworks",mood:"✈️ 旅行 · 電影感",duration:"2:34",sample:30,made:"Google Lyria 3.5"},
  {id:"early-train-to-camden",title:"Early Train to Camden",artist:"ECU Radio One",album:"Morning Show",label:"meridian_soundworks",mood:"🚆 早班火車 · 電台晨間主題曲",duration:"2:58",sample:30,made:"Google Lyria"},
  {id:"december-window",title:"December Window",artist:"Windsor Classical",album:"Midnight Stories",label:"thameside_classical",mood:"❄️ 冬夜窗邊 · 鋼琴夜曲",duration:"0:36",sample:15,made:"Google Lyria"},
  {id:"sunlight-on-the-hull",title:"Sunlight on the Hull",artist:"Harbour FM",album:"Local Island News",label:"meridian_soundworks",mood:"⛵ 海邊 · 爵士民謠",duration:"2:57",sample:30,made:"Google Lyria"},
  {id:"slow-morning-by-the-hearth",title:"Slow Morning by the Hearth",artist:"Windsor Classical",album:"Winter Solstice Sessions",label:"thameside_classical",mood:"🎄 聖誕早晨 · 小型合奏",duration:"2:55",sample:30,made:"素材包沒有註明工具"},
  {id:"beyond-the-hidden-platform",title:"Beyond the Hidden Platform",artist:"The Astral Conservatoire Orchestra",album:"The Hidden Academy",label:"meridian_soundworks",mood:"🏛 神祕學院 · 管弦樂"},
  {id:"campfire-stories",title:"Campfire Stories",artist:"Cedar Creek Collective",album:"Camp Beneath the Stars",label:"meridian_soundworks",mood:"⛺ 營火 · 獨立民謠",duration:"2:36",sample:30,made:"Google Lyria 3.5"},
  {id:"somewhere-between-us",title:"Somewhere Between Us",artist:"Claire Lin",album:"Somewhere Between Us",label:"laneway_pop",mood:"💌 英文流行 · 抒情"},
  {id:"saturday-in-the-city",title:"Saturday in the City",artist:"Claire Lin",album:"Somewhere Between Us",label:"laneway_pop",mood:"🌆 都市流行 · 輕快"}
];
const DIR='./assets/music/originals/';
export const originalTracks=()=>ORIGINALS.filter(o=>o.made).map(o=>({id:'ecu-'+o.id,title:o.title,composer:o.artist+'（虛構藝人）',performer:'AI 生成',mood:o.mood,duration:o.duration,src:DIR+o.id+'.mp3',cover:DIR+o.id+'.webp',preview:o.sample?DIR+o.id+'-preview.mp3':'',sample:o.sample||0,album:o.album,label:o.label,original:true,
  license:`AI 生成（${o.made}），為 ECU 製作，不是真人演奏`,sourceUrl:''}));
export const plannedOriginals=()=>ORIGINALS.filter(o=>!o.made);
