export function mountTutor(session, spec, displaySession = session) {
  const storageKey = 'aleph:matrix-geometry:v1:'+session;
  const $ = id => document.getElementById(id);
  const starter = {diagnostic:[],guided:{},assessment:[],notes:''};
  let state = starter;
  let storageAvailable = true;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved?.diagnostic && saved?.guided && saved?.assessment) state = saved;
  } catch {
    storageAvailable = false;
  }
  function save() {
    try { localStorage.setItem(storageKey,JSON.stringify(state)); }
    catch { storageAvailable = false; }
    if (!storageAvailable) {
      $('reflection').nextElementSibling.textContent = 'This browser cannot save progress. Download your notes before closing.';
    }
  }
  function node(tag, text, css) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (css) element.className = css;
    return element;
  }
  function button(label, fn, css = '') {
    const control = node('button',label,css);
    control.type = 'button';
    control.addEventListener('click',fn);
    return control;
  }
  function ask(parent, item, label, onSubmit) {
    const form = node('form');
    const field = node('fieldset');
    field.append(node('legend',item.prompt));
    for (const [i,choice] of item.choices.entries()) {
      const row = node('label',choice,'choice');
      const radio = node('input');
      radio.type = 'radio';
      radio.name = 'choice';
      radio.value = i;
      radio.required = true;
      row.prepend(radio);
      field.append(row);
    }
    field.append(node('button',label));
    form.append(field);
    form.addEventListener('submit',event=>{
      event.preventDefault();
      onSubmit(Number(new FormData(form).get('choice')));
    });
    parent.append(form);
  }
  function answers(parent, items, responses, diagnostic) {
    const score = responses.filter((answer,index)=>answer===items[index].answer).length;
    const summary = node('p', (diagnostic?'Starting check':'Independent check') + ' · ' +
      score + ' of ' + items.length + ' correct.', 'success');
    summary.setAttribute('role','status');
    const dl = node('dl',undefined,'skill-list');
    for (const [index,item] of items.entries()) {
      const correct = responses[index]===item.answer;
      dl.append(node('dt',item.skill+' · '+(correct?'Correct on first try':'Revisit')),
        node('dd',item.explanation));
    }
    parent.replaceChildren(summary,dl);
  }
  function ordered(parent, group, diagnostic) {
    const items = spec[group];
    const responses = state[group];
    const index = responses.length;
    if (index === items.length) {
      answers(parent,items,responses,diagnostic);
      if (diagnostic) {
        $('teaching').hidden = false;
        showStage(0);
      }
      return;
    }
    parent.replaceChildren(node('p','Question '+(index+1)+' of '+items.length,'muted'));
    ask(parent,items[index],index===items.length-1?'Finish and check':'Save answer and continue',answer=>{
      responses.push(answer);
      save();
      ordered(parent,group,diagnostic);
    });
  }

  const stages = spec.guided.map(step=>$(step.id).closest('section'));
  const last = $('assessment').closest('section');
  stages.forEach(section=>section.hidden=true);
  last.hidden = true;

  function showStage(index) {
    if (index === spec.guided.length) {
      last.hidden = false;
      ordered($('assessment'),'assessment',false);
      return last;
    }
    const step = spec.guided[index];
    const parent = $(step.id);
    const section = stages[index];
    const result = $(step.result);
    section.hidden = false;
    const entry = state.guided[step.id] ??= {tries:[],followUps:[],revealed:false,advanced:false};
    parent.replaceChildren();
    function reveal() {
      entry.revealed = true;
      save();
      const message = node('p',step.item.explanation,'answer');
      message.setAttribute('role','status');
      parent.replaceChildren(message);
      result.hidden = false;
      if (entry.advanced) showStage(index+1);
      else {
        const next = button(index===spec.guided.length-1?'Start the independent check':'Go to the next question',()=>{
          entry.advanced = true;
          next.remove();
          save();
          const following = showStage(index+1);
          const heading = following.querySelector('h2');
          heading.tabIndex = -1;
          heading.focus();
        },'secondary');
        result.append(next);
      }
    }
    function original(otherAttempt) {
      parent.replaceChildren();
      ask(parent,step.item,step.button,answer=>{
        entry.tries.push(answer);
        save();
        if (answer === step.item.answer || entry.tries.length >= 2) reveal();
        else narrower();
      });
      if (otherAttempt) parent.append(button('Show worked explanation',reveal,'secondary'));
    }
    function narrower() {
      parent.replaceChildren(node('p','Try a smaller step before making a second prediction.','follow-up'));
      ask(parent,step.followUp,'Check this smaller step',answer=>{
        entry.followUps.push(answer);
        save();
        original(true);
        const help = node('p',answer===step.followUp.answer?step.followUp.explanation:
          'Try this part on paper. '+step.followUp.explanation,'follow-up');
        help.setAttribute('role','status');
        parent.prepend(help);
      });
      parent.append(button('Show worked explanation',reveal,'secondary'));
    }
    if (entry.revealed) reveal();
    else if (entry.tries.length && !entry.followUps.length) narrower();
    else original(Boolean(entry.tries.length));
    return section;
  }

  ordered($('diagnostic'),'diagnostic',true);
  const reflection = $('reflection');
  reflection.value = state.notes;
  reflection.addEventListener('input',()=>{state.notes=reflection.value;save();});
  $('save-summary').addEventListener('click',()=>{
    const lines = ['Matrix Geometry · Session '+displaySession];
    for (const group of ['diagnostic','assessment']) {
      lines.push('', group === 'diagnostic'?'Starting checks':'Independent checks');
      for (const [index,answer] of state[group].entries()) {
        const item = spec[group][index];
        lines.push(item.skill+' · '+(answer===item.answer?'Correct':'Revisit')+' · '+item.choices[answer]);
      }
    }
    lines.push('', 'Predictions');
    for (const step of spec.guided) {
      const data = state.guided[step.id];
      if (!data?.tries.length) continue;
      lines.push(step.item.skill+' · '+step.item.choices[data.tries[0]]+
        (data.followUps.length?' · Used a smaller step':''));
    }
    lines.push('', 'Reflection', state.notes);
    const url = URL.createObjectURL(new Blob([lines.join('\n')+'\n'],{type:'text/plain;charset=utf-8'}));
    const link = node('a');
    link.href = url;
    link.download = 'matrix-geometry-session-'+displaySession+'-notes.txt';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
}
