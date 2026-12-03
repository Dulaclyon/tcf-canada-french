import assert from 'node:assert/strict';
import fs from 'node:fs';
import {speechRecordingKey} from '../speech-recording-key.js';
import {speechRecordings} from '../speech-recordings.js';
const catalogue=JSON.parse(fs.readFileSync('speech-audio/catalogue.json'));
assert(Object.keys(catalogue).length>=150);
for(const [key,record] of Object.entries(catalogue)){
 assert.equal(speechRecordingKey(record.plan,record.section),key);
 assert.equal(speechRecordingKey({pause:record.plan.pause,rate:record.plan.rate,segments:record.plan.segments},record.section),key,'Key does not depend on object field order');
 assert(speechRecordings[key].startsWith('./speech-audio/'+record.section+'/'));
 assert(fs.statSync(speechRecordings[key]).size>1000);
}
const app=fs.readFileSync('app.js','utf8');assert(app.includes('mountHostedReadAloud(button,recording'));
console.log(`${Object.keys(catalogue).length} portable Read aloud recordings verified, with stable text keys and section-scoped file paths.`);
