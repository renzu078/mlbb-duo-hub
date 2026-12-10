// Lightweight settings (localStorage) + "Saved" indicator.
const Store={
  status(state,ts){
    const e=document.getElementById("saved");if(!e)return;e.dataset.s=state;
    e.textContent=state==="ok"?"Saved · "+new Date(ts).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):state==="err"?"Save failed":state==="busy"?"Saving…":"Not saved yet";
  }
};
