const legacy=new Set(['gate-da-mock-01','gate-da-mock-02','gate-da-mock-03']);
export const requiresForecast=id=>typeof id==='string'&&/^gate-da-mock-\d{2,}$/.test(id)&&!legacy.has(id);
export const validForecastRevision=value=>typeof value==='string'&&/^[a-f\d]{64}$/.test(value);
export function forecastPrepared(entry) {
  if(!requiresForecast(entry.id)) return true;
  const paper=entry.paper;
  const at=Date.parse(paper?.forecastPreparedAt);
  return validForecastRevision(paper?.forecastRevision)&&Number.isFinite(at)&&at<=Date.parse(paper.publishedAt);
}
