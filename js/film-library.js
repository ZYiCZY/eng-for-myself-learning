// Films that can really be watched here from beginning to end. The recordings stay on Wikimedia Commons, which serves them to the player; only subtitles are kept in films/subs/.
// To add one: check on its Commons page that the whole film is there and may be shown freely, then copy the file name, folder and length from that page.
// `sizes` are the versions Commons has made. A film with no `subs` says so before a ticket is sold. scripts/films-test.mjs checks every line.
export const KINDS={mystery:['Mystery','懸疑推理'],comedy:['Comedy','喜劇'],fantasy:['Fantasy','奇幻'],scifi:['Science fiction','科幻']};
const PD=['Public domain (US)','美國公共領域'];
export const FILMS=[
 {id:'charade',title:'Charade',zh:'謎中謎',year:1963,kind:'mystery',by:'Stanley Donen',cast:'Audrey Hepburn, Cary Grant',seconds:6805,speech:'American English',file:'Charade_(1963).webm',dir:'d/dc',sizes:[480,240],rights:PD,subs:{en:'charade.en.vtt',zh:{commons:'zh-tw'}},
  about:['Regina’s husband is dead, his money is missing, and everyone who offers to help her seems to have a different name each day.','丈夫死了，錢不見了，每個說要幫 Regina 的人，名字好像天天都不一樣。']},
 {id:'his-girl-friday',title:'His Girl Friday',zh:'小報妙冤家',year:1940,kind:'comedy',by:'Howard Hawks',cast:'Cary Grant, Rosalind Russell',seconds:5518,speech:'American English, very fast',file:'His_Girl_Friday_(1940).webm',dir:'f/fb',sizes:[480,240],rights:PD,subs:{en:'his-girl-friday.en.vtt'},
  about:['A newspaper editor has one day to stop his best reporter, who is also his ex-wife, from leaving to marry someone else.','報社主編只有一天時間，要留住他最厲害的記者，也就是他的前妻，不讓她辭職改嫁。']},
 {id:'dressed-to-kill',title:'Dressed to Kill',zh:'福爾摩斯：音樂盒謎案',year:1946,kind:'mystery',by:'Roy William Neill',cast:'Basil Rathbone, Nigel Bruce',seconds:4311,speech:'British English',file:'Dressed_to_Kill_(1946).webm',dir:'e/e5',sizes:[240],rights:PD,subs:{},
  about:['Three plain music boxes, one tune, and someone willing to kill for them. Sherlock Holmes listens carefully.','三個普通的音樂盒、同一首曲子，卻有人願意為它們殺人。福爾摩斯仔細聽了起來。']},
 {id:'sherlock-jr',title:'Sherlock Jr.',zh:'福爾摩斯二世',year:1924,kind:'comedy',by:'Buster Keaton',cast:'Buster Keaton, Kathryn McGuire',seconds:2646,speech:'Silent, with English title cards',silent:true,file:'Sherlock_Jr._(1924).webm',dir:'9/95',sizes:[480,240],rights:PD,subs:{},
  about:['A cinema projectionist falls asleep, walks into the film he is showing, and becomes the great detective he always wanted to be.','電影院放映師睡著了，走進自己正在放的電影裡，變成他一直想當的大偵探。']},
 {id:'sintel',title:'Sintel',zh:'Sintel',year:2010,kind:'fantasy',by:'Colin Levy, Blender Foundation',cast:'Halina Reijn, Thom Hoffman',seconds:889,speech:'English',file:'Sintel_movie_4K.webm',dir:'f/f1',sizes:[480,240],rights:['CC BY 3.0','創用 CC 姓名標示 3.0'],subs:{en:'sintel.en.vtt',zh:'sintel.zh.vtt'},
  about:['A young woman crosses the world alone to find the small dragon she once looked after.','一個年輕女孩獨自走遍世界，尋找她照顧過的那隻小龍。']},
 {id:'tears-of-steel',title:'Tears of Steel',zh:'鋼鐵之淚',year:2012,kind:'scifi',by:'Ian Hubert, Blender Foundation',cast:'Derek de Lint, Rogier Schippers',seconds:735,speech:'English',file:'Tears_of_Steel_1080p.webm',dir:'c/cb',sizes:[480,240],rights:['CC BY 3.0','創用 CC 姓名標示 3.0'],subs:{en:'tears-of-steel.en.vtt',zh:'tears-of-steel.zh.vtt'},
  about:['Forty years after a bad break-up on a bridge in Amsterdam, some scientists stage it again to save the world.','阿姆斯特丹橋上一次糟糕的分手，四十年後，一群科學家為了拯救世界，把它重演一遍。']},
 {id:'elephants-dream',title:'Elephants Dream',zh:'大象之夢',year:2006,kind:'scifi',by:'Bassam Kurdali, Orange Open Movie Project',cast:'Cas Jansen, Tygo Gernandt',seconds:659,speech:'English',file:'Elephants_Dream_(2006).webm',dir:'a/a2',sizes:[480,240],rights:['CC BY 2.5','創用 CC 姓名標示 2.5'],subs:{en:'elephants-dream.en.vtt',zh:'elephants-dream.zh.vtt'},
  about:['Old Proog shows young Emo round an enormous machine. Only one of them believes it is really there.','老 Proog 帶年輕的 Emo 參觀一台巨大的機器，但只有其中一個人相信它真的存在。']}
];
export const filmOf=id=>FILMS.find(f=>f.id===id)||null;
const BASE='https://upload.wikimedia.org/wikipedia/commons/',path=s=>encodeURIComponent(s).replace(/[(),]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
/* The versions to try, best first: WebM for most browsers, then the QuickTime one Commons keeps for older iPhones. */
export function filmSources(f,low=false){
 const n=path(f.file),at=`${BASE}transcoded/${f.dir}/${n}/${n}.`,sizes=low?[...f.sizes].reverse():f.sizes;
 return [...sizes.map(p=>({src:`${at}${p}p.vp9.webm`,type:'video/webm; codecs="vp9, opus"'})),{src:at+'360p.mpeg4.mov',type:'video/quicktime'}];
}
export const filmPage=f=>'https://commons.wikimedia.org/wiki/File:'+path(f.file);
const HERE=new URL('../films/subs/',import.meta.url).href;
export function subtitleUrl(f,lang){const s=f.subs[lang];if(!s)return '';
 return typeof s==='string'?HERE+s:'https://commons.wikimedia.org/w/api.php?action=timedtext&title='+encodeURIComponent('File:'+f.file.replaceAll('_',' '))+'&lang='+s.commons+'&trackformat=vtt&origin=*';}
export const lengthText=s=>s>=3600?`${Math.floor(s/3600)} 小時 ${Math.floor(s%3600/60)} 分`:`${Math.floor(s/60)} 分鐘`;
export const subsText=f=>f.silent?'默片，畫面有英文字卡':f.subs.en&&f.subs.zh?'中英字幕':f.subs.en?'英文字幕':'沒有字幕';
/* ---- subtitle files ---- */
const clock=t=>t.split(':').reduce((a,x)=>a*60+Number(x.replace(',','.')),0);
export function parseCues(raw){
 const out=[];
 for(const block of String(raw).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split(/\n\s*\n/)){
  const m=/((?:\d+:)?\d\d:\d\d[.,]\d+)\s+-->\s+((?:\d+:)?\d\d:\d\d[.,]\d+)[^\n]*\n([\s\S]+)/.exec(block);if(!m)continue;
  const text=m[3].replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,' ').trim(),a=clock(m[1]),b=clock(m[2]);
  if(text&&b>a)out.push({a,b,text});
 }
 return out.sort((x,y)=>x.a-y.a);
}
// The line being spoken at this second, or -1.
export function cueAt(cues,t){let lo=0,hi=cues.length-1,at=-1;while(lo<=hi){const m=lo+hi>>1;if(cues[m].a<=t){at=m;lo=m+1;}else hi=m-1;}return at>=0&&t<cues[at].b?at:-1;}
// The line to go back to: the one being spoken, or the last one before this second.
export function lineBefore(cues,t){let at=-1;for(let i=0;i<cues.length&&cues[i].a<=t+.05;i++)at=i;return at;}
