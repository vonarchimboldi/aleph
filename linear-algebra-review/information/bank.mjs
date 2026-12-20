import {foundations} from './foundations.mjs';
import {decompositions} from './decompositions.mjs';
import {applications} from './applications.mjs';
import {mc, ms, nat} from './question.mjs';

export const topics = [...foundations, ...decompositions, ...applications];

const baseline = [
  nat('Dot product','Find (2,−1)ᵀ(3,4).',2,'Multiply corresponding coordinates and add: 6−4=2.'),
  nat('Norm','Find the squared Euclidean norm of (2,−3).',13,'Add the squared coordinates: 4+9=13.'),
  mc('Linear combination','For u=(1,2) and v=(0,1), what is 2u−v?',['(1,3)','(2,3)','(2,4)','(2,5)'],'B','Double u, then subtract v coordinate by coordinate.'),
  nat('Matrix entry','Let A=[2,−1;0,3]. What is the second coordinate of A(4,2)?',6,'Take the dot product with the second row (0,3).'),
  ms('Parallel arrows','Which vectors are multiples of (2,3)?',['(4,6)','(−2,−3)','(1,3)','(0,0)'],'ABD','A, B and D use factors 2, −1 and 0 respectively. C would need two different factors.'),
  mc('Systems','Which pair solves x+y=5 and x−y=1?',['(1,4)','(2,3)','(3,2)','(4,1)'],'C','Add the equations to get 2x=6, then y=2.'),
  nat('A missing coordinate','A vector x is perpendicular to (1,2) and x₂=3. Find x₁.',-6,'Use x₁+2·3=0.'),
  ms('Square and rectangular','For A of size 3×2, which expressions are defined?', ['Ax for a column x with two entries','A²','AᵀA','AAᵀ'],'ACD','Multiply only when the inner dimensions match. The bare product AA fails because 2≠3.'),
  nat('Data centering','The observations are 1,4,7. Find the centered value of the first observation.',-3,'Subtract their mean, 4, from 1.'),
  mc('Systems and possible outputs','A maps (x,y) to (x,y,x+y). Which vector cannot be an output?',['(1,2,3)','(0,0,0)','(−1,1,0)','(2,3,6)'],'D','The third coordinate must be the sum of the first two. For D that sum is 5.')
];

const firstReview = [
  mc('Recover the erased direction','A sends (a,b) to (a−b,2a−2b). Which change always leaves the output fixed?',['Add (1,0)','Add (0,1)','Add (1,1)','Add (1,−1)'],'C','Adding the same amount to both inputs leaves their difference unchanged.'),
  nat('Image dimension','A=[1,1,0;0,0,2;0,0,0]. What is the dimension of the space of possible outputs?',2,'The first and second columns agree. The third introduces an independent direction.'),
  ms('Check a subspace','Which sets are subspaces of ℝ³?', ['x₁=0','x₂+x₃=1','span{(1,1,0),(0,1,1)}','Solutions of x₁−x₂=0 and x₃=0'],'ACD','Homogeneous linear equations and spans define subspaces. B excludes zero.'),
  nat('Solve both sensor readings','A sends (a,b,c) to (a+c,b−c). The output is (7,1) and c=2. Find a+b.',8,'The first reading gives a=5 and the second gives b=3.'),
  mc('Image versus input','A sends (a,b,c) to (a−b,b−a,0). Which set is its image?',['All of ℝ³','The plane x₃=0','The line spanned by (1,−1,0)','The line spanned by (1,1,0)'],'C','The first two coordinates are negatives of each other and the third is zero. Every multiple of (1,−1,0) is attainable.'),
  ms('Independent readings','A measures x₁, x₁+x₂, and 2x₁+x₂. Which statements hold?', ['The first two readings determine the third.','The first reading alone determines the second.','There are two independent readings.','Adding the first two reading values gives the third.'],'ACD','The third reading equals the sum of the first two. Knowing x₁ alone leaves x₂ free.'),
  mc('Consistency after elimination','An augmented system reduces to [1,0,2;0,0,0]. The third column is the right-hand side. What is its solution set?',['The point (2,0)','The line {(2,t): t is real}','The line {(t,2): t is real}','The empty set'],'B','The first row gives x₁=2 and the second row places no constraint on x₂.'),
  nat('Two independent equations','Let S be the set of x∈ℝ⁴ with x₁=x₂ and x₃=x₄. Find dim(S).',2,'Pick x₁ and x₃ independently. They fix the other two coordinates.'),
  ms('Which systems erase the same directions?','Which matrices kill every vector (t,t)?',['[1,−1;0,0]','[2,−2;−3,3]','[1,1;0,0]','[0,0;1,−1]'],'ABD','The sum of each row must be zero. The sum of the first row in C is two.'),
  nat('From a measurement to a functional','An observed output gives x₁−x₂=4. What is 3x₁−3x₂?',12,'The requested functional is three times the observed one.')
];

