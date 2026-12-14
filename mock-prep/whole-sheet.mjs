import {createWorkingFile,removeWorkingFile,saveWorkingFiles,workingForMock} from "./working.mjs";
import {parseSheet} from "./answer-sheet.mjs";
import {readWholeSheet} from "./feedback.mjs?v=3";

function node(tag,text,attrs={}) {
  const el=document.createElement(tag);
  if(text!==undefined) el.textContent=text;
  for(const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
  return el;
}

export function wholeSheetPanel(mock,questions,{saveNote,lock}) {
  const section=node("section",undefined,{class:"working-panel",id:"whole-answer-sheet"});
  section.append(node("h3","Upload your whole answer sheet"),
    node("p","Choose one PDF or select all screenshots together. Aleph reads the numbered answers and working from the pages. You can add a short reflection for the entire mock."));
  const form=node("form",undefined,{class:"working-form"});
  const input=node("input",undefined,{type:"file",multiple:"",accept:".pdf,.png,.jpg,.jpeg,.webp",name:"whole-sheet-files"});
  const fileLabel=node("label","Answer sheet or working pages");
  fileLabel.append(input);
  const add=node("button","Attach answer sheet",{type:"submit"});
  const paste=node("button","Paste screenshots here",{type:"button",class:"quiet"});
  const status=node("p",undefined,{role:"status",class:"muted"});
  const files=node("ul",undefined,{class:"working-files"});
  form.append(fileLabel,add,paste,status);
  section.append(form,files);

  const noteField=mock.snapshot?"followUpReflection":"examReflection";
  const note=node("textarea",undefined,{id:"whole-reflection",rows:3,maxlength:2800,
    placeholder:"Where did you get stuck, lose time or feel unsure?"});
  note.value=mock[noteField]??"";
  const noteLabel=node("label",mock.snapshot?"Overall follow-up note (optional)":"Whole-mock reflection (optional)",{for:"whole-reflection"});
  note.addEventListener("change",()=>saveNote(noteField,note.value.trim()));
  section.append(noteLabel,note);

  const hasTimedAnswers=!mock.sheetOnly&&mock.rows.some(row=>row.action==="answered");
  const textBox=node("textarea",undefined,{id:"whole-answers",rows:8,
    placeholder:"1 B\n2 C\n14 ACD\n18 12"});
  const read=node("button","Read my answers from the sheet",{type:"button",class:"quiet"});
  const confirm=node("input",undefined,{type:"checkbox",id:"confirm-final"});
  const confirmLabel=node("label",undefined,{class:"hint"});
  confirmLabel.append(confirm,document.createTextNode(" These are my original answers. Any missing numbers were blank."));
  const sheetStatus=node("p",undefined,{role:"status"});
  if(!mock.snapshot && !hasTimedAnswers) {
    const check=node("details",undefined,{open:""});
    check.append(node("summary","Check the answers Aleph will score"),
      node("p","Review the list after Aleph reads your file. Fix a line here if needed, or paste a numbered list of answers in this single box."),
      read,node("label","Numbered answers",{for:"whole-answers"}),textBox,confirmLabel,sheetStatus);
    section.append(check);
  }
  const finish=node("button","Save reflection and get feedback",{type:"button"});
  if(!mock.snapshot) {
    if(hasTimedAnswers) section.append(node("p","Your submitted Aleph answers are already saved. Attach your working and save the whole reflection in one step."));
    section.append(finish);
  }

  let currentFiles=[];
  async function refresh() {
    currentFiles=await workingForMock(mock.id);
    files.replaceChildren();
    for(const file of currentFiles) {
      const item=node("li",file.name);
      const open=node("button","Open",{type:"button",class:"quiet"});
      open.onclick=()=>{
        const url=URL.createObjectURL(file.blob);
        const link=node("a",undefined,{href:url,target:"_blank",rel:"noopener"});
        link.click();
        setTimeout(()=>URL.revokeObjectURL(url),60000);
      };
      item.append(document.createTextNode(" "),open);
      if(!mock.snapshot||Date.parse(file.addedAt)>=Date.parse(mock.snapshot.savedAt)) {
        const remove=node("button","Remove",{type:"button",class:"quiet"});
        remove.onclick=async()=>{
          try {
            await removeWorkingFile(file.id);
            await refresh();
          } catch(error) {status.textContent=error.message;}
        };
        item.append(remove);
      }
      files.append(item);
    }
  }
  async function attach(selected) {
    if(!selected.length) {status.textContent="Choose the answer sheet or its pages first.";return;}
    add.disabled=true;
    try {
      const fileList=[];
      const rejected=[];
      const numbers=questions.map(q=>q.number);
      for(const file of selected) {
        try {fileList.push(await createWorkingFile(mock.id,file,numbers,true));}
        catch(error) {rejected.push(file.name+": "+error.message);}
      }
      if(fileList.length) await saveWorkingFiles(mock.id,fileList);
      await refresh();
      input.value="";
      status.textContent=[fileList.length?`${fileList.length} ${fileList.length===1?"file":"files"} attached to this mock.`:"",...rejected].filter(Boolean).join(" ");
    } catch(error) {status.textContent=error.message;}
    finally {add.disabled=false;}
  }
  form.onsubmit=event=>{event.preventDefault();void attach([...input.files]);};
  paste.onclick=()=>{status.textContent="Use your normal paste shortcut here.";};
  paste.onpaste=event=>{
    const images=[...(event.clipboardData?.files??[])].filter(file=>file.type.startsWith("image/"));
    if(images.length) {event.preventDefault();void attach(images);}
  };
  read.onclick=async()=>{
    read.disabled=true;
    try {
      const result=await readWholeSheet(mock,questions,message=>{sheetStatus.textContent=message;});
      if(result.count) textBox.value=result.answers;
      confirm.checked=false;
      sheetStatus.textContent=result.count
        ? `Read ${result.count} answers. Check the list before confirming.${result.conflicts.length?" Conflicting entries for "+result.conflicts.map(n=>"Q"+n).join(", ")+".":""}`
        : "Aleph could not identify final answers. You can paste all original answers into the single box.";
    } catch(error) {sheetStatus.textContent=error.message;}
    finally {read.disabled=false;}
  };
  finish.onclick=()=>{
    try {
      if(add.disabled||read.disabled) throw Error("Wait for the attached pages to finish saving or reading.");
      if(!currentFiles.length&&!note.value.trim()&&hasTimedAnswers) throw Error("Attach your working or add a short whole-mock reflection first.");
      let answers=null;
      if(!hasTimedAnswers) {
        answers=parseSheet(textBox.value,questions);
        if(!confirm.checked) throw Error("Confirm that the numbered list contains your original answers.");
      }
      lock({note:note.value.trim(),answers});
    } catch(error) {status.textContent=error.message;}
  };
  refresh().catch(error=>{status.textContent=error.message;});
  return section;
}
