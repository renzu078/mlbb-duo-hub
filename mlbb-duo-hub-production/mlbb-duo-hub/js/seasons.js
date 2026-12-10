(async()=>{
  const $=s=>document.querySelector(s);let S;
  const SEASON_STEPS=(what)=>[
    {title:what+"?",text:"All gameplay of the current season will be permanently deleted: every match, victory and defeat, hero statistics, duo combinations, MVP counts, streaks, mission progress, EXP, duo level and unlocked achievements. No copy or archive is kept and this cannot be undone. Player profiles, duo name and settings are not touched.",btn:"I understand, continue"},
    {title:"Final confirmation",text:"This is your last chance. Type RESET to erase this season's progress now.",word:"RESET",btn:"ERASE SEASON"}];
  function render(){
    const t=S.matches.length,w=S.matches.filter(m=>m.win).length,wr=t?Math.round(w/t*100):0,se=S.season,g=Game.compute(S.matches),pct=(a,b)=>Math.min(100,Math.round(a/b*100));
    $("#info").innerHTML=`<h2>${UI.esc(se.name)}</h2><p class="empty">Started ${new Date(se.start).toLocaleDateString([],{day:"numeric",month:"long",year:"numeric"})} · Duo level ${g.level.lvl} · ${g.exp} EXP</p>
    <div class="strip inner">${[["Matches",t],["Wins",w],["Losses",t-w],["Win rate",wr+"%"],["Target matches",se.target],["Target win rate",se.targetWr+"%"]].map(x=>`<div class="st"><b>${x[1]}</b><span>${x[0]}</span></div>`).join("")}</div>
    <div class="pr"><span>Season progress</span><b>${t} / ${se.target}</b></div><div class="bar"><i style="width:${pct(t,se.target)}%"></i></div>
    <div class="pr"><span>Win rate vs target</span><b>${wr}% / ${se.targetWr}%</b></div><div class="bar"><i style="width:${pct(wr,se.targetWr)}%"></i></div>`;
    $("#sName").value=se.name;$("#sTarget").value=se.target;$("#sWr").value=se.targetWr;
  }
  const bad=(n,t,w)=>!n||n.length>30?"Season name must be 1–30 characters.":!(t>=1&&t<=9999)?"Target matches must be 1–9999.":!(w>=1&&w<=100)?"Target win rate must be 1–100.":"";
  async function wipe(cfg,done){
    try{const ts=Date.now(),season={...cfg,start:ts};await DB.resetSeason(season,ts);S.season=season;S.matches=[];Store.status("ok",ts);render();UI.toast(done)}
    catch(e){console.error(e);Store.status("err");UI.toast("Reset failed. Nothing was changed.")}
  }
  $("#sf").onsubmit=async e=>{e.preventDefault();const n=$("#sName").value.trim(),t=+$("#sTarget").value,w=+$("#sWr").value,m=bad(n,t,w);$("#sErr").textContent=m;if(m)return;
    try{S.season={...S.season,name:n,target:t,targetWr:w};await DB.setMeta("season",S.season);await Data.stamp();render();UI.toast("Season settings saved")}catch(x){console.error(x);Store.status("err");UI.toast("Could not save.")}};
  $("#resetBtn").onclick=async()=>{if(await Confirm.run(SEASON_STEPS("Reset this season")))wipe(S.season,"Season reset. Fresh start!")};
  $("#nf").onsubmit=async e=>{e.preventDefault();const n=$("#nName").value.trim(),t=+$("#nTarget").value,w=+$("#nWr").value,m=bad(n,t,w);$("#nErr").textContent=m;if(m)return;
    if(await Confirm.run(SEASON_STEPS("Start a new season")))wipe({name:n,target:t,targetWr:w},"New season started")};
  try{S=await Data.load();render();$("#nName").value="";$("#nTarget").value=S.season.target;$("#nWr").value=S.season.targetWr}catch(e){Data.fail(e)}
})();
