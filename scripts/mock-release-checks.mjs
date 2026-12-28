import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

import {pathToFileURL} from 'node:url';
import {candidate,compareScoring,assess,digest,requireApproval} from './mock-review.mjs';
import {forecastPrepared,needsReview} from '../mock-prep/forecast-release.js';

const catalogURL=new URL('../mock-prep/catalog.json',import.meta.url);
const host='https://aleph-alpha.io';
const readCatalog=async()=>JSON.parse(await readFile(catalogURL,'utf8'));
const canonical=id=>'/mock-prep/mock-'+id.split('-').at(-1)+'/index.html';

export async function auditRelease(id,revisionId,reviewPath) {
  const c=await candidate(id);
  assert.equal(c.revisionId,revisionId,'The mock changed during preparation');
  const grading=compareScoring(c);
  const evidence=reviewPath?JSON.parse(await readFile(reviewPath,'utf8')):{};
  const {result}=await assess(c,evidence);
  console.log(JSON.stringify({id,grading,rubric:result.verdict,keys:result.correctness,trial:result.timing.trial?.firstPassMinutes??null}));
  assert(!result.correctness.incorrect && result.verdict!=='reject','A hard rubric failure blocks this release.');
  if(!needsReview(id)){
    if(id==='gate-da-mock-05'){
      const {checkedRevision}=await import('./check-mock-05-math.mjs');
      assert.equal(checkedRevision,revisionId,'The original mathematical checks belong to another form.');
    }
    return;
  }
  if(!reviewPath)throw Error('The rubric is incomplete. Set ALEPH_MOCK_REVIEW to the signed-off review file before registering a release.');
  const release=requireApproval(c,evidence,result);
  return {...release,protocol:'blind-v1',revisionId,verdict:result.verdict,verified:result.correctness.verified,
    evidenceHash:digest(evidence),firstPassMinutes:result.timing.trial?.firstPassMinutes??null};
}

export async function verifyCatalog(entry) {
  const c=await candidate(entry.id);
  const {paper}=entry;
  assert.equal(new Set(c.paper.map(q=>q.prompt.trim())).size,c.paper.length,'Repeated stems');
  assert.equal(paper.href,canonical(entry.id));
  assert(forecastPrepared(entry),'Missing the required review or pre-sitting forecast on '+entry.id);
  assert.equal(paper.forecastRevision,c.revisionId,'Question paper, worked key or blueprint changed after approval');
  assert(Date.parse(paper.publishedAt)>=Date.parse(paper.forecastPreparedAt));
  if(needsReview(entry.id)){
    assert.equal(paper.review.revisionId,c.revisionId);
    assert.equal(paper.review.verified,65);
  }
  return compareScoring(c);
}

export async function verifyLive(id) {
  const entry=(await readCatalog()).find(x=>x.id===id);
  assert(entry);
  const counts=await verifyCatalog(entry);
  const get=async path=>{
    const response=await fetch(host+path,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(18000)});
    assert(response.ok,'Cannot read production file '+path+' ('+response.status+')');
    return Buffer.from(await response.arrayBuffer());
  };
  const remote=JSON.parse(await get('/mock-prep/catalog.json')).find(x=>x.id===id);
  assert.deepEqual(remote?.paper,entry.paper,'Live catalog differs from this revision');
  assert(Date.parse(remote.paper.publishedAt)<=Date.now(),'Release time is still in the future');
  const form=await candidate(id);
  for(const file of ['paper.mjs','key.mjs','tags.js']){
    const asset=file==='tags.js'?await readFile(new URL(file,form.folder)).then(()=>file,e=>{
      if(e.code!=='ENOENT')throw e;
      return 'tags.mjs';
    }):file;
    const url=entry.paper.href.replace('index.html',asset);
    assert((await get(url)).equals(await readFile(new URL(asset,form.folder))),'Deployed file mismatch '+asset);
  }
  const res=await fetch(host+'/api/mock-feedback',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action:'forecast-available',paperId:id,revisionId:entry.paper.forecastRevision}),
    signal:AbortSignal.timeout(15000)});
  const data=await res.json();
  assert(res.ok&&data.ready,'Production grading key or forecast unavailable');
  assert.equal(data.gradingRevision,digest(form.paper.map((q,i)=>[q.type,q.marks,form.key[i].answer])),
    'The deployed receipt service is grading a different form');
  console.log('Production matched '+id+' across '+counts.rows+' items, including the actual receipt key and pre-sitting record.');
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,id]=process.argv.slice(2);
  if(mode==='--live'&&id)await verifyLive(id);
  else if(mode==='--catalog'&&!id){
    const mocks=await readCatalog();
    const ids=new Set();
    for(const entry of mocks){
      assert(!ids.has(entry.id),'Repeated catalog id');
      ids.add(entry.id);
      if(!entry.paper?.publishedAt||!/^gate-da-mock-\d{2,}$/.test(entry.id)||Number(entry.id.split("-").at(-1))<5)continue;
      console.log(entry.id,await verifyCatalog(entry));
    }
    assert(ids.has('gate-da-mock-05'));
  }else throw Error('Use --catalog or --live gate-da-mock-NN');
}
