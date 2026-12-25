export const itemWeights={correctness:25,concept:20,authenticity:15,calibration:15,construction:15,originality:10};
export const paperWeights={correctness:25,breadth:20,depth:20,diversity:15,format:10,time:10};

export function weightedScore(ratings,weights) {
  const keys=Object.keys(weights);
  if(Object.keys(ratings).length!==keys.length ||
     keys.some(key=>!Object.hasOwn(ratings,key))) throw Error("Missing or unknown rubric rating.");
  let score=0, assessed=0;
  for(const key of keys){
    const rating=ratings[key];
    if(rating===null) continue;
    if(!Number.isInteger(rating)||rating<0||rating>4) throw Error("Rating must be an integer from 0 through 4.");
    score+=weights[key]*rating/4;
    assessed+=weights[key];
  }
  return {score,assessed};
}
