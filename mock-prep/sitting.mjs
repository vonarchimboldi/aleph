import {loadMockTests} from "./catalog.mjs";
import {requiresForecast} from "./forecast-release.js";
import {durationMs,validNumeric} from "./mock-01/scoring.mjs";
import {newMock,readBackup,storageKey,tutorLink,version} from "./model.mjs";
import {attemptKey as keyFor,legacyToken,mockRequest,syncAttempt} from "./capture.mjs";

export function startSitting({paper,paperId,title,loadTags}) {
  const $=id=>document.getElementById(id);
  const attemptKey=keyFor(paperId);
  const tokenKey=attemptKey+".mentor-link";
  let syncing=false;
  function captureSyncLink() {
    const fragment=new URLSearchParams(location.hash.slice(1));
    try {
      const linked=fragment.get("sync");
      if(linked && /^[A-Za-z0-9_-]{43}$/.test(linked)) localStorage.setItem(tokenKey,linked);

    } catch {}
    if(fragment.has("sync")) history.replaceState(history.state,"",location.pathname+location.search);
    if(legacyToken(paperId)) $("mentor-connected").hidden=false;
  }
  captureSyncLink();
  let attempt=null, marker=null, fault=false, tick=Date.now(), lastShown="", editingLost=false;

  function report(message,failed=false) {
    $("status").textContent=message;
    $("status").classList.toggle("error",failed);
  }
  function save() {
    try {
      if (localStorage.getItem(attemptKey)!==marker) {
        editingLost=true;
        report("This mock changed in another tab. Reload to continue with the saved attempt.",true);
        return false;
      }
      const encoded=JSON.stringify(attempt);
      localStorage.setItem(attemptKey,encoded);
      marker=encoded;
      return true;
    } catch(error) {
      report("The browser could not save this attempt. Keep this tab open and try again.",true);
      return false;
    }
  }
  try {
    marker=localStorage.getItem(attemptKey);
    if(marker) {
      attempt=JSON.parse(marker);
      if(!attempt?.id || !Number.isFinite(attempt.started) || !attempt.answers || !attempt.flags || !attempt.times ||
         !Number.isInteger(attempt.number) || attempt.number<1 || attempt.number>paper.length) throw Error();
    }
  } catch(error) {
    fault=true;
    attempt=null;
    $("start").disabled=true;
    report("The browser could not open saved mock data.",true);
  }

  function timing(now=Date.now()) {
    if(attempt && !attempt.finished && !document.hidden && !editingLost) {
      const until=Math.min(now, attempt.started+durationMs);
      // Count observed time only. A suspended tab can miss timer callbacks.
      if(until>tick && until-tick<5000) attempt.times[attempt.number]=(attempt.times[attempt.number]||0)+(until-tick);
    }
    tick=now;
  }
  function currentAnswer(number) { return attempt.answers[number]; }
  function answered() {
    return paper.filter(q=>{
      const value=currentAnswer(q.number);
      return q.type==="NAT"?validNumeric(value):Boolean(value?.length);
    }).length;
  }
  function submit(now=Date.now()) {
    if (attempt.finished || editingLost) return;
    timing(now);
    attempt.finished=Math.min(now,attempt.started+durationMs);
    if (!save()) {
      attempt.finished=null;
      return;
    }
    render();
    syncReceipt();
  }
  function remaining() {
    if(!attempt || attempt.finished) return;
    timing();
    if(editingLost) return;
    const left=Math.max(0,attempt.started+durationMs-Date.now());
    const seconds=Math.ceil(left/1000);
    const clock=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,"0")).join(":");
    if(lastShown!==clock){
      $("clock").textContent=clock;
      lastShown=clock;
    }
    if(left<=0) submit();
    else if(left<=5*60*1000 && !$("clock-warning").textContent) $("clock-warning").textContent="Five minutes or less remaining.";
  }
  function updateNav() {
    const total=answered();
    $("answered").textContent=total+" / "+paper.length+" answered";
    const invalid=paper.filter(q=>q.type==="NAT" && currentAnswer(q.number) &&
      !validNumeric(currentAnswer(q.number))).map(q=>q.number);
    $("submission-summary").textContent=total+" answered, "+(paper.length-total)+" unanswered. "+
      (invalid.length?"Incomplete numerical entries at "+invalid.map(n=>"Q"+n).join(", ")+" will count as unanswered. ":"")+
      "Submitting locks this attempt.";
    $("flag").setAttribute("aria-pressed",String(Boolean(attempt.flags[attempt.number])));
    $("flag").textContent=attempt.flags[attempt.number]?"Remove review flag":"Flag for review";
    for(const node of $("numbers").children){
      const number=Number(node.dataset.number);
      const value=currentAnswer(number);
      const recorded=paper[number-1].type==="NAT"?validNumeric(value):Boolean(value?.length);
      node.setAttribute("aria-current",String(number===attempt.number));
      node.dataset.done=recorded;
      node.dataset.review=String(Boolean(attempt.flags[number]));
      node.setAttribute("aria-label","Question "+number+(recorded?", answered":"")+
        (attempt.flags[number]?", flagged":""));
    }
  }
  function navigate(number) {
    if(attempt.finished || editingLost || number<1 || number>paper.length) return;
    if(Date.now()>=attempt.started+durationMs) {submit(); return;}
    timing();
    attempt.number=number;
    save();
    renderQuestion();
    $("question-title").focus();
  }
  function renderQuestion() {
    const root=$("problem"), question=paper[attempt.number-1];
    const title=document.createElement("h3");
    title.id="question-title";
    title.tabIndex=-1;
    title.textContent="Question "+question.number+" · "+question.marks+
      (question.marks===1?" mark":" marks")+" · "+question.type;
    const section=question.number<=10?"General Aptitude":"Data Science and AI";
    $("section-name").textContent=section;
    const prompt=document.createElement("p");
    prompt.className="question-text";
    prompt.textContent=question.prompt;
    const fieldset=document.createElement("fieldset"), legend=document.createElement("legend");
    legend.textContent=question.type==="NAT"?"Enter your numerical answer":
      question.type==="MCQ"?"Choose one option":"Select every option that applies";
    fieldset.append(legend);
    if(question.type==="NAT"){
      const input=document.createElement("input");
      input.type="text";
      input.inputMode="decimal";
      input.maxLength=34;
      input.setAttribute("aria-label","Numerical answer");
      input.value=currentAnswer(question.number)||"";
      const help=document.createElement("p");
      help.className="muted";
      help.id="numeric-help";
      help.textContent="Use a whole number or decimal.";
      input.setAttribute("aria-describedby",help.id);
      input.addEventListener("input",()=>{
        const value=input.value.trim();
        input.setAttribute("aria-invalid",String(Boolean(value) && !validNumeric(value)));
        record(question,value);
      });
      fieldset.append(input,help);
    }else{
      for(const [index,option] of question.options.entries()){
        const letter="ABCD"[index];
        const input=document.createElement("input");
        input.type=question.type==="MCQ"?"radio":"checkbox";
        input.name="choice";
        input.value=letter;
        input.checked=currentAnswer(question.number)?.includes(letter)||false;
        const label=document.createElement("label");
        label.className="choice";
        label.append(input,letter+". "+option);
        input.addEventListener("change",()=>{
          const selection=[...fieldset.querySelectorAll("input:checked")].map(node=>node.value);
          record(question,selection);
        });
        fieldset.append(label);
      }
    }
    root.replaceChildren(title,prompt,fieldset);
    $("previous").disabled=question.number===1;
    $("next").disabled=question.number===paper.length;
    updateNav();
  }
  function record(question,value){
    if(attempt.finished || editingLost) return;
    if(Date.now()>=attempt.started+durationMs) {submit(); return;}
    timing();
    attempt.answers[question.number]=value;
    save();
    updateNav();
  }
  function canRestartBlank() {
    if(!attempt?.finished || editingLost || Object.values(attempt.answers).some(answer=>answer?.length)) return false;
    try {
      const raw=localStorage.getItem(storageKey);
      const mock=raw?readBackup(JSON.parse(raw)).find(log=>log.id===attempt.id):null;
      return !mock?.snapshot;
    } catch {
      return false;
    }
  }
  function render() {
    $("welcome").hidden=Boolean(attempt);
    $("exam").hidden=!attempt || Boolean(attempt.finished);
    $("receipt").hidden=!attempt?.finished;
    if(!attempt) return;
    if(attempt.finished) {
      const count=answered();
      $("receipt-text").textContent=(count===0?"No answers were saved.":count+" answers saved.")+" "+(paper.length-count)+
        " questions unanswered. Unfinished numeric entries count as unanswered.";
      $("blank-restart").hidden=!canRestartBlank();
      const diagnostic=$("diagnostic-link");
      diagnostic.href=tutorLink(paperId,attempt.id);
      diagnostic.hidden=count===0;
      return;
    }
    if(!$("numbers").children.length){
      for (const q of paper) {
        const button=document.createElement("button");
        button.className="quiet";
        button.type="button";
        button.dataset.number=q.number;
        button.textContent=q.number;
        button.onclick=()=>navigate(q.number);
        $("numbers").append(button);
      }
    }
    renderQuestion();
    remaining();
  }
  function showSharedReceipt(message, retry=false) {
    $("shared-receipt").textContent=message;
    $("retry-sync").hidden=!retry;
  }
  async function syncReceipt() {
    if (!attempt?.finished || editingLost || syncing) return;
    if (attempt.answersSynced) {
      showSharedReceipt("Your submission and score are saved in Aleph.");
      return;
    }
    const submitted=attempt;
    syncing=true;
    showSharedReceipt("Syncing your submission with Aleph…");
    try {
      const result=await syncAttempt(paperId,submitted);
      if (attempt!==submitted) return;
      attempt.sharedReceipt=result.receivedAt;
      attempt.answersSynced=true;
      save();
      showSharedReceipt("Your submission and score are saved in Aleph.");
    } catch(error) {
      if (attempt===submitted) showSharedReceipt("Saved in this browser. "+error.message,true);
    } finally {syncing=false;}
  }
  async function restoreSubmitted() {
    try {
      const {attempt:stored}=await mockRequest("restore",{paperId,token:legacyToken(paperId)});
      if (!stored || attempt || fault || localStorage.getItem(attemptKey)!==null) return;
      attempt=stored;
      if (!save()) {attempt=null;return;}
      render();
      syncReceipt();
      openRequestedLog();
    } catch {
      // A first-time visitor may start a new local timer without an existing Aleph account connection.
    }
  }
  $("retry-sync").onclick=syncReceipt;
  window.addEventListener("online",syncReceipt);
  window.addEventListener("focus",syncReceipt);
  window.addEventListener("hashchange",()=>{
    captureSyncLink();
    syncReceipt();
  });
  function startAttempt(forecastRevision) {
    const previous=attempt;
    const now=Date.now();
    attempt={id:crypto.randomUUID(),started:now,number:1,answers:{},flags:{},times:{},finished:null,
      ...(forecastRevision?{forecastRevision}:{})};
    if(!save()) {attempt=previous; return;}
    tick=now;
    lastShown="";
    $("clock-warning").textContent="";
    $("finish").closest("details").open=false;
    render();
    $("question-title").focus();
  }
  $("start").addEventListener("click",async()=>{
    if(attempt||fault) return;
    const button=$("start");
    let forecastRevision;
    if(requiresForecast(paperId)) {
      button.disabled=true;
      try {
        const published=await loadMockTests();
        forecastRevision=published.find(mock=>mock.id===paperId)?.paper.forecastRevision;
        if(!forecastRevision) throw Error("This mock is awaiting its pre-sitting forecast and release.");
        const response=await fetch("/api/mock-feedback",{method:"POST",headers:{"Content-Type":"application/json"},
          signal:AbortSignal.timeout(15000),body:JSON.stringify({action:"forecast-available",paperId,revisionId:forecastRevision})});
        if(!response.ok||!(await response.json()).ready) throw Error("Aleph could not confirm this mock’s saved pre-sitting forecast.");
      } catch(error) {
        report(error.message,true);
        return;
      } finally {button.disabled=false;}
    }
    if(!attempt&&!fault) startAttempt(forecastRevision);
  });
  $("restart").addEventListener("click",()=>{
    if(canRestartBlank()) startAttempt(attempt.forecastRevision);
    else report("The saved attempt or log changed. Reload this page to see its current status.",true);
  });
  $("previous").onclick=()=>navigate(attempt.number-1);
  $("next").onclick=()=>navigate(attempt.number+1);
  $("flag").onclick=()=>{
    if(editingLost || attempt.finished) return;
    attempt.flags[attempt.number]=!attempt.flags[attempt.number];
    save();
    updateNav();
  };
  $("clear").onclick=()=>{
    if(editingLost || attempt.finished) return;
    if(Date.now()>=attempt.started+durationMs) {submit();return;}
    delete attempt.answers[attempt.number];
    save();
    renderQuestion();
  };
  $("finish").onclick=()=>{
    if(answered()===0 && !window.confirm("No answers are saved. Submit a blank exam?")) return;
    submit();
  };
  $("open-log").addEventListener("click",async()=>{
    const button=$("open-log");
    button.disabled=true;
    try{
      if(!attempt?.finished || !save()) return;
      const {tags}=await loadTags();
      const raw=localStorage.getItem(storageKey);
      const mocks=raw?readBackup(JSON.parse(raw)):[];
      if(!mocks.some(mock=>mock.id===attempt.id)){
        if(mocks.length>=100) throw Error("The log archive already contains 100 mocks.");
        const localDay=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Toronto",year:"numeric",month:"2-digit",day:"2-digit"})
          .format(attempt.started);
        const mock=newMock({title,provider:"Aleph",date:localDay,count:paper.length},attempt.id);
        mock.paper=paperId;
        for(const question of paper){
          const n=question.number, actual=currentAnswer(n);
          const answer=question.type==="NAT"?(validNumeric(actual)?actual:""):(actual||[]).join("");
          const ms=attempt.times[n];
          Object.assign(mock.rows[n-1],{subject:tags[n-1].subject,topic:tags[n-1].skill,
            action:answer?"answered":"skipped",answer,timing:ms?"recorded-in-aleph":"unknown",
            time:ms?String(Math.floor(ms/1000)):""});
        }
        if(localStorage.getItem(storageKey)!==raw) throw Error("The mock log changed in another tab. Try again.");
        localStorage.setItem(storageKey,JSON.stringify({version,mocks:[...mocks,mock]}));
      }
      location.href="../index.html?v=8&sheet=1&paper="+encodeURIComponent(paperId)+"&mock="+encodeURIComponent(attempt.id);
    }catch(error){report(error.message,true);}
    finally{button.disabled=false;}
  });
  window.addEventListener("storage",event=>{
    if(event.key===attemptKey && event.newValue!==marker) {
      try {
        const recent=JSON.parse(event.newValue||"null");
        if(attempt?.finished && recent?.id===attempt.id && recent.finished===attempt.finished && recent.answersSynced) {
          attempt=recent;
          marker=event.newValue;
          showSharedReceipt("Your submission and score are saved in Aleph.");
          return;
        }
      } catch {}
      editingLost=true;
      report("This mock changed in another tab. Reload to continue with the saved attempt.",true);
      $("exam").inert=true;
    }
  });
  document.addEventListener("visibilitychange",()=>{tick=Date.now();if(!document.hidden) remaining();});
  window.addEventListener("pagehide",()=>{if(attempt && !attempt.finished && !editingLost){timing();save();}});
  setInterval(()=>{
    if(!attempt || attempt.finished || editingLost) return;
    remaining();
    if(!attempt.finished && !document.hidden) save();
  },1000);
  render();
  $("start").disabled=fault;
  syncReceipt();

  function openRequestedLog() {
    if(new URLSearchParams(location.search).get("review")==="1" && attempt?.finished) $("open-log").click();
  }
  openRequestedLog();
  if(!attempt && !fault) void restoreSubmitted();
  mockRequest("browser-status").then(result=>{
    if(result.connected) $("mentor-connected").hidden=false;
    $("sync-disconnected").hidden=result.connected||Boolean(legacyToken(paperId));
  }).catch(()=>{});
}
