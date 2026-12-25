import {mockFeedbackRequest} from "./feedback.mjs?v=5";
import {connectionHint,mentorView,studyLink} from "./study.mjs";
import {timedMocks} from "./model.mjs";

const $=id=>document.getElementById(id);
const marks=value=>Number(value.toFixed(1)).toString();
const percent=value=>value<.01?"under 1%":value>.99?"over 99%":Math.round(value*100)+"%";
const signed=value=>(value>0?"+":"")+marks(value);
const title=id=>timedMocks[id]?.title??"GATE DA Mock "+Number(id.split("-").at(-1));

function node(tag,text,attrs={}) {
  const element=document.createElement(tag);
  if(text!==undefined) element.textContent=text;
  for(const [name,value] of Object.entries(attrs)) element.setAttribute(name,value);
  return element;
}
function table(columns,rows) {
  const root=node("table");
  const header=node("tr");
  header.append(...columns.map(label=>node("th",label,{scope:"col"})));
  const thead=node("thead"),body=node("tbody");
  thead.append(header);
  for(const row of rows) {
    const tr=node("tr");
    tr.append(...row.map((cell,i)=>node(i?"td":"th",cell,i?{}:{scope:"row"})));
    body.append(tr);
  }
  root.append(thead,body);
  const wrap=node("div","",{class:"forecast-table"});
  wrap.append(root);
  return wrap;
}
function band(range) {
  return marks(range[0])+" to "+marks(range[1]);
}
function render(data) {
  const root=$("forecast-content"),{projection,evidence,forecasts,calibration}=data;
  const current=node("section");
  const exam=data.examProjection;
  if(exam) {
    current.append(node("h2","GATE DA · Estimated marks today"),
      node("p",marks(exam.expected)+" / 100 expected",{class:"signal"}),
      node("p","Central 80% range "+band(exam.interval)+" · "+percent(exam.probabilityTarget)+" chance of reaching "+exam.target+" marks under this model."),
      node("p","Based on "+evidence.mocks+" first submissions covering "+evidence.questions+" items. The reviewer gives equal weight to the 2024, 2025 and 2026 GATE DA mixes, with the usual 15 aptitude marks in each.",{class:"muted"}),
      table(["Historical mix","Expected marks"],exam.years.map(row=>[String(row.year),marks(row.expected)])),
      node("p","These are raw marks out of 100. This model estimates marks under current preparation. Converting them to a scaled score or rank would require the exam cohort’s results.",{class:"muted"}));
  }
  current.append(node("h2","Practice benchmark · Mock 3 mix"),
    node("p",marks(projection.expected)+" / 100 expected",{class:"signal"}),
    node("p","Central 80% range "+band(projection.interval)+" · Model probability of reaching 80 is "+percent(projection.probabilityTarget)+"."),
    node("p",projection.gap>0?marks(projection.gap)+" expected marks below the 80-point target.":
      "The current expectation reaches the 80-point target."),
    node("p",evidence.mocks?
      "Uses "+evidence.mocks+" first mock submissions and the question mix of "+title(data.referencePaper)+" to compare practice results on a fixed form. Its mix is different from the three exam mixes above.":
      "No scored mock is available yet. This estimate is driven by the starting assumptions.",
    {class:"muted"}));
  const details=node("details");
  details.append(node("summary","How to read the uncertainty"),
    node("p","The estimate allows for skipped questions and negative marking. Aleph updates separate estimates for attempting a question and getting it right when attempted. Similar skills share evidence, with more weight on recent mocks and timed browser sittings."),
    node("p","The range allows for changing results across questions and for a good or bad sitting overall. It comes from the current model. A small number of mocks leaves substantial uncertainty about the actual exam, and the model does not know the difficulty of a future GATE paper."),
    node("p","A question retest and a checked practice problem help choose a repair. A fresh mock tests whether that repair carries over under exam conditions."));
  current.append(details,table(["Subject","Expected","Available","Headroom","Scored items used"],
    [...projection.subjects].sort((a,b)=>b.headroom-a.headroom).map(row=>
      [row.subject,marks(row.expected),row.max,marks(row.headroom),row.evidence])));
  current.append(node("p","Headroom measures the difference between full marks and the estimate. It helps rank remedial work alongside the tutor’s diagnosis.",
    {class:"muted"}));

  const log=node("section");
  log.append(node("h2","Forecasts made before the sitting"));
  if(!forecasts.length) log.append(node("p","Aleph will log the first forecast when the next mock is prepared."));
  for(const forecast of forecasts) {
    const card=node("article","",{class:"repair-card"});
    const at=new Date(forecast.frozenAt).toLocaleString();
    card.append(node("h3",title(forecast.paperId)),node("p",
      marks(forecast.expected)+" expected · Central 80% range "+band(forecast.interval)+" · Frozen "+at));
    const audit=data.releaseAudits?.[forecast.paperId];
    if(audit?.omitted?.length) {
      const item=forecast.outcome?.items.find(q=>q.number===60);
      card.append(node("p","Review verdict · Revise. The original form omitted part of the correct response in Q60. Aleph excludes this question from estimates of current preparation."));
      if(item) {
        card.append(node("p","Original record "+marks(forecast.outcome.actual)+" / 100 · With two marks awarded to everyone "+
          (forecast.outcome.actual-item.earned+2).toFixed(2)+" / 100. This comparison leaves the submitted mark intact."));
      }
    } else if(audit) {
      card.append(node("p","Rubric · "+audit.verdict+" · "+audit.checked+
        " of 65 answers meet the proof standard · "+audit.pending+" outstanding · Timing trial pending.",{class:"muted"}));
    }
    if(forecast.examAtFreeze) {
      const saved=forecast.examAtFreeze;
      card.append(node("p","GATE DA estimate at the same cutoff · "+marks(saved.expected)+" / 100 · Central 80% range "+band(saved.interval)));
    }
    if(forecast.outcome) {
      const result=forecast.outcome;
      card.append(node("p",marks(result.actual)+" actual · "+signed(result.error)+" marks versus forecast"),
        table(["Subject","Expected marks","Actual marks","Difference","Attempted vs expected","Correct vs expected"],result.subjects.map(row=>
          [row.subject,marks(row.expected),marks(row.earned),signed(row.error),
            row.actualAttempts+" vs "+marks(row.expectedAttempts),row.actualCorrect+" vs "+marks(row.expectedCorrect)])));
      const focus=result.items.filter(q=>!audit?.omitted?.includes(q.number));
      if(focus.length) {
        const misses=node("details"),list=node("ul");
        misses.append(node("summary","Question-by-question forecast errors"));
        for(const row of focus) list.append(node("li","Q"+row.number+" · "+row.skill+
          " · Expected "+marks(row.expected)+" · Earned "+marks(row.earned)+" · "+signed(row.error)+" vs forecast · "+row.outcome));
        misses.append(list);
        card.append(misses);
      }
    } else card.append(node("p","Awaiting a comparable first timed submission."));
    log.append(card);
  }
  if(data.unpaired.length) log.append(node("p","Earlier results contribute preparation evidence. They are excluded from forecast calibration when there is no comparable forecast made before the sitting."));
  if(calibration.count) log.append(node("p",calibration.withinBand+" of "+calibration.count+
    " actual scores fell within their forecast ranges. Mean absolute error was "+marks(calibration.meanAbsoluteError)+
    " marks. Actual minus expected averaged "+signed(calibration.meanError)+" marks."));
  root.replaceChildren(current,log);
}
$("preparedness-link").href=studyLink("preparedness.html");
$("remedial-link").href=studyLink("remedial.html");
try {
  const data=await mockFeedbackRequest("gate-da-mock-03",undefined,mentorView)("forecast-overview");
  render(data);
} catch(error) {
  const status=$("forecast-status");
  status.textContent=connectionHint([error])||error.message;
  if(!mentorView&&error.status===401) status.append(" ",node("a","Connect this browser",{href:"./connect.html"}));
}
