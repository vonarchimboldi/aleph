import {iris} from "./iris.mjs";
import {confusion,fit,inOriginalUnits,logit,meanFit,score,sigmoid,step,trainScale,transform,xorFeatures,xorRows,zero} from "./model.mjs";
import {flowerChart,lossChart} from "./charts.mjs";

const $ = id => document.getElementById(id);
function node(tag,text,attributes={}) {
  const e=document.createElement(tag);
  if (text!==undefined) e.textContent=text;
  for (const [key,value] of Object.entries(attributes)) e.setAttribute(key,value);
  return e;
}

const decimals=(value,places=3)=>(Math.abs(value)<.5*10**(-places)?0:value).toFixed(places).replace("-","−");
const signed=(value,places=3)=>(value<-.5*10**(-places)?" − ":" + ")+decimals(Math.abs(value),places);

function predictQuestion(id,{prompt,choices,answer,why}) {
  const root=$(id);
  const field=node("fieldset");
  field.append(node("legend",prompt));
  for (const [i,choice] of choices.entries()) {
    const input=node("input",undefined,{type:"radio",name:id,value:i});
    const label=node("label",undefined,{class:"choice"});
    label.append(input,node("span",choice));
    field.append(label);
  }
  const button=node("button","Check my prediction",{type:"button",class:"quiet"});
  const feedback=node("p",undefined,{class:"answer",role:"status",hidden:""});
  button.disabled=true;
  field.addEventListener("change",()=>{button.disabled=false;});
  button.addEventListener("click",()=>{
    const selected=Number(field.querySelector("input:checked").value);
    feedback.textContent=(selected===answer?"Yes. ":"Try this explanation. ")+why;
    feedback.hidden=false;
  });
  root.append(field,button,feedback);
}

predictQuestion("start-question",{
  prompt:"With all weights and bias at zero, what does the model predict?",
  choices:["Every flower has probability 0.","Every flower has probability 0.5.","The model already predicts the class of each training flower."],
  answer:1,why:"Every logit is zero, so its sigmoid is 0.5. The initial model gives the same probability to every flower."
});

predictQuestion("loss-question",{
  prompt:"The probability for a true virginica rises from 0.60 to 0.80. The cutoff is 0.5. What changes for this flower?",
  choices:["Log loss falls and the class stays the same.","The class changes and log loss stays the same.","Both stay the same."],
  answer:0,why:"Both probabilities predict virginica. The model gives more probability to the observed class, so −ln(p) falls."
});

predictQuestion("coefficient-question",{
  prompt:"A coefficient implies a multiplier of 2 on the odds. If the starting probability is 0.25, what is the new probability?",
  choices:["0.50","0.40","0.75"],
  answer:1,why:"The old odds are 1/3. Double them to 2/3. Odds of 2 to 3 give probability 2/(2 + 3) = 0.40."
});

predictQuestion("threshold-question",{
  prompt:"You raise the cutoff from 0.5 to 0.8 after fitting. What must stay the same?",
  choices:["The estimated probability of each flower.","The predicted class of each flower.","The number of true positives."],
  answer:0,why:"The same weights produce the same scores and probabilities. The higher cutoff demands a larger score. It moves the line parallel to itself and can turn predicted positives into negatives."
});

predictQuestion("xor-question",{
  prompt:"What gives the model a chance to separate these four corners?",
  choices:["Run the same two-feature model for more iterations.","Use a higher probability cutoff.","Let the linear score also use the product of the two coordinates."],
  answer:2,why:"Opposite signs give a negative product and matching signs give a positive one. A weight on that product separates the two groups. Changing the cutoff only moves a boundary the existing features can express."
});

predictQuestion("transfer-question",{
  prompt:"A new dataset has positives near the origin and negatives far away in every direction. Which feature would you try?",
  choices:["x₁ + x₂","x₁² + x₂²","x₁ − x₂"],
  answer:1,why:"Squared distance from the origin lets a single weight and a threshold create a circular boundary in the original coordinates. It still needs to be evaluated on held-out data."
});

const training = iris.filter(row=>!row.holdout);
const testing = iris.filter(row=>row.holdout);
const scale = trainScale(training);
const normalized = training.map(row=>({...row,x:transform(scale,row.x)}));
const sample = normalized.find(row=>row.y===1);
const domain = [2.8,7.15,.85,2.65];
let parameters = zero(2);
let history = [meanFit(normalized,parameters).loss];
let showingHoldout = false;

