const legacy=new Set(['gate-da-mock-01','gate-da-mock-02','gate-da-mock-03']);
export const requiresForecast=id=>typeof id==='string'&&/^gate-da-mock-\d{2,}$/.test(id)&&!legacy.has(id);
export const validForecastRevision=value=>typeof value==='string'&&/^[a-f\d]{64}$/.test(value);
// Forms 01–05 were already open when the review requirement was introduced.
export const needsReview=id=>requiresForecast(id)&&Number(id.split('-').at(-1))>=6;
export function forecastPrepared(entry) {
  if(!requiresForecast(entry.id)) return true;
  const paper=entry.paper;
  if(needsReview(entry.id)) {
    const review=paper?.review;
    if(!validForecastRevision(review?.revisionId)||review.verdict!=='accept'||review.protocol!=='blind-v1'||review.verified!==65||
      !validForecastRevision(review.evidenceHash)||review.revisionId!==paper.forecastRevision||
      !Number.isFinite(review.firstPassMinutes)||review.firstPassMinutes<=0||review.firstPassMinutes>160)return false;
  }
  const at=Date.parse(paper?.forecastPreparedAt);
  return validForecastRevision(paper?.forecastRevision)&&Number.isFinite(at)&&at<=Date.parse(paper.publishedAt);
}
