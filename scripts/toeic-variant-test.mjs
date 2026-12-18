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


import {READING_SETS,readingReviewPlan,renderSkillLab,readingStats} from '../js/skill-lab.js';
const readingItems=READING_SETS.flatMap(s=>s.items);
assert.equal(readingItems.length,31);
assert.equal(new Set(readingItems.map(q=>q.id)).size,31);
for(const set of READING_SETS)for(const q of set.items){
 assert(q.family&&q.paraphrase&&q.evidence.length);
 assert.equal(q.distractors.length,q.options.length);
 for(const [i,quote] of q.evidence)assert(set.docs[i][1].includes(quote),q.id+' evidence mismatch');
}
const rd=(id,questionId,correct,day,hint=false)=>({id,questionId,correct,mode:'part7',at:new Date(t+day*DAY).toISOString(),hint});
const readingRows={a:rd('a','p7-01',false,0),b:rd('b','p7-13',true,0.5),c:rd('c','p7-02',true,1),d:rd('d','p7-13',true,1,true)};
assert.equal(readingReviewPlan(readingRows,t+DAY).get('update').stage,0);
readingRows.e=rd('e','p7-13',true,2);
assert.equal(readingReviewPlan(readingRows,t+2*DAY).get('update').stage,1);
readingRows.f=rd('f','p7-07',true,5);
readingRows.g=rd('g','p7-11',true,12);
assert.equal(readingReviewPlan(readingRows,t+12*DAY).get('update').status,'verified');
readingRows.h=rd('h','p7-11',false,13);
assert.equal(readingReviewPlan(readingRows,t+13*DAY).get('update').stage,0);
console.log('Part 7 evidence and cross-passage review assertions passed');

for(const family of ['update','detail','quantity','time'])assert(READING_SETS.filter(s=>s.items.some(q=>q.family===family)).length>=4,family+' needs four independent passages');

const stats=readingStats([{...rd('a','p7-01',true,0),seconds:40},{...rd('b','p7-13',false,1),seconds:60},rd('c','p7-07',true,2),{...rd('d','p7-30',true,2),seconds:20}]);
assert.equal(stats.find(x=>x.id==='update').count,3);
assert.equal(stats.find(x=>x.id==='update').correct,2);
assert.equal(stats.find(x=>x.id==='update').average,50);
assert.equal(stats.find(x=>x.id==='update').timed,2);
assert.equal(stats.find(x=>x.id==='quantity').average,null);
assert.equal(READING_SETS.filter(s=>s.docs.length===3).length,3);
const readingSession=makePractice('part7',{},{});readingSession.questionStarted=t;
assert.equal(gradePractice(readingSession,readingSession.items[0].answer,t+22000).seconds,22);
assert.equal(readingSession.target,readingSession.items.length*80);
console.log('Part 7 triple passage coverage and timing statistics: PASS');

import {IELTS_READING,IELTS_LISTEN} from '../js/exam-packs.js';
import {classifyListeningAnswer} from '../js/skill-lab.js';
assert.equal(IELTS_READING.length,11);assert.equal(IELTS_LISTEN.length,10);
for(const q of IELTS_READING){assert(q.paraphrase);for(const [i,v] of q.evidence)assert(q.docs[i][1].includes(v),q.id);}
for(const q of IELTS_LISTEN){assert(q.transcript.includes(q.evidence),q.id);assert(q.paraphrase&&q.accept.length);}
assert.equal(classifyListeningAnswer(IELTS_LISTEN[8],'Benett',false),'spelling-word-review');
assert.equal(classifyListeningAnswer(IELTS_LISTEN[6],'58',false),'number-time-review');
assert.equal(classifyListeningAnswer(IELTS_LISTEN[5],'the reception',false),'word-limit-review');
const listeningSession=makePractice('ieltsListening',{},{});listeningSession.questionStarted=t;
const listeningRecord=gradePractice(listeningSession,listeningSession.items[0].expected,t+10000);
assert(listeningRecord.correct);assert.equal(listeningRecord.reviewCategory,'correct');assert.equal(listeningRecord.seconds,10);
console.log('IELTS evidence, listening answer categories and timing: PASS');

import {OUTPUTS,writingSpec,writingElapsed,WRITING_CHECKS,saveStudio,studioLog} from '../js/studios.js';
const writing=OUTPUTS.filter(p=>p.view==='ielts'&&p.kind==='writing');
assert.equal(writing.length,6);assert.equal(new Set(writing.map(p=>p.id)).size,6);
assert.equal(writing.filter(p=>writingSpec(p.id).task===1).length,3);
assert.equal(writing.filter(p=>writingSpec(p.id).task===2).length,3);
assert.deepEqual(writingSpec('iw1'),{task:1,minimum:150,targetSeconds:1200});
assert.deepEqual(writingSpec('iw2'),{task:2,minimum:250,targetSeconds:2400});
assert.equal(writingSpec('is1'),null);assert.equal(WRITING_CHECKS.length,4);
assert.equal(writingElapsed({writingStartedAt:1000},15000),14);
assert.equal(writingElapsed({writingStartedAt:0,writingSeconds:42}),42);
const writingMemory=new Map();const writingStorage={getItem:k=>writingMemory.get(k)??null,setItem:(k,v)=>writingMemory.set(k,v)};
assert(saveStudio('output:iw1',{text:'My draft'},writingStorage));
assert(saveStudio('output:iw1',{writingChecks:[0,2],writingSeconds:60},writingStorage));
assert.equal(studioLog(writingStorage)['output:iw1'].text,'My draft');
assert.deepEqual(studioLog(writingStorage)['output:iw1'].writingChecks,[0,2]);
console.log('IELTS writing bank, task limits, timing and draft preservation: PASS');

