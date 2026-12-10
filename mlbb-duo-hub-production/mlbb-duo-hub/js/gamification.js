// EXP, level, missions and achievements are DERIVED from saved matches (nothing is stored separately),
// so they can never drift from real records and reset automatically when matches are cleared.
const Game=(()=>{
  const dayKey=t=>{const d=new Date(t);return d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate()};
  const weekStart=t=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return +d};
  const heroes=ms=>new Set(ms.flatMap(m=>[m.p1,m.p2])).size;
  const best=ms=>{let r=0,b=0;[...ms].sort((a,c)=>a.t-c.t).forEach(m=>{r=m.win?r+1:0;b=Math.max(b,r)});return b};
  const wins=ms=>ms.filter(m=>m.win).length;
  const DAILY=[
    {id:"d1",title:"Warm-up",desc:"Play 3 matches today",target:3,exp:30,val:ms=>ms.length},
    {id:"d2",title:"Taste of victory",desc:"Win 2 matches today",target:2,exp:40,val:wins},
    {id:"d3",title:"Fresh picks",desc:"Use 3 different heroes today",target:3,exp:30,val:heroes}];
  const WEEKLY=[
    {id:"w1",title:"Weekly grind",desc:"Win 10 matches this week",target:10,exp:150,val:wins},
    {id:"w2",title:"Hero roster",desc:"Play with 5 different heroes this week",target:5,exp:120,val:heroes},
    {id:"w3",title:"On fire",desc:"Reach a 3-win streak this week",target:3,exp:100,val:best}];
  const I={
    sword:'<path d="M5 19L19 5M14 5h5v5M7 14l3 3M4 20l3-3"/>',
    duo:'<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 20c0-3 2-5 5-5s5 2 5 5M11 20c0-3 2-5 5-5s5 2 5 5"/>',
    flame:'<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
    bolt:'<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    star:'<path d="M12 3l2.5 6 6.5.5-5 4.3 1.6 6.4L12 16.8 6.4 20.2 8 13.8 3 9.5 9.5 9z"/>',
    heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z"/>'};
  const ACH=[
    {id:"a1",title:"First Blood",desc:"Record your first match",exp:50,icon:I.sword,check:s=>s.total>=1,prog:s=>[s.total,1]},
    {id:"a2",title:"Dynamic Duo",desc:"Play 10 matches",exp:100,icon:I.duo,check:s=>s.total>=10,prog:s=>[s.total,10]},
    {id:"a3",title:"Winning Streak",desc:"Win 5 consecutive matches",exp:150,icon:I.flame,check:s=>s.best>=5,prog:s=>[s.best,5]},
    {id:"a4",title:"Unstoppable",desc:"Win 10 consecutive matches",exp:300,icon:I.bolt,check:s=>s.best>=10,prog:s=>[s.best,10]},
    {id:"a5",title:"Hero Explorer",desc:"Use 10 different heroes",exp:150,icon:I.compass,check:s=>s.heroes>=10,prog:s=>[s.heroes,10]},
    {id:"a6",title:"MVP Star",desc:"Reach 10 MVP awards",exp:200,icon:I.star,check:s=>s.mvp>=10,prog:s=>[s.mvp,10]},
    {id:"a7",title:"Perfect Partnership",desc:"Reach a 70% win rate after at least 20 matches",exp:250,icon:I.heart,check:s=>s.total>=20&&s.wr>=70,prog:s=>[s.total>=20?s.wr:s.total,s.total>=20?70:20]}];
  const group=(ms,f)=>{const o={};ms.forEach(m=>(o[f(m.t)]=o[f(m.t)]||[]).push(m));return o};
  function level(exp){let l=1,need=200;while(exp>=need){exp-=need;l++;need=150+50*l}return{lvl:l,into:exp,need,pct:Math.round(exp/need*100)}}
  function compute(matches){
    const ms=[...matches].sort((a,b)=>a.t-b.t);
    let exp=ms.reduce((n,m)=>n+(m.win?30:10),0);
    const days=group(ms,dayKey),weeks=group(ms,weekStart);
    Object.values(days).forEach(g=>DAILY.forEach(d=>{if(d.val(g)>=d.target)exp+=d.exp}));
    Object.values(weeks).forEach(g=>WEEKLY.forEach(d=>{if(d.val(g)>=d.target)exp+=d.exp}));
    const now=Date.now(),mk=(defs,set)=>defs.map(d=>{const v=Math.min(d.val(set),d.target);return{...d,v,done:v>=d.target}});
    const daily=mk(DAILY,days[dayKey(now)]||[]),weekly=mk(WEEKLY,weeks[weekStart(now)]||[]);
    const un={},hs=new Set();let run=0,b=0,w=0,mv=0,st={total:0,best:0,heroes:0,mvp:0,wr:0};
    ms.forEach((m,i)=>{hs.add(m.p1);hs.add(m.p2);run=m.win?run+1:0;b=Math.max(b,run);w+=m.win?1:0;if(m.mvp)mv++;
      st={total:i+1,best:b,heroes:hs.size,mvp:mv,wr:Math.round(w/(i+1)*100)};
      ACH.forEach(a=>{if(!un[a.id]&&a.check(st))un[a.id]=m.t})});
    const ach=ACH.map(a=>({...a,at:un[a.id]||0,p:a.prog(st)}));
    ach.forEach(a=>{if(a.at)exp+=a.exp});
    return{exp,level:level(exp),daily,weekly,ach,mDone:daily.filter(x=>x.done).length,mTotal:daily.length,aDone:ach.filter(x=>x.at).length,aTotal:ach.length};
  }
  function news(a,b){
    const o=[];
    b.ach.forEach((x,i)=>{if(x.at&&!a.ach[i].at)o.push("Achievement unlocked: "+x.title)});
    const A=[...a.daily,...a.weekly];[...b.daily,...b.weekly].forEach((x,i)=>{if(x.done&&!A[i].done)o.push("Mission complete: "+x.title+" (+"+x.exp+" EXP)")});
    if(b.level.lvl>a.level.lvl)o.push("Level up! Lv "+b.level.lvl);
    return o;
  }
  return{compute,news};
})();
