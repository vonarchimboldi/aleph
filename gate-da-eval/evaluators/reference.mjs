import {readFileSync} from "node:fs";

export const years=[2024,2025,2026];
export const levels=["D1","D2","D3","D4"];
export const archetypes=["discrimination","application","structure","counterexample","modelling","tracing","representation","synthesis"];
export const subjectNames={
  PS:"Probability and Statistics",LA:"Linear Algebra",CALC:"Calculus and Optimization",
  DSA:"Programming and DSA",DB:"DBMS",ML:"Machine Learning",AI:"AI",
};
const read=name=>readFileSync(new URL("../reference/"+name,import.meta.url),"utf8");

export function loadReference() {
  const index=JSON.parse(read("official-questions.json"));
  const records=new Map(index.map(row=>[row.id,row]));
  const results=[];
  for(const year of years) {
    const questions=read(year+".psv").trim().split("\n");
    if(questions.length!==55) throw Error("Expected 55 annotations for "+year+".");
    for(const line of questions) {
      const [number,subject,concept,prerequisites,level,archetype,seconds,burden,path,insight,misconception,secondPath]
        =line.split("|");
      const id="DA-"+year+"-Q"+number;
      const question=records.get(id);
      if(!question || !subjectNames[subject] || !levels.includes(level) || !archetypes.includes(archetype) ||
          !concept || !prerequisites || !insight || !misconception || !path || !Number.isInteger(Number(seconds)) ||
          Number(seconds)<=0 || !["low","medium","high"].includes(burden)) throw Error("Invalid reference row "+id+".");
      const route=path.split(" > ");
      const sourceNote=secondPath && /^(The official|The keyed)/.test(secondPath);
      results.push({...question,subject:subjectNames[subject],concept,prerequisites:prerequisites.split(","),
        level,archetype,reasoningSteps:route,centralInsight:insight,likelyMisconceptions:[misconception],
        estimatedSeconds:Number(seconds),computationalBurden:burden,alternateStrategies:secondPath&&!sourceNote?[secondPath]:[],
        sourceNotes:sourceNote?[secondPath]:[],annotationStatus:"single-reviewer draft"});
      records.delete(id);
    }
  }
  if(records.size || results.length!==165) throw Error("Historical question index and annotations differ.");
  return results;
}

export function distribution(items, field, categories) {
  return Object.fromEntries(categories.map(category=>[
    category,items.filter(item=>item[field]===category).length
  ]));
}

export function divergence(a,b) {
  const keys=[...new Set([...Object.keys(a),...Object.keys(b)])];
  const total=x=>Object.values(x).reduce((n,v)=>n+v,0);
  const aCount=total(a),bCount=total(b);
  if(!aCount||!bCount) return null;
  return keys.reduce((distance,key)=>{
    const p=(a[key]||0)/aCount,q=(b[key]||0)/bCount,m=(p+q)/2;
    return distance+(p?p*Math.log2(p/m)/2:0)+(q?q*Math.log2(q/m)/2:0);
  },0);
}

export function compareWithReference(items, references,field,categories) {
  const scored=references.filter(row=>row.officialKey.kind!=="marks-to-all");
  const candidate=distribution(items,field,categories);
  const pooled=distribution(scored,field,categories);
  const leaveYearOut=years.filter(year=>scored.some(row=>row.year===year)).map(year=>({
    year,
    divergence:divergence(distribution(scored.filter(row=>row.year===year),field,categories),
      distribution(scored.filter(row=>row.year!==year),field,categories))
  }));
  return {candidate,pooled,referenceCount:scored.length,divergence:divergence(candidate,pooled),leaveYearOut};
}
