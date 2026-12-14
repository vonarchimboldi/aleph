import {attemptKey,mockRequest,syncSavedMocks} from "./capture.mjs";
import {timedMocks} from "./model.mjs";

const $=id=>document.getElementById(id);
const code=new URLSearchParams(location.hash.slice(1)).get("code");
let hasInvite=/^[A-Za-z0-9_-]{43}$/.test(code??"");
const nonceKey="aleph.mock-browser-claim";
let nonce;
try {
  const saved=JSON.parse(sessionStorage.getItem(nonceKey)||"null");
  if (saved?.code===code) nonce=saved.nonce;
} catch {}
if(!nonce) nonce=[...crypto.getRandomValues(new Uint8Array(32))].map(value=>value.toString(16).padStart(2,"0")).join("");

function show(connected) {
  $("connect").hidden=connected||!hasInvite;
  $("disconnect").hidden=!connected;
  $("retry").hidden=!connected;
}
function status(message) {
  $("connection-status").textContent=message;
}
async function sendSaved() {
  $("retry").disabled=true;
  try {
    const results=await syncSavedMocks();
    const synced=results.filter(item=>item.status==="synced").length;
    const pending=results.some(item=>item.status==="retry"||item.status==="needs-connection");
    status(pending?"A saved attempt is still waiting. Use Sync saved mocks now to retry.":
      synced?`${synced} saved ${synced===1?"mock synced":"mocks synced"} to Aleph. Future submissions sync automatically.`:
      "This browser is connected. Future mock submissions sync automatically.");
  } finally {$("retry").disabled=false;}
}

$("connect").onclick=async()=>{
  $("connect").disabled=true;
  status("Connecting this browser…");
  try {
    try {sessionStorage.setItem(nonceKey,JSON.stringify({code,nonce}));} catch {}
    await mockRequest("browser-connect",{code,nonce});
    history.replaceState(null,"",location.pathname);
    hasInvite=false;
    try {sessionStorage.removeItem(nonceKey);} catch {}
    show(true);
    await sendSaved();
  } catch(error) {status(error.message);}
  finally {$("connect").disabled=false;}
};
$("retry").onclick=sendSaved;
$("disconnect").onclick=async()=>{
  try {
    await mockRequest("browser-disconnect");
    try {
      for(const paper of Object.keys(timedMocks)) localStorage.removeItem(attemptKey(paper)+".mentor-link");
    } catch {}
    show(false);
    status("This browser is disconnected. Saved attempts stay on this browser.");
  } catch(error) {status(error.message);}
};

try {
  const {connected}=await mockRequest("browser-status");
  show(connected);
  if(connected) await sendSaved();
  else status(hasInvite?"Connect this browser before you take a mock or to send an attempt already saved here.":
    "Use a one-time connection link from your mentor to connect this browser.");
} catch(error) {
  show(false);
  status(error.message);
}
