// What friends say on the phone is what they go on about when she finds them: every friend, every place they can invite her to.
import assert from 'node:assert/strict';
import {TEXTS,NAMES10,INDOOR,plan,fill,invite,yesAt,arriving,otherChat,hour,setDates} from '../town/js/life.js';
import {together} from '../town/js/together.js';
import {VOICE} from '../town/js/voices.js';
import {MEET,AFTER,NEW_LINES,HER_LINES,atLine,greetings,reason,upNext,newestFirst} from '../town/js/carry.js';
setDates(together);
const ok=l=>assert(l?.length===2&&/[a-z]/i.test(l[0])&&/[\u4e00-\u9fff]/.test(l[1])&&!/undefined|[{}|]/.test(l.join('')),JSON.stringify(l));
const talk=(t,k)=>{ok([t.t,t.z]);assert.equal(t.choices.length,2,k);for(const c of t.choices){ok([c.t,c.z]);ok([c.r,c.rz]);}};
for(const n of NAMES10){for(const k of ['yes','drop','no'])ok(MEET[n][k]);talk(MEET[n].talk,n);assert.equal(AFTER[n].length,TEXTS[n].chat.length,n);AFTER[n].forEach(t=>talk(t,n));NEW_LINES[n].forEach(ok);
 for(const p of MEET[n].only||[])assert(INDOOR.includes(p),p);assert(greetings([['Tide’s out!',''],['Hi','']],'cinema').every(l=>l[0]==='Hi'));}
assert.equal(new Set(HER_LINES).size,HER_LINES.length);
// Everywhere a friend can invite her has a line about that place, in eight weeks of hours, and an invitation never says what is untrue there.
const places={};let invites=0;for(let h=0;h<24*56;h++){const a=arriving(h);if(!a)continue;if(a.ask==='chat'){if(a.n==='Luke'&&a.c===1)assert(hour(a.at)>=15&&hour(a.at)<19,'a sunset at '+hour(a.at));continue;}invites++;(places[a.n]??=new Set()).add(a.place);
 if(a.place==='market')assert(!/ordered too much/.test(a.en));if(['food','market','airport'].includes(a.place))assert(!/blissfully quiet/.test(a.en),a.en);if(!['cafe','food'].includes(a.place))assert(!/second cup/.test(yesAt(a.n,a.place)[0]));}
assert(invites>40);for(const n of NAMES10)for(let m=30;m<60*1440;m+=60){const p=plan(n,m).place;if(INDOOR.includes(p)&&p!=='school')ok(atLine(n,p));}
assert.equal(otherChat('Luke',0,12*60),0);assert.equal(otherChat('Luke',0,16*60),1);assert.equal(otherChat('Harry',0,600),1);
// Why she is there.
const inv=x=>[{en:'x',ask:'inv',place:'cinema',until:23,mode:'story',t:1200,...x}],at=20.5*60;
assert.equal(reason(inv(),'cinema','story',at).how,'drop');assert.equal(reason(inv({done:true}),'cinema','story',at).how,'yes');assert.equal(reason(inv({done:true,no:true}),'cinema','story',at).how,'no');
for(const [p,mode,t] of [['cafe','story',at],['cinema','real',at],['cinema','story',23*60]])assert.equal(reason(inv(),p,mode,t),null);
assert.equal(reason([{en:'x',here:true,place:'cinema',until:23,mode:'story'}],'cinema','story',at).how,'drop');
// Then the conversation goes: the invitation, the question she never answered, what has happened since, and only then something new.
for(const n of NAMES10){const p=MEET[n].only?.[0]||'cafe',chat=TEXTS[n].chat[1],box=[{en:chat[0][0],ask:'chat',c:1,mode:'story',t:600},{...inv()[0],place:p}];let t=upNext(n,box,p,'story',at);assert.equal(t.t,MEET[n].talk.t);t.close();
 t=upNext(n,box,p,'story',at);assert.equal(t.t,chat[0][0],n);assert.deepEqual(t.choices.map(c=>[c.t,c.r]),chat.slice(1).map(c=>[c[0][0],c[1][0]]));t.close();
 assert.equal(upNext(n,box,p,'story',at+30),null,'not the news a moment later');t=upNext(n,box,p,'story',at+130);assert.equal(t.t,AFTER[n][1].t);t.close();assert.equal(upNext(n,box,p,'story',at+130),null);
 const answered=[{en:chat[0][0],ask:'chat',c:1,mode:'story',t:600},{me:true,en:'Ha!',t:601},{en:'…',t:602}];assert.equal(upNext(n,answered,null,'story',700).t,AFTER[n][1].t);assert.equal(upNext(n,answered,null,'story',700+5*1440),null,'old news');assert.equal(upNext(n,[],null,'story',700),null);}
// The list: newest first, whatever has been read, and messages from before there were running numbers keep their order by date.
const boxes={A:[{at:'Mon 2 Nov 08:10',en:'a'}],B:[{at:'Tue 3 Nov 07:00',en:'b',read:true}],C:[],D:[{at:'Mon 2 Nov 09:00',en:'d'},{at:'Mon 2 Nov 08:00',en:'e',i:4}],E:[{i:9,en:'f',me:true}]};
assert.deepEqual(newestFirst(['C','A','B','D','E'],k=>boxes[k]),['E','D','B','A','C']);
console.log(`Phone and face to face: ${NAMES10.length} friends, ${Object.values(NEW_LINES).flat().length} lines, ${invites} invitations passed.`);
