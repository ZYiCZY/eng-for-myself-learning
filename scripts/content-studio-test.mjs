// The Content Studio prompt: the settings only ever come after it, nothing of it is lost, and its examples pass the real importer.
import assert from 'node:assert/strict';import fs from 'node:fs';
import {splitPrompt,siteFormat,buildPrompt,settings,wrongCount,exampleOf,MODES,MEDIA,PARTS} from '../js/content-studio.js';import {readFileText,LIMITS} from '../js/thread-pack.js';
const at=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),raw=at('data/content-studio-prompt.md'),{full,again}=splitPrompt(raw);
assert(full.startsWith('你是 ECU')&&full.includes('除非我明確授權。\n\n## v2.1 補充規範')&&full.trimEnd().endsWith('真實網友即時回覆。'));for(const n of [1,2,3,4,5,6])assert(full.includes('### '+n+'. '),'part '+n);assert(!full.includes('快速續寫提示'));assert(again.startsWith('請讀取附件')&&!again.includes('#'));assert.equal(full.length+again.length>raw.length-400,true,'nothing of the file is lost');
const doc=at('docs/THREAD_PACK_FORMAT.md'),site=siteFormat(doc);for(const word of ['`schemaVersion` 1','`packId`','`parentId`','`answerIndex`','10 MB'])assert(site.includes(word),word);assert(!site.includes('ecu.thread-progress'));assert.deepEqual(splitPrompt(raw.replace(/\n/g,'\r\n')),{full,again});assert.throws(()=>splitPrompt('x'));
assert.equal(buildPrompt(full,{}),full);assert.equal(buildPrompt(full,{interests:'  ',threads:'0'}),full);
const v={interests:'tea\nand cake',mode:'life',level:'B1',accent:'英式英文',goal:'work',threads:'6',comments:'10',limits:'no horror'},all=buildPrompt(full,v);assert(all.startsWith(full));assert.equal(settings(v).length,8);assert(all.includes('- 興趣與主題：tea；and cake\n'));assert(all.includes('情境模擬'));assert(all.includes('每卷篇數：6 篇'));
assert.match(settings({media:MEDIA[2],part:PARTS[1]}).join(),/圖片：.*ZIP.*讓我參與討論：/);assert(site.includes('mediaSlots')&&site.includes('ecu.thread-bundle')&&site.includes('ecu.interaction-response'));
assert.equal(MODES.length,4);for(const m of MODES)assert(buildPrompt(full,{mode:m.id}).includes(m.name));
assert(wrongCount('threads','501')&&wrongCount('threads','2.5')&&wrongCount('comments','-1')&&!wrongCount('comments','0')&&!wrongCount('threads',''));
// What the prompt promises an AI is what the importer does.
for(const text of [exampleOf(raw),exampleOf(at('docs/THREAD_PACK_FORMAT.md'))])assert.equal(readFileText(text).kind,'pack');
assert(full.includes(LIMITS.threads+' 篇')&&full.includes(LIMITS.comments+' 留言')&&full.includes('深度 '+LIMITS.depth)&&LIMITS.bytes>=1e7);
assert(!/localStorage|sessionStorage|indexedDB|innerHTML|XMLHttpRequest|sendBeacon/.test(at('js/content-studio.js')),'What is typed is neither stored nor sent');
console.log('Content Studio prompt checks passed');
