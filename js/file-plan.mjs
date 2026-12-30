// What to do with each book, song, photo or recording, from three lists: what is here, what the account has, and what both last agreed on.
// Pure functions: nothing here reads or writes storage.
// A unit is {p:[[hash,size],…],t,n}: the pieces it is made of, when it last changed, and a name to show. A piece kept in Google Drive ends in 'd'.
// `lost` is set by a device that found a piece missing, and asks one that still has the whole thing to send it again.
export const same=(a,b)=>!!a&&!!b&&a.p.length===b.p.length&&a.p.every((x,i)=>x[0]===b.p[i][0])
export const mark=u=>u.p.map(x=>x[0]).join('.')
export const size=u=>u.p.reduce((n,x)=>n+x[1],0)
export const empty=()=>({v:1,units:{},gone:{}})
const DAY=86400000
export const KEEP_GONE=30*DAY

// `agreed` is id → mark. `main(id)` says which piece makes two units the same song or the same book, or is -1.
export function plan(agreed,here,cloud,main=()=>-1){
 const out={up:[],down:[],merge:[],remove:[],forget:[],twins:[]}
 const body=(id,u)=>{const i=main(id);return i>=0&&u.p[i]?id.split('/')[0]+u.p[i][0]:''}
 // Brought into both devices apart: the same song under two ids becomes one, under the id the account has.
 const alone=new Map()
 for(const [id,u] of Object.entries(here))if(!cloud.units[id]&&!cloud.gone[id]&&!agreed[id]&&body(id,u))alone.set(body(id,u),id)
 const taken=new Set()
 for(const [id,u] of Object.entries(cloud.units))if(!here[id]&&!agreed[id]){
  const twin=alone.get(body(id,u))
  if(twin&&!taken.has(twin)){out.twins.push([twin,id]);taken.add(twin)}else out.down.push(id)
 }
 for(const [id,u] of Object.entries(here)){
  if(taken.has(id))continue
  const there=cloud.units[id],was=agreed[id]
  if(there){
   if(same(u,there)){if(there.lost)out.up.push(id);continue}
   if(was===mark(u))out.down.push(id)
   else if(was===mark(there))out.up.push(id)
   else out.merge.push(id)
  }else if(cloud.gone[id]&&was===mark(u))out.remove.push(id)
  else out.up.push(id) // new here, or changed after it was deleted elsewhere
 }
 for(const [id,was] of Object.entries(agreed))if(!here[id]){
  const there=cloud.units[id]
  if(!there)continue
  if(mark(there)===was)out.forget.push(id) // deleted here
  else out.down.push(id) // changed elsewhere since: comes back
 }
 return out
}

// Everything the account holds, each piece counted once, deleted things included until they are cleared.
export function used(cloud){
 const seen=new Map()
 for(const u of [...Object.values(cloud.units),...Object.values(cloud.gone)])for(const x of u.p||[])seen.set(x[0],x)
 return seen
}
// Only what takes room in the free cloud space.
export const total=pieces=>[...pieces.values()].reduce((a,x)=>a+(x[2]==='d'?0:x[1]),0)
// Deleted things leave for good after 30 days, or earlier when there is no room. Returns the pieces nobody needs any more.
export function clear(cloud,now,need=0,limit=Infinity){
 const before=used(cloud),old=Object.entries(cloud.gone).sort((a,b)=>a[1].t-b[1].t)
 for(const [id,u] of old)if(u.p?.length&&(now-u.t>KEEP_GONE||total(used(cloud))+need>limit))cloud.gone[id]={t:u.t,p:[]}
 // The bare mark stays a year, so that a device left in a drawer still learns of it.
 for(const [id,u] of old)if(now-u.t>365*DAY)delete cloud.gone[id]
 const after=used(cloud)
 return [...before.values()].filter(x=>!after.has(x[0]))
}

// One book read on two devices: the page last read wins, and no bookmark goes missing.
export function mergeBook(mine,theirs){
 const at=b=>Date.parse(b.lastOpenedAt||b.addedAt)||0,[old,now]=at(mine)>at(theirs)?[theirs,mine]:[mine,theirs],out={...old,...now}
 for(const k of ['bookmarks','chapterKinds'])if(old[k]||now[k])out[k]={...old[k],...now[k]}
 return out
}

// An id changes inside saved text: as a value, as a key, or as part of a key. Where both ids have a record, the newer one stays.
export function rename(value,from,to){
 const word=s=>s.split(from).join(to)
 if(typeof value==='string')return word(value)
 if(Array.isArray(value)){const seen=new Set();return value.map(x=>rename(x,from,to)).filter(x=>{if(typeof x!=='string')return true;if(x!==to)return true;const had=seen.has(x);seen.add(x);return !had})}
 if(!value||typeof value!=='object')return value
 const out={}
 for(const [k,v] of Object.entries(value))if(!k.includes(from))out[k]=rename(v,from,to)
 for(const [k,v] of Object.entries(value))if(k.includes(from)){
  const n=word(k),x=rename(v,from,to),had=out[n]
  out[n]=had===undefined||(Date.parse(x?.updatedAt)||0)>(Date.parse(had?.updatedAt)||0)?x:had
 }
 return out
}
