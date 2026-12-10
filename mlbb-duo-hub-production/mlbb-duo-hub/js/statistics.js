(async()=>{
  const $=s=>document.querySelector(s),S={players:[{nick:""},{nick:""}],matches:[]};
  let period="season",charts=[];
  const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const since=()=>{const n=new Date();if(period==="week"){const d=new Date(n);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return +d}return period==="month"?+new Date(n.getFullYear(),n.getMonth(),1):0};
  function agg(ms){
    const asc=[...ms].sort((a,b)=>a.t-b.t),total=asc.length,wins=asc.filter(m=>m.win).length;
    let run=0,best=0,cur=0,w=0;asc.forEach(m=>{run=m.win?run+1:0;best=Math.max(best,run)});
    for(let i=total-1;i>=0&&asc[i].win===asc[total-1].win;i--)cur++;
    const trend=asc.map((m,i)=>{w+=m.win;return Math.round(w/(i+1)*100)});
    const hero={},combo={},mvp=[0,0,0],add=(o,k,x)=>{(o[k]=o[k]||{g:0,w:0}).g++;if(x)o[k].w++};
    asc.forEach(m=>{add(hero,m.p1,m.win);add(hero,m.p2,m.win);add(combo,m.p1+" + "+m.p2,m.win);mvp[m.mvp]++});
    return{asc,total,wins,losses:total-wins,wr:total?Math.round(wins/total*100):0,best,cur,curWin:total&&asc[total-1].win,trend,hero,combo,mvp};
  }
  const top=(o,n)=>Object.entries(o).sort((a,b)=>b[1].g-a[1].g||b[1].w-a[1].w).slice(0,n);
  function mk(id,cfg){charts.push(new Chart($("#"+id),cfg))}
  function draw(){
    charts.forEach(c=>c.destroy());charts=[];
    const a=agg(S.matches.filter(m=>m.t>=since())),win=css("--win"),loss=css("--loss"),gold=css("--gold"),pur=css("--pur"),card=css("--card");
    $("#kpi").innerHTML=[["Matches",a.total,""],["Win rate",a.wr+"%","g"],["Victories",a.wins,"w"],["Defeats",a.losses,"l"],["Longest win streak",a.best,"w"],["Current streak",a.cur?(a.curWin?"W":"L")+a.cur:0,a.curWin?"w":"l"]].map(x=>`<div class="st ${x[2]}"><b>${x[1]}</b><span>${x[0]}</span></div>`).join("");
    $("#empty").hidden=a.total>0;$("#charts").hidden=!a.total;if(!a.total)return;
    if(typeof Chart==="undefined"){$("#empty").hidden=false;$("#empty").textContent="Charts could not load. Chart.js needs an internet connection.";return}
    Chart.defaults.color=css("--tx2");Chart.defaults.borderColor=css("--line");Chart.defaults.font.family=css("--f");
    const opt={responsive:true,maintainAspectRatio:false},bar={...opt,indexAxis:"y",plugins:{legend:{display:false}},scales:{x:{beginAtZero:true}}};
    mk("cWL",{type:"doughnut",data:{labels:["Victory","Defeat"],datasets:[{data:[a.wins,a.losses],backgroundColor:[win,loss],borderColor:card}]},options:opt});
    mk("cTrend",{type:"line",data:{labels:a.trend.map((_,i)=>i+1),datasets:[{label:"Win rate %",data:a.trend,borderColor:gold,backgroundColor:gold+"33",fill:true,tension:.3,pointRadius:2}]},options:{...opt,plugins:{legend:{display:false}},scales:{y:{min:0,max:100},x:{title:{display:true,text:"Match number"}}}}});
    const th=top(a.hero,8);
    mk("cUse",{type:"bar",data:{labels:th.map(x=>x[0]),datasets:[{data:th.map(x=>x[1].g),backgroundColor:pur}]},options:bar});
    mk("cHero",{type:"bar",data:{labels:th.map(x=>x[0]),datasets:[{data:th.map(x=>Math.round(x[1].w/x[1].g*100)),backgroundColor:gold}]},options:{...bar,scales:{x:{min:0,max:100}}}});
    mk("cMvp",{type:"doughnut",data:{labels:[S.players[0].nick||"Player 1",S.players[1].nick||"Player 2","No MVP"],datasets:[{data:[a.mvp[1],a.mvp[2],a.mvp[0]],backgroundColor:[gold,pur,css("--blue")],borderColor:card}]},options:opt});
    $("#combos").innerHTML=`<table class="tbl"><tr><th>Hero combination</th><th>Games</th><th>Win rate</th></tr>${top(a.combo,6).map(([k,v])=>`<tr><td>${k}</td><td>${v.g}</td><td>${Math.round(v.w/v.g*100)}%</td></tr>`).join("")}</table>`;
    $("#pcmp").innerHTML=`<table class="tbl"><tr><th>Player</th><th>MVP awards</th><th>Heroes used</th><th>Most played</th><th>Win rate as MVP</th></tr>${[1,2].map(i=>{const h={};a.asc.forEach(m=>{(h[m["p"+i]]=h[m["p"+i]]||{g:0,w:0}).g++});const mv=a.asc.filter(m=>m.mvp===i);
      return `<tr><td>${UI.esc(S.players[i-1].nick)}</td><td>${a.mvp[i]}</td><td>${Object.keys(h).length}</td><td>${top(h,1)[0][0]}</td><td>${mv.length?Math.round(mv.filter(m=>m.win).length/mv.length*100)+"%":"—"}</td></tr>`}).join("")}</table>`;
  }
  document.querySelectorAll("[name=per]").forEach(r=>r.onchange=()=>{period=r.value;draw()});
  document.addEventListener("themechange",draw);
  try{Object.assign(S,await Data.load());draw()}catch(e){Data.fail(e)}
})();
