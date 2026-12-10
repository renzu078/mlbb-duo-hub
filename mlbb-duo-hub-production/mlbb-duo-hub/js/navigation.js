// Shared nav, theme toggle and small UI helpers.
const UI=(()=>{
  const base=document.body.dataset.base||"",cur=document.body.dataset.page;
  const PAGES=[["Dashboard","index.html","dashboard"],["Statistics","pages/statistics.html","statistics"],["Matches","pages/matches.html","matches"],["Missions","pages/missions.html","missions"],["Achievements","pages/achievements.html","achievements"],["Profile","pages/profile.html","profile"],["Seasons","pages/seasons.html","seasons"],["Settings","pages/settings.html","settings"]];
  document.getElementById("nav").innerHTML=PAGES.map(p=>p[1]?`<a href="${base+p[1]}" class="${p[2]===cur?"on":""}">${p[0]}</a>`:`<a class="soon" aria-disabled="true" title="Coming in a later phase">${p[0]}</a>`).join("");
  const tb=document.getElementById("themeBtn"),root=document.documentElement;
  const icon=()=>tb.textContent=root.dataset.theme==="dark"?"☀":"☾";
  tb.onclick=()=>{root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("duo-theme",root.dataset.theme)}catch(e){}icon();document.dispatchEvent(new Event("themechange"))};icon();
  const ROLE={Tank:["#3b6fd6","M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"],Fighter:["#d9722b","M5 19L19 5M14 5h5v5M7 14l3 3M4 20l3-3"],Assassin:["#c23a52","M12 3l3.5 9L12 21l-3.5-9zM8 12h8"],Mage:["#8a63e8","M12 3l2.5 6 6.5.5-5 4.3 1.6 6.4L12 16.8 6.4 20.2 8 13.8 3 9.5 9.5 9z"],Marksman:["#c99a2e","M12 5a7 7 0 100 14 7 7 0 000-14zM12 2v6M12 16v6M2 12h6M16 12h6"],Support:["#2e9a78","M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z"]};
  document.body.insertAdjacentHTML("beforeend",'<footer class="foot">Fan-made companion app. Not affiliated with or endorsed by Moonton. Mobile Legends: Bang Bang and hero names are trademarks of Moonton. Your data stays in your own browser.</footer>');
  const hue=n=>[...n].reduce((a,c)=>a+c.charCodeAt(0),0)%360;
  return{
    hue,
    hp:n=>{const r=((window.HERO_INFO&&HERO_INFO[n])||{role:"Fighter"}).role,k=ROLE[r.split("/")[0]];return `<span class="hp" style="--c:${k[0]}" title="${n} · ${r}"><svg viewBox="0 0 24 24"><path d="${k[1]}"/></svg><img src="${base}assets/heroes/${n.toLowerCase().replace(/[^a-z0-9]/g,"")}.png" alt="" onerror="this.remove()"></span>`},
    fmt:t=>new Date(t).toLocaleString([],{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}),
    esc:s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),
    toast(t){const e=document.getElementById("toast");e.textContent=t;e.classList.add("on");setTimeout(()=>e.classList.remove("on"),2600)}
  };
})();