function addRow(tbody,cells) {
  const row=node("tr");
  cells.forEach((value,i)=>row.append(node(i===0?"th":"td",String(value),i===0?{scope:"row"}:{})));
  tbody.append(row);
}

function gradients(derivative) {
  const rate=Number($("step-size").value);
  const values=[parameters.bias,...parameters.weights];
  const slopes=[derivative.bias,...derivative.weights];
  const body=$("gradient-table").tBodies[0];
  body.replaceChildren();
  ["Bias","Length weight","Width weight"].forEach((label,i)=>addRow(body,[
    label,decimals(values[i]),decimals(slopes[i]),decimals(values[i]-rate*slopes[i])
  ]));
  const p=sigmoid(score(parameters,sample.x));
  $("row-example").textContent=`One virginica training row has y = 1, standardized petal length ${decimals(sample.x[0])}, and p = ${decimals(p)}. Its contribution before averaging to the length gradient is (p − y) × x = ${decimals((p-1)*sample.x[0])}.`;
}

function coefficientDisplay(raw,x,p,t) {
  const [length,width]=raw.weights;
  $("equation").textContent=`Log odds = ${decimals(raw.bias)}${signed(length)} × petal length${signed(width)} × petal width`;
  const body=$("coefficient-table").tBodies[0];
  body.replaceChildren();
  ["Petal length","Petal width"].forEach((label,i)=>addRow(body,[
    label,decimals(raw.weights[i]),"× "+decimals(Math.exp(.1*raw.weights[i]),2)
  ]));
  $("petal-length-value").textContent=decimals(x[0],1)+" cm";
  $("petal-width-value").textContent=decimals(x[1],1)+" cm";
  const z=score(raw,x);
  const label=p>=t?"virginica":"versicolor";
  $("probe-result").textContent=`Logit ${decimals(z,2)} · odds ${decimals(Math.exp(z),3)} to 1 · probability ${decimals(p*100,1)}% · predicts ${label}`;
  const longer=sigmoid(z+.1*length);
  $("odds-comparison").textContent=`If this petal were 0.1 cm longer at the same width, its fitted odds would be multiplied by ${decimals(Math.exp(.1*length),2)} and its probability would change from ${decimals(p*100,1)}% to ${decimals(longer*100,1)}%.`;
}

function lineAt({bias,weights:[a,b]}, cutoff) {
  if (Math.hypot(a,b)<1e-9) return null;
  const z=logit(cutoff);
  if (Math.abs(a)>Math.abs(b)) {
    return [domain[2],domain[3]].map(y=>[(z-bias-b*y)/a,y]);
  }
  return [domain[0],domain[1]].map(x=>[x,(z-bias-a*x)/b]);
}

function accuracy(counts,n) {
  return decimals(100*(counts.tp+counts.tn)/n,1)+"%";
}

function renderIris() {
  const cutoff=Number($("cutoff").value);
  const raw=inOriginalUnits(parameters,scale);
  const probe=[Number($("petal-length").value),Number($("petal-width").value)];
  const predict=x=>sigmoid(score(raw,x));
  const derivative=meanFit(normalized,parameters);
  const counts=confusion(training,predict,cutoff);
  const hasLine=Math.hypot(...raw.weights)>1e-9;
  const line=lineAt(raw,cutoff);
  $("updates").textContent=history.length-1;
  $("loss").textContent=decimals(derivative.loss);
  $("train-correct").textContent=`${counts.tp+counts.tn}/${training.length}`;
  $("cutoff-value").textContent=decimals(cutoff,2);
  $("boundary-note").textContent=`At this cutoff, predict virginica when z ≥ logit(${decimals(cutoff,2)}) = ${decimals(logit(cutoff))}.`;
  $("iris-description").textContent=(hasLine?
    "The dashed line marks the cutoff. Green shading predicts virginica and orange shading predicts versicolor.":
    "With zero feature weights, every flower gets the same probability. There is no separating line to plot.")+
    (showingHoldout?" Hollow markers are held-out flowers.":"");
  $("iris-plot").setAttribute("aria-label",`Flower scatter plot. ${$("iris-description").textContent} ${counts.tp+counts.tn} of 80 training flowers are correct.`);
  const chart={domain,xTicks:[3,4,5,6,7],yTicks:[1,1.5,2,2.5],labels:["Petal length (cm)","Petal width (cm)"],
    predict,threshold:cutoff,rows:showingHoldout?iris:training,line,probe,showRegions:hasLine};
  flowerChart($("iris-plot"),chart);
  flowerChart($("boundary-plot"),chart);
  const probability=predict(probe);
  $("boundary-probe").textContent=`Your flower’s probability is ${decimals(100*probability,1)}%. At this cutoff it predicts ${probability>=cutoff?"virginica":"versicolor"}.`;
  $("zoom-label").hidden=history.length<=31;
  lossChart($("loss-chart"),$("zoom-loss").checked?history.slice(0,31):history);
  gradients(derivative);
  coefficientDisplay(raw,probe,predict(probe),cutoff);
  if (showingHoldout) {
    const testCounts=confusion(testing,predict,cutoff);
    const body=$("counts-table").tBodies[0];
    body.replaceChildren();
    addRow(body,["Training (80)",counts.fp,counts.fn,accuracy(counts,training.length)]);
    addRow(body,["Holdout (20)",testCounts.fp,testCounts.fn,accuracy(testCounts,testing.length)]);
  }
}

