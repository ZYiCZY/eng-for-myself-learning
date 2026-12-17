import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const code=await readFile(new URL('../js/cloud-codec.js',import.meta.url),'utf8');
const m=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const value={text:'克洛伊・溫莎 🏰'.repeat(50000),words:['legitimate','evidence']};
const encoded=m.encodeSnapshot(value);assert(encoded.chunks.length>1);assert.deepEqual(m.decodeSnapshot(encoded.chunks,encoded.bytes),value);
assert.throws(()=>m.decodeSnapshot(encoded.chunks.slice(1),encoded.bytes));assert.throws(()=>m.encodeSnapshot({text:'a'.repeat(m.MAX_BYTES)}));assert.throws(()=>m.validateConfig({private_key:'x'}));
console.log('Cloud codec UTF-8, chunking, bounds, and invalid configuration: PASS');

const account=m.cloudScope('project-a','user-a',1);m.assertCloudScope(account,account);
assert.throws(()=>m.assertCloudScope(account,m.cloudScope('project-a','user-b',1)));
assert.throws(()=>m.assertCloudScope(account,m.cloudScope('project-b','user-a',1)));
assert.throws(()=>m.assertCloudScope(account,m.cloudScope('project-a','user-a',2)));
assert.throws(()=>m.assertCloudScope(account,null));
console.log('Cloud identity, project, logout and session generation guards: PASS');
