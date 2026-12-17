import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const code=await readFile(new URL('../js/journey.js',import.meta.url),'utf8');
const {dailyStudyEvidence,scheduledSpeaking,dualTasks,dayKey}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const now=new Date('2026-12-17T10:00:00+08:00'),past='2026-12-15T02:00:00Z',at=now.toISOString();
const store={getMasterVocabulary:()=>[{state:{seen:true,seenAt:at,lastReviewedAt:at}},{state:{seen:true,seenAt:past,lastReviewedAt:at}},{state:{seen:false}}],getProgress:()=>({settings:{dailyNewWordGoal:20}}),getDueWords:()=>[{}]};
const history={a:{questionId:'p5-1',mode:'part5',correct:false,at:new Date(now-1000).toISOString()},b:{questionId:'p5-1',mode:'part5',correct:true,at},c:{questionId:'p7-1',mode:'part7',correct:false,at},d:{questionId:'p5-old',mode:'part5',correct:true,at:past}};
const r=dailyStudyEvidence(store,history,now);
assert.equal(r.words.learned,1);assert.equal(r.reviewed,1);assert.deepEqual(r.part5,{distinct:1,correct:1,attempts:2});assert.deepEqual(r.part7,{distinct:1,correct:0,attempts:1});
assert.deepEqual(dualTasks(store,30).map(t=>t.id),['dual:vocab','dual:p5','dual:p7']);
assert.deepEqual(['2026-12-14','2026-12-16','2026-12-19'].map(x=>scheduledSpeaking(new Date(x+'T08:00:00+08:00')).part),[1,2,3]);
console.log('Daily evidence, distinct attempts, dual task routing and IELTS schedule: PASS');

// Taiwan midnight is independent of the CI machine or device time zone.
assert.equal(dayKey(new Date('2026-12-16T16:00:00Z')),'2026-12-17');
assert.equal(dayKey(new Date('2026-12-16T15:59:59Z')),'2026-12-16');
const log={
 'thread-stats:today:one':{day:'2026-12-17',seconds:90,lookups:2},
 'thread-stats:today:two':{day:'2026-12-17',seconds:30,lookups:1},
 'thread-stats:old':{day:'2026-12-16',seconds:800,lookups:10},
 'unknown:2026-12-17':{completed:true},
 'npc-knowledge:a':{shared:true,text:'Explicitly shared',due:past,history:[{at},{at:past}]},
 'npc-knowledge:b':{shared:true,revoked:true,text:'Withdrawn',due:past,history:[{at}]},
 'knowledge-card:a':{due:past},'knowledge-card:b':{due:past,deleted:true}
};
const extended={...store,getProgress:()=>({settings:{dailyNewWordGoal:20},attempts:[{timestamp:at,correct:true},{timestamp:past,correct:false}]})};
const x=dailyStudyEvidence(extended,history,now,log);
assert.deepEqual(x.evidence,{readingSeconds:120,lookups:3,unknown:1,npcDiscussions:1,npcDue:1,cardsDue:1});
assert.deepEqual(x.practice,{attempts:3,correct:1});
assert.deepEqual(x.curriculum,{attempts:1,correct:1});
console.log('Taipei day boundary, reading aggregation, revoked memory exclusion and independent practice counts: PASS');
