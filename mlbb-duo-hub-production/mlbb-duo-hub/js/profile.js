(async()=>{
  const $=s=>document.querySelector(s);let S,AV={};
  const ROLES=["Tank","Fighter","Assassin","Mage","Marksman","Support"],RANKS=["Warrior","Elite","Master","Grandmaster","Epic","Legend","Mythic","Mythical Honor","Mythical Glory","Mythical Immortal"];
  const E=UI.esc;
  const avb=k=>`<div class="avrow"><div class="hex sm" id="av-${k}"></div><label class="btn ghost small" for="f-${k}">Choose image</label><input type="file" id="f-${k}" data-av="${k}" accept="image/png,image/jpeg,image/webp" hidden><button type="button" class="lnk" data-rm="${k}">Remove</button></div>`;
  const pf=(i,p)=>`<div class="panel"><h2>Player ${i+1}</h2>${avb("p"+(i+1))}<div class="fgrid">
    <label class="f">Nickname<input name="nick${i}" required maxlength="16" value="${E(p.nick)}"></label>
    <label class="f">MLBB ID (optional)<input name="id${i}" maxlength="24" inputmode="numeric" value="${E(p.id)}"></label>
    <label class="f">Current rank (e.g. Epic III)<input name="rank${i}" list="ranks" maxlength="24" value="${E(p.rank)}"></label>
    <label class="f">Favorite hero<input name="fav${i}" list="heroes" value="${E(p.fav)}"></label>
    <label class="f">Main role<select name="role${i}">${ROLES.map(r=>`<option ${r===p.role?"selected":""}>${r}</option>`).join("")}</select></label></div></div>`;
  function render(){
    $("#pf").innerHTML=`<div class="panel"><h2>Duo</h2>${avb("duo")}<p class="empty">Images are cropped to a square, resized to 128×128 and saved with your profile.</p><label class="f">Duo name<input name="duo" required maxlength="30" value="${E(S.duo)}"></label></div><div class="grid2">${pf(0,S.players[0])}${pf(1,S.players[1])}</div><p class="err" id="pErr"></p><div class="row"><button class="btn">Save profile</button></div>
    <datalist id="ranks">${RANKS.map(r=>`<option value="${r}">`).join("")}</datalist><datalist id="heroes">${HEROES.map(h=>`<option value="${E(h)}">`).join("")}</datalist>`;
  }
  $("#pf").onsubmit=async e=>{
    e.preventDefault();const f=new FormData($("#pf")),v=k=>String(f.get(k)||"").trim();
    for(const i of[0,1])if(v("fav"+i)&&!HEROES.includes(v("fav"+i))){$("#pErr").textContent=`Player ${i+1}: choose a hero from the list.`;return}
    if(!v("duo")||!v("nick0")||!v("nick1")){$("#pErr").textContent="Duo name and both nicknames are required.";return}
    $("#pErr").textContent="";
    const players=[0,1].map(i=>({nick:v("nick"+i),id:v("id"+i),rank:v("rank"+i),fav:v("fav"+i),role:v("role"+i)}));
    try{await DB.setMeta("duo",v("duo"));await DB.setMeta("players",players);await DB.setMeta("avatars",AV);S.avatars={...AV};S.duo=v("duo");S.players=players;await Data.stamp();UI.toast("Profile saved")}
    catch(x){console.error(x);Store.status("err");UI.toast("Could not save the profile.")}
  };
  const prev=k=>{$("#av-"+k).innerHTML=AV[k]?`<img src="${AV[k]}" alt="">`:`<span>${k==="duo"?"D":E((S.players[k==="p1"?0:1].nick||"?")[0])}</span>`};
  const toData=f=>new Promise((res,rej)=>{const img=new Image,u=URL.createObjectURL(f);img.onload=()=>{const c=document.createElement("canvas");c.width=c.height=128;const s=Math.min(img.width,img.height);c.getContext("2d").drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,128,128);URL.revokeObjectURL(u);res(c.toDataURL("image/jpeg",.85))};img.onerror=()=>rej(new Error("bad image"));img.src=u});
  $("#pf").addEventListener("change",async e=>{const k=e.target.dataset.av;if(!k)return;const f=e.target.files[0];e.target.value="";if(!f)return;if(f.size>5e6){UI.toast("Image too large (max 5 MB).");return}try{AV[k]=await toData(f);prev(k)}catch(x){UI.toast("That file is not a usable image.")}});
  $("#pf").addEventListener("click",e=>{const k=e.target.dataset.rm;if(k){delete AV[k];prev(k)}});
  try{S=await Data.load();AV={...(S.avatars||{})};render();["duo","p1","p2"].forEach(prev)}catch(e){Data.fail(e)}
})();
