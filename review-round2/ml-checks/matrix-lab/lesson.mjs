import {I, J, add, apply, compareTransform, gram, length, operatorSpectrum, rotation, scale, shear,
  signature, singularGeometry, skew, symmetric, symmetricSpectrum} from './matrix.mjs';
import {actionPlot, quadPlot, rotationPlot, stretchPlot} from './plots.mjs';
import {sessions} from './prompts.mjs';
import {mountTutor} from './tutor.mjs';
import {rectangularFit} from './week-model.mjs';

const $ = id => document.getElementById(id);
const text = (id, value) => { $(id).textContent = value; };
const format = value => Math.abs(value) < 5e-4 ? '0' : String(Number(value.toFixed(3)));
const pair = values => '(' + values.map(format).join(', ') + ')';
function operatorLabel(A) {
  const eigen = operatorSpectrum(A);
  if (eigen.values) return pair(eigen.values);
  const a = format(eigen.real), b = format(eigen.imaginary);
  const imag = b === '1' ? 'i' : b + 'i';
  if (a === '0') return '(+' + imag + ', −' + imag + ')';
  return '(' + a + ' + ' + imag + ', ' + a + ' − ' + imag + ')';
}
const matrix = A => '[' + A.map(row=>row.map(format).join(', ')).join('; ') + ']';

function slider(id, draw) {
  $(id).addEventListener('input',draw);
  draw();
}
function unitAt(id) {
  const degrees = Number($(id).value);
  text(id+'-value', degrees+'°');
  const theta = degrees*Math.PI/180;
  return [Math.cos(theta), Math.sin(theta)];
}

const A = shear(2);
function firstSession() {
  const S = symmetric(A), K = skew(A);
  slider('action-angle',()=>actionPlot($('action-plot'),A,unitAt('action-angle'),K,S,$('action-numbers')));
  slider('time',()=>{
    const t = Number($('time').value);
    text('time-value', t+' rad');
    const x = [1,0];
    rotationPlot($('rotation-plot'),t,x,apply(add(I,scale(J,t)),x),apply(rotation(t),x),$('rotation-numbers'));
  });
  const forms = {semi:S,positive:[[3,1],[1,3]],indefinite:[[1,1],[1,-1]]};
  function drawForm() {
    const form = forms[$('form').value];
    const {vectors,values} = symmetricSpectrum(form);
    quadPlot($('form-plot'),form,vectors,unitAt('form-angle'),$('form-numbers'));
    $('form-numbers').textContent += ' S = '+matrix(form)+'. Principal values '+pair(values)+'.';
  }
  $('form').addEventListener('change',drawForm);
  slider('form-angle',drawForm);

  function compare() {
    const B = compareTransform(A,$('transform-rule').value);
    const s = symmetricSpectrum(symmetric(B)).values;
    const singular = singularGeometry(B).sigma;
    text('transform-result','B = '+matrix(B)+'. λ(B) = '+operatorLabel(B)+'. σ(B) = '+pair(singular)+
      '. Rank '+singular.filter(value=>value>1e-8).length+'. Symmetric eigenvalues '+pair(s)+
      '. Signature '+pair(signature(s))+'.');
  }
  $('transform-rule').addEventListener('change',compare);
  compare();
}
function secondSession() {
  const matrices = {shear:A, rotation:J, diagonal:[[2,0],[0,-1]], 'rank-one':[[0,1],[0,0]]};
  function drawStretch() {
    const current = matrices[$('matrix').value], geo = singularGeometry(current);
    const x = unitAt('stretch-angle');
    stretchPlot($('stretch-plot'),current,geo,'full',x);
    const row = document.createElement('tr');
    for (const value of [operatorLabel(current),pair(symmetricSpectrum(symmetric(current)).values),
      pair(symmetricSpectrum(gram(current)).values),pair(geo.sigma)]) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    }
    $('three-spectra').replaceChildren(row);
    text('stretch-numbers','Unit input '+pair(x)+'. Output '+pair(apply(current,x))+'. Length '+format(length(apply(current,x)))+'.');
  }
  $('matrix').addEventListener('change',drawStretch);
  slider('stretch-angle',drawStretch);

  const geo = singularGeometry(A);
  function drawPolar(mode) {
    const turn = mode === 'full';
    $('only-stretch').setAttribute('aria-pressed',String(!turn));
    $('with-turn').setAttribute('aria-pressed',String(turn));
    stretchPlot($('polar-plot'),A,geo,mode);
    text('polar-caption', turn ?
      'RH turns the whole ellipse clockwise by 45°. Its longer axis now lies along u₊.' :
      'H stretches along v₊ and v₋. Its longer output axis still lies along v₊.');
  }
  $('only-stretch').addEventListener('click',()=>drawPolar('stretch'));
  $('with-turn').addEventListener('click',()=>drawPolar('full'));
  drawPolar('stretch');

  slider('target-first',()=>{
    const first=Number($('target-first').value);
    const y=[first,3,2];
    const {estimate,fitted,residual}=rectangularFit(y);
    text('target-first-value',format(first));
    text('rectangular-readout','Target '+pair(y)+' · Fitted coefficients '+pair(estimate)+
      ' · Fitted output '+pair(fitted)+' · Residual '+pair(residual)+'.');
  });
  slider('epsilon',()=>{
    const epsilon=Number($('epsilon').value);
    text('epsilon-value',format(epsilon));
    text('condition-readout',epsilon===0?
      'Rank 1. The second direction is erased. Pseudoinverse reconstruction sets its input coordinate to zero.':
      'Rank 2 · Condition number '+format(3/epsilon)+' · Reconstructed error from observation noise 0.1: '+format(.1/epsilon)+'.');
  });
}

const session = Number(document.body.dataset.matrixSession);
mountTutor(session,sessions[session],session===1?2:5);
if (session === 1) firstSession();
else secondSession();
