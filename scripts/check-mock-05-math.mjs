// Second mathematical pass. No imports from either key or the authored explanations.
// Positions of the options are specific to the released Mock 5. This is an open audit.
export const checkedRevision='5bdf69d2da0370d54f3036aaf74ecf98ca1d09d1bcff1f3697417da3417907d7';
import assert from 'node:assert/strict';


const range=n=>Array.from({length:n},(_,i)=>i);
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const permutations=xs=>xs.length?xs.flatMap(x=>permutations(xs.filter(y=>y!==x)).map(ys=>[x,...ys])):[[]];
const positions=permutations([...'PQRSTU']).filter(order=>{
 const at=x=>order.indexOf(x);
 return at('P')<at('Q')&&at('S')===at('R')+1&&at('U')===at('T')+1
});
const callCount=n=>n<=1?1:1+callCount(n-1)+callCount(n-3);
const stackOrders=new Set();
function stack(k,left,popped){
 if(popped.length===4)stackOrders.add(popped.join(','));
 if(k<=4)stack(k+1,[...left,k],popped);
 if(left.length)stack(k,left.slice(0,-1),[...popped,left.at(-1)]);
}
stack(1,[],[]);
function quick(xs){
 if(xs.length<2)return 0;
 const [v,...tail]=xs;
 return tail.length+quick(tail.filter(x=>x<v))+quick(tail.filter(x=>x>v));
}
const costs=new Set(permutations(range(7)).map(quick));
const totalByFace=permutations(range(3)).map(xs=>Number(xs[1]<xs[0])+Number(xs[2]<xs[1]));
const triples=['ax1','ax2','ay1','bx1','by2'];
const cells=new Set(triples.flatMap(x=>range(8).map(mask=>[...x].map((a,j)=>mask>>j&1?'*':a).join(''))));
const counts=(d,n)=>d===1?[[n]]:range(n-d+1).flatMap(i=>counts(d-1,n-i-1).map(row=>[i+1,...row]));
const support=range(6).map(i=>i+1).filter(d=>counts(d,6).some(x=>counts(d,6).some(y=>sum(x.map((v,i)=>v*y[i]))===10)));
const b=Math.floor((512-8)/14);
const calls=x=>{
 let visited=0,alpha=-Infinity;
 for(const leaves of [[6,9],[x,8],[7,5,10]]){
  let beta=Infinity;
  for(const value of leaves){
   visited++;beta=Math.min(beta,value);
   if(beta<=alpha)break;
  }
  alpha=Math.max(alpha,beta);
 }
 return visited;
};
function comparisons(seq){
 let a=3,b=4,c=0;
 for(const mark of seq){if(a===0||b===0)break; c++; if(mark==='a')a--;else b--}
 return c;
}
const interleavings=range(128).map(x=>range(7).map(j=>x>>j&1?'a':'b')).filter(x=>x.filter(k=>k==='a').length===3);
const lifts=range(64).map(i=>new Set([i%4,(i>>2)%4,i>>4]).size);
const insertion=[8,3,11,6,4,7,5];
function visits(xs,k) {
 if(xs.length===0)return 0;
 const [p,...tail]=xs;
 return 1+visits(tail.filter(x=>k<p?x<p:x>p),k);
}
const roll=[-100,5,6,6.1,6.5,7,7.5,8,9,100];
const combo=roll.map(x=>calls(x)===5);
export function replay(questions){
 const evaluateOptions=(i,predicate)=>questions[i-1].options.flatMap((s,j)=>predicate(s,j)?['ABCD'[j]]:[]).join('');
 const test=[
 ['C','The favourable finding is qualified. Only the adversative conjunction conveys this.'],
 ['B','Two editors × 90 minutes × 5/12 pages per minute.'],
 ['D','The singular noun list takes a singular verb. The number, one and each also need singular verbs.'],
 ['D','The clockwise quarter-turn sends the northwest vector (−1,1) to (1,1).'],
 ['A','One extra seat relative to sixteen produces the ratio 1/16.'],
 ['D','With minutes a,b, 4(a/3+b/6)=a+b implies a=b.'],
 ['B','The lawn area equation is 4w²−60w+108=0. Reject roots outside (0,6).'],
 ['C','Remove the two lowest and the two highest terms by subtracting their pair sums.'],
 ['A','The path to B then back to distance 1/3 is 5/3 lengths, hence 70×3/5.'],
 [evaluateOptions(10,x=>Number(x)===new Set(positions.map(p=>p.slice(0,3).sort().join(''))).size),'Enumerate every permitted permutation and deduplicate sorted three-talk prefixes.'],
 ['D','Second moment of the error is 3²+2².'],
 ['A','The persistent list receives the first and last calls. The middle call uses another list.'],
 ['AB','Both distinct projections have cardinality two. A scalar count emits one row and the unsuppressed projection emits three.'],
 [evaluateOptions(14,s=>{const [x,y]=s.replaceAll('−','-').match(/-?\d+/g).map(Number);return 2*x-y+1<0}),'Class zero requires a strictly negative linear score. Test all four points, including ties.'],
 ['C','Idempotent with kernel span(1,−1). An orthogonal map or a shear would have full rank, orthogonal projection would kill the vertical axis.'],
 ['B','After S enqueues A,B,C, A discovers D and B discovers E before C expands.'],
 [5*2,'A Taylor quadratic coefficient is the derivative divided by 2 factorial.'],
 [sum(lifts)/4,'Sum occupied lifts over 64 assignments and scale by 16/64.'],
 [evaluateOptions(19,s=>stackOrders.has(s.replaceAll(' ',''))),'Enumerate all legal push and pop histories and test every listed order.'],
 ['BCD','The positive set only grows. Recall has a fixed denominator. A single additional false positive disproves precision.'],
 [b,'Reserve the pointer from the 512-byte budget before doing integer division by 14.'],
 ['C','The two reflected tails have probability 0.14 each. The central probability is 0.72.'],
 ['B','Keys occupy slots 5,6,0. Probe past the tombstone in 6 and stop in 0, on probe three.'],
 ['A','At a balanced node the four values in the offered order are 1/2, 0, 1 and 1/4. Gini also vanishes at the endpoints.'],
 [(6+7-5)/2,'The coordinate combination second plus third minus first isolates twice the required coefficient.'],
 ['AB','Y fixes the magnitude, leaving the conditional mean zero. Covariance vanishes. The event Y=0 determines X=0. Y takes both 0 and 1.'],
 ['A','Set difference compares full tuples. Product joins domains and the other two operations are unary.'],
 [callCount(6),'Count every call with base cost one and recurse on n−1 and n−3.'],
 ['AC','Reflection preserves the mean and the squared deviations. The counterexample (0,0,3) changes the median and maximum.'],
 ['D','By the chain rule the slope is 4−2c.'],
 ['BCD','C must occur in each key. Closure of AC,BC,CD gives ABCD in each case and each subset is insufficient. AD misses C.'],
 [visits(insertion,4.5),'Restrict the insertion order to the half containing the search value at every pivot and count the visited nodes.'],
 ['B','Given the total, the two events have conditional allocation probabilities 1/3 and 2/3. The first interval gets both with probability 1/9.'],
 ['A','Writing 3n separate array entries costs at least 3n writes. Sortedness and bounds on reads or comparisons alone imply no such write count.'],
 ['B','Compare distances 3c and 2. For positive c the boundary is 2/3.'],
 ['CD','Each request needs a witness. Empty requirements qualify everyone, more requests can only restrict. Duplicate witnesses do not matter and a wrong skill can replace a missing one in the count.'],
 ['A','Of six equally likely faces two guarantee the desired card. Three further faces give it probability 1/2, giving 7/12.'],
 [evaluateOptions(38,t=>{const a=JSON.parse(t);for(let i=0;i<a.length;i++){const j=a[i];[a[i],a[j]]=[a[j],a[i]]}return a.every((v,i)=>v===i)}),'Replay each swap with the index saved before mutation. Check the end state for each permutation.'],
 ['ABD','The score is (x₁−x₂)(2+x₁+x₂). The map negates both factors. Both lines give zero. Positive points in opposite sectors can have a zero-score midpoint.'],
 ['C','A difference of readings removes b. The allowed vector (t,−t,t) varies all the other quantities with zero readings.'],
 [2**2,'After eliminating B the factor scope is A,C,D. The evidence on C,D and summation over C leave A,D.'],
 ['D','Use uniform odd-parity triples for feasibility. Each singleton has probability at most the probability that two specified bits are zero, namely 1/4.'],
 [2**2,'Traversal endpoints force two root subtrees, each with one invisible child orientation.'],
 ['ABD','A and C each determine a one-sided projection. The join through B in AB,BC,CD can mix two different A values sharing B.'],
 ['D','Duplicate data halve the effective ridge coefficient. The optimality inequalities for the two solutions imply training error weakly falls and norm weakly rises. One scalar unit row with unit penalty gives 1/2 and 2/3.'],
 [range(9).find(t=>t-t*t/16===3),'The integrated tail of the clipped variable is t−t²/16. Test the permitted integer cutoffs, using monotonicity for uniqueness.'],
 ['CD','Values agree regardless of coefficients. Matching slopes requires a=1. Then slopes of the derivatives must match, forcing b=1/2. With b=0 and a=1 the function increases through zero.'],
 ['C','A finalizes with 2 and T with 4 before B. The alternatives 5+x and 7+x both beat those costs iff x<−3.'],
 ['BD','Testing against u shows the null vector of A+uvᵀ is perpendicular to v, hence zero. For the Gram update use the sum of squares. The superdiagonal shift with u=e₃,v=e₁ defeats both remaining updates.'],
 [cells.size,'Project five records under all eight masks and count the union of the resulting cells.'],
 [Math.round(12*(sum(totalByFace.map(x=>x*x))/6-(sum(totalByFace)/6)**2)),'Count the two descents for every equiprobable relative order. Scale the population variance by 12.'],
 ['A','Per-input uniqueness gives the first implication. On two elements identity refutes the common witness and a constant relation refutes injection and surjection.'],
 ['D','The second row minus twice the first has the required value. Their difference gives −3. The remaining rows have nonzero inner product with the training null direction (1,−1,1).'],
 [evaluateOptions(54,s=>costs.has(Number(s))),'Enumerate all 7! permutations under stable first-pivot partitioning and test every comparison count.'],
 ['B','Let p be the probability after an odd. The chance from a fresh start is 1/6+p/2+q/3=q. Then p=1/6+q/3 solves to 1/3.'],
 [evaluateOptions(56,x=>Number(x)===Math.max(...support)),'Enumerate positive compositions of 6 on the common support and retain dot products equal to 10.'],
 [Math.round(100*(.5-.32/2-.25)),'Dissimilarity is twice the average P−P². Subtract the square of the mean to get the variance and scale it.'],
 [2**2+3**2,'The image has dimension 6/3. A matrix commuting with the projector is block diagonal in its image-kernel basis.'],
 ['ACD','First costs differ by horizontal distance alone. For these memberships the horizontal means stay put and vertical residual squares grow. Using centres (0,0),(4,0) and points (0,0),(0,3),(4,3) flips the middle point on the next assignment after stretching.'],
 [evaluateOptions(60,label=>{
    const expression=label.replaceAll(' ','').replaceAll('≤','<=').replaceAll('≥','>=');
    const covers=x=>expression.split('or').some(term=>{
      const valid=term.match(/^(?:(\d+)(<|<=))?x(<=|>=|<|>)(\d+)$/);
      if(!valid) return false;
      const [,lo,low,op,limit]=valid;
      return (!lo||(low==='<' ? Number(lo)<x : Number(lo)<=x)) &&
        ({'<':x<limit,'>':x>limit,'<=':x<=limit,'>=':x>=limit})[op];
    });
    return roll.every((x,j)=>covers(x)===combo[j]);
  }),'The only changes are at 6 (cut in M) and 7 (cut in R). Walk each open region, both equalities and the cap at 8.'],
 [interleavings.filter(x=>comparisons(x)===5).length,'Enumerate each origin string with three symbols of one kind and four of the other. Count emissions before one list empties.'],
 ['AD','The foreign key can live on the many side with no uniqueness on lab. A membership table needs both uniqueness and coverage on researcher. A row on the lab cannot allow zero or arbitrary members.'],
 ['B','At stationary t=√a the value ties the left endpoint exactly when (t−1)(t+2)²=0. For t≥2 the function decreases on the interior.'],
 ['C','Compare 0.6 with p and 3(1−p). Strict inequalities give 0.6<p<0.8.'],
 [3*2*2,'Each simultaneous pair-sum update is a linear change of columns with determinant two.']
];
assert.equal(test.length,65);
 return test.map(([answer,proof],i)=>{
  const optionTruth=typeof answer==='string'?[...'ABCD'].map(s=>answer.includes(s)):undefined;
  return {number:i+1,proof,answer,optionTruth};
 });
}