import {speakingSpec,speakingState,speakingTransition,SPEAKING_CHECKS} from '../js/studios.js';
const speaking=OUTPUTS.filter(p=>p.view==='ielts'&&p.kind==='speaking');
assert.equal(speaking.length,9);assert.equal(new Set(speaking.map(p=>p.id)).size,9);
for(const part of [1,2,3])assert.equal(speaking.filter(p=>speakingSpec(p.id).part===part).length,3);
assert.deepEqual(speakingSpec('is6'),{part:2,prep:60,target:120});assert.equal(speakingSpec('iw1'),null);assert.equal(SPEAKING_CHECKS.length,4);
const prep=speakingTransition('is6',{},'start',1000);assert.equal(prep.speakingPhase,'prep');assert.equal(speakingState(prep,61000).elapsed,60);
assert.equal(speakingTransition('is6',prep,'finish',61000),null);
const answer={...prep,...speakingTransition('is6',prep,'answer',61000)};assert.equal(answer.speakingPrepSeconds,60);
const completed={...answer,...speakingTransition('is6',answer,'finish',171000)};assert.equal(completed.speakingPhase,'done');assert.equal(speakingState(completed,300000).elapsed,110);
assert.equal(speakingTransition('is4',{},'start',1000).speakingPhase,'answer');
assert(saveStudio('output:is6',{text:'My cue card notes'},writingStorage));assert(saveStudio('output:is6',{...completed,speakingChecks:[0,3]},writingStorage));assert.equal(studioLog(writingStorage)['output:is6'].text,'My cue card notes');
console.log('IELTS speaking prompt coverage, phase transitions and note preservation: PASS');

import {FOCUS_TOPICS,focusTopicsForWords,focusPlan,startFocus,gradeFocus,advanceFocus,renderFocus} from '../js/focus-lab.js';
assert.equal(FOCUS_TOPICS.length,16);
assert.equal(new Set(FOCUS_TOPICS.flatMap(x=>x.qs.map(q=>q.id))).size,64);
for(const topic of FOCUS_TOPICS){assert.equal(topic.qs.length,4);for(const q of topic.qs){assert.equal(q.options.length,4);assert(q.options[q.answer]&&q.why);}}
for(const kind of ['vocab','grammar']){
 const h={},topic=FOCUS_TOPICS.find(x=>x.kind===kind),ids=topic.qs.map(q=>q.id);
 const rec=(qid,correct,at,hint=false)=>{const id='r'+Object.keys(h).length;h[id]={id,questionId:qid,mode:'focus-'+kind,skill:topic.id,correct,at:new Date(at).toISOString(),hint};};
 const p=at=>focusPlan(kind,h,at).get(topic.id);
 assert.equal(p(t).status,'new');
 const s=startFocus(kind,'daily',h,t);assert.equal(s.items.length,kind==='vocab'?10:6);
 assert(!renderFocus(kind,s,h,t).includes(s.items[0].why));
 assert.equal(gradeFocus(s,-1,t),null);
 const wrong=gradeFocus(s,(s.items[0].answer+1)%4,t);assert(!wrong.correct);assert.equal(gradeFocus(s,s.items[0].answer,t),null);
 assert(renderFocus(kind,s,h,t).includes(s.items[0].why));assert(advanceFocus(s));assert.equal(s.index,1);
 rec(ids[0],false,t);assert.equal(p(t).status,'waiting');assert.equal(p(t+DAY).status,'due');
 assert.equal(startFocus(kind,'due',h,t).items.length,0);
 assert.equal(startFocus(kind,'due',h,t+DAY).items[0].id,ids[1]);
 rec(ids[1],true,t+DAY-1);assert.equal(p(t+DAY).stage,0);
 rec(ids[0],true,t+DAY);assert.equal(p(t+DAY).stage,0);
 rec(ids[1],true,t+DAY,true);assert.equal(p(t+DAY).stage,0);
 rec(ids[1],true,t+DAY);assert.equal(p(t+DAY).stage,1);assert.equal(p(t+DAY).due,t+4*DAY);
 rec(ids[2],true,t+4*DAY);assert.equal(p(t+4*DAY).stage,2);assert.equal(p(t+4*DAY).due,t+11*DAY);
 rec(ids[3],true,t+11*DAY);assert.equal(p(t+11*DAY).status,'completed');
 rec(ids[3],false,t+12*DAY);assert.equal(p(t+12*DAY).status,'waiting');assert.equal(p(t+12*DAY).stage,0);
}
console.log('Vocabulary and grammar focus bank, answer locks, transfer scheduling and early-answer protection: PASS');

const sourceIds=focusTopicsForWords([{key:'DISCREPANCY'},{word:'address'},{key:'discrepancy'},{key:'unrelated'},{key:'addressing'}]);
assert.deepEqual(sourceIds,['discrepancy','address-polysemy']);
const sourceSession=startFocus('vocab','source',{},t,sourceIds);
assert.equal(sourceSession.items.length,2);
assert(sourceSession.items.every(q=>sourceIds.includes(q.topic)));
assert(renderFocus('vocab',sourceSession,{},t).includes('data-reading-return'));
assert.equal(startFocus('vocab','source',{},t,[]).items.length,0);
assert.equal(startFocus('grammar','source',{},t,sourceIds).items.length,0);
const sourceWrong=gradeFocus(sourceSession,(sourceSession.items[0].answer+1)%4,t);
assert.equal(focusPlan('vocab',{sourceWrong},t+DAY).get(sourceWrong.skill).status,'due');
assert.equal(startFocus('vocab','due',{sourceWrong},t+DAY).items[0].topic,sourceWrong.skill);
console.log('Reading vocabulary transfer, scoped topics, return control and shared review: PASS');
