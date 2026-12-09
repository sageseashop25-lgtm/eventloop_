import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rentalUseCases,useCaseNotice} from '../shared/use-cases.mjs';

 test('Three use cases cover before, during and after with complete decision and proof chains',()=>{
 assert.equal(rentalUseCases.length,3);
 assert.deepEqual(rentalUseCases.map(x=>x.stage),['BEFORE THE EVENT','DURING DELIVERY','AFTER THE EVENT']);
 assert.equal(new Set(rentalUseCases.map(x=>x.id)).size,3);
 for(const item of rentalUseCases){
  for(const key of ['situation','capture','ai','human','mobile','outcome','proof'])assert.ok(item[key].length>40,`${item.id}: ${key}`);
  assert.ok(['/moves','/crew','/scan'].includes(item.nextPath));
 }
 });
 test('Example content preserves human authority and does not claim radio or inventory certainty',()=>{
 assert.match(useCaseNotice,/Illustrative scenarios/);
 assert.match(useCaseNotice,/does not create a booking, run AI, or record a movement/);
 assert.match(useCaseNotice,/cross-device exchange requires the shared backend/);
 assert.match(useCaseNotice,/QR decoding and clearance rules are not AI/);
 assert.match(useCaseNotice,/operator-reported, not certified/);
 assert.match(rentalUseCases[0].ai,/does not certify/);
 assert.match(rentalUseCases[1].ai,/registered QR and crew verification/);
 assert.match(rentalUseCases[2].ai,/do not establish.*lost/);
 assert.match(rentalUseCases[2].human,/do not silently reduce/);
 });
 test('Example cards render existing workflows without dispatching commands or fabricating evidence',()=>{
 const page=readFileSync('src/UseCaseExamples.jsx','utf8');
 assert.match(page,/<details/);assert.match(page,/<summary/);
 assert.match(page,/useCaseNotice/);assert.match(page,/navigate\('\/camera'\)/);
 assert.doesNotMatch(page,/dispatch\(|applyCommand\(|recordEvidence\(|localStorage\.setItem|Math\.random/);
 assert.match(readFileSync('src/PrototypePage.jsx','utf8'),/<UseCaseExamples\/>/);
 const doc=readFileSync('COHESIVE-USE-CASES.md','utf8');
 assert.match(doc,/120 chairs/);assert.match(doc,/40 chairs/);assert.match(doc,/tables are unloaded/);
 });
