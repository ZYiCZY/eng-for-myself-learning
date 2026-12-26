export const domains={
 ecu_town_v1:'英語島（含聊天與背包）',
 ecu_progress_v2:'課程進度、單字與答題紀錄',
 ecu_game_v1:'RPG',
 ecu_story_missions_v1:'故事任務',
 ecu_daily_journey_v1:'每日旅程',
 ecu_skill_practice_v1:'技能練習'
}
export function validate(key,value){
 if(!Object.hasOwn(domains,key)||typeof value!=='string'||new TextEncoder().encode(value).length>900000)
   throw Error('單項資料超過 900 KB 或無法讀取，請使用手動備份')
 const v=JSON.parse(value)
 if(!v||typeof v!=='object'||Array.isArray(v)||
    (key==='ecu_town_v1'&&(!v.need||!Number.isFinite(v.money)||!Array.isArray(v.outfits)))||
    (key==='ecu_progress_v2'&&(!v.wordStates||!v.reading||!Array.isArray(v.attempts))))
   throw Error('存檔格式不符，已停止同步')
 return value
}
export function decide(base,local,remote){
 if(local===remote)return 'same'
 if(!base)return remote===null?'push':local===null?'pull':'conflict'
 if(local===base.hash)return remote===null?'conflict':'pull'
 if(remote===base.hash&&local!==null)return 'push'
 return 'conflict'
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
