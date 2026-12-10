(async()=>{
  const $=s=>document.querySelector(s),S={duo:"",season:{},players:[{nick:""},{nick:""}],matches:[]};
  const f={q:"",res:"",hero:"",mvp:"",from:"",to:""};
  $("#fHero").innerHTML='<option value="">All heroes</option>'+[...HEROES].sort().map(h=>`<option>${h}</option>`).join("");
  function view(){
    const q=f.q.toLowerCase(),a=f.from?+new Date(f.from+"T00:00:00"):0,b=f.to?+new Date(f.to+"T23:59:59"):Infinity;
    return S.matches.filter(m=>(!q||(m.p1+" "+m.p2+" "+(m.note||"")).toLowerCase().includes(q))&&(!f.res||(f.res==="win")===m.win)&&(!f.hero||m.p1===f.hero||m.p2===f.hero)&&(!f.mvp||m.mvp===+f.mvp)&&m.t>=a&&m.t<=b).sort((x,y)=>y.t-x.t);
  }
  function render(){
    const v=view();$("#count").textContent=`Showing ${v.length} of ${S.matches.length} matches`;
    $("#list").innerHTML=v.length?v.map(m=>`<div class="m full ${m.win?"w":"l"}"><b class="res">${m.win?"Victory":"Defeat"}</b><div><div class="hs">${UI.hp(m.p1)}${UI.hp(m.p2)}<span>${m.p1} + ${m.p2}</span>${m.demo?'<em class="demo">demo</em>':""}</div>${m.note?`<p class="note">${UI.esc(m.note)}</p>`:""}</div><span class="mv">${m.mvp?"MVP "+UI.esc(S.players[m.mvp-1].nick):"No MVP"}</span><time>${UI.fmt(m.t)}</time><div class="acts"><button class="lnk" data-e="${m.id}">Edit</button><button class="lnk d" data-d="${m.id}">Delete</button></div></div>`).join(""):
      `<p class="empty">${S.matches.length?"No matches fit these filters. Clear a filter to see more.":"No matches yet. Tap “+ ADD NEW MATCH” to record your first game."}</p>`;
  }
  [["fQ","q"],["fRes","res"],["fHero","hero"],["fMvp","mvp"],["fFrom","from"],["fTo","to"]].forEach(([id,k])=>$("#"+id).oninput=e=>{f[k]=e.target.value;render()});
  $("#list").onclick=e=>{const b=e.target.closest("button");if(!b)return;const m=S.matches.find(x=>x.id===+(b.dataset.e||b.dataset.d));if(!m)return;b.dataset.e?Matches.open(m):Matches.remove(m)};
  $("#addBtn").onclick=()=>Matches.open();
  try{Object.assign(S,await Data.load());$("#fMvp").options[1].text="MVP: "+S.players[0].nick;$("#fMvp").options[2].text="MVP: "+S.players[1].nick;Matches.mount(S,render);render()}catch(e){Data.fail(e)}
})();
