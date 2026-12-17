import {execFileSync} from 'node:child_process';
import {readFile,stat,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
const tracked=execFileSync('git',['ls-files','-z'],{encoding:'utf8',maxBuffer:16*1024*1024}).split('\0').filter(Boolean);
const known=new Set(tracked);
const image=/\.(png|jpe?g|webp|svg|gif|avif)$/i;
const sources=tracked.filter(p=>/\.(js|mjs|html|css|json|md|yml|yaml)$/i.test(p)&&!p.startsWith('dict/')&&!p.startsWith('assets/'));
const references=new Map(),missing=new Map(),byHash=new Map(),category=new Map();
const sourceText=await Promise.all(sources.map(async p=>[p,await readFile(p,'utf8')]));
for(const [p,raw] of sourceText){
 // Exact literal paths only. Dynamic concatenation and split atlases require manual review.
 for(const m of raw.matchAll(/(?:\.\.\/|\.\/)?assets\/[a-zA-Z0-9_./-]+\.(?:png|jpe?g|webp|svg|gif|avif|bin)(?![a-zA-Z0-9_.-])/g)){
  const ref=m[0].replace(/^(?:\.\.\/|\.\/)+/,'');
  const bucket=known.has(ref)?references:missing;
  if(!bucket.has(ref))bucket.set(ref,new Set());bucket.get(ref).add(p);
 }
}
const images=tracked.filter(p=>p.startsWith('assets/')&&image.test(p));
const metadata=[];
for(const p of tracked){
 const size=(await stat(p)).size,key=p.startsWith('assets/')?p.split('/').slice(0,2).join('/'):p.split('/')[0];
 const c=category.get(key)||{files:0,bytes:0};c.files++;c.bytes+=size;category.set(key,c);
 if(!images.includes(p))continue;
 const data=await readFile(p),hash=createHash('sha256').update(data).digest('hex');
 if(!byHash.has(hash))byHash.set(hash,[]);byHash.get(hash).push(p);
 metadata.push({path:p,bytes:size,literalReferences:[...(references.get(p)||[])]});
}
const alternateFormats=[];
for(const p of images.filter(p=>p.endsWith('.svg'))){const other=p.replace(/\.svg$/,'.png');if(known.has(other))alternateFormats.push({svg:p,png:other});}
const report={trackedFiles:tracked.length,imageFiles:images.length,sourceFilesScanned:sources.length,groups:Object.fromEntries(category),exactDuplicateImages:[...byHash.values()].filter(g=>g.length>1),alternateFormats,largestImages:metadata.slice().sort((a,b)=>b.bytes-a.bytes).slice(0,40),literalMissing:[...missing].map(([p,s])=>({path:p,sources:[...s]})),reviewCandidates:metadata.filter(x=>!x.literalReferences.length),caveat:'No automatic deletion. Dynamic URLs, stored paths, CSS atlases and fallback assets may be in use even without a literal source reference.'};
await mkdir('ecu-asset-diagnostics',{recursive:true});await writeFile('ecu-asset-diagnostics/report.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({trackedFiles:report.trackedFiles,imageFiles:report.imageFiles,sourceFilesScanned:report.sourceFilesScanned,exactDuplicateGroups:report.exactDuplicateImages.length,alternateFormats:alternateFormats.length,literalMissing:report.literalMissing.length,manualReviewCandidates:report.reviewCandidates.length},null,2));