const combined = {
  '1,2': k => nat('What survives the pipeline?',`B sends (a,b,c) to (a+${k}b,c). A sends (r,s) to (r,0,0). Find dim ker(AB).`,2,
    'The first box has a two-dimensional image. The second erases one output direction, so the product has rank one. Rank–nullity in the three-dimensional input gives two.'),
  '4,6': k => ms('Transpose and a projection residual',`Let Q have one unit column u=(1,0,0)ᵀ, and x=(${k},1,1). Which hold for P=QQᵀ and r=x−Px?`,['Qᵀr=0.','Qr is defined.','Px lies in col(Q).','r lies in ker(Qᵀ).'],'ACD',
    'Qᵀ reads one coordinate from a three-vector. Px=(k,0,0) and r=(0,1,1). Q has one input dimension, so Qr is undefined.'),
  '9,10': k => nat('Spectral strength and recoverability',`A=[0,1/${10*k};1,0]. Noise of magnitude 0.1 lies along the weaker left singular direction. Find the error magnitude after inversion.`,k,
    'AᵀA=diag(1,1/(10k)²), so the weak singular value is 1/(10k). Dividing the observation error by it produces k.'),
  '8,9': k => mc('Energy versus stretching',`A=diag(−${k+1},${k}). Which value and sign can xᵀAx have on the unit input direction that A stretches most?`,[`−${k+1}`,`+${k+1}`,`−${k}`,`+${k}`],'A',
    'The two singular values are k+1 and k. The first direction stretches more, but its quadratic form keeps the signed eigenvalue −(k+1).'),
  '10,12': k => mc('What a discarded component costs',`A centered covariance has variances 4 and 1, and the directions match the input singular vectors of a sensor with stretches 1 and 1/${10*k}. Which statement holds?`,['Rank-one PCA retains the first direction; inverse noise in the second is amplified by 10 times k','Rank-one PCA retains the second direction; its inverse attenuates noise','Both directions are erased exactly','Rank-one PCA retains both directions'],'A',
    'PCA keeps variance 4. The weaker sensor still transmits the second direction and inversion magnifies its observation noise by 10k.')
};
const groupsFor = {
  12: [[1,2]],
  13: [[1,2],[4,6]],
  14: [[1,2],[4,6],[9,10]],
  15: [[1,2],[4,6],[8,9],[10,12]]
};

const signature = q => JSON.stringify([q.prompt,q.options]);
const versions = topics.map(make=>Array.from({length:7},(_,index)=>make(index+2)));

function buildDay(day, seen) {
  const current = topics[day-1](2 + (day+1)%4).map((q,index) =>
    ({...q, id:'topic-'+(index+1), covers:[day]}));
  current.forEach(q=>seen.add(signature(q)));
  let review;
  if (day===1) {
    review = baseline.map(q => ({...q, covers:[]}));
  } else if (day===2) {
    review = firstReview.map(q => ({...q, covers:[1]}));
  } else {
    const pairs = groupsFor[day] ?? [];
    const pairedDays = pairs.flat();
    const singleDays = Array.from({length:day-1}, (_,i)=>i+1).filter(n=>!pairedDays.includes(n));
    review = pairs.map((pair,index) => ({...combined[pair](2+(day+index)%5), covers:pair}));
    const used = new Map();
    while (review.length<10) {
      const n = singleDays[(review.length-pairs.length)%singleDays.length];
      const offset = used.get(n) ?? 0;
      const variants = versions[n-1];
      const startItem = (3*day+2*n+offset)%variants[0].length;
      const startVersion = (day+n+offset)%variants.length;
      const candidates = variants[0].flatMap((_,i)=>variants.map((__,j)=>
        variants[(startVersion+j)%variants.length][(startItem+i)%variants[0].length]));
      const fresh = candidates.filter(candidate=>!seen.has(signature(candidate)));
      const item = fresh.find(candidate=>!review.some(q=>q.skill===candidate.skill)) ?? fresh[0];
      if (!item) throw new Error('No fresh review question for Day '+n);
      seen.add(signature(item));
      review.push({...item,covers:[n]});
      used.set(n,offset+1);
    }
    // Mix the earlier topics so their order does not give away the method.
    review.sort((a,b) => ((a.covers[0]*7+day)%17)-((b.covers[0]*7+day)%17));
  }
  review.forEach(q=>seen.add(signature(q)));
  return {review:review.map((q,index) => ({...q,id:'review-'+(index+1)})),current};
}

const seen = new Set();
const practice = topics.map((_,index)=>buildDay(index+1,seen));

export function practiceFor(day) {
  return practice[day-1];
}
