import {pack} from '../town/js/island-lines.mjs'
import {extraReply as reply} from '../town/js/island-reply.mjs'
import assert from 'node:assert/strict'
let count=0, set=new Set()
for(const topic of Object.values(pack.topics)){
 for(const [en,zh] of [...Object.values(topic.personal||{}),...topic.shared]){
 assert(en&&zh&&/[一-龥]/.test(zh)&&!/[一-龥]/.test(en))
 assert(!set.has(en));set.add(en)
 }
 for(const name of pack.names) for(const input of topic.inputs){
 const history=[]
 for(let i=0;i<4;i++){
 const pair=reply(name,input.toUpperCase()+'！',history)
 assert.deepEqual(pair,(topic.personal?[topic.personal[name],...topic.shared]:topic.shared)[i%3])
 history.push({en:pair[0]})
 }
 count++
 }
}
for(const s of ["I'm not tired","I didn't say I'm hungry","I am not bored","Nothing","ask","I missed you yesterday but I'm angry"]) assert.equal(reply('Harry',s),null)
assert.equal(reply('Harry','Nothing, just want to ask.')[0],pack.topics.ask.personal.Harry[0])
assert.equal(reply('Unknown','I’m tired'),null)
console.log(Object.keys(pack.topics).length,set.size,count)
