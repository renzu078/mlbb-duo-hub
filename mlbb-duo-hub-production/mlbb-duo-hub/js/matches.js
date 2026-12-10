// Shared add/edit match dialog with searchable hero picker, plus delete.
const Matches=(()=>{
  let S,onChange,dlg,slot=1,pick={1:"",2:""},editing=null;
  const $=s=>dlg.querySelector(s);
  const HTML=`<dialog id="dlg"><form id="matchForm" method="dialog"><h2 id="dt"></h2>
  <div class="seg"><label><input type="radio" name="res" value="win" checked><span>Victory</span></label><label><input type="radio" name="res" value="loss"><span>Defeat</span></label></div>
  <div class="slots"><button type="button" class="slot on" data-i="1"></button><button type="button" class="slot" data-i="2"></button></div>
  <input id="hq" placeholder="Search hero or role…" autocomplete="off"><div class="hgrid" id="hg"></div>
  <label class="f">MVP<select id="mvp"><option value="0">None</option><option value="1"></option><option value="2"></option></select></label>
  <label class="f">Note (optional)<input id="note" maxlength="120"></label>
  <p class="err" id="derr"></p><div class="row"><button type="button" class="btn ghost" id="cancel">Cancel</button><button class="btn" id="save">Save match</button></div></form></dialog>`;
  function slots(){dlg.querySelectorAll(".slot").forEach(b=>{const i=+b.dataset.i,h=pick[i];
    b.classList.toggle("on",i===slot);
    b.innerHTML=`<small>Player ${i} · ${UI.esc(S.players[i-1].nick)}</small><span class="sv">${h?UI.hp(h)+UI.esc(h):"Choose hero"}</span>`})}
  function grid(){const q=$("#hq").value.trim().toLowerCase();
    $("#hg").innerHTML=HEROES.filter(h=>(h+" "+HERO_INFO[h].role).toLowerCase().includes(q)).sort().map(h=>`<button type="button" class="hg ${pick[slot]===h?"sel":""} ${HERO_INFO[h].isNew?"new":""}" data-h="${h}" title="${HERO_INFO[h].role}">${UI.hp(h)}${h}</button>`).join("")||'<p class="empty">No hero found.</p>'}
  function choose(h){pick[slot]=h;if(slot===1&&!pick[2])slot=2;$("#hq").value="";$("#derr").textContent="";slots();grid()}
  function mount(state,cb){
    S=state;onChange=cb;document.body.insertAdjacentHTML("beforeend",HTML);dlg=document.getElementById("dlg");
    $("#cancel").onclick=()=>dlg.close();
    dlg.querySelectorAll(".slot").forEach(b=>b.onclick=()=>{slot=+b.dataset.i;slots();grid();$("#hq").focus()});
    $("#hq").oninput=grid;
    $("#hq").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();const f=$("#hg .hg");if(f)choose(f.dataset.h)}};
    $("#hg").onclick=e=>{const b=e.target.closest(".hg");if(b)choose(b.dataset.h)};
    $("#matchForm").onsubmit=save;
  }
  function open(m){
    editing=m||null;pick={1:m?m.p1:"",2:m?m.p2:""};slot=m?1:1;
    $("#dt").textContent=m?"Edit match":"Add new match";
    dlg.querySelector(`[name=res][value=${m&&!m.win?"loss":"win"}]`).checked=true;
    $("#mvp").options[1].text="Player 1 · "+S.players[0].nick;$("#mvp").options[2].text="Player 2 · "+S.players[1].nick;
    $("#mvp").value=m?m.mvp:0;$("#note").value=m?m.note||"":"";$("#hq").value="";$("#derr").textContent="";$("#save").disabled=false;
    slots();grid();dlg.showModal();
  }
  async function save(e){
    e.preventDefault();if($("#save").disabled)return;
    if(!pick[1]||!pick[2]){$("#derr").textContent="Choose a hero for both players.";return}
    $("#save").disabled=true;Store.status("busy");
    const m={...(editing||{t:Date.now(),seasonId:1}),win:dlg.querySelector("[name=res]:checked").value==="win",p1:pick[1],p2:pick[2],mvp:+$("#mvp").value,note:$("#note").value.trim()};
    if(editing)m.demo=false;
    const before=(!editing&&window.Game)?Game.compute(S.matches):null;
    try{
      if(editing){await DB.putMatch(m);S.matches=S.matches.map(x=>x.id===m.id?m:x)}
      else{m.id=await DB.addMatch(m);S.matches.push(m)}
      await Data.stamp();dlg.close();onChange();UI.toast(before?(Game.news(before,Game.compute(S.matches)).join(" · ")||"Match saved"):(editing?"Match updated":"Match saved"));
    }catch(err){console.error(err);Store.status("err");$("#derr").textContent="Could not save. Try again.";$("#save").disabled=false}
  }
  async function remove(m){
    if(!confirm(`Delete this ${m.win?"victory":"defeat"} (${m.p1} + ${m.p2})? This cannot be undone.`))return;
    try{await DB.deleteMatch(m.id);S.matches=S.matches.filter(x=>x.id!==m.id);await Data.stamp();onChange();UI.toast("Match deleted")}
    catch(err){console.error(err);Store.status("err");UI.toast("Could not delete the match.")}
  }
  return{mount,open,remove};
})();
