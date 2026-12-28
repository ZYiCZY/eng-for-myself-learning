// Story Quests: which missions there are, who speaks in them, and what has been finished on this device.
import {UK} from './mission-stories-uk.js?v=20261228-quest1';
import {MORE} from './mission-stories-more.js?v=20261228-quest1';
const all=[...UK,...MORE];
export const MISSIONS=['cafe','flight','office','flat','investigation','bridge'].map(id=>all.find(m=>m.id===id));
// Free Microsoft Edge neural voices, one for each person in a mission: [voice, rate, pitch]. None of the site's own characters are here.
export const VOICES={
 Priya:['en-GB-HollieNeural','+4%','+0Hz'],Tom:['en-GB-RyanNeural','+0%','+0Hz'],'Mrs Whitlock':['en-GB-SoniaNeural','-10%','-14Hz'],
 Sam:['en-GB-LibbyNeural','+0%','+0Hz'],Alex:['en-GB-ThomasNeural','+8%','+0Hz'],Hartley:['en-GB-SoniaNeural','-4%','-4Hz'],
 Pickering:['en-GB-RyanNeural','+10%','+6Hz'],Noor:['en-GB-HollieNeural','+2%','-6Hz'],
 Daniel:['en-GB-OliverNeural','+4%','+0Hz'],Evelyn:['en-GB-SoniaNeural','-2%','-8Hz'],Marta:['en-GB-LibbyNeural','-10%','-8Hz'],
 Ruiz:['en-US-EricNeural','-4%','-4Hz'],Walt:['en-US-RogerNeural','-8%','-4Hz'],Denise:['en-US-MichelleNeural','+0%','-2Hz'],Announcement:['en-US-JennyNeural','-4%','+0Hz'],
 Judith:['en-US-AriaNeural','-4%','-12Hz'],Kit:['en-US-AndrewNeural','+12%','+10Hz'],Spokesperson:['en-US-JennyNeural','-2%','-4Hz']
};
// The voice that reads the player's best answers aloud, as a model to copy.
export const MODEL_VOICE={gb:['en-GB-LibbyNeural','-6%','+4Hz'],us:['en-US-JennyNeural','-6%','+4Hz']};
// Reads the scene setting and the endings.
export const NARRATOR={gb:['en-GB-SoniaNeural','+0%','+0Hz'],us:['en-US-JennyNeural','+0%','+0Hz']};
const FACES=['priya','tom','whitlock','sam','alex','hartley','pickering','noor','daniel','evelyn','marta','ruiz','walt','denise','judith','kit'];
export const face=who=>{const slug=String(who||'').replace('Mrs ','').toLowerCase();return FACES.includes(slug)?'./assets/missions/'+slug+'.webp':'';};
// Every line that can be heard: [text, voice, region]
export function missionLines(m){
 const out=[],add=x=>{if(x&&VOICES[x[0]])out.push([x[1],VOICES[x[0]],m.region]);},model=t=>out.push([t,MODEL_VOICE[m.region],m.region]),tell=t=>out.push([t,NARRATOR[m.region],m.region]);
 for(const b of m.beats){
  if(b.who&&b.en)add([b.who,b.en]);
  if(b.note)tell(b.en);
  if(b.kind==='hear')add([b.who,b.text]);
  if(b.kind==='say')for(const x of b.options){add(x.re);if(x.good===2)model(x.en);}
  if(b.kind==='look')for(const x of b.spots)add(x[3]);
  if(b.kind==='ask')for(const x of b.list){add(x[1]);model(x[0]);}
  if(b.kind==='press')add(b.re);
 }
 for(const e of m.endings)tell(e.en);
 model(m.output.model);return out;
}
export const KEY='ecu_story_missions_v1';
export function readMissionLog(){try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch{return {};}}
export function saveMissionLog(id,data){try{const log=readMissionLog();log[id]={...log[id],...data,updatedAt:new Date().toISOString()};localStorage.setItem(KEY,JSON.stringify(log));return true;}catch{return false;}}
