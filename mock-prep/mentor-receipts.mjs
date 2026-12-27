import {sharedFeedback,renderFeedback} from "./feedback.mjs?v=2";

const accessKey = "aleph-study-admin:user-priyanka";

function element(tag, text, attrs={}) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  for (const [name,value] of Object.entries(attrs)) node.setAttribute(name,value);
  return node;
}

export function hasMentorAccess() {
  try {return Boolean(sessionStorage.getItem(accessKey));} catch {return false;}
}

export function mentorReceiptsPanel(paperId, title, onAccess) {
  const panel = element("section","",{class:"panel"});
  panel.append(element("h4",`${title} · Priyanka’s shared score`),
    element("p","Connect Priyanka’s exam browser once for all mocks. The connection can also sync a submitted mock already saved in that browser."));
  const file = element("input","",{type:"file",accept:".json,application/json"});
  const label = element("label","Mentor access file ");
  label.append(file);
  const actions = element("div","",{class:"mock-actions"});
  const refresh = element("button","Refresh submitted scores",{type:"button",class:"small-btn"});
  const makeLink = element("button","Create one-time browser link",{type:"button",class:"small-btn"});
  actions.append(refresh,makeLink);
  const status = element("p","",{role:"status"});
  const results = element("div","");
  const sharing = element("div","");
  panel.append(label,actions,status,results,sharing);
  let token;
  try {token=sessionStorage.getItem(accessKey);} catch {}
  async function request(action) {
    const response = await fetch("/api/mock-receipts",{
      method:"POST",headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(15000),
      body:JSON.stringify({action,paperId,adminToken:token})
    });
    const result = await response.json();
    if (!response.ok) {
      if (response.status===401) throw new Error("Load a current mentor access file to view or share receipts.");
      throw new Error(result.error || "Could not open mock receipts.");
    }
    return result;
  }
  async function load() {
    if (!token) {
      status.textContent = "Load your mentor access file to view shared scores or create a private link.";
      return;
    }
    refresh.disabled = true;
    try {
      const {receipts} = await request("list");
      status.textContent = "";
      results.replaceChildren();
      if (!receipts.length) {
        results.append(element("p","No shared receipt has arrived."));
        return;
      }
      const list = element("ul","");
      for (const receipt of receipts) {
        const day = new Date(receipt.submittedAt).toLocaleString();
        const detail = receipt.answered
          ? `${Number((receipt.scoreThirds/3).toFixed(2))} / ${receipt.maxMarks} · ${receipt.answered} answered · ${receipt.correct} correct · ${receipt.incorrect} incorrect · ${receipt.blank} blank`
          : "Blank submission · 0 answers";
        const item=element("li",`${day} · ${detail}${receipt.source==="answer-sheet"?" · Confirmed answer sheet":""}`);
        const feedback=element("div","");
        const open=element("button","Open screenshot feedback",{type:"button",class:"small-btn"});
        open.onclick=async()=>{
          open.disabled=true;
          feedback.textContent="Loading feedback…";
          try {
            const report=await sharedFeedback(paperId,receipt.attemptId,true);
            if(report) feedback.replaceChildren(renderFeedback(report));
            else feedback.textContent="No screenshot feedback has been saved for this attempt.";
          } catch(error) {feedback.textContent=error.message;}
          finally {open.disabled=false;}
        };
        item.append(open,feedback);
        list.append(item);
      }
      results.append(list);
    } catch(error) {status.textContent=error.message;}
    finally {refresh.disabled=false;}
  }
  file.addEventListener("change",async()=>{
    try {
      const selected=file.files?.[0];
      if (!selected || selected.size>10000) throw new Error("Choose a valid mentor access file.");
      const data=JSON.parse(await selected.text());
      if (typeof data.token!=="string" || !data.token || data.token.length>4000) {
        throw new Error("Choose a valid mentor access file.");
      }
      token=data.token;
      sessionStorage.setItem(accessKey,token);
      onAccess?.();
      await load();
    } catch(error) {status.textContent="Could not load the mentor access file.";}
    finally {file.value="";}
  });
  refresh.addEventListener("click",load);
  makeLink.addEventListener("click",async()=>{
    if (!token) {
      status.textContent="Load your mentor access file first.";
      return;
    }
    makeLink.disabled=true;
    try {
      const {url,expiresAt}=await request("browser-link");
      const field=element("input","",{type:"text",readonly:"",value:new URL(url,location.origin).href});
      const title=element("label","One-time link for Priyanka’s exam browser ");
      title.append(field);
      const copy=element("button","Copy link",{type:"button",class:"small-btn"});
      copy.onclick=async()=>{
        try {
          await navigator.clipboard.writeText(field.value);
          status.textContent="Private link copied.";
        } catch {
          field.select();
          status.textContent="The link is selected. Copy it to share with Priyanka.";
        }
      };
      sharing.replaceChildren(title,copy,element("p","Link expires "+new Date(expiresAt).toLocaleDateString()+"."));
      status.textContent="";
    } catch(error) {status.textContent=error.message;}
    finally {makeLink.disabled=false;}
  });
  load();
  return panel;
}
