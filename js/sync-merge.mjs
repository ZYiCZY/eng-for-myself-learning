// Two copies of the same save, made into one. Pure functions: nothing here reads or writes storage.
// `base` is the copy both sides grew from, when it is known. With it a deletion, or money spent, on one side can be told from something the other side never had.
// Without it nothing is ever taken away: lists are joined and counters keep the higher number.
import {asGiven} from '../town/js/shared.js?v=20261228-town32'
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
const safe=k=>!['__proto__','constructor','prototype'].includes(k)
const text=x=>JSON.stringify(x)
// Key order does not make two records different.
const sorted=x=>Array.isArray(x)?x.map(sorted):obj(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x
export const same=(a,b)=>a===b||text(sorted(a))===text(sorted(b))
const num=x=>Number.isFinite(x)?x:0
const time=x=>typeof x==='number'?x:Date.parse(x)||0

// One value that changed on one side only is taken from that side. Changed on both: `clash` decides, and by default the newer copy wins.
function three(o,older,newer,clash=(a,b)=>b){
 if(same(older,newer))return newer
 if(o!==undefined){
  if(same(older,o))return newer
  if(same(newer,o))return older
 }
 if(older===undefined)return newer
 if(newer===undefined)return older
 if(obj(older)&&obj(newer))return fields(obj(o)?o:undefined,older,newer,(k,p,a,b)=>three(p,a,b,clash))
 if(Array.isArray(older)&&Array.isArray(newer))return list(Array.isArray(o)?o:undefined,older,newer)
 return clash(older,newer,o)
}
function fields(o,older,newer,each){
 const out={}
 for(const k of new Set([...Object.keys(newer),...Object.keys(older)])){
  if(!safe(k))continue
  const v=each(k,o?.[k],older[k],newer[k])
  if(v!==undefined)out[k]=v
 }
 return out
}
const identity=x=>obj(x)?text(x.id??x.attemptId??x.url??x.feed??sorted(x)):text(x)
function list(o,older,newer,key=identity,each=(p,a,b)=>three(p,a,b)){
 const was=new Map((o||[]).map(x=>[key(x),x])),a=new Map(older.map(x=>[key(x),x])),out=[],done=new Set()
 for(const x of newer){
  const k=key(x)
  if(done.has(k)&&a.has(k))continue
  done.add(k)
  if(a.has(k))out.push(each(was.get(k),a.get(k),x))
  else if(!was.has(k)||!same(was.get(k),x))out.push(x) // gone from the other side since: stays gone, unless this side went on using it
 }
 for(const [k,x] of a)if(!done.has(k)&&(!was.has(k)||!same(was.get(k),x)))out.push(x)
 return out
}
const byTime=(l,at)=>l.map((x,i)=>[x,i]).sort((a,b)=>at(a[0])-at(b[0])||a[1]-b[1]).map(x=>x[0])
// What each side added is added up. Where nothing is known about the start, the higher number stands, so nothing is counted twice.
const sum=(o,a,b)=>Number.isFinite(o)?Math.max(0,num(a)+num(b)-o):Math.max(num(a),num(b))
const sums=(o,a,b)=>fields(obj(o)?o:undefined,obj(a)?a:{},obj(b)?b:{},(k,p,x,y)=>Number.isFinite(x)||Number.isFinite(y)?sum(o===undefined?undefined:num(p),x,y):three(p,x,y))
const latest=(a,b,at)=>at(a)>at(b)?a:b

/* ---- study records ---- */
const wordAt=w=>Math.max(time(w?.lastReviewedAt),time(w?.seenAt))
function word(o,a,b){
 if(a===undefined||b===undefined||same(a,b)||(o!==undefined&&(same(a,o)||same(b,o))))return three(o,a,b)
 const out={...latest(a,b,wordAt)}
 for(const k of ['reviewCount','delayedRecallTotal','delayedRecallPassed'])out[k]=sum(o===undefined?undefined:num(o[k]),a[k],b[k])
 const first=[a.seenAt,b.seenAt].filter(Boolean).sort((x,y)=>time(x)-time(y))[0]
 if(first)out.seenAt=first
 return out
}
function notes(o,a='',b=''){
 if(a===b||!a||b.includes(a)||o===a)return b
 if(!b||a.includes(b)||o===b)return a
 return b+'\n\n——（另一台裝置的筆記）——\n'+a
}
function reading(o,a,b){
 if(a===undefined||b===undefined||same(a,b)||(o!==undefined&&(same(a,o)||same(b,o))))return three(o,a,b)
 const [old,now]=time(a.updatedAt)>time(b.updatedAt)?[b,a]:[a,b]
 return {...old,...now,done:!!(a.done||b.done),notes:notes(o?.notes,old.notes,now.notes)}
}
const wordKey=w=>String(w?.word||'').toLowerCase().trim()
function progress(o,a,b){
 return fields(o,a,b,(k,p,x,y)=>{
  if(k==='wordStates')return fields(p,x||{},y||{},(_,q,u,v)=>word(q,u,v))
  if(k==='reading')return fields(p,x||{},y||{},(_,q,u,v)=>reading(q,u,v))
  if(k==='attempts')return byTime(list(undefined,x||[],y||[],t=>t.attemptId||text(sorted(t))),t=>time(t.timestamp)) // an answer is never taken back
  if(k==='novelWords')return list(p,x||[],y||[],wordKey,(q,u,v)=>({...u,...v,...Object.fromEntries(['bookTitles','categories'].filter(f=>u[f]||v[f]).map(f=>[f,[...new Set([...(v[f]||[]),...(u[f]||[])])]]))}))
  if(k==='unverifiedNotes')return list(p,x||[],y||[],identity,(q,u,v)=>u.status==='superseded_by_verified_attempt'?u:v)
  if(k==='updatedAt')return time(x)>time(y)?x:y
  return three(p,x,y)
 })
}
const record=(o,a,b)=>a&&b&&!same(a,b)&&!(o!==undefined&&(same(a,o)||same(b,o)))&&obj(a)&&obj(b)?latest(a,b,x=>time(x.updatedAt||x.at)):three(o,a,b)
const mission=(o,a,b)=>{
 if(!obj(a)||!obj(b)||same(a,b)||(o!==undefined&&(same(a,o)||same(b,o))))return three(o,a,b)
 const now=latest(a,b,x=>time(x.updatedAt)),old=now===a?b:a,out={...old,...now}
 if(a.completed||b.completed)out.completed=true
 if(a.stars||b.stars)out.stars=Math.max(num(a.stars),num(b.stars))
 if(a.endings||b.endings)out.endings=[...new Set([...(now.endings||[]),...(old.endings||[])])]
 if(typeof a.output==='string'||typeof b.output==='string')out.output=notes(o?.output,old.output,now.output)
 return out
}
const yes=(a,b)=>typeof a==='boolean'&&typeof b==='boolean'?a||b:b
function game(o,a,b){
 return fields(o,a,b,(k,p,x,y)=>{
  if(['xp','gold','defeatedCount'].includes(k))return sum(o===undefined?undefined:num(p),x,y)
  if(k==='bestCombo')return Math.max(num(x),num(y))
  return three(p,x,y,yes)
 })
}

/* ---- the island ---- */
const COUNT=['done','cooked','caught','bond','pals','talked','larder'],TALLY=['arcade','riddle','song','visits','bottles','seen']
const NOW=['need','time','at','x','y','mission','ticket','pass','hold','meet','rail','basket','appt','slip','fit','greeted','mail','picked','heard'] // where she is and what she is in the middle of: from one side, whole
const stake=b=>b?[b.open,b.pot,b.card,b.own,b.cost]:null // prices move by themselves every day; this is what she did
const letter=m=>text([!!m.me,m.id??m.en,m.t??m.at])
function town(o,a,b){
 const moved=(side,k)=>o===undefined?!same(a[k],b[k]):!same(side[k],o[k])
 const banked=side=>o===undefined?!same(stake(a.bank),stake(b.bank)):!same(stake(side.bank),stake(o.bank))
 const bank=banked(a)&&!banked(b)?a.bank:b.bank
 const house=moved(a,'house')&&!moved(b,'house')?a.house:b.house
 // Money, bank and furniture belong together. Unless both sides changed the bank or the house, what was earned and spent on each side counts.
 const joint=o!==undefined&&!(banked(a)&&banked(b))&&!(moved(a,'house')&&moved(b,'house'))
 return fields(o,a,b,(k,p,x,y)=>{
  if(k==='bank')return bank
  if(k==='house')return house
  if(k==='money')return joint?sum(num(p),x,y):y
  if(k==='ledger')return joint&&Array.isArray(x)&&Array.isArray(y)?byTime(list(p,x,y,text),l=>num(l.d)).slice(-400):y??x
  if(NOW.includes(k))return y===undefined?x:y
  if(COUNT.includes(k))return sums(o===undefined?undefined:p??{},x,y)
  if(TALLY.includes(k))return sum(o===undefined?undefined:num(p),x,y)
  if(['count','gift','text','zoom'].includes(k)&&Number.isFinite(x)&&Number.isFinite(y))return k==='count'||k==='gift'?Math.max(x,y):three(p,x,y)
  if(k==='inbox')return fields(p,x||{},y||{},(_,q,u,v)=>byTime(list(undefined,u||[],v||[],letter,(_,m,n)=>({...m,...n,...(m.read||n.read?{read:true}:{}),...(m.seen||n.seen?{seen:true}:{})})),m=>num(m.t)).slice(-150))
  if(k==='words'||k==='slips')return list(p,x||[],y||[],w=>text(w.w??w.t))
  if(k==='joined')return y||x
  return three(p,x,y,typeof y==='boolean'?undefined:yes)
 })
}

/* ---- the smaller records, carried together as {key: raw text} ---- */
export const MORE={
 ecu_studio_v1:'課本作答、讀書筆記與知識卡片',
 'ecu-news-read-v1':'讀過的新聞',
 'ecu-news-saved-v1':'收藏的新聞',
 'ecu-news-notes-v1':'新聞筆記',
 ecu_films_v1:'電影紀錄',
 ecu_media_words_v1:'聽節目時收下的單字',
 ecu_everyday_v1:'日常英文',
 ecu_acting_v1:'短篇劇場',
 'ecu-radio-fav-v1':'收藏的電臺',
 'ecu-pod-sub-v1':'訂閱的 Podcast',
 'ecu-pocket-media-v1':'影音收藏',
 ecu_voice_favorites_v1:'收藏的聲音',
 ecu_voice_reviews_v1:'聲音試聽的評語',
 ecu_music_v1:'收藏的歌',
 'ecu-local-playlists-v2':'播放清單',
 'ecu-music-groups-v1':'歌曲分類'
}
// Where she stopped in a book on the e-reader, and in a podcast.
export const isMore=k=>Object.hasOwn(MORE,k)||/^(ecu_paper7_position:|ecu-pod-pos-)/.test(k)
const joinBits=(a='',b='')=>{let out='';for(let i=0;i<Math.max(a.length,b.length);i++)out+=(parseInt(a[i]||'0',16)|parseInt(b[i]||'0',16)).toString(16);return out}
const byId=(o,a,b,each)=>list(o,a||[],b||[],x=>text(x.id),each)
const oneOfMore={
 'ecu-local-playlists-v2':(o,a,b)=>({...a,...b,lists:byId(o?.lists,a.lists,b.lists,(p,x,y)=>({...three(p,x,y),ids:list(p?.ids,x.ids||[],y.ids||[])}))}),
 'ecu-music-groups-v1':(o,a,b)=>({groups:byId(o?.groups,a.groups,b.groups),of:three(o?.of,a.of||{},b.of||{})}),
 ecu_studio_v1:(o,a,b)=>fields(o,a,b,(k,p,x,y)=>obj(x)&&obj(y)&&time(x.updatedAt)>time(y.updatedAt)?three(p,y,x):three(p,x,y)),
 'ecu-news-notes-v1':(o,a,b)=>fields(o,a,b,(k,p,x,y)=>typeof x==='string'&&typeof y==='string'?notes(p,x,y):three(p,x,y)),
 'ecu_media_words_v1':(o,a,b)=>list(o,a,b,w=>text(w.w)),
 'ecu_acting_v1':sums,
 ecu_everyday_v1:(o,a,b)=>({...three(o,a,b),bestStreak:Math.max(num(a.bestStreak),num(b.bestStreak))}),
 ecu_films_v1:(o,a,b)=>({...three(o,a,b),films:fields(o?.films,a.films||{},b.films||{},(k,p,x,y)=>{
  if(!obj(x)||!obj(y))return three(p,x,y)
  const now=latest(x,y,f=>num(f.d))
  return {...now,seen:joinBits(x.seen,y.seen),done:[...new Set([...(x.done||[]),...(y.done||[])])].sort((m,n)=>m-n),note:notes(p?.note,now===x?y.note:x.note,now.note).slice(0,2000)}
 })}),
}
const curriculum=(o,a,b)=>({...three(o,a,b),lessons:byId(o?.lessons,a.lessons,b.lessons)})
function more(o,a,b){
 return fields(o,a,b,(k,p,x,y)=>{
  if(x===undefined||y===undefined||x===y||p!==undefined&&(x===p||y===p))return three(p,x,y)
  const [q,u,v]=[p===undefined?undefined:JSON.parse(p),JSON.parse(x),JSON.parse(y)]
  if(Array.isArray(u)!==Array.isArray(v)||!u||!v)return y
  return text((oneOfMore[k]||three)(q,u,v))
 })
}

const RULES={ecu_town_v1:town,ecu_progress_v2:progress,ecu_game_v1:game,ecu_story_missions_v1:(o,a,b)=>fields(o,a,b,(k,p,x,y)=>mission(p,x,y)),ecu_daily_journey_v1:(o,a,b)=>three(o,a,b,yes),ecu_skill_practice_v1:(o,a,b)=>fields(o,a,b,(k,p,x,y)=>record(p,x,y)),ecu_curriculum_v2:curriculum,ecu_more:more}
// Text in, text out. `localNewer` says which side wins where one value has to be chosen.
export function merge(key,base,local,remote,localNewer=false){
 const [o,l,r]=[base===null||base===undefined?undefined:JSON.parse(base),JSON.parse(local),JSON.parse(remote)]
 if(same(l,r))return remote
 const out=localNewer?RULES[key](o,r,l):RULES[key](o,l,r)
 if(same(out,r))return remote // nothing new on this side: keep the very same text, so both sides agree
 if(same(out,l))return local
 return text(out)
}

/* ---- has anyone used this copy yet? A page that is only opened makes one by itself. ---- */
export function townStarted(t){
 if(!obj(t))return false;const any=x=>!!x&&typeof x==='object'&&Object.keys(x).length>0
 return !asGiven(t)||!!t.mission||(t.outfits||[]).length>2||['bond','done','album','talked','school','cooked','caught','diary','bucket'].some(k=>any(t[k]))||Object.values(t.inbox||{}).some(l=>Array.isArray(l)&&l.some(m=>m.me))
}
export function started(key,value){
 if(value===null)return false
 const v=JSON.parse(value)
 if(key==='ecu_town_v1')return townStarted(v)
 if(key==='ecu_progress_v2')return v.attempts.length>0||Object.keys(v.wordStates).length>0||(v.novelWords||[]).length>0||(v.novelGrammar||[]).length>0||Object.values(v.reading||{}).some(r=>r?.updatedAt)
 if(key==='ecu_game_v1')return num(v.xp)>0||num(v.gold)>0||num(v.defeatedCount)>0||!!v.hero
 return Object.keys(v).length>0
}
// When the copy says so itself.
export const savedAt=(key,value)=>key==='ecu_progress_v2'&&value?time(JSON.parse(value).updatedAt):0
