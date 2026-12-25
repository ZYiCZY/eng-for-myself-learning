// Lists the newer recordings that are here, for town/js/recorded.js. Run it after adding, replacing or removing files in assets/neural-audio/recorded.
// node scripts/list-town-recordings.mjs [friend ...]   the friends named get a new number, so that browsers fetch replaced files again
import fs from 'node:fs';
import {LINES,HERS} from './town-voice-lines.mjs';
import {LINES as SAY} from '../town/js/lines.js';
import {RECORDED} from '../town/js/recorded.js';
const root=new URL('../',import.meta.url),dir=p=>{try{return fs.readdirSync(new URL('assets/neural-audio/recorded/'+p,root));}catch{return [];}},again=process.argv.slice(2),known={},out=[];
for(const [n,,,k] of [...LINES,...HERS])(known[n]??=new Set()).add(k);
for(const n in known){const keys=dir('town/'+n.toLowerCase()).map(f=>f.replace('.mp3','')).filter(k=>known[n].has(k)).sort();if(!keys.length)continue;const rev=(RECORDED[n]?.rev||1)+(RECORDED[n]&&again.includes(n)?1:0);out.push(`${n}:{rev:${rev},keys:'${keys.join(' ')}'}`);console.log(n,keys.length,'of',known[n].size);}
const say=new Set(Object.values(SAY).flat().map(l=>l[4])),practice=dir('characters').filter(f=>say.has(f)).sort();console.log('to say aloud',practice.length);
const file=new URL('town/js/recorded.js',root);fs.writeFileSync(file,fs.readFileSync(file,'utf8').split('\n')[0]+`\nexport const RECORDED={${out.length?'\n'+out.join(',\n')+'\n':''}};\nexport const PRACTICE=${JSON.stringify(practice)};\n`);
