import assert from 'node:assert/strict';
import {VARIANT_ITEMS,FAMILY_LABELS,familyReviewPlan,selectPart5} from '../js/toeic-variants.js';
import {P5,reviewPlan,makePractice,gradePractice,advancePractice} from '../js/skill-lab.js';
const DAY=86400000,t=Date.parse('2026-12-17T00:00:00Z');
assert.equal(VARIANT_ITEMS.length,36);assert.equal(Object.keys(FAMILY_LABELS).length,9);assert.equal(P5.length,60);assert.equal(new Set(P5.map(q=>q.id)).size,60);
for(const q of P5){assert.equal(q.options.length,4);assert(q.answer>=0&&q.answer<4);}
const record=(id,questionId,correct,offset,hint=false)=>({id,questionId,correct,mode:'part5',at:new Date(t+offset*DAY).toISOString(),hint});
const rows={a:record('a','p5-01',false,0),b:record('b','p5v-adverb-1',true,0.5),c:record('c','p5-01',true,1),d:record('d','p5v-adverb-1',true,1.1,true)};
let p=familyReviewPlan(rows,t+2*DAY).get('adverb');assert.equal(p.stage,0);assert.equal(p.status,'due');
const selected=selectPart5(P5,rows,reviewPlan(rows,'part5',t+2*DAY),x=>[...x],t+2*DAY);assert.equal(selected.length,10);assert.equal(new Set(selected.map(q=>q.id)).size,10);assert(selected[0].id.startsWith('p5v-adverb-'));assert.notEqual(selected[0].id,'p5v-adverb-1');
rows.e=record('e','p5v-adverb-2',true,2);rows.f=record('f','p5v-adverb-3',true,5);rows.g=record('g','p5v-adverb-4',true,12);
p=familyReviewPlan(rows,t+12*DAY).get('adverb');assert.equal(p.status,'verified');assert.equal(p.stage,3);
rows.h=record('h','p5v-adverb-2',false,13);p=familyReviewPlan(rows,t+13*DAY).get('adverb');assert.equal(p.stage,0);assert.equal(p.status,'waiting');
const session=makePractice('part5',{},{});session.questionStarted=t;const first=gradePractice(session,session.items[0].answer,t+15000);assert.equal(first.seconds,15);assert(advancePractice(session,t+30000));assert.equal(session.questionStarted,t+30000);
console.log('TOEIC variant bank, stable IDs, 1/3/7-day transfer, distinct questions, hints, resets and timing: PASS');
