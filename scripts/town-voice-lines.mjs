// Every line the ten friends say on the island, as [friend, words shown, words to read out, file name]. The voice generator and the test both read it.
import {VOICE} from '../town/js/voices.js';
import {TALKS} from '../town/js/friends.js';
import {TALK_LEVELS,ANSWER} from '../town/js/english.js';
import {FOLLOW} from '../town/js/replies-reactions.js';
import {TEXTS,ELSEWHERE,plan,fill,invite,setDates} from '../town/js/life.js';
import {NEW_LINES,HER_LINES} from '../town/js/carry.js';
import {MISSIONS} from '../town/js/data.js';
import {THANKS} from '../town/js/highstreet.js';
import {VISIT} from '../town/js/house.js';
import {SCENES,together} from '../town/js/together.js';
import {spoken,herWords} from '../town/js/voice.js';
import {lineKey} from '../js/voice-key.js';
setDates(together);const out=new Map(),add=(n,t)=>{if(VOICE[n]&&typeof t==='string'&&/[a-z]/i.test(t)&&!/\{\w\}/.test(t))out.set(n+'|'+t,[n,t]);};
for(const n in VOICE){const V=VOICE[n];
 for(const k of ['hi','warm'])for(const l of V[k])add(n,l[0]);for(const k of ['pj','follow','bye','gift','meh','nope'])add(n,V[k]?.[0]);for(const k in V.at)add(n,V.at[k][0]);
 for(const k of ['sit','wave','dance','sad','laugh','angry','love','wow'])add(n,V[k]);
 for(const t of [...V.talks,...TALKS.filter(t=>t.n===n)]){add(n,t.t);for(const c of t.choices)add(n,c.r);}
 for(const t of TALK_LEVELS[n]||[]){add(n,t.h);add(n,t.e[0]);for(const c of t.e.slice(1))add(n,c[1]);}
 for(const k in ANSWER[n])for(const l of ANSWER[n][k])add(n,l[0]);for(const c of FOLLOW[n])for(const g in c)add(n,c[g][0]);add(n,THANKS[n]?.[0]);add(n,VISIT[n]?.[0]);
 const T=TEXTS[n];for(const k of ['yes','no','late','come'])add(n,T[k][0]);for(const c of T.chat){add(n,c[0][0]);for(const [,r] of c.slice(1))add(n,r[0]);}
 for(let m=30;m<42*1440;m+=60)for(const k of ['here','busy','inv'])if(plan(n,m).place!=='bed'){add(n,fill(T[k],n,m)[0]);if(k==='inv')add(n,invite(n,m)[0]);} // both wordings of an invitation: an older message may still be on her phone
 for(const l of NEW_LINES[n])add(n,l[0]);add(n,ELSEWHERE[n]?.yes?.[1][0]);
 for(const t of ['I’d like that. Pick a day.','Thank you for saying so. It’s all right.','Er… right next to you?','Wise. Very wise.','So, what did you think?','Again. Let’s go again.'])add(n,t);}
for(const k in MISSIONS){const d=MISSIONS[k];add(d.who,d.ask?.[0]);add(d.to||d.who,d.end?.[0]);if(!d.to||k==='book')add(d.who,d.end?.[0]);if(d.no)add(d.who,d.no[0]);if(d.q)add(d.who,d.q[0]);}
for(const s of SCENES){for(const l of s.lines)add(l[0],l[1]);for(const x of s.sides)add(x[3],x[4]);}
export const LINES=[...out.values()].map(([n,t])=>[n,t,spoken(t),lineKey(t)]);
// What Chloe answers. Her file is named by the words on the button, without the price in it. OFTEN is heard every day; the rest is said to people in shops and at the station.
const mine=new Map(),say=t=>{const w=herWords(t);mine.set(lineKey(w),['Chloe',w,spoken(w),lineKey(w)]);};
const OFTEN=['What’s new?','Fancy hanging out?','I’ll go on alone from here.','Just saying hi. Bye!','You look like you need something.','Need any more help?','I’m on it.','Not right now, sorry.','Any time!','This is for you.','Do you remember…?','Who have you seen lately?','Where are you?','Can you come and find me?','On my way!','Sorry, I can’t make it today.','Sorry, I only just saw this!','Me too. Let’s do it again.','You remember everything!','Thank you for being there.','I’m sorry. I should have told you.','Can we try again soon?','That sounds fun.','It had me on the edge of my seat.','It was sweet, if a little short.','I may have cried. Don’t tell anyone.'];
const SHOPS=['Yes, I’d like to open a savings account, please.','What does an account do?','Not today, thank you.','Yes, please.','I’ll think about it.','I want to pay money in.','I want to take money out.','How much interest do I get?','Nothing, thanks.','How does it work?','Not for me, thanks.','Yes, please. I’ll pay it off every time.','I’d rather not owe anyone.','Oh! I’ll go and buy one.','Towards the back, please.','Near the front, please.','Could I try some things on?','I’m just browsing, thanks.','Ready!','Maybe later.','Here you are.','Just carry-on.','One bag to check, please.','Window, please.','Aisle, please.','Oh, right. Thanks.','Just a small bottle of water. I’ll drink it now.','No, nothing like that.','Only my sense of adventure.','Yes, take me home.','Not yet!','Something with a mystery, please.','Is there anywhere quiet to sit?','I’m only sheltering from the rain.','Put it on, please.','Yes, I’m ready.','What else do you teach?','I’m just saying hello.','No, thanks. I’ve brought my own.','Hang on, I’ve forgotten something.','What’s good today?','What do I need for a soup?','Do you ever close?','No. Could I see the doctor today, please?','I’m fine, thanks. Just looking around.','That’s why I don’t feel well.','Thank you, doctor.','To Gull Bay, please.','Nowhere just yet, thanks.','A return, please.','A single, please.','Of course. Sorry!','Thank you!','I’ll stay a little longer.','It’s a deal.','I’ll hang on to them.'];
for(const n in VOICE){for(const t of [...VOICE[n].talks,...TALKS.filter(t=>t.n===n)])for(const c of t.choices)say(c.t);for(const t of TALK_LEVELS[n]||[])for(const c of t.e.slice(1))say(c[0]);for(const c of TEXTS[n].chat)for(const [m] of c.slice(1))say(m[0]);}
for(const k in MISSIONS)for(const c of MISSIONS[k].clues||[])say(c[0]);for(const s of SCENES)for(const x of s.sides)say(x[0]);
for(const t of [...OFTEN,...SHOPS,...HER_LINES])say(t);
export const HERS=[...mine.values()];
if(process.argv[1]===new URL(import.meta.url).pathname){if(process.argv[2]==='--json')console.log(JSON.stringify(LINES));else if(process.argv[2]==='--chloe')console.log(JSON.stringify(HERS));else{const c={};for(const [n] of LINES)c[n]=(c[n]||0)+1;console.log(LINES.length,c,LINES.reduce((a,l)=>a+l[2].length,0)+' letters');}}
