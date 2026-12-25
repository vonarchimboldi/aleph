import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {mintStudyAdminToken} from './study-admin.mjs';
import {forecastPrepared,requiresForecast} from '../mock-prep/forecast-release.js';

const catalogPath=new URL('../mock-prep/catalog.json',import.meta.url);
const catalog=JSON.parse(await readFile(catalogPath,'utf8'));
const [id,mode]=process.argv.slice(2);
if(!requiresForecast(id)||mode&&mode!=='--check') throw Error('Use node scripts/prepare-mock-release.mjs gate-da-mock-NN [--check].');
const entry=catalog.find(mock=>mock.id===id);
if(!entry?.paper?.href) throw Error('Add the finished candidate to the catalog before preparing its release.');
const href=new URL(entry.paper.href,'https://aleph-alpha.io/');
const folder='/mock-prep/mock-'+id.split('-').at(-1)+'/';
if(href.origin!=='https://aleph-alpha.io'||href.pathname!==folder+'index.html') throw Error('The candidate must use its canonical mock folder.');
const location=new URL('..'+folder,import.meta.url);
const {paper}=await import(new URL('paper.mjs',location));
const {key}=await import(new URL('key.mjs',location));
const tags=await import(new URL('tags.js',location)).catch(error=>{
  if(error.code!=='ERR_MODULE_NOT_FOUND') throw error;
  return import(new URL('tags.mjs',location));
}).then(module=>module.tags);
if(paper.length!==65||key.length!==65||tags.length!==65||
  paper.some((q,i)=>q.number!==i+1||key[i].number!==q.number||tags[i].number!==q.number)) {
  throw Error('The paper, key and tags must agree on all 65 question numbers.');
}
const blueprint=paper.map((q,i)=>({number:q.number,type:q.type,marks:q.marks,subject:tags[i].subject,skill:tags[i].skill.trim()}));
const revisionId=createHash('sha256').update(JSON.stringify({paper,key,blueprint})).digest('hex');
// Review before minting any admin credential or freezing the learner's score.
const {auditRelease}=await import('./mock-release-checks.mjs');
const review=await auditRelease(id,revisionId,process.env.ALEPH_MOCK_REVIEW);
if(mode==='--check' && review?.evidenceHash!==entry.paper.review?.evidenceHash)
  throw Error('The approved evidence differs from the catalog review stamp.');

if(mode==='--check') {
  if(!forecastPrepared(entry)||entry.paper.forecastRevision!==revisionId) throw Error('The published candidate does not match the frozen forecast.');
  console.log('Forecast stamp and candidate agree.');
} else {
  const privateKey=await readFile(process.env.ALEPH_STUDY_KEY??'/Users/abhinav/.local/share/aleph/review-publisher-private.pem');
  const adminToken=mintStudyAdminToken(privateKey,'user-priyanka');
  const response=await fetch('https://aleph-alpha.io/api/mock-feedback',{method:'POST',
    signal:AbortSignal.timeout(30000),headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action:'forecast-freeze',adminToken,paperId:id,revisionId,blueprint})});
  const result=await response.json();
  if(!response.ok) throw Error(result.error??'The forecast could not be frozen.');
  const {forecast}=result;
  if(forecast.paperId!==id||forecast.revisionId!==revisionId||!Number.isFinite(forecast.frozenAt)) throw Error('Unexpected forecast receipt.');
  const publishedAt=Date.parse(entry.paper.publishedAt);
  entry.paper={...entry.paper,...(review?{review}:{}),forecastRevision:revisionId,forecastPreparedAt:new Date(forecast.frozenAt).toISOString(),
    publishedAt:new Date(Math.max(Number.isFinite(publishedAt)?publishedAt:0,forecast.frozenAt)).toISOString()};
  await writeFile(catalogPath,JSON.stringify(catalog,null,2)+'\n');
  // Only the fingerprint and time go into the public catalog.
  console.log('Before-sitting forecast registered for '+id+'. Run --check and then --live after deployment.');
}
