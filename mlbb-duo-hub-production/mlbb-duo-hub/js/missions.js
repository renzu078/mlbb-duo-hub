(async()=>{
  const $=s=>document.querySelector(s);
  const card=m=>`<div class="mi ${m.done?"done":""}"><div><h3>${m.title}</h3><p>${m.desc}</p></div><div class="mp"><div class="bar"><i style="width:${m.v/m.target*100}%"></i></div><span>${m.v} / ${m.target}</span></div><span class="rw">+${m.exp} EXP</span><b class="chip ${m.done?"w":""}">${m.done?"Completed":"In progress"}</b></div>`;
  try{
    const S=await Data.load(),g=Game.compute(S.matches),l=g.level;
    $("#lvl").innerHTML=`<div class="lv"><div class="hex sm">${l.lvl}</div><div><b>Duo level ${l.lvl}</b><span>${g.exp} total EXP · ${l.need-l.into} to next level</span></div></div><div class="bar xp"><i style="width:${l.pct}%"></i></div><p class="empty">EXP comes only from your saved matches: 30 per victory, 10 per defeat, plus mission and achievement rewards.</p>`;
    $("#daily").innerHTML=g.daily.map(card).join("");$("#weekly").innerHTML=g.weekly.map(card).join("");
  }catch(e){Data.fail(e)}
})();
