import {fitMarginLine,fitXor,lineGeometry,lineTrainingSet,losses,trainPerceptron,updateExample,xorRows} from "./model.mjs";

const $ = id=>document.getElementById(id);
const number = value=>Number(value.toFixed(3)).toString();
const ink = "#18332f";
const green = "#17685c";
const orange = "#a04b26";
const blue = "#354a83";

function node(tag,text) {
  const el=document.createElement(tag);
  if(text!==undefined) el.textContent=text;
  return el;
}

function prediction(id,{question,options,answer,why,button},reveal=()=>{}) {
  const root=$(id), field=node("fieldset"), feedback=node("p"), check=node("button",button);
  field.append(node("legend",question));
  options.forEach((text,index)=>{
    const label=node("label"), input=node("input");
    label.className="choice";
    input.type="radio";
    input.name=id;
    input.value=index;
    label.append(input,node("span",text));
    field.append(label);
  });
  feedback.hidden=true;
  feedback.className="answer";
  feedback.setAttribute("role","status");
  check.type="button";
  check.disabled=true;
  field.addEventListener("change",()=>{check.disabled=false;});
  check.addEventListener("click",()=>{
    const option=Number(field.querySelector(":checked").value);
    feedback.textContent=(option===answer?"Yes. ":"Compare with this result. ")+why;
    feedback.hidden=false;
    reveal();
  });
  root.append(field,check,feedback);
}

function paint(id) {
  const canvas=$(id), ctx=canvas.getContext("2d");
  const {width,height}=canvas;
  ctx.clearRect(0,0,width,height);
  ctx.font="18px system-ui";
  return {ctx,width,height};
}

function line(ctx,x1,y1,x2,y2,color=ink) {
  ctx.beginPath();
  ctx.strokeStyle=color;
  ctx.moveTo(x1,y1);
  ctx.lineTo(x2,y2);
  ctx.stroke();
}

