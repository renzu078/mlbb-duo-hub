// Opens the database, seeds demo data on first run, returns the app state.
const Data=(()=>({
  async load(){
    await DB.open();
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
    if(!(await DB.getMeta("init"))){
      const ts=Date.now();
      const D=window.DEMO; // demo.js is optional: without it the app starts blank
      const base=D?{duo:D.duo,season:{...D.season,start:ts},players:D.players}:{duo:"My Duo",season:{name:"Season 1",target:100,targetWr:60,start:ts},players:[{nick:"Player 1",id:"",rank:"",fav:"",role:"Fighter"},{nick:"Player 2",id:"",rank:"",fav:"",role:"Support"}]};
      await DB.seed({init:true,...base,savedAt:ts},D?D.matches.map(m=>({...m,demo:true,seasonId:1})):[]);
    }
    const s={duo:await DB.getMeta("duo"),season:await DB.getMeta("season"),players:await DB.getMeta("players"),matches:await DB.getMatches(),avatars:(await DB.getMeta("avatars"))||{}};
    const ts=await DB.getMeta("savedAt");Store.status(ts?"ok":"none",ts);
    return s;
  },
  fail(err){
    console.error(err);Store.status("err");
    const n=document.getElementById("notice");n.className="notice err";
    n.innerHTML=`<span><b>Storage unavailable.</b> ${UI.esc(err.message)} Data cannot be saved in this browser session.</span>`;
  },
  async stamp(){const ts=Date.now();await DB.setMeta("savedAt",ts);Store.status("ok",ts)}
}))();