$("one-step").onclick=()=>{
  const derivative=meanFit(normalized,parameters);
  parameters=step(parameters,derivative,Number($("step-size").value));
  const loss=meanFit(normalized,parameters).loss;
  history.push(loss);
  $("fit-status").textContent=`One step changed training log loss from ${decimals(derivative.loss)} to ${decimals(loss)}.`;
  renderIris();
};

$("fit-model").onclick=()=>{
  const result=fit(normalized,parameters);
  parameters=result.parameters;
  history=history.concat(result.losses.slice(1));
  $("fit-status").textContent=result.converged?"The fit stopped when the gradient was close to zero. Check the line and the coefficients.":
    "The fit stopped at its iteration or precision limit. The reported loss is the last one reached.";
  renderIris();
};

$("reset-model").onclick=()=>{
  parameters=zero(2);
  history=[meanFit(normalized,parameters).loss];
  $("step-size").value=".4";
  $("zoom-loss").checked=false;
  $("fit-status").textContent="The weights and bias are back at zero.";
  renderIris();
};
for (const id of ["step-size","petal-length","petal-width","cutoff","zoom-loss"]) $(id).addEventListener("input",renderIris);
$("holdout").onclick=()=>{
  showingHoldout=!showingHoldout;
  $("evaluation").hidden=!showingHoldout;
  $("holdout").setAttribute("aria-expanded",showingHoldout);
  $("holdout").textContent=showingHoldout?"Hide the held-out flowers and results":"Reveal the held-out flowers and results";
  renderIris();
};
renderIris();

const xorDomain=[-1.45,1.45,-1.45,1.45];
let xorModel=null;
let hasProduct=false;
function showXor() {
  const fitted=xorModel;
  const predict=x=>fitted?sigmoid(score(fitted,xorFeatures(x,hasProduct))):.5;
  const count=confusion(xorRows,predict);
  const line=hasProduct?[[[-1.45,0],[1.45,0]],[[0,-1.45],[0,1.45]]]:null;
  flowerChart($("xor-plot"),{domain:xorDomain,xTicks:[-1,0,1],yTicks:[-1,0,1],labels:["x₁","x₂"],rows:xorRows,
    predict,line,showRegions:hasProduct});
  $("xor-readout").hidden=!fitted;
  $("add-product").disabled=!fitted||hasProduct;
  if (!fitted) {
    $("xor-result").textContent="Fit the two-feature model first. The four dots show the true labels.";
    return;
  }
  $("xor-result").textContent=hasProduct ?
    `Adding the product gives z ≈ ${decimals(fitted.weights[2],2)} × x₁x₂ and ${count.tp+count.tn}/4 correct at cutoff 0.5.` :
    `The fitted model gives p = 0.50 at all four corners. Either constant prediction gets 2/4 right. At zero, the gradient is already zero for both weights and the bias.`;
  const body=$("xor-table").tBodies[0];
  body.replaceChildren();
  for (const {x,y} of xorRows) addRow(body,[x[0],x[1],x[0]*x[1],y,decimals(predict(x),3)]);
}

function fitXor(product) {
  hasProduct=product;
  const rows=xorRows.map(row=>({...row,x:xorFeatures(row.x,product)}));
  xorModel=fit(rows,zero(rows[0].x.length),.02).parameters;
  showXor();
}
$("fit-xor").onclick=()=>fitXor(false);
$("add-product").onclick=()=>fitXor(true);
$("reset-xor").onclick=()=>{xorModel=null;hasProduct=false;showXor();};
showXor();

window.addEventListener("resize",()=>{
  renderIris();
  showXor();
});