function mark(ctx,x,y,label,support=false) {
  if(support) {
    ctx.beginPath();
    ctx.strokeStyle=blue;
    ctx.lineWidth=2;
    ctx.arc(x,y,13,0,2*Math.PI);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.fillStyle=label===1?green:orange;
  if(label===1) {
    ctx.moveTo(x,y-7);
    ctx.lineTo(x+7,y);
    ctx.lineTo(x,y+7);
    ctx.lineTo(x-7,y);
    ctx.closePath();
  } else ctx.arc(x,y,6,0,2*Math.PI);
  ctx.fill();
}

function table(id,rows) {
  $(id).replaceChildren(...rows.map(([label,...values])=>{
    const row=node("tr"), heading=node("th",label);
    heading.scope="row";
    row.append(heading,...values.map(value=>node("td",value)));
    return row;
  }));
}

function plotLine(rows,geometry,support=[]) {
  const {ctx,width,height}=paint("line-plot");
  const axis=height*.52, x=value=>54+(value+4)*(width-108)/10;
  ctx.lineWidth=1.5;
  if(geometry) {
    const {boundary,margin}=geometry;
    ctx.fillStyle="#e7ecf8";
    ctx.fillRect(x(boundary-margin),32,x(boundary+margin)-x(boundary-margin),axis+10);
    ctx.setLineDash([7,5]);
    for(const at of [boundary-margin,boundary+margin]) line(ctx,x(at),32,x(at),axis+42,blue);
    ctx.setLineDash([]);
    ctx.lineWidth=3;
    line(ctx,x(boundary),24,x(boundary),axis+44,blue);
    ctx.lineWidth=1.5;
    ctx.textAlign="center";
    ctx.fillStyle=blue;
    ctx.fillText("boundary",x(boundary),axis+88);
  }
  line(ctx,x(-4),axis,x(6),axis);
  ctx.textAlign="center";
  ctx.fillStyle=ink;
  for(const {x:value,y} of rows) {
    mark(ctx,x(value),axis,y,support.includes(value));
    ctx.fillStyle=ink;
    ctx.fillText(number(value),x(value),axis+29);
  }
}

function renderMargins() {
  const move=$("move-point").value;
  const rows=lineTrainingSet(move);
  const negative=trainPerceptron(rows,[1,2,0,3]);
  const positive=trainPerceptron(rows,[2,1,3,0]);
  const svm=fitMarginLine(rows);
  const models={negative,positive,svm};
  const geometries=Object.fromEntries(Object.entries(models).map(([key,value])=>[key,lineGeometry(rows,value)]));
  const mode=$("line-model").value;
  const {boundary,margin}=geometries[mode];
  plotLine(rows,{boundary,margin},mode==="svm"?[svm.left,svm.right]:[]);
  table("line-table",[
    ["Perceptron, nearest negative first",number(geometries.negative.boundary),number(geometries.negative.margin)],
    ["Perceptron, nearest positive first",number(geometries.positive.boundary),number(geometries.positive.margin)],
    ["Hard-margin SVM",number(geometries.svm.boundary),number(geometries.svm.margin)]
  ]);
  const active=models[mode];
  $("line-result").textContent=`Boundary at x = ${number(boundary)}. Nearest distance ${number(margin)}. `+
    (mode==="svm" ? `Support vectors at x = ${svm.left} and x = ${svm.right}.` :
      `The perceptron made ${active.updates.length} update${active.updates.length===1?"":"s"}. Its first update used x = ${active.updates[0].x}.`);
  $("line-caption").textContent=mode==="svm"?"Rings mark the support vectors. The blue band spans the two margin boundaries.":
    "The blue band shows the distance from this separator to its nearest point on either side of the boundary.";
}

function plotLosses(margin) {
  const {ctx,width,height}=paint("loss-plot");
  const x=value=>58+(value+2.5)*(width-96)/5;
  const y=value=>height-48-value*(height-75)/3.6;
  const colors=[orange,green,blue];
  ctx.textAlign="center";
  ctx.lineWidth=1.3;
  line(ctx,x(-2.5),y(0),x(2.5),y(0));
  line(ctx,x(-2.5),y(0),x(-2.5),y(3.6));
  ctx.fillStyle=ink;
  for(const t of [-2,-1,0,1,2]) ctx.fillText(t,x(t),y(0)+24);
  for(const t of [1,2,3]) ctx.fillText(t,x(-2.5)-15,y(t)+5);
  ctx.setLineDash([6,5]);
  for(const t of [0,1]) line(ctx,x(t),y(0),x(t),y(3.6),"#88998e");
  ctx.setLineDash([]);
  for(const [index,color] of colors.entries()) {
    ctx.strokeStyle=color;
    ctx.lineWidth=3;
    ctx.beginPath();
    for(let i=0;i<=160;i++) {
      const m=-2.5+i/32;
      const py=y(losses(m)[index]);
      if(i===0) ctx.moveTo(x(m),py);
      else ctx.lineTo(x(m),py);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.fillStyle=color;
    ctx.arc(x(margin),y(losses(margin)[index]),6-index,0,Math.PI*2);
    ctx.fill();
  }
  ctx.font="16px system-ui";
  for(const [i,name] of ["Perceptron","Logistic","SVM hinge"].entries()) {
    ctx.fillStyle=colors[i];
    ctx.fillText(name,240+145*i,34);
  }
}

function renderUpdate() {
  const x={close:.4,wrong:-.8,clear:1.5}[$("visit").value];
  const update=updateExample({x,y:1,w:1,b:0,rate:.5,lambda:.2});
  const rows=losses(update.margin);
  table("update-table",[
    ["Perceptron",number(rows[0]),number(update.perceptron.w),number(update.perceptron.b)],
    ["Logistic",number(rows[1]),number(update.logistic.w),number(update.logistic.b)],
    ["SVM",number(rows[2]),number(update.svm.w),number(update.svm.b)]
  ]);
  $("update-score").textContent=`Signed score m = ${number(update.margin)}. `+
    (update.margin<0?"This point is on the wrong side.":update.margin<1?"This point is correct and inside the hinge margin.":"This point is correct and beyond the hinge margin.");
  plotLosses(update.margin);
}

function plotXor(model,probe) {
  const {ctx,width,height}=paint("xor-plot");
  const left=54, top=20, right=width-24, bottom=height-45;
  const x=value=>left+(value+2)*(right-left)/4;
  const y=value=>bottom-(value+2)*(bottom-top)/4;
  if(model) {
    const cells=48;
    for(let i=0;i<cells;i++) for(let j=0;j<cells;j++) {
      const test=[-2+4*(i+.5)/cells,-2+4*(j+.5)/cells];
      const score=model.score(test);
      ctx.fillStyle=Math.abs(score)<1e-9?"#edf0e9":score>0?"#d7ece3":"#f7e1d4";
      ctx.fillRect(x(-2+4*i/cells),y(-2+4*(j+1)/cells),(right-left)/cells+1,(bottom-top)/cells+1);
    }
  }
  ctx.lineWidth=1;
  line(ctx,left,y(0),right,y(0),"#526d64");
  line(ctx,x(0),top,x(0),bottom,"#526d64");
  ctx.fillStyle=ink;
  ctx.textAlign="center";
  ctx.fillText("x₁",right-12,bottom+27);
  ctx.fillText("x₂",left-18,30);
  for(const row of xorRows) mark(ctx,x(row.x[0]),y(row.x[1]),row.y,Boolean(model?.support.includes(row)));
  if(probe) {
    ctx.beginPath();
    ctx.strokeStyle=ink;
    ctx.lineWidth=2;
    ctx.arc(x(probe[0]),y(probe[1]),8,0,2*Math.PI);
    ctx.stroke();
  }
}

function renderKernel() {
  const mode=$("kernel-model").value, model=fitXor(mode);
  const probe=[Number($("probe-x").value),Number($("probe-y").value)];
  $("probe-x-value").textContent=number(probe[0]);
  $("probe-y-value").textContent=number(probe[1]);
  plotXor(model,probe);
  $("xor-result").textContent=model.separates
    ? "All four corners are separated. All four are support vectors in this example."
    : "The linear soft-margin fit gives every corner a score of zero. With our tie rule it predicts positive for all four and gets two right.";
  const score=model.score(probe);
  $("probe-result").textContent=`Probe score ${number(score)}. `+
    (Math.abs(score)<1e-9?"At the boundary. The tie rule predicts positive.":score>0?"Predict positive.":"Predict negative.");
  $("xor-caption").textContent=model.separates
    ? "Green and orange shade the predicted classes in the original input plane. Blue rings mark the support vectors."
    : "The linear fit ties everywhere in this balanced example. The diamond and circle symbols show the true class.";
}

function reveal(...ids) {
  for(const id of ids) $(id).hidden=false;
}

prediction("margin-prediction",{
  question:"If two perceptrons start at zero and see these four examples in a different order, what can happen?",
  options:["Both must finish at the same threshold.","Both can get every training label right and finish at different thresholds.","At least one must make a permanent training error."],
  answer:1,button:"Fit both perceptrons and the SVM",
  why:"Both orders separate every point in this example. The SVM fits the midpoint of the gap and has the largest nearest-point distance."
},()=>{reveal("line-controls","margin-explanation"); renderMargins();});

prediction("update-prediction",{
  question:"Which rules get a data-driven update from this correctly classified point with signed score 0.4?",
  options:["All three.","Only the perceptron.","Logistic regression and the SVM."],
  answer:2,button:"Run one weight update",
  why:"A score of 0.4 is on the correct side, so the perceptron leaves the weights alone. Logistic loss can still fall, and the hinge is active below 1."
},()=>{reveal("update-experiment"); renderUpdate();});

prediction("kernel-prediction",{
  question:"Which change makes it possible to separate the four XOR corners?",
  options:["Run a linear SVM longer on the same two coordinates.","Let the score use the product of the two coordinates.","Choose a different cutoff for the same linear score."],
  answer:1,button:"Fit and compare the XOR models",
  why:"The product is negative on one diagonal and positive on the other. Switch between the three models below and compare their predicted regions."
},()=>{reveal("kernel-controls","kernel-explanation"); renderKernel();});

prediction("exit-prediction",{
  question:"Which changes what shapes a classifier can separate in the original input plane?",
  options:["Using an informative nonlinear feature, such as a product.","Changing the logistic probability cutoff from 0.5 to 0.8 on the same two raw features.","Changing the perceptron’s order on the same two raw features."],
  answer:0,button:"Check the comparison",
  why:"A new feature changes what a hyperplane can represent. Changing a cutoff or training order can move the separator while it stays within the same family of lines."
});

$("line-model").addEventListener("change",renderMargins);
$("move-point").addEventListener("change",renderMargins);
$("visit").addEventListener("change",renderUpdate);
$("kernel-model").addEventListener("change",renderKernel);
$("probe-x").addEventListener("input",renderKernel);
$("probe-y").addEventListener("input",renderKernel);
plotLine(lineTrainingSet("none"));
plotXor();
