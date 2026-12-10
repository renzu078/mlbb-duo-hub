// Multi-step confirmation dialogs for destructive actions.
const Confirm=(()=>{
  let d;
  const HTML=`<dialog id="cdlg" class="danger"><form method="dialog"><h2 id="ct"></h2><p id="cx"></p><label class="f" id="cw" hidden>Type <b id="cword"></b> to continue<input id="cin" autocomplete="off"></label><div class="row"><button type="button" class="btn ghost" id="cno">Cancel</button><button class="btn danger" id="cok"></button></div></form></dialog>`;
  const q=s=>d.querySelector(s);
  function ask(s){return new Promise(res=>{
    if(!d){document.body.insertAdjacentHTML("beforeend",HTML);d=document.getElementById("cdlg")}
    q("#ct").textContent=s.title;q("#cx").textContent=s.text;q("#cok").textContent=s.btn||"Continue";
    q("#cw").hidden=!s.word;q("#cin").value="";q("#cword").textContent=s.word||"";q("#cok").disabled=!!s.word;
    q("#cin").oninput=()=>q("#cok").disabled=q("#cin").value.trim()!==s.word;
    q("#cok").onclick=e=>{e.preventDefault();d.close("ok")};q("#cno").onclick=()=>d.close("no");
    d.returnValue="";d.onclose=()=>res(d.returnValue==="ok");d.showModal();
  })}
  // Resolves true only if every step is confirmed; any cancel/Esc stops everything.
  return{async run(steps){for(const s of steps){if(!(await ask(s)))return false}return true}};
})();
