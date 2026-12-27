export const formats = {
  MCQ: "Single answer", MSQ: "Multiple answers", NAT: "Short answer"
};

export const patterns = {
  wrong:"Wrong option", missing:"Missed correct options only", extra:"Extra options only",
  mixed:"Missing and extra options", below:"Below accepted range", above:"Above accepted range",
  blank:"Left blank"
};

export const causes = {
  knowledge:"Knowledge gap", misconception:"Misconception", representation:"Problem setup",
  strategy:"Method selection", assumption:"Missed assumption", execution:"Calculation or execution",
  timing:"Time management", confidence:"Confidence or attempt decision", "not-covered":"Topic not yet covered",
  concept:"Concept or method", calculation:"Calculation or execution", attempt:"Attempt or timing",
  "not-yet-covered":"Topic not yet covered", unclear:"Cause unclear", pending:"No review yet"
};

export const reviews = {
  confirmed:"Learner agreed", partial:"Learner partly agreed", tutor:"Tutor suggestion",
  working:"Written-work review", disputed:"Learner disagreed", unclear:"Review inconclusive", pending:"No review yet"
};

// Accumulate integer thirds before rounding. A wrong two-mark MCQ costs 2 + 2/3
// relative to full credit, of which only 2/3 was subtracted from the score.
export function summarize(rows) {
  const total=rows.length;
  let correct=0,blank=0,possible=0,thirds=0,penalty=0;
  for(const row of rows) {
    possible+=row.possible;
    const points=Math.round(row.earned*3);
    thirds+=points;
    if(row.earned===row.possible) correct++;
    if(!row.answered) blank++;
    if(points<0) penalty-=points;
  }
  const attempted=total-blank;
  return {total,correct,blank,attempted,wrong:attempted-correct,possible,thirds,penalty,
    lost:possible*3-thirds,accuracy:attempted?correct/attempted:null};
}

export function breakdown(rows,field) {
  const groups=new Map();
  for(const row of rows) {
    const key=row[field];
    if(!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(row);
  }
  return Array.from(groups,([id,items])=>({id,...summarize(items)}))
    .sort((a,b)=>b.lost-a.lost||b.total-a.total||a.id.localeCompare(b.id));
}

export function filterRows(rows,filters) {
  const selected=Object.entries(filters).filter(([,value])=>value);
  return rows.filter(row=>selected.every(([key,value])=>row[key]===value));
}

export function patternDetail(row) {
  const count=(n,label)=>n+" "+label+(n===1?"":"s");
  switch(row.pattern) {
    case "missing":return count(row.missing,"correct option")+" missed, no wrong picks";
    case "extra":return "All correct options selected, "+count(row.extra,"extra pick");
    case "mixed":return row.missing+" missed, "+row.extra+" extra";
    default:return patterns[row.pattern];
  }
}
