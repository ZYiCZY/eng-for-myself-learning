import assert from 'node:assert/strict';
import {normalizeListeningAnswer} from '../js/listening-pack.js';
assert.equal(normalizeListeningAnswer('079 346 2815','digits-only'),'0793462815');
assert.equal(normalizeListeningAnswer(' ARMITAGE ','trim-case-insensitive'),'armitage');
assert.equal(normalizeListeningAnswer('Air  conditioning'),'air conditioning');
assert.notEqual(normalizeListeningAnswer('079x3462815','digits-only'),'0793462815');
console.log('Listening answer normalization checks passed.');
