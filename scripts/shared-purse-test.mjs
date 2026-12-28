// One purse for both islands: nothing is lost or counted twice when the first map's save joins, and every change is in the book.
import assert from 'node:assert/strict';
const mem=new Map();globalThis.localStorage={getItem:k=>mem.has(k)?mem.get(k):null,setItem:(k,v)=>{if(full===k)throw Error('full');mem.set(k,String(v));},removeItem:k=>mem.delete(k)};let full='';
const {seen,handBack,join,book,readTown,firstPlayed,KEEP,topUp,asGiven,PURSE,STOCK}=await import('../town/js/shared.js');
const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v)),town=()=>JSON.parse(localStorage.getItem('ecu_town_v1')),first=s=>put('ecu_studio_v1',{'island:life:v1':s,'other':{kept:1}}),fresh=()=>({money:60,need:{},bond:{Draco:4},inbox:{}});
// No walking island yet: the first map keeps its own.
first({cash:90});assert.equal(seen({cash:90}),null);assert.equal(typeof handBack({cash:80}),'function');
// Played before: £60 + £250, and the points add up. Showing it writes nothing.
const old={cash:250,relations:{Draco:3,Rowan:2},journal:[{text:'買東西'}]};first(old);put('ecu_town_v1',fresh());
assert.deepEqual(seen(old),{cash:310,relations:{Draco:7}});assert.equal(town().money,60);
const s={...structuredClone(old),cash:270,relations:{Draco:8,Rowan:2},journal:[...old.journal,{text:'完成工作'}]};handBack(s);
let t=town();assert.equal(t.money,270);assert.equal(t.bond.Draco,8);assert.equal(t.bond.Rowan,undefined);assert.deepEqual(s.ownWallet,{cash:250,relations:{Draco:3,Rowan:2}});
assert.deepEqual(t.ledger.map(x=>[x.n,x.b]),[[60,60],[250,310],[-40,270]]);assert.equal(t.ledger[2].zh,'完成工作');first(s);
// Again: only the change counts, and a change without a diary line does not borrow the last one.
const s2={...structuredClone(s),cash:280};handBack(s2);t=town();assert.equal(t.money,280);assert.equal(t.ledger.at(-1).zh,'原本的英語島');first(s2);assert.equal(join(t,s2),null);
// An older backup of the walking island comes back: the first map's money is what it was before joining, not the shared sum.
put('ecu_town_v1',fresh());assert.equal(seen(s2).cash,310);const s3={...structuredClone(s2),cash:310,relations:{Draco:7}};handBack(s3);assert.equal(town().money,310);
// A first map nobody has played adds nothing, now or later.
assert(!firstPlayed({cash:180,relations:{},journal:[]}));put('ecu_town_v1',fresh());first({cash:180});assert.equal(seen({cash:180}).cash,60);const s4={cash:75,relations:{Draco:4},journal:[]};handBack(s4);assert.equal(town().money,75);assert.deepEqual(s4.ownWallet,{cash:0,relations:{}});first(s4);put('ecu_town_v1',fresh());assert.equal(seen(s4).cash,60);
// No room to save: refused, and nothing half done.
const was=localStorage.getItem('ecu_town_v1');full='ecu_town_v1';assert.equal(handBack({...s4,cash:1}),false);full='';assert.equal(localStorage.getItem('ecu_town_v1'),was);
// It can be taken back when the other half fails.
const undo=handBack({...structuredClone(s4),cash:50,relations:{Draco:4}});assert.equal(town().money,50);undo();assert.equal(localStorage.getItem('ecu_town_v1'),was);
// The purse never goes below nothing, and the book stays short with every balance right.
const b={money:5};book(b,-9,'a','a');assert.equal(b.money,0);for(let i=0;i<KEEP+50;i++)book(b,i%2?-1:3,'x','x');assert.equal(b.ledger.length,KEEP);b.ledger.forEach((x,i)=>i&&assert.equal(x.b,b.ledger[i-1].b+x.n));assert.equal(b.ledger.at(-1).b,b.money);
assert.equal(readTown({getItem:()=>'{broken'}),null);
// The start went up from £60 to £15,000: an older save gets the difference once, and keeps its money, its book and its food.
{const o={money:137,need:{food:3},ledger:[{d:1,n:60,b:60,open:true},{d:2,n:77,b:137}],larder:{leeks:2}};assert.equal(topUp(o),14940);assert.equal(o.money,15077);assert.equal(o.ledger.length,3);assert.equal(o.ledger[1].b,137);assert.equal(o.ledger[2].b,15077);assert(o.ledger[2].moved,'not counted as earnings');assert.deepEqual(o.larder,{leeks:2});assert(Object.values(o.need).every(v=>v===100));assert.equal(topUp(o),0);assert.equal(o.money,15077);
 const e={money:60,need:{}};topUp(e);assert.equal(e.money,PURSE);assert.deepEqual(e.larder,STOCK);assert(asGiven(e));}
// The real first map, through its own actions.
const {islandAction,islandState}=await import('../js/island.js');
put('ecu_town_v1',fresh());first({cash:400,relations:{Draco:1},journal:[{text:'a'}],place:'market',zone:'manual',day:1,minute:600});assert.equal(islandState().cash,460);
assert(islandAction('buy','cat').ok);const left=islandState().cash;assert.equal(left,400);assert.match(town().ledger.at(-1).zh,/睡覺橘白小貓/);assert.equal(town().money,left);assert.equal(JSON.parse(localStorage.getItem('ecu_studio_v1')).other.kept,1);
assert(islandAction('restart-day1').ok);assert.equal(islandState().cash,left);assert.equal(town().money,left);assert(islandAction('restore-run').ok);assert.equal(islandState().cash,left);
console.log('Shared purse: joining, book, older backups, refusals and the first map passed.');
