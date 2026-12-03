import fs from 'node:fs';
import assert from 'node:assert/strict';
import {buildLessonFlow} from '../lesson-flow.js';
const materials=JSON.parse(fs.readFileSync('src/data/materials.json','utf8'));
const courses=JSON.parse(fs.readFileSync('src/data/courses.json','utf8'));
const compact=s=>s.replace(/\s/gu,'');let passages=0;
for(const m of materials){
 const {grammar,readings}=buildLessonFlow(m,courses.map(c=>c.article));
 const movedMaterials = (m.relocatedSections ?? []).map(item => materials.find(target=>target.id===item.target));
 assert(movedMaterials.every(Boolean), m.id+': relocated sections have a destination');
 const archived=(m.id==='lesson-03' ? m.pages.flatMap(p=>p.sections).filter(s=>s.title==='介词'&&m.relocatedSections.some(r=>r.title===s.title&&r.target==='lesson-04')) : []);
 const output=[...archived,...grammar,...readings,...movedMaterials.flatMap(item=>item.pages.flatMap(p=>p.sections))].map(b=>compact(b.text)).join('');
 for(const p of m.pages)for(const b of p.sections)for(const line of b.text.split('\n').filter(x=>x.trim()))assert(output.includes(compact(line)),`${m.id}: lost source line ${line}`);
 assert(grammar.length>0 || (m.contentOrigin==='authored'&&m.supplements.length>0),`${m.id}: grammar available`);
 assert(!grammar.some(b=>/^短文(?:\d+)?[：:]?$/.test(b.title)),`${m.id}: passages in reading stage`);
 assert.equal(new Set(readings.map(b=>compact(b.text))).size,readings.length,`${m.id}: no duplicate passages`);
 passages+=readings.length;
}
const season=buildLessonFlow(materials.find(m=>m.lesson===6),courses.map(c=>c.article));
assert(season.readings.some(b=>b.text.includes('Quand l\'hiver finit')),'Embedded seasons article extracted after grammar');
const ui=fs.readFileSync('app.js','utf8');assert(!ui.includes("['articles','▧','文章应用']"));assert(ui.includes('lesson-exercise-body'));
console.log(`${materials.length} lesson flows preserve source lines; ${passages} reading sections follow grammar; inline practice enabled.`);

const lessonEight=buildLessonFlow(materials.find(m=>m.lesson===8),courses.map(c=>c.article));
assert(lessonEight.grammar.some(b=>b.title==='发音'&&b.text.includes('eau / au / aux')));
assert(!lessonEight.readings.some(b=>b.text.includes('Phonic 发音')));
const timeFlow=buildLessonFlow(materials.find(m=>m.id==='lesson-04'));
const numberAt=timeFlow.grammar.findIndex(s=>s.numbersTopic);
assert(numberAt>=0);assert(timeFlow.grammar[numberAt+1].timeQuestions);
assert(!timeFlow.readings.some(r=>/^numbers\s+数字/mu.test(r.text)));

const fourth=buildLessonFlow(materials.find(m=>m.id==='lesson-05'));
const dates=fourth.grammar.find(s=>s.title==='日期与星期');assert(dates,'Unit 4 dates must come from the source section, not only a supplement');
for(const word of ['Quel jour sommes-nous','Quelle date sommes-nous','lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche','janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'])assert(dates.text.includes(word),'Unit 4 missing date source: '+word);
assert(!fourth.grammar.find(s=>s.title==='数字').text.includes('janvier'),'Keep source dates separate from numbers');
assert(fourth.grammar.find(s=>s.title==='天气').text.includes('il pleut'));

const unitNine=buildLessonFlow(materials.find(m=>m.id==='lesson-09'));
const review=unitNine.readings.find(r=>r.title==='复习短文1');
assert.equal(review.displayTitle,'复习短文 1');
assert(review.displayText.startsWith('Le matin,'));
assert.equal(review.displayText.split('\n\n').length,3);
assert.equal(compact(review.displayText),compact(review.text.replace(/^复习短文1\s*\n/u,'')),'Reading layout keeps all original wording and glosses');
