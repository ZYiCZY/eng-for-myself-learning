// Real dates for the island: a calendar day for every minute of the game, the right time in every city, school terms and days worth noticing.
// The game counts whole minutes on the island's own clock from Monday 1 January 2024. World time (UTC) is worked out from that and the island's time zone, summer time included.
const DAY=1440,EPOCH=Date.UTC(2024,0,1);
export const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
export const ZONES={device:['Same as this device','跟著這台裝置',null],london:['London','倫敦','Europe/London'],paris:['Paris','巴黎','Europe/Paris'],newyork:['New York','紐約','America/New_York'],tokyo:['Tokyo','東京','Asia/Tokyo'],taipei:['Taipei','臺北','Asia/Taipei']};
export const CITY={london:'Europe/London',paris:'Europe/Paris',newyork:'America/New_York',tokyo:'Asia/Tokyo'};
export const deviceZone=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';}catch{return 'UTC';}};
export const zoneOf=k=>ZONES[k]?.[2]||deviceZone();
/* ---- zones ---- */
const made={},fmt=z=>made[z]||(made[z]=new Intl.DateTimeFormat('en-GB',{timeZone:z,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}));
export function offset(zone,ms){const p={};for(const x of fmt(zone).formatToParts(ms))p[x.type]=+x.value;return Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour%24,p.minute,p.second)-Math.floor(ms/1000)*1000)/6e4);} // minutes ahead of UTC
export const toLocal=(zone,ms)=>Math.floor((ms-EPOCH)/6e4)+offset(zone,ms);          // an instant → minutes on that zone's clock
export function toWorld(zone,min){const guess=EPOCH+min*6e4,a=guess-offset(zone,guess)*6e4,b=guess-offset(zone,a)*6e4;return offset(zone,b)===offset(zone,a)?b:Math.max(a,b);} // a time on that clock → the instant; one that summer time skips slides forward
export const convert=(from,to,min)=>toLocal(to,toWorld(from,min));
/* ---- dates ---- */
export const dateOf=min=>{const d=new Date(EPOCH+Math.floor(min/DAY)*864e5);return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate()};};
export const dayNo=(y,m,d)=>Math.round((Date.UTC(y,m-1,d)-EPOCH)/864e5);
export const iso=min=>{const {y,m,d}=dateOf(min);return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;};
export const dateEn=min=>{const {y,m,d}=dateOf(min);return `${d} ${MONTHS[m-1]} ${y}`;},dateZh=min=>{const {y,m,d}=dateOf(min);return `${y}年${m}月${d}日`;},short=min=>{const {m,d}=dateOf(min);return `${d} ${MONTHS[m-1].slice(0,3)}`;};
/* ---- Asterwick Academy's year. Each: [from month, day, to month, day, name] ---- */
const TERMS=[[1,6,3,27,'Spring term','春季學期'],[4,14,7,10,'Summer term','夏季學期'],[9,1,12,18,'Autumn term','秋季學期']];
const md=(m,d)=>m*100+d;
export function term(min){const {m,d}=dateOf(min),k=md(m,d);return TERMS.find(t=>k>=md(t[0],t[1])&&k<=md(t[2],t[3]))||null;}
export const holiday=min=>!term(min);
export function schoolMonday(min){let d=Math.floor(min/DAY);d-=d%7;while(holiday(d*DAY)||holiday((d+4)*DAY))d+=7;return d;} // the Monday of this week, or of the first full school week after it
/* ---- days worth noticing: month, day, name, 中文, a line to use ---- */
export const DAYS=[
 [1,1,'New Year’s Day','元旦','Happy New Year! Any resolutions?','新年快樂！有什麼新年新希望嗎？'],[2,14,'Valentine’s Day','情人節','These are for you. Friends count too.','這個給你，朋友也算數。'],[3,17,'St Patrick’s Day','聖派翠克節','Everyone’s wearing green today.','今天大家都穿綠色。'],
 [4,1,'April Fools’ Day','愚人節','Don’t believe anything before noon.','中午以前什麼都別信。'],[4,23,'World Book Day (UNESCO)','世界閱讀日','What are you reading at the moment?','你最近在看什麼書？'],[6,21,'Midsummer','夏至前後','It hardly gets dark tonight.','今晚幾乎不會天黑。'],
 [10,31,'Halloween','萬聖節','Trick or treat!','不給糖就搗蛋！'],[11,5,'Bonfire Night','篝火之夜','Wrap up warm for the fireworks.','穿暖一點去看煙火。'],[12,24,'Christmas Eve','平安夜','Have you wrapped everything yet?','禮物都包好了嗎？'],[12,25,'Christmas Day','聖誕節','Merry Christmas!','聖誕快樂！'],[12,26,'Boxing Day','節禮日','Leftovers count as a tradition.','吃剩菜也是一種傳統。'],[12,31,'New Year’s Eve','跨年夜','See you next year!','明年見！']];
export const special=min=>{const {m,d}=dateOf(min);return DAYS.find(x=>x[0]===m&&x[1]===d)||null;};
/* What is coming, soonest first. `own` holds the birthdays she has written down: {name: 'MM-DD'}. */
export function coming(min,own={},days=60){const out=[],d0=Math.floor(min/DAY);let was=term(min);
 for(let i=0;i<=days;i++){const at=(d0+i)*DAY,s=special(at),t=term(at),k=iso(at).slice(5);
  if(i&&t!==was)out.push(t?{at,en:t[4]+' begins',zh:t[5]+'開學'}:{at,en:'School holidays begin',zh:'學校放假'});was=t;
  if(s)out.push({at,en:s[2],zh:s[3]});for(const n in own)if(own[n]===k||(own[n]==='02-29'&&k==='02-28'&&dateOf(at+DAY).m===3))out.push({at,en:n==='Chloe'?'My birthday':`${n}’s birthday`,zh:n==='Chloe'?'我的生日':`${n} 的生日`,who:n});}
 return out;}
