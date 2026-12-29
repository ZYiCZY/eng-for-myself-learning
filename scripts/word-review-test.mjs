// The calendar for words and the questions about them, without a browser.
import assert from 'node:assert/strict';
globalThis.localStorage={m:{},getItem(k){return this.m[k]??null;},setItem(k,v){this.m[k]=String(v);},removeItem(k){delete this.m[k];}};
const {createStore,PROGRESS_KEY,DAY_MS,SRS_INTERVALS_DAYS,isStarted,stepOf,stepForLevel}=await import('../js/store.js?v=20261229-words1');
const P=await import('../js/word-plan.js');
const {dailyWordStatus}=await import('../js/journey.js');
const {WORD_SCENES}=await import('../js/word-scenes.js');
const {LINES}=await import('./town-voice-lines.mjs');
const box=(m={})=>({m,getItem(k){return this.m[k]??null;},setItem(k,v){this.m[k]=String(v);}});
const t0=Date.parse('2026-12-29T12:00:00+08:00'),at=d=>t0+d*DAY_MS;
{ // each right answer on its day waits longer; early practice never moves the date; a miss starts again
 const s=createStore(box());let now=t0;const waits=[];
 s.gradeWord('legitimate',true,{introduce:true,now});waits.push(1);
 for(let i=1;i<9;i++){const st=s.getWordState('legitimate');assert.equal(s.gradeWord('legitimate',true,{now:st.dueAt-1000}).moved,false);assert.deepEqual(s.getWordState('legitimate'),st);now=st.dueAt;s.gradeWord('legitimate',true,{now});waits.push(Math.round((s.getWordState('legitimate').dueAt-now)/DAY_MS));}
 assert.deepEqual(waits,[1,3,7,16,30,60,120,120,120]);
 const top=s.getWordState('legitimate');assert.equal(top.level,3);assert.equal(top.delayedRecallPassed,8);
 s.gradeWord('legitimate',false,{now:now+5});const low=s.getWordState('legitimate');assert.deepEqual([low.step,low.level,low.dueAt],[0,0,now+5]);assert.equal(low.firstAt,top.firstAt);
 s.gradeWord('legitimate',true,{now:now+9});assert.equal(s.getWordState('legitimate').step,1);
}
{ // a hint keeps the same wait; a word that was never taught is not put on the calendar
 const s=createStore(box());s.gradeWord('verify',true,{introduce:true,now:t0});s.gradeWord('verify',true,{now:at(1)});assert.equal(s.getWordState('verify').step,2);
 s.gradeWord('verify',true,{hinted:true,now:at(4)});assert.equal(s.getWordState('verify').step,2);assert.equal(s.getWordState('verify').dueAt,at(7));
 assert.equal(s.gradeWord('clause',true,{now:t0}).moved,false);assert.equal(s.getWordState('clause').seen,false);
 s.gradeWord('clause',false,{now:t0});assert.equal(s.getWordState('clause').seen,true);assert.equal(isStarted(s.getWordState('clause')),false);assert.equal(s.getDueWords(at(1)).some(w=>w.key==='clause'),false);
}
{ // saves from before: levels keep their dates, 40 a day becomes 10, a number the learner chose stays
 const old=(goal,extra={})=>({schemaVersion:2,settings:{dailyNewWordGoal:goal,theme:'dark',...extra},wordStates:{evidence:{level:3,seen:true,seenAt:new Date(at(-7)).toISOString(),lastReviewedAt:new Date(at(-7)).toISOString(),dueAt:t0,reviewCount:4,delayedRecallTotal:1,delayedRecallPassed:1}},reading:{},attempts:[],novelWords:[],novelGrammar:[]});
 const s=createStore(box({[PROGRESS_KEY]:JSON.stringify(old(40))}));
 assert.equal(s.getProgress().settings.dailyNewWordGoal,10);assert.equal(s.getProgress().settings.theme,'dark');assert.equal(stepOf(s.getWordState('evidence')),3);assert.equal(s.getWordState('evidence').dueAt,t0);
 s.gradeWord('evidence',true,{now:t0});assert.equal(s.getWordState('evidence').dueAt,at(16));assert.equal(s.getWordState('evidence').reviewCount,5);
 assert.equal(createStore(box({[PROGRESS_KEY]:JSON.stringify(old(25))})).getProgress().settings.dailyNewWordGoal,25);
 assert.equal(createStore(box({[PROGRESS_KEY]:JSON.stringify(old(40,{wordPlan:2}))})).getProgress().settings.dailyNewWordGoal,40);
}
{ // self-ratings still work and never shorten a long wait that was earned
 const s=createStore(box());[0,1,2,3].forEach((l,i)=>{s.rateWord('alpha'+i,l,{now:t0});assert.equal(s.getWordState('alpha'+i).dueAt,at(SRS_INTERVALS_DAYS[l]));assert.equal(s.getWordState('alpha'+i).level,l);});
 s.rateWord('alpha3',3,{now:at(7)});assert.equal(s.getWordState('alpha3').dueAt,at(23));assert.equal(stepForLevel(s.getWordState('alpha3'),3,at(8)),4);
}
const store=createStore(box()),vocab=store.getMasterVocabulary();
{ // what to practise today
 const mk=(n,st)=>({word:'w'+n,key:'w'+n,zh:'字'+n,state:st}),on=d=>({seen:true,lastReviewedAt:'x',reviewCount:1,dueAt:at(d)});
 const many=Array.from({length:50},(_,i)=>mk(i,on(-i))),rest=[mk('a',{seen:true,dueAt:t0}),mk('b',{}),mk('c',{})];
 let p=P.planWords([...many,...rest],{now:t0});assert.equal(p.due.length,30);assert.equal(p.due[0].key,'w49');assert.equal(p.paused,true);assert.equal(p.fresh.length,0);
 p=P.planWords([...many,...rest],{now:t0,more:true,remaining:2});assert.equal(p.fresh[0].key,'wa','a word she saved comes first');assert.equal(p.fresh.length,2);
 const s=createStore(box());s.markWordSeen('verify',t0);assert.equal(dailyWordStatus(s,new Date(t0)).learned,0);s.gradeWord('verify',true,{introduce:true,now:t0});assert.equal(dailyWordStatus(s,new Date(t0)).learned,1);assert.equal(dailyWordStatus(s,new Date(t0)).remaining,9);
}
// Every built-in word can be asked in every way, and the answer is never given away or doubled.
const kinds={};
for(const w of vocab)for(const kind of ['mean','listen','cloze','fill','spell']){
 const q=P.askWord(w,vocab,kind);kinds[q.kind]=(kinds[q.kind]||0)+1;
 if(q.options){assert.equal(q.options.length,4,w.key);assert.equal(new Set(q.options).size,4,w.key);assert.equal(q.options[q.answer],q.kind==='cloze'?w.word:w.zh);}
 if(q.kind==='cloze'||q.kind==='fill'){assert.ok(q.scene.gap.includes(P.GAP),w.key);assert.ok(!P.wordPattern(w).test(q.scene.gap),w.key+': '+q.scene.gap);}
 if(P.typed(q)){assert.equal(P.checkTyped(q,w.word),'right',w.key);if(q.kind==='fill')assert.equal(P.checkTyped(q,q.scene.form.toUpperCase()+' '),'right');assert.equal(P.checkTyped(q,'zzzz'),'wrong');assert.equal(P.checkTyped(q,'  '),'empty');assert.ok(!P.hintFor(q).startsWith(w.word+'…')||w.word.length<3,w.key);}
}
assert.ok(kinds.cloze>=vocab.length*.97,'sentences with the word in them: '+kinds.cloze+' of '+vocab.length);
const q=P.askWord(vocab.find(w=>w.key==='legitimate'),vocab,'spell');
assert.deepEqual(['legitimate','legitimat','legitimtae','legitemate','ligitemate',''].map(x=>P.checkTyped(q,x)),['right','near','near','near','wrong','empty']);
{ // sentences: her own reading first, and only the part she has read
 const w=vocab.find(x=>x.key==='kettle'),book={id:'b',title:'A Book',currentChapter:1,chapters:[{text:'Nothing here.'},{text:'She put the kettle on and sat down to wait.\nThen the second kettle exploded without any warning.'},{text:'The last kettle was never found by anyone at all.'}]};
 assert.equal(P.sceneFor(w).from,'小島上的 Draco');
 const s=P.bookScenes([w],[book],()=>0);assert.equal(s.get('kettle').text,'She put the kettle on and sat down to wait.');assert.match(P.sceneFor(w,s).from,/A Book/);
 assert.equal(P.bookScenes([w],[book],()=>-1).size,0,'a page not reached yet is not shown');
 for(const [key,[who,text]] of Object.entries(WORD_SCENES)){const x=vocab.find(v=>v.key===key);assert.ok(x,key);assert.ok(P.cloze(text,x),key);assert.ok(LINES.some(l=>l[0]===who&&l[1]===text),key+': '+who+' does not say this on the island');}
}
{ // one sitting
 const s=P.newSitting('daily',{due:vocab.slice(0,3),fresh:vocab.slice(3,5)});assert.deepEqual(s.queue.map(x=>x.phase),['due','due','meet','due','meet']);assert.equal(s.total,5);
}
console.log('Words: '+vocab.length+' words asked in five ways; the calendar, the daily plan and '+Object.keys(WORD_SCENES).length+' island sentences hold.');
