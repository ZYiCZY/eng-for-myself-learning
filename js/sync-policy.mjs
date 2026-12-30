export const domains={
 ecu_town_v1:'英語島（含聊天與背包）',
 ecu_progress_v2:'課程進度、單字與答題紀錄',
 ecu_game_v1:'RPG',
 ecu_story_missions_v1:'故事任務',
 ecu_daily_journey_v1:'每日旅程',
 ecu_skill_practice_v1:'技能練習',
 ecu_curriculum_v2:'匯入的教材',
 ecu_more:'筆記、收藏、播放清單與課本作答'
}
export function validate(key,value){
 if(!Object.hasOwn(domains,key)||typeof value!=='string'||new TextEncoder().encode(value).length>(['ecu_more','ecu_curriculum_v2'].includes(key)?4000000:900000))
   throw Error('這一項太大或讀不出來，這次沒有備份')
 const v=JSON.parse(value)
 if(!v||typeof v!=='object'||Array.isArray(v)||
    (key==='ecu_town_v1'&&(!v.need||!Number.isFinite(v.money)||!Array.isArray(v.outfits)))||
    (key==='ecu_progress_v2'&&(!v.wordStates||!v.reading||!Array.isArray(v.attempts))))
   throw Error('存檔格式不對，這一項沒有動')
 return value
}
// What to do with one save, from the marks (hashes) of the copy last agreed on, this device's and the cloud's.
export function decide(base,local,remote){
 if(local===remote)return 'same'
 if(remote===null)return 'push'
 if(local===null)return 'pull'
 if(remote===base)return 'push'
 if(local===base)return 'pull'
 return 'merge'
}
export async function hash(value){
 if(value===null)return null
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),n=>n.toString(16).padStart(2,'0')).join('')
}
// Stops waiting, without stopping the work itself: `late` marks the difference from a refusal.
export function within(promise,ms){
 let timer
 return Promise.race([promise,new Promise((_,no)=>{
  timer=setTimeout(()=>no(Object.assign(Error('連線沒有回應，稍後會自動重試'),{late:true})),ms)
 })]).finally(()=>clearTimeout(timer))
}
