import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {candidate,compareScoring,assess} from './mock-review.mjs';
import {verifyCatalog,verifyLive} from './mock-release-checks.mjs';
import {needsReview} from '../mock-prep/forecast-release.js';
const url=new URL('../mock-prep/catalog.json',import.meta.url);
const entries=JSON.parse(await readFile(url,'utf8'));
const mode=process.argv[2];
assert(['--candidate','--deployed'].includes(mode));
for(const entry of entries){
  if(!needsReview(entry.id)&&entry.id!=='gate-da-mock-05')continue;
  if(!entry.paper?.publishedAt) {
    if(mode==='--deployed')continue;
    const c=await candidate(entry.id);
    const {result}=await assess(c);
    console.log(entry.id,'draft',result.verdict,result.correctness,compareScoring(c));
    assert(!result.correctness.incorrect&&result.verdict!=='reject','Resolve blocking defects.');
    continue;
  }
  console.log(entry.id,await verifyCatalog(entry));
  if(mode==='--deployed')await verifyLive(entry.id);
}
