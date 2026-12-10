(function(){
const $=s=>document.querySelector(s), S={duo:"",season:{name:"",target:100,targetWr:60},players:[{nick:"",rank:"",fav:"",role:""},{nick:"",rank:"",fav:"",role:""}],matches:[]};
const demoOn=()=>S.matches.some(m=>m.demo);
const PAGES=[["Dashboard","index.html"],["Statistics"],["Matches"],["Missions"],["Achievements"],["Profile"],["Seasons"],["Settings"]];
const hue=n=>[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%360;
const hp=UI.hp;
const pct=(a,b)=>b?Math.round(a/b*100):0;
const fmt=t=>new Date(t).toLocaleString([], {day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
const sorted=()=>[...S.matches].sort((a,b)=>b.t-a.t);

function calc(){
  const ms=sorted(), total=ms.length, wins=ms.filter(m=>m.win).length;
  let cur=0; for(const m of ms){ if(m.win===ms[0].win) cur++; else break; }
  let best=0,run=0; [...ms].reverse().forEach(m=>{run=m.win?run+1:0;best=Math.max(best,run)});
  const heroes=new Set(); ms.forEach(m=>{heroes.add(m.p1);heroes.add(m.p2)});
  const mvp=[0,0,0]; ms.forEach(m=>mvp[m.mvp]++);
  const g=Game.compute(ms);
  return {ms,total,wins,losses:total-wins,wr:pct(wins,total),
    ws:ms[0]&&ms[0].win?cur:0, ls:ms[0]&&!ms[0].win?cur:0, mvp,exp:g.exp,lvl:g.level.lvl,lv:g.level,
    mDone:g.mDone,mTotal:g.mTotal,aDone:g.aDone,aTotal:g.aTotal};
}
function topHero(k){const c={};S.matches.forEach(m=>c[m[k]]=(c[m[k]]||0)+1);const e=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return e?`${e[0]} (${e[1]}×)`:"—"}

function render(){
  $("#notice").innerHTML=demoOn()?`<span>You are viewing <b>demo data</b>. Your own matches are saved on this device.</span><button class="btn" id="clearDemo">Clear demo data</button>`:"";
  const cd=$("#clearDemo");if(cd)cd.onclick=clearDemo;
  const s=calc(), h=new Date().getHours(), av=S.avatars||{};
  const hi=h<11?"Good morning":h<17?"Good afternoon":"Good evening";
  const C=339.3, ring=s.total?s.wr:0;
  const pl=i=>{const p=S.players[i];return `<div class="pl p${i+1}"><div class="hex">${av["p"+(i+1)]?`<img src="${av["p"+(i+1)]}" alt="">`:UI.esc(p.nick[0])}</div><div class="pi"><h3>${UI.esc(p.nick)}</h3><span class="rank">${UI.esc(p.rank)}</span><dl><div><dt>Role</dt><dd>${UI.esc(p.role)}</dd></div><div><dt>Favorite</dt><dd>${UI.esc(p.fav)}</dd></div><div><dt>MVP</dt><dd>${s.mvp[i+1]}</dd></div></dl></div></div>`};
  $("#stage").innerHTML=`${pl(0)}<div class="core">${av.duo?`<div class="hex sm"><img src="${av.duo}" alt=""></div>`:""}<p class="hi">${hi}</p><h1>${UI.esc(S.duo)}</h1>
   <div class="ringbox"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" class="r0"/><circle cx="60" cy="60" r="54" class="r1" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-o="${C*(1-ring/100)}"/></svg><div><b>${s.wr}%</b><span>win rate</span></div></div>
   <p class="ss">${UI.esc(S.season.name)} · ${s.total}/${S.season.target} matches</p>
   ${s.ws>1?`<span class="chip w">${s.ws} win streak</span>`:s.ls>1?`<span class="chip l">${s.ls} loss streak</span>`:""}
   <p class="tag">Two Players. One Journey. One Legend.</p>${demoOn()?'<span class="demo">DEMO DATA</span>':''}</div>${pl(1)}`;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const r=$(".r1");if(r)r.style.strokeDashoffset=r.dataset.o}));
  const st=[["Matches",s.total,""],["Victories",s.wins,"w"],["Defeats",s.losses,"l"],["Best streak now",s.ws||s.ls,s.ws?"w":s.ls?"l":""],["MVP awards",s.mvp[1]+s.mvp[2],"g"],["Duo level","Lv "+s.lvl,"g"]];
  $("#stats").innerHTML=st.map(x=>`<div class="st ${x[2]}"><b>${x[1]}</b><span>${x[0]}</span></div>`).join("");
  $("#recent").innerHTML=s.ms.length?s.ms.slice(0,6).map(m=>`<div class="m ${m.win?"w":"l"}"><b class="res">${m.win?"Victory":"Defeat"}</b><div class="hs">${hp(m.p1)}${hp(m.p2)}<span>${m.p1} + ${m.p2}</span></div><span class="mv">${m.mvp?"MVP "+UI.esc(S.players[m.mvp-1].nick):"No MVP"}</span><time>${fmt(m.t)}</time></div>`).join(""):`<p class="empty">No matches yet. Tap “+ ADD NEW MATCH” to record your first game.</p>`;
  const bar=(l,v,t)=>`<div class="pr"><span>${l}</span><b>${v}</b></div><div class="bar"><i style="width:${t}%"></i></div>`;
  $("#progress").innerHTML=`<div class="lv"><div class="hex sm">${s.lvl}</div><div><b>Duo level ${s.lvl}</b><span>${s.exp} EXP · ${s.lv.need-s.lv.into} to next level</span></div></div><div class="bar xp"><i style="width:${s.lv.pct}%"></i></div>`+
   bar("Season matches",`${s.total} / ${S.season.target}`,pct(s.total,S.season.target))+bar("Win rate target",`${s.wr}% / ${S.season.targetWr}%`,Math.min(100,pct(s.wr,S.season.targetWr)))+bar("Daily missions",`${s.mDone} / ${s.mTotal}`,pct(s.mDone,s.mTotal))+bar("Achievements",`${s.aDone} / ${s.aTotal}`,pct(s.aDone,s.aTotal));
}
function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("on");setTimeout(()=>e.classList.remove("on"),2600)}

$("#addBtn").onclick=()=>Matches.open();
async function clearDemo(){
  if(!confirm("Remove all demo matches? Matches you added or edited yourself are kept."))return;
  try{ await DB.clearDemo(); S.matches=S.matches.filter(m=>!m.demo); await Data.stamp(); render(); toast("Demo data cleared"); }
  catch(err){ console.error(err); Store.status("err"); toast("Could not clear demo data."); }
}
(async()=>{ try{ Object.assign(S,await Data.load()); Matches.mount(S,render); render(); }catch(err){ Data.fail(err); } })();
})();
