import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {I, J, add, apply, compareTransform, dot, gram, length, multiply, operatorSpectrum, quad,
  rotation, scale, shear, signature, singularGeometry, skew, symmetric, symmetricSpectrum,
  transpose} from '../review-round2/ml-checks/matrix-lab/matrix.mjs';
import {sessions} from '../review-round2/ml-checks/matrix-lab/prompts.mjs';

function close(actual, expected) {
  if (Array.isArray(expected)) {
    assert.equal(actual.length,expected.length);
    actual.forEach((value,index)=>close(value,expected[index]));
  } else assert(Math.abs(actual-expected)<1e-9, 'Expected '+expected+', got '+actual);
}
const A = shear(2);
const S = [[1,1],[1,1]], K = [[0,1],[-1,0]], G = [[1,2],[2,5]];
close(symmetric(A),S);
close(skew(A),K);
close(add(S,K),A);
close(gram(A),G);
close(add(add(multiply(S,S),scale(multiply(K,K),-1)),
  add(multiply(S,K),scale(multiply(K,S),-1))),G);
close(operatorSpectrum(A).values,[1,1]);
close(symmetricSpectrum(S).values,[2,0]);
const {sigma,right,left,H,R,U,V,D} = singularGeometry(A);
close(sigma,[Math.sqrt(2)+1,Math.sqrt(2)-1]);
close(H,scale([[1,1],[1,3]],1/Math.sqrt(2)));
close(R,rotation(-Math.PI/4));
close(multiply(multiply(U,D),transpose(V)),A);
close(multiply(H,H),G);
close(multiply(R,H),A);
close(multiply(transpose(R),R),I);
for(const [i,v] of right.entries()) {
  close(apply(A,v),left[i].map(coordinate=>coordinate*sigma[i]));
  close(length(v),1);
  close(length(left[i]),1);
}
close(dot(...right),0);
close(dot(...left),0);
for(let angle=0;angle<360;angle+=10) {
  const x = apply(rotation(angle*Math.PI/180),[1,0]);
  close(quad(A,x),quad(S,x));
  close(quad(K,x),0);
  close(quad(G,x),length(apply(A,x))**2);
}
const x = [1/Math.sqrt(2),-1/Math.sqrt(2)];
close(quad(A,x),0);
close(length(apply(A,x)),1);
assert.deepEqual(operatorSpectrum(J),{real:0,imaginary:1});
close(singularGeometry(J).sigma,[1,1]);
close(symmetric(J),[[0,0],[0,0]]);
const nilpotent = [[0,1],[0,0]];
close(operatorSpectrum(nilpotent).values,[0,0]);
close(singularGeometry(nilpotent).sigma,[1,0]);
close(multiply(singularGeometry(nilpotent).R,singularGeometry(nilpotent).H),nilpotent);

const inertia = B=>signature(symmetricSpectrum(symmetric(B)).values);
for(const mode of ['similarity','orthogonal','transpose']) {
  close(operatorSpectrum(compareTransform(A,mode)).values,[1,1]);
}
for(const mode of ['independent','orthogonal','transpose']) {
  close(singularGeometry(compareTransform(A,mode)).sigma,sigma);
}
assert.deepEqual(inertia(compareTransform(A,'similarity')),[1,1,0]);
assert.deepEqual(inertia(compareTransform(A,'congruence')),[1,0,1]);

const base = new URL('../review-round2/ml-checks/',import.meta.url);
for(const [idx,file] of ['matrix-quadratic-forms.html','matrix-svd-polar.html'].entries()) {
  const lesson = sessions[idx+1];
  const html = await readFile(new URL(file,base),'utf8');
  assert.equal(lesson.diagnostic.length,3);
  assert(lesson.guided.length>=4 && lesson.assessment.length>=4);
  for (const step of lesson.guided) {
    assert(html.includes('id="'+step.id+'"') && html.includes('id="'+step.result+'" hidden'));
  }
  for (const item of [...lesson.diagnostic,...lesson.assessment,...lesson.guided.flatMap(step=>[step.item,step.followUp])]) {
    assert(item.choices[item.answer] && item.explanation);
    assert.equal(new Set(item.choices).size,item.choices.length);
  }
  for (const nav of ['index.html','../../index.html','../../reports/index.html']) {
    assert((await readFile(new URL(nav,base),'utf8')).includes(file));
  }
}
console.log('Verified the shear, polar factors, singular axes, rank-one case, rotation, invariance counterexamples and tutor wiring.');
