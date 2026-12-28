// The bank's sums: nothing appears or disappears, late payers are charged once, and a reload cannot change the market.
import assert from 'node:assert/strict';
import * as B from '../town/js/bank.js';
let cash=500;const purse={take:n=>{if(n>cash)return false;cash-=n;return true;},give:n=>{cash+=n;}},said=[],tell=(en,zh)=>{assert(en&&zh);said.push(en);};
const b=B.fresh();assert.deepEqual(B.fresh(),B.fresh());for(const k in B.FIRMS)assert(b.px[k].length>=30&&b.px[k].every(p=>Number.isInteger(p)&&p>0),k);
assert.equal(B.advance(b,100,purse,tell),0,'the first look at the calendar costs nothing');b.open=true;
// savings
assert(B.payIn(b,300,purse));assert.equal(cash,200);assert.equal(b.pot,30000);for(const n of [0,-5,1.5,NaN,9999])assert(!B.payIn(b,n,purse));assert(!B.takeOut(b,301,purse));assert(!B.takeOut(b,-1,purse));
{const n0=b.n,p=b.pot;B.advance(b,107,purse,tell);assert.equal(b.n,n0+7);assert.equal(b.pot,p+300,'one per cent, once a week');}
assert.equal(B.advance(b,50,purse,tell),0);assert.equal(b.day,50);assert(B.advance(b,5000,purse,tell)<=31,'a jump in the calendar is not a fortune');
// shares
{const all=()=>b.pot+B.worth(b),before=all();assert(B.buy(b,'page',10));assert.equal(all(),before);assert(!B.buy(b,'page',99999));assert(!B.buy(b,'moon',1));assert(!B.sell(b,'page',11));const r=B.sell(b,'page',4);assert.equal(r.gain,0);assert.equal(b.own.page,6);assert.equal(all(),before);B.sell(b,'page',6);assert.equal(b.own.page,undefined);assert.equal(b.cost.page,undefined);assert.equal(all(),before);}
// candles: every day opens at the last close, stays between its low and its high, and looks the same however late it is read
{const m=B.fresh();m.day=0;for(const k in B.FIRMS){const l=B.candles(m,k);assert.equal(l.length,30);l.forEach((d,i)=>{assert(d.l<=Math.min(d.o,d.c)&&d.h>=Math.max(d.o,d.c)&&d.l>0,k);if(i)assert.equal(d.o,l[i-1].c);});assert.equal(l.at(-1).c,B.price(m,k));}const was=B.candles(m,'page').slice(1);B.advance(m,1,purse,tell);assert.deepEqual(B.candles(m,'page').slice(0,-1),was);}
// the card
const day=(n=1)=>B.advance(b,b.day+n,purse,tell);
assert(!B.charge(b,5,'a','b'),'no card yet');B.openCard(b);const c=b.card;assert(B.charge(b,60,'Coat','外套'));assert(!B.charge(b,41,'x','x'));assert(!B.charge(b,-5,'x','x'));assert.equal(B.room(c),40);
day(14);assert.equal(c.bill,60);assert.equal(c.min,6);assert.equal(c.lines.length,0);assert.equal(c.last.length,1);let was=cash;assert.equal(B.repay(b,60,purse),60);assert.equal(cash,was-60);assert.equal(c.owed,0);day(7);assert.equal(c.owed,0,'paid in full: no interest');assert.equal(c.good,1);
B.charge(b,50,'Shoes','鞋子');day(7);assert.equal(c.bill,50);B.repay(b,10,purse);day(7);assert.equal(c.owed,41,'part paid: 3% of what was left, and no fee');assert.equal(c.stop,0);assert.equal(c.good,0);
day(7);assert.equal(c.bill,41);day(7);assert.equal(c.owed,45,'missed: £1 interest and a £3 fee');assert(c.stop>0);assert.equal(B.room(c),0);assert(!B.charge(b,1,'x','x'));B.repay(b,c.stop,purse);assert.equal(c.stop,0);assert(B.room(c)>0);
B.repay(b,99,purse);assert.equal(c.owed,0);c.auto=true;c.good=0;c.limit=B.RULES.limit;cash=500;
for(let i=0;i<3;i++){while(c.bill||c.t<c.next-3)day();B.charge(b,10,'Tea','茶');while(!c.bill)day();while(c.bill)day();assert.equal(c.owed,0,'Direct Debit cleared it');}assert.equal(cash,470);assert.equal(c.limit,B.RULES.raise,'three good months raise the limit');
B.charge(b,20,'Tea','茶');while(!c.bill)day();cash=0;while(c.bill)day();assert(c.stop>0,'an empty purse cannot pay');assert.equal(cash,0);
// away in real time: the card waits, the savings do not
{const t=c.t,n=b.n;B.advance(b,b.day+20,purse,tell,true);assert.equal(c.t,t+1);assert.equal(b.n,n+20);}
// saves
assert.deepEqual(B.tidy(JSON.parse(JSON.stringify(b))),b);for(const bad of [null,5,[],{n:-1},{...b,pot:-5},{...b,px:{}},{...b,px:{...b.px,page:['x']}}])assert.equal(B.tidy(bad).pot,0);assert.equal(B.tidy({...b,own:{page:-4,moon:3}}).own.page,undefined);
{let lo=9,hi=0;const m=B.fresh();m.day=0;for(let d=1;d<900;d++){B.advance(m,d,purse,tell);for(const k in B.FIRMS){const q=B.price(m,k)/B.FIRMS[k][4];lo=Math.min(lo,q);hi=Math.max(hi,q);}}assert(lo>.4&&hi<2.5,`prices stay sensible: ${lo} ${hi}`);assert(m.px.page.length<=60&&m.log.length<=60);}
for(const n of B.NEWS)assert(n.length===6&&n.slice(2).every(Boolean)&&(n[0]===null||B.FIRMS[n[0]]));assert.equal(new Set(B.TERMS.map(t=>t[0])).size,B.TERMS.length);for(const w in B.SAY)for(const l in B.SAY[w])assert.deepEqual(B.SAY[w][l].map(x=>x[2]),[1,0,-1]);
assert(said.length>4);console.log('Bank: savings, card, shares and '+B.NEWS.length+' headlines passed.');
