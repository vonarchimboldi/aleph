export function startReview({days, fromSavedIds, reviewQuestions, topics}) {
  const quizId = `days-1-${days}`;
  const storageKey = `aleph.ml-review.${quizId}.v1`;
  const $ = id => document.getElementById(id);
  function node(tag, content) {
    const element = document.createElement(tag);
    if (content !== undefined) element.textContent = content;
    return element;
  }

  function storageWarning() {
    const status = $("storage-status");
    status.textContent = "Browser storage is unavailable. Download your feedback before closing this page.";
    status.hidden = false;
  }

  function load(key) {
    try {return JSON.parse(localStorage.getItem(key));}
    catch {storageWarning();return null;}
  }

  const saved = load(storageKey);
  const savedQuestions = fromSavedIds(saved?.questionIds);
  const questions = savedQuestions ?? reviewQuestions(load(`aleph.ml-review.days-1-${days-1}.v1`));
  const record = savedQuestions ? saved : {
    questionIds: questions.map(question=>question.id), answers:{}, unsure:{}, completedAt:null, reflection:""
  };

  function save() {
    try {localStorage.setItem(storageKey,JSON.stringify(record));}
    catch {storageWarning();}
  }

  function renderQuestion(question, index) {
    const field = node("fieldset");
    field.dataset.question = question.id;
    field.append(node("legend",`${index+1}. ${question.prompt}`));
    for (const [i,choice] of question.choices.entries()) {
      const label = node("label");
      const input = node("input");
      input.name = question.id;
      input.type = "radio";
      input.required = i===0;
      input.value = String(i);
      input.checked = record.answers[question.id]===i;
      label.append(input,node("span",choice));
      field.append(label);
    }
    const label = node("label");
    label.className = "unsure";
    const unsure = node("input");
    unsure.type = "checkbox";
    unsure.dataset.unsure = question.id;
    unsure.checked = Boolean(record.unsure[question.id]);
    label.append(unsure,node("span","I’m unsure about this answer"));
    field.append(label);
    return field;
  }

  function updateProgress() {
    const answered = questions.filter(question=>record.answers[question.id]!==undefined).length;
    $("progress").textContent = `${answered} of ${questions.length} answered`;
  }

  function results() {
    return questions.map(question=>{
      const answer = record.answers[question.id];
      return {id:question.id,topic:question.topic,skill:question.skill,answer,
        correct:answer===question.answer,unsure:Boolean(record.unsure[question.id])};
    });
  }

  function showFeedback(focus=false) {
    $("quiz").hidden = true;
    const root = $("feedback");
    const items = results();
    const count = items.filter(item=>item.correct).length;
    const title = node("h2",`${count} of ${questions.length} correct`);
    title.id = "feedback-title";
    title.tabIndex = -1;
    const breakdown = node("ul");
    for (const [topic,label] of Object.entries(topics)) {
      const group = items.filter(item=>item.topic===topic);
      breakdown.append(node("li",`${label} · ${group.filter(item=>item.correct).length} of ${group.length} correct`));
    }
    const priorities = items.filter(item=>!item.correct || item.unsure)
      .sort((a,b)=>Number(a.correct)-Number(b.correct) || Number(b.unsure)-Number(a.unsure)).slice(0,3);
    const repairs = node("ul");
    for (const result of priorities) {
      const question = questions.find(item=>item.id===result.id);
      const row = node("li");
      const link = node("a",question.skill);
      link.href = "#feedback-"+question.id;
      row.append(link,document.createTextNode(". "+question.repair));
      if(question.repairAnswer) {
        const check=node("details");
        check.append(node("summary","Check the repair after trying it"),node("p",question.repairAnswer));
        row.append(check);
      }
      repairs.append(row);
    }
    root.replaceChildren(title,breakdown,node("h2","What to review next"),
      priorities.length?repairs:node("p","Every answer was correct and none were marked unsure."),
      node("h2","Answers and explanations"));
    for (const [index,question] of questions.entries()) {
      const result = items[index];
      const card = node("article");
      card.id = "feedback-"+question.id;
      card.className = result.correct?"feedback-row":"feedback-row missed";
      card.append(node("h3",`Q${index+1} · ${question.skill}`), node("p",question.prompt),
        node("p",`Your answer · ${question.choices[result.answer]}${result.unsure?" · Marked unsure":""}`));
      if (!result.correct) {
        card.append(node("p","Correct answer · "+question.choices[question.answer]));
        const misconception=question.choiceFeedback?.[result.answer];
        if(misconception) card.append(node("p",misconception));
      }
      card.append(node("p",question.why));
      root.append(card);
    }
    root.hidden = false;
    $("handoff").hidden = false;
    $("reflection").value = record.reflection;
    if (focus) title.focus();
  }

  const form=$("quiz");
  $("questions").append(...questions.map(renderQuestion));
  $("submit").disabled=false;
  updateProgress();
  if (record.completedAt) showFeedback();
  else save();

  form.addEventListener("change",event=>{
    if (record.completedAt) return;
    const input = event.target;
    const id = input.dataset.unsure;
    if (id) record.unsure[id]=input.checked;
    else record.answers[input.name]=Number(input.value);
    save();
    updateProgress();
  });
  form.addEventListener("submit",event=>{
    event.preventDefault();
    if (record.completedAt) return;
    record.answers=Object.fromEntries([...new FormData(form)].map(([id,answer])=>[id,Number(answer)]));
    record.completedAt=new Date().toISOString();
    save();
    showFeedback(true);
  });
  $("reflection").addEventListener("input",event=>{record.reflection=event.target.value;save();});
  $("download").addEventListener("click",()=>{
    const items=results();
    const report={version:1,quiz:`ml-${quizId}`,completedAt:record.completedAt,results:items,reflection:record.reflection.trim()};
    if(questions.some(question=>question.choiceFeedback)) {
      report.review=items.flatMap((result,i)=>{
        if(result.correct&&!result.unsure) return [];
        const question=questions[i];
        return [{id:result.id,prompt:question.prompt,selected:question.choices[result.answer],
          expected:question.choices[question.answer],feedback:question.choiceFeedback?.[result.answer]??"",
          explanation:question.why,repair:question.repair}];
      });
    }
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));
    const link=node("a");
    link.href=url;
    link.download=`aleph-ml-${quizId}-feedback.json`;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
}
