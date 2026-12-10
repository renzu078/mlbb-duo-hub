// IndexedDB layer. Add new upgrade steps in onupgradeneeded (if(old<2){...}) and bump VER.
const DB=(()=>{
  const NAME="mlbb-duo-hub",VER=1;let db;
  const req=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
  function open(){return new Promise((res,rej)=>{
    if(!window.indexedDB)return rej(new Error("IndexedDB is not supported in this browser."));
    const r=indexedDB.open(NAME,VER);
    r.onupgradeneeded=e=>{const d=r.result,old=e.oldVersion;
      if(old<1){d.createObjectStore("meta",{keyPath:"k"});d.createObjectStore("matches",{keyPath:"id",autoIncrement:true})}};
    r.onsuccess=()=>{db=r.result;db.onversionchange=()=>db.close();res(db)};
    r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error("Database is blocked by another tab. Close other tabs and reload."));
  })}
  const write=(stores,fn)=>new Promise((res,rej)=>{
    const t=db.transaction(stores,"readwrite");let out;
    t.oncomplete=()=>res(out&&out.result);t.onerror=t.onabort=()=>rej(t.error||new Error("Transaction aborted"));
    out=fn(t);
  });
  return{
    open,
    async getMeta(k){const r=await req(db.transaction("meta").objectStore("meta").get(k));return r?r.v:undefined},
    setMeta:(k,v)=>write("meta",t=>t.objectStore("meta").put({k,v})),
    getMatches:()=>req(db.transaction("matches").objectStore("matches").getAll()),
    putMatch:m=>write("matches",t=>t.objectStore("matches").put(m)),
    deleteMatch:id=>write("matches",t=>t.objectStore("matches").delete(id)),
    // Season reset: erase ALL gameplay (matches) and start a fresh season. Profiles/settings untouched. Atomic.
    resetSeason(season,ts){return write(["meta","matches"],t=>{t.objectStore("matches").clear();t.objectStore("meta").put({k:"season",v:season});t.objectStore("meta").put({k:"savedAt",v:ts});return null})},
    // Reset everything, then write fresh defaults (init stays true so demo data does NOT come back). Atomic.
    resetAll(meta,matches=[]){return write(["meta","matches"],t=>{t.objectStore("matches").clear();t.objectStore("meta").clear();Object.entries(meta).forEach(([k,v])=>t.objectStore("meta").put({k,v}));matches.forEach(m=>t.objectStore("matches").add(m));return null})},
    addMatch:m=>write("matches",t=>t.objectStore("matches").add(m)),
    // Writes many records + meta in ONE transaction (all-or-nothing)
    seed(meta,matches){return write(["meta","matches"],t=>{
      Object.entries(meta).forEach(([k,v])=>t.objectStore("meta").put({k,v}));
      matches.forEach(m=>t.objectStore("matches").add(m))})},
    clearDemo(){return write("matches",t=>{const s=t.objectStore("matches"),c=s.openCursor();
      c.onsuccess=()=>{const cur=c.result;if(cur){if(cur.value.demo)cur.delete();cur.continue()}};return c})}
  };
})();
