(async()=>{
  const $=s=>document.querySelector(s);let S;
  const STEPS=[
    {title:"Reset ALL data?",text:"This deletes everything stored by MLBB Duo Hub on this device: all matches and gameplay, season information, player profiles, the duo name and your preferences.",btn:"Continue"},
    {title:"Are you absolutely sure?",text:"The app will return to a blank first-run state. There is no archive and no way to undo this.",btn:"Yes, continue"},
    {title:"Final confirmation",text:"Type DELETE to permanently erase all data.",word:"DELETE",btn:"RESET ALL DATA"}];
  async function info(){
    let p="unknown";try{p=navigator.storage&&navigator.storage.persisted?((await navigator.storage.persisted())?"granted":"not granted"):"unsupported"}catch(e){}
    const ts=await DB.getMeta("savedAt");
    $("#store").innerHTML=`<div class="kv2"><span>Saved matches</span><b>${S.matches.length}</b><span>Last saved</span><b>${ts?new Date(ts).toLocaleString():"—"}</b><span>Persistent storage</span><b>${p}</b></div>`;
  }
  $("#wipeBtn").onclick=async()=>{
    if(!(await Confirm.run(STEPS)))return;
    try{
      const ts=Date.now();
      await DB.resetAll({init:true,duo:"My Duo",season:{name:"Season 1",target:100,targetWr:60,start:ts},players:[{nick:"Player 1",id:"",rank:"",fav:"",role:"Fighter"},{nick:"Player 2",id:"",rank:"",fav:"",role:"Support"}],savedAt:ts});
      try{localStorage.clear()}catch(e){}
      UI.toast("All data erased. Restarting…");setTimeout(()=>location.href="../index.html",1200);
    }catch(e){console.error(e);Store.status("err");UI.toast("Reset failed. Nothing was changed.")}
  };
  const lastBk=()=>{let t=null;try{t=localStorage.getItem("duo-last-export")}catch(e){}$("#lastBk").textContent=t?"Last backup exported: "+new Date(+t).toLocaleString():"You have not exported a backup yet."};
  const showErr=l=>{$("#bErr").innerHTML=l.map(x=>`<li>${UI.esc(x)}</li>`).join("")};
  $("#exBtn").onclick=async()=>{try{const b=await Backup.build(),url=URL.createObjectURL(new Blob([JSON.stringify(b,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download=`mlbb-duo-hub-backup-${new Date().toISOString().slice(0,10)}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);try{localStorage.setItem("duo-last-export",Date.now())}catch(e){}lastBk();UI.toast("Backup exported")}catch(e){console.error(e);UI.toast("Export failed.")}};
  $("#imFile").onchange=async e=>{
    const f=e.target.files[0];e.target.value="";showErr([]);if(!f)return;
    if(f.size>10e6){showErr(["The file is too large (max 10 MB)."]);return}
    const r=Backup.parse(await f.text());if(r.errors.length){showErr(["Nothing was imported. "+r.errors[0],...r.errors.slice(1)]);return}
    const i=r.info,ok=await Confirm.run([{title:"Replace all current data?",text:`This backup (duo "${i.duo}", ${i.matches} matches, ${i.season}${i.exportedAt?", exported "+new Date(i.exportedAt).toLocaleString():""}) will REPLACE everything currently stored: ${S.matches.length} matches, the season, profiles and avatars. Your current data will be lost. Tip: export a backup of your current data first.`,btn:"Replace my data"}]);
    if(!ok)return;
    try{await Backup.apply(r.clean);UI.toast("Backup restored. Restarting…");setTimeout(()=>location.href="../index.html",1200)}catch(x){console.error(x);showErr(["Import failed. Your existing data was not changed."])}
  };
  try{S=await Data.load();info();lastBk()}catch(e){Data.fail(e)}
})();
