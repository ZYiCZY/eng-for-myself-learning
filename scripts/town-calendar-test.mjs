// Dates and time zones on the island: summer time, the date line, terms and birthdays.
import assert from 'node:assert/strict';
import * as K from '../town/js/calendar.js';
const at=(y,m,d,h=0,n=0)=>K.dayNo(y,m,d)*1440+h*60+n,T='Asia/Taipei',L='Europe/London',N='America/New_York';
assert.equal(K.convert(T,L,at(2026,7,1,12)),at(2026,7,1,5),'summer in London');assert.equal(K.convert(T,L,at(2026,12,1,12)),at(2026,12,1,4),'winter in London');
assert.equal(K.convert(T,N,at(2026,3,10,8)),at(2026,3,9,20),'New York changes its clocks before London');assert.equal(K.convert(L,N,at(2026,3,10,12)),at(2026,3,10,8));assert.equal(K.convert(L,N,at(2026,4,10,12)),at(2026,4,10,7));
assert.equal(K.convert(N,'Asia/Tokyo',at(2026,12,31,12)),at(2027,1,1,2),'the year changes on the way');
assert.equal(K.convert(L,'UTC',at(2026,3,29,1,30)),at(2026,3,29,1,30),'half past one does not exist that night, so the clock moves on');assert.equal(K.convert('UTC',L,at(2026,3,29,1)),at(2026,3,29,2));
for(const z of [T,L,N,'Asia/Tokyo','Europe/Paris'])for(let d=0;d<800;d+=7){const m=at(2026,1,1,13)+d*1440;assert.equal(K.convert('UTC',z,K.convert(z,'UTC',m)),m,z);}
assert.equal(K.iso(at(2028,2,29)),'2028-02-29');assert.equal(at(2026,11,2)/1440%7,0,'a Monday');
assert.equal(K.term(at(2026,12,18))[4],'Autumn term');assert(K.holiday(at(2026,12,23)));assert(K.holiday(at(2026,8,1)));assert(!K.holiday(at(2026,9,1)));
for(let d=K.dayNo(2026,1,1);d<K.dayNo(2030,1,1);d+=5){const m=K.schoolMonday(d*1440);assert.equal(m%7,0);assert(m>d-7);assert(!K.holiday(m*1440)&&!K.holiday((m+4)*1440));}
const c=K.coming(at(2026,12,23),{Ron:'01-02',Chloe:'12-23'},30).map(x=>K.iso(x.at)+' '+x.en);assert(c.includes('2026-12-23 My birthday'));assert(c.includes('2027-01-02 Ron’s birthday'));assert(c.includes('2027-01-06 Spring term begins'));assert(c.includes('2026-12-25 Christmas Day'));
assert.equal(K.coming(at(2027,2,28),{Ron:'02-29'},0).length,1,'a leap-day birthday is kept on the 28th');assert.equal(K.coming(at(2028,2,28),{Ron:'02-29'},0).length,0);
console.log('Calendar: zones, terms and birthdays passed');
