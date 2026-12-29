// Lists what each offline pack holds, so the site can download it and later fetch only the files that changed.
// Usage: node scripts/build-offline-packs.mjs [--check]   Writes offline/index.json and offline/<pack>.json. Run by .github/workflows/offline-packs.yml after every change on main.
// Every published file is in at most one pack; tracked files only, so nothing private on a disk can slip in.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {lineKey} from '../js/voice-key.js';
import {NEURAL_LINES} from '../js/neural-lines-catalog.js';
import {RECORDED_LINES} from '../js/recorded-lines-catalog.js';
import {EXTRA_PACKS} from '../js/exam-packs.js';
import {LISTEN,DICTATION} from '../js/skill-lab.js';
import {OUTPUTS} from '../js/studios.js';
import {SCENE_IMAGE_MAP} from '../js/scene-image-manifest.js';
const root=fileURLToPath(new URL('../',import.meta.url)),check=process.argv.includes('--check');
export const PACKS=[
 ['core','🏝️','英語島核心包','整個網站和小島：地圖、建築、人物、家具、動作、朋友的對話、題庫、案件和文章。其他包都要先有它。'],
 ['town-voice','🎙️','島上朋友配音包','小島上朋友說話的預錄語音，新舊聲線都有。'],
 ['detective','🔍','偵探事務所包','案件插圖和案件朗讀配音。劇情和證據的文字已在核心包。'],
 ['exam','📝','考試聽力包','TOEIC、IELTS、TOEFL 聽力和聽寫的音檔。題目文字已在核心包。'],
 ['books','📚','書籍教材包','ECU 自編教材、開放授權教科書、公版小說和 ECU 專題。'],
 ['dict','📖','離線字典包','英漢字典全部詞條。'],
 ['words','🔤','單字發音包','單字的英式和美式發音。'],
 ['lines','💬','課文句子配音包','課文、例句、文法句子、多益文章，還有 A1 到 B1 教材的朗讀。'],
 ['cast','🎭','角色聲線包','短篇劇場、語音中心和角色練習句的配音。'],
 ['art','🖼️','大圖美術包','原本的英語島地圖、房間、角色立繪、怪物和版畫。'],
 ['radio','🎧','ECU 原創廣播包','ECU 自家電臺節目、循環畫面和原創歌曲。'],
 ['classics','🎻','古典音樂包','播放器裡的公版古典樂。'],
];
const strings=(x,out=[])=>{if(typeof x==='string')out.push(x);else if(x&&typeof x==='object')Object.values(x).forEach(v=>strings(v,out));return out;};
const examKeys=new Set([LISTEN,DICTATION,EXTRA_PACKS.ieltsListening,EXTRA_PACKS.toeflListening,OUTPUTS.filter(o=>o.kind==='speaking').map(o=>o.prompt)].flatMap(x=>strings(x)).map(lineKey).filter(k=>k&&(NEURAL_LINES[k]||RECORDED_LINES[k])));
// The full-size paintings that already have a lighter copy: the site shows the copy, so they are not worth the space.
const heavy=new Set(Object.keys(SCENE_IMAGE_MAP).map(p=>p.replace(/^\.\//,'')));
const keyOf=p=>p.split('/').pop().replace(/\.mp3$/,'');
export function packOf(p){
 if(/^(index|open-knowledge)\.html$|^[^/]+\.css$|^app\.webmanifest$|^(js|town|data|films)\//.test(p))return 'core';
 if(p.startsWith('books/'))return 'books';
 if(p.startsWith('dict/generated/'))return 'dict';
 if(!p.startsWith('assets/')||heavy.has(p)||p.startsWith('assets/voice-casting/')||p.startsWith('assets/app/splash/'))return null;
 const a=p.slice(7);
 if(/^neural-audio\/(recorded\/)?town\//.test(a))return 'town-voice';
 if(/^neural-audio\/recorded\/[^/]+$/.test(a))return examKeys.has(keyOf(a))?'exam':'detective';
 if(a.startsWith('mystery/'))return 'detective';
 if(a.startsWith('neural-audio/scenes/'))return 'exam';
 if(a.startsWith('neural-audio/lines/'))return examKeys.has(keyOf(a))?'exam':'lines';
 if(a.startsWith('neural-audio/words/'))return 'words';
 if(/^(neural-audio|human-audio)\//.test(a))return 'cast';
 if(/^(radio|music\/originals)\//.test(a))return 'radio';
 if(a.startsWith('music/'))return 'classics';
 if(/^(app|astral-library|covers|ereader|furniture|optimized|posters|sprites|portraits\/(?!figma-v1\/))/.test(a))return 'core';
 return 'art';
}
const sha=b=>createHash('sha256').update(b).digest('hex');
const read=p=>{try{return JSON.parse(fs.readFileSync(root+p,'utf8'));}catch{return null;}};
export function build(now=new Date().toISOString()){
 const files=execFileSync('git',['ls-files','-z'],{cwd:root,maxBuffer:1<<26}).toString().split('\0').filter(Boolean).sort();
 const lists=Object.fromEntries(PACKS.map(([id])=>[id,{}])),code=createHash('sha256');
 for(const p of files){
  const id=packOf(p);if(!id||!fs.existsSync(root+p))continue;
  const b=fs.readFileSync(root+p),h=sha(b).slice(0,20);lists[id][p]=[h,b.length];
  if(/\.(html|css|m?js|webmanifest)$/.test(p))code.update(p+h);
 }
 const before=read('offline/index.json'),out={};
 const packs=PACKS.map(([id,icon,name,note])=>{
  const text=JSON.stringify({id,files:lists[id]}).replace(/\],"/g,'],\n"')+'\n',version=sha(text).slice(0,16),old=before?.packs?.find(p=>p.id===id);
  out['offline/'+id+'.json']=text;const all=Object.values(lists[id]);
  return {id,icon,name,note,version,count:all.length,bytes:all.reduce((n,f)=>n+f[1],0),updated:old?.version===version?old.updated:now};
 });
 out['offline/index.json']=JSON.stringify({format:1,code:code.digest('hex').slice(0,16),packs},null,1)+'\n';
 return out;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const out=build();let changed=0;
 fs.mkdirSync(root+'offline',{recursive:true});
 for(const [p,text] of Object.entries(out)){if(fs.existsSync(root+p)&&fs.readFileSync(root+p,'utf8')===text)continue;changed++;if(!check)fs.writeFileSync(root+p,text);}
 for(const p of JSON.parse(out['offline/index.json']).packs)console.log(p.id.padEnd(11),String(p.count).padStart(5)+' files',(p.bytes/1e6).toFixed(1).padStart(7)+' MB');
 console.log(changed?changed+' lists '+(check?'are out of date':'written'):'Up to date');
 if(check&&changed)process.exit(1);
}
