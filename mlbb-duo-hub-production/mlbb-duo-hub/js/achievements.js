(async()=>{
  const $=s=>document.querySelector(s);
  try{
    const S=await Data.load(),g=Game.compute(S.matches);
    $("#count").textContent=`${g.aDone} of ${g.aTotal} unlocked`;
    $("#grid").innerHTML=g.ach.map(a=>`<div class="ac ${a.at?"on":"lock"}"><div class="ai"><svg viewBox="0 0 24 24">${a.icon}</svg></div><h3>${a.title}</h3><p>${a.desc}</p>${a.at?`<span class="chip w">Unlocked · ${new Date(a.at).toLocaleDateString([],{day:"numeric",month:"short",year:"numeric"})}</span>`:`<div class="bar"><i style="width:${Math.min(100,a.p[0]/a.p[1]*100)}%"></i></div><span class="mv">Locked · ${a.p[0]} / ${a.p[1]}${a.id==="a7"&&a.p[1]===70?"%":""}</span>`}<span class="rw">+${a.exp} EXP</span></div>`).join("");
  }catch(e){Data.fail(e)}
})();
