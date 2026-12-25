import {archetypes} from "./reference.mjs";

export function structuralAgreement(pairs) {
  const values={bothStructural:0,firstOnly:0,secondOnly:0,neitherStructural:0};
  const seen=new Set();
  for (const pair of pairs) {
    if (typeof pair.id!=="string" || !pair.id.trim() || seen.has(pair.id) ||
        !archetypes.includes(pair.first) || !archetypes.includes(pair.second) ||
        !["mock","reference"].includes(pair.source)) throw Error("Invalid paired label record.");
    seen.add(pair.id);
  }
  function report(rows) {
    const counts={...values};
    for (const {first,second} of rows) {
      if (first==="structure" && second==="structure") counts.bothStructural++;
      else if (first==="structure") counts.firstOnly++;
      else if (second==="structure") counts.secondOnly++;
      else counts.neitherStructural++;
    }
    const total=rows.length;
    const observed=total?(counts.bothStructural+counts.neitherStructural)/total:null;
    const first=total?(counts.bothStructural+counts.firstOnly)/total:0;
    const second=total?(counts.bothStructural+counts.secondOnly)/total:0;
    const expected=first*second+(1-first)*(1-second);
    return {total,counts,observed,kappa:observed!==null && expected<1?(observed-expected)/(1-expected):null};
  }
  return {mock:report(pairs.filter(pair=>pair.source==="mock")),
    reference:report(pairs.filter(pair=>pair.source==="reference"))};
}
