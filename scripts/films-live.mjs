// Asks Wikimedia Commons whether every version of every film is still there. Needs the internet, so it reports and is not part of the pass or fail.
import {FILMS,filmSources,subtitleUrl} from '../js/film-library.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),agent={'user-agent':'film-shelf-check/1.0'};let bad=0,busy=0;
async function ask(url,range){for(let i=0;i<4;i++){const r=await fetch(url,{headers:range?{...agent,range:'bytes=0-1000'}:agent,signal:AbortSignal.timeout(20000)}).catch(()=>null);if(r&&r.status!==429){await r.body?.cancel();return r.status;}await r?.body?.cancel();await wait(Math.min(20,Number(r?.headers.get('retry-after'))||5)*1000);}return 429;}
for(const f of FILMS){const l=filmSources(f).map(s=>[s.src.split('.').slice(-3).join('.'),s.src,true]);if(f.subs.zh?.commons)l.push(['zh subtitles',subtitleUrl(f,'zh'),false]);
 for(const [name,url,range] of l){const s=await ask(url,range);if(s===429)busy++;else if(s>=400)bad++;console.log(s,f.id,name);await wait(400);}}
console.log(bad?bad+' missing':'none missing',busy?'; '+busy+' not answered (too busy)':'');process.exitCode=bad?1:0;
