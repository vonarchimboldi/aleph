const legacy=new Set(['gate-da-mock-01','gate-da-mock-02','gate-da-mock-03']);
export const requiresForecast=id=>typeof id==='string'&&/^gate-da-mock-\d{2,}$/.test(id)&&!legacy.has(id);
export const validForecastRevision=value=>typeof value==='string'&&/^[a-f\d]{64}$/.test(value);
// Forms 01–05 were already open when the review requirement was introduced.
export const needsReview=id=>requiresForecast(id)&&Number(id.split('-').at(-1))>=6;
// The publisher's timed practice approvals are bound to these exact papers and reviews.
const timedPracticeApprovals = new Map([
  ['gate-da-mock-06', {
    revisionId: 'b89ea32ef12c17d31b6b2249d9af9ea7bb6c63366f5eaa876b2461aa5f13aecc',
    evidenceHash: 'bfdcfb20ad6b82939fff349b6515aa25fd98ee86b71642d2b0565259d0d530c3'
  }],
  ['gate-da-mock-07', {
    revisionId: 'a43f6a023a5c32ffbd01052afbe093f17e6c8c258cfe878f0360e913acd3fb4b',
    evidenceHash: '40c3e846308218d6037412e6a28591f08e549746bcf3077815ce6cb640936efe'
  }]
]);

export function approvedTimedPractice(id,revisionId,evidenceHash) {
  const approval=timedPracticeApprovals.get(id);
  return Boolean(approval && approval.revisionId===revisionId && approval.evidenceHash===evidenceHash);
}

export function forecastPrepared(entry) {
  if(!requiresForecast(entry.id)) return true;
  const paper=entry.paper;
  if(needsReview(entry.id)) {
    const review=paper?.review;
    if(!validForecastRevision(review?.revisionId)||review.protocol!=='blind-v1'||review.verified!==65||
      !validForecastRevision(review.evidenceHash)||review.revisionId!==paper.forecastRevision)return false;
    if(review.mode==='timed-practice') {
      if(!approvedTimedPractice(entry.id,review.revisionId,review.evidenceHash)||
        review.verdict!=='revise'||review.firstPassMinutes!==null||review.timingStatus!=='pending')return false;
    } else if(review.verdict!=='accept'||!Number.isFinite(review.firstPassMinutes)||
      review.firstPassMinutes<=0||review.firstPassMinutes>160)return false;
  }
  const at=Date.parse(paper?.forecastPreparedAt);
  return validForecastRevision(paper?.forecastRevision)&&Number.isFinite(at)&&at<=Date.parse(paper.publishedAt);
}
