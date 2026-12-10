// JSON backup: export, strict validation, atomic restore.
const Backup=(()=>{
  const FMT="mlbb-duo-hub-backup",VER=1,ROLES=["Tank","Fighter","Assassin","Mage","Marksman","Support"];
  const S=(v,a,b)=>typeof v==="string"&&v.length>=a&&v.length<=b;
  const N=(v,a,b)=>typeof v==="number"&&Number.isFinite(v)&&v>=a&&v<=b;
  const IMG=/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/,HERO=/^[A-Za-z0-9 .'\-]{1,40}$/;
  async function build(){
    const [duo,season,players,avatars]=await Promise.all(["duo","season","players","avatars"].map(k=>DB.getMeta(k)));
    const matches=(await DB.getMatches()).map(({id,...m})=>m);
    let theme="dark";try{theme=localStorage.getItem("duo-theme")||"dark"}catch(e){}
    return{format:FMT,version:VER,exportedAt:Date.now(),data:{duo,season,players,avatars:avatars||{},matches},settings:{theme}};
  }
  // Never trusts the file: returns errors, or a sanitized copy built only from known fields.
  function parse(text){
    const err=[],bad=m=>{if(err.length<8)err.push(m)};let o;
    try{o=JSON.parse(text)}catch(e){return{errors:["This is not a valid JSON file."]}}
    if(!o||typeof o!=="object"||o.format!==FMT)return{errors:["This file is not an MLBB Duo Hub backup."]};
    if(!Number.isInteger(o.version)||o.version<1||o.version>VER)return{errors:["Unsupported backup version (made by a newer app version?)."]};
    const d=o.data;if(!d||typeof d!=="object")return{errors:["The backup has no data section."]};
    if(!S(d.duo,1,30))bad("Duo name is missing or invalid.");
    const se=d.season||{};if(!S(se.name,1,30)||!N(se.target,1,9999)||!N(se.targetWr,1,100)||!N(se.start,0,8.64e15))bad("Season information is missing or invalid.");
    if(!Array.isArray(d.players)||d.players.length!==2)bad("Exactly two players are required.");
    else d.players.forEach((p,i)=>{if(!p||!S(p.nick,1,16)||!S(p.id||"",0,24)||!S(p.rank||"",0,24)||!S(p.fav||"",0,40)||!ROLES.includes(p.role))bad(`Player ${i+1} profile is invalid.`)});
    const av=d.avatars||{};if(typeof av!=="object"||Object.keys(av).some(k=>!["duo","p1","p2"].includes(k)||typeof av[k]!=="string"||av[k].length>300000||!IMG.test(av[k])))bad("An avatar image is invalid.");
    if(!Array.isArray(d.matches)||d.matches.length>50000)bad("The match list is missing or too large.");
    else d.matches.forEach((m,i)=>{if(!m||typeof m.win!=="boolean"||typeof m.p1!=="string"||typeof m.p2!=="string"||!HERO.test(m.p1)||!HERO.test(m.p2)||![0,1,2].includes(m.mvp)||!N(m.t,1,8.64e15)||(m.note!==undefined&&!S(m.note,0,120)))bad(`Match #${i+1} is invalid.`)});
    if(err.length)return{errors:err};
    return{errors:[],info:{exportedAt:o.exportedAt,matches:d.matches.length,season:se.name,duo:d.duo},clean:{
      meta:{init:true,duo:d.duo,season:{name:se.name,target:se.target,targetWr:se.targetWr,start:se.start},players:d.players.map(p=>({nick:p.nick,id:p.id||"",rank:p.rank||"",fav:p.fav||"",role:p.role})),avatars:{...av}},
      matches:d.matches.map(m=>({win:m.win,p1:m.p1,p2:m.p2,mvp:m.mvp,t:m.t,note:m.note||"",demo:!!m.demo,seasonId:1})),
      theme:o.settings&&["dark","light"].includes(o.settings.theme)?o.settings.theme:null}};
  }
  // One atomic transaction: on any failure the existing data is untouched.
  async function apply(c){await DB.resetAll({...c.meta,savedAt:Date.now()},c.matches);if(c.theme)try{localStorage.setItem("duo-theme",c.theme)}catch(e){}}
  return{build,parse,apply};
})();
