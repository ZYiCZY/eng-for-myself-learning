// Every line the ten friends say on the island, as [friend, words shown, words to read out, file name]. The voice generator and the test both read it.
import {VOICE} from '../town/js/voices.js';
import {TALKS} from '../town/js/friends.js';
import {TALK_LEVELS,ANSWER} from '../town/js/english.js';
import {TEXTS,plan,fill,setDates} from '../town/js/life.js';
import {MISSIONS} from '../town/js/data.js';
import {THANKS} from '../town/js/highstreet.js';
import {VISIT} from '../town/js/house.js';
import {SCENES,together} from '../town/js/together.js';
import {spoken} from '../town/js/voice.js';
import {lineKey} from '../js/voice-key.js';
setDates(together);const out=new Map(),add=(n,t)=>{if(VOICE[n]&&typeof t==='string'&&/[a-z]/i.test(t)&&!/\{\w\}/.test(t))out.set(n+'|'+t,[n,t]);};
for(const n in VOICE){const V=VOICE[n];
 for(const k of ['hi','warm'])for(const l of V[k])add(n,l[0]);for(const k of ['pj','follow','bye','gift','meh','nope'])add(n,V[k]?.[0]);for(const k in V.at)add(n,V.at[k][0]);
 for(const k of ['sit','wave','dance','sad','laugh','angry','love','wow'])add(n,V[k]);
 for(const t of [...V.talks,...TALKS.filter(t=>t.n===n)]){add(n,t.t);for(const c of t.choices)add(n,c.r);}
 for(const t of TALK_LEVELS[n]||[]){add(n,t.h);add(n,t.e[0]);for(const c of t.e.slice(1))add(n,c[1]);}
 for(const k in ANSWER[n])add(n,ANSWER[n][k][0]);add(n,THANKS[n]?.[0]);add(n,VISIT[n]?.[0]);
 const T=TEXTS[n];for(const k of ['yes','no','late','come'])add(n,T[k][0]);for(const c of T.chat){add(n,c[0][0]);for(const [,r] of c.slice(1))add(n,r[0]);}
 for(let m=30;m<42*1440;m+=60)for(const k of ['here','busy','inv'])if(plan(n,m).place!=='bed')add(n,fill(T[k],n,m)[0]);
 for(const t of ['I’d like that. Pick a day.','Thank you for saying so. It’s all right.','Er… right next to you?','Wise. Very wise.','So, what did you think?','Again. Let’s go again.'])add(n,t);}
for(const k in MISSIONS){const d=MISSIONS[k];add(d.who,d.ask?.[0]);add(d.to||d.who,d.end?.[0]);add(d.who,d.end?.[0]);if(d.no)add('Susie',d.no[0]);if(d.q)add('Susie',d.q[0]);}
for(const s of SCENES){for(const l of s.lines)add(l[0],l[1]);for(const x of s.sides)add(x[3],x[4]);}
export const LINES=[...out.values()].map(([n,t])=>[n,t,spoken(t),lineKey(t)]);
if(process.argv[1]===new URL(import.meta.url).pathname){if(process.argv[2]==='--json')console.log(JSON.stringify(LINES));else{const c={};for(const [n] of LINES)c[n]=(c[n]||0)+1;console.log(LINES.length,c,LINES.reduce((a,l)=>a+l[2].length,0)+' letters');}}
