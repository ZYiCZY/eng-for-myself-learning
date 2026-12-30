// The person's own shelves: what is written, what is refused, and what is left when two devices or a backup meet.
import assert from 'node:assert/strict';
import {addToShelf,createShelf,deleteShelf,joinShelves,ownShelf,ownShelves,removeFromShelf,renameShelf} from '../js/library-shelves.js';
import {shelfRows} from '../js/library-shelf.js';
import {merge} from '../js/sync-merge.mjs';
const KEY='ecu_studio_v1',mem=(start)=>{const m=new Map(start?[[KEY,start]]:[]);return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),log:()=>JSON.parse(m.get(KEY))};};
const a=mem(JSON.stringify({'resume:x:0':{paragraph:3},'book-meta:x':{kind:'book-meta',category:'study'}}));
const fav=createShelf('  我喜歡看的書 ',a);
assert.equal(ownShelf(fav,a.log()).name,'我喜歡看的書');
assert.throws(()=>createShelf('我喜歡看的書',a),/已經有/);assert.throws(()=>createShelf('   ',a),/名字/);assert.throws(()=>createShelf('x'.repeat(31),a),/最多/);
assert.equal(addToShelf(fav,[{id:'x',title:'X'},{id:'y',title:'Y'},{id:'__proto__',title:'no'}],a),2);
assert.equal(addToShelf(fav,[{id:'x',title:'X'}],a),0);
const second=createShelf('Bedtime',a);addToShelf(second,[{id:'x',title:'X'}],a);
const book=id=>({id,title:id.toUpperCase(),format:'txt',chapters:[{title:'1',text:'One.'}],currentChapter:0});
assert.deepEqual(shelfRows([book('x'),book('y'),book('z')],a.log(),{own:fav}).rows.map(r=>r.book.id),['x','y']);
assert.equal(shelfRows([book('x'),book('z')],a.log(),{own:'gone'}).rows.length,2,'a shelf deleted elsewhere hides nothing');
assert.equal(removeFromShelf(fav,['y','nope'],a),1);
renameShelf(second,'睡前',a);assert.throws(()=>renameShelf(second,'我喜歡看的書',a),/已經有/);renameShelf(second,'睡前',a);
const again=createShelf('Bedtime',a);assert.notEqual(again,second,'a new shelf never lands on a renamed one');
deleteShelf(second,a);assert.equal(ownShelf(second,a.log()),null);assert.throws(()=>addToShelf(second,[],a),/找不到/);
assert.deepEqual(a.log()['resume:x:0'],{paragraph:3});assert.equal(a.log()['book-meta:x'].category,'study');
const broken=mem('[1]');assert.throws(()=>createShelf('A',broken),/未變更/);assert.equal(broken.getItem(KEY),'[1]');

// Two devices, through the merge the account sync really uses.
const pack=s=>JSON.stringify({[KEY]:s.getItem(KEY)}),meet=(base,l,r)=>JSON.parse(JSON.parse(merge('ecu_more',base&&pack(base),pack(l),pack(r)))[KEY]);
const p=mem(),q=mem();const id=createShelf('我喜歡看的書',p);assert.equal(createShelf('我喜歡看的書',q),id);
addToShelf(id,[{id:'x',title:'X'}],p);addToShelf(id,[{id:'y',title:'Y'}],q);
const first=meet(null,p,q);assert.equal(ownShelves(first).length,1);assert.deepEqual(Object.keys(ownShelf(id,first).books).sort(),['x','y'],'made on both before they met: one shelf with both books');
const base=mem(JSON.stringify(first)),l=mem(JSON.stringify(first)),r=mem(JSON.stringify(first));
removeFromShelf(id,['x'],l);renameShelf(id,'最愛',l);addToShelf(id,[{id:'z',title:'Z'}],r);
const both=ownShelf(id,meet(base,l,r));assert.equal(both.name,'最愛');assert.deepEqual(Object.keys(both.books).sort(),['y','z']);
const gone=mem(JSON.stringify(first));deleteShelf(id,gone);assert.equal(ownShelves(meet(base,gone,mem(JSON.stringify(first)))).length,0,'a deleted shelf stays deleted');

const joined=joinShelves(p.log(),q.log());assert.deepEqual(joined['shelf:'+id].books,{x:'X',y:'Y'});assert.deepEqual(joinShelves(p.log(),p.log()),{});
console.log('Own shelves: naming, membership, two devices and backups: PASS');
