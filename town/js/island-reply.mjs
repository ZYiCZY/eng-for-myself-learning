import {pack} from './island-lines.mjs'
const normal = s => s.normalize('NFKC').toLowerCase().replace(/[’‘']/g,'').replace(/[,，.!?。！？…]+/g,' ').trim().replace(/\s+/g,' ')
const index = new Map()
for (const [key,t] of Object.entries(pack.topics)) {
  for(const s of t.inputs) {
    const id=normal(s)
    if(index.has(id)&&index.get(id)!==key) throw Error('Duplicate input '+id)
    index.set(id,key)
  }
}
export function extraReply(name,text,history=[]){
  if(!pack.names.includes(name)||typeof text!=='string') return null
  const topic=pack.topics[index.get(normal(text))]
  if(!topic) return null
  const pool=topic.personal?[topic.personal[name],...topic.shared]:topic.shared
  const recent=history.filter(m=>!m.me).map(m=>m.en)
  const age=pair=>recent.lastIndexOf(pair[0])
  return [...pool.reduce((best,next)=>age(next)<age(best)?next:best)]
}
