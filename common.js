// Shared settings and rendering for the public page and the dashboard.
const REPO="Thamer-AlSaiad/Pepsi";
const BRANCH="claude/loving-pasteur-gy3pnb";
const FILE="data.json";
const NAMES=["حمزة","منعم","مصون","تامر","ناطور"];
const DAYS=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
const API=`https://api.github.com/repos/${REPO}/contents/${FILE}?ref=${encodeURIComponent(BRANCH)}`;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const todayStr=()=>{const d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
const fmt=s=>{const[y,m,d]=s.split("-").map(Number);return DAYS[new Date(y,m-1,d).getDay()]+" "+d+"/"+m+"/"+y};
const b64dec=b=>new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\n/g,"")),c=>c.charCodeAt(0)));
const b64enc=s=>{const u=new TextEncoder().encode(s);let r="";for(const x of u)r+=String.fromCharCode(x);return btoa(r)};

// Reads data.json from GitHub (fresh), falling back to the copy served with the site.
async function loadData(token){
  const h={Accept:"application/vnd.github+json"};
  if(token)h.Authorization="Bearer "+token;
  try{
    const r=await fetch(API+"&t="+Date.now(),{headers:h,cache:"no-store"});
    if(!r.ok)throw r.status;
    const j=await r.json();
    return{data:clean(JSON.parse(b64dec(j.content))),sha:j.sha};
  }catch(e){
    if(token)throw e;
    const r=await fetch(FILE+"?t="+Date.now(),{cache:"no-store"});
    return{data:clean(await r.json()),sha:null};
  }
}
function clean(d){
  const p={};
  for(const[k,v]of Object.entries(d?.purchases||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&NAMES.includes(v))p[k]=v;
  return{purchases:p};
}
function renderStats(p){
  const cnt=Object.fromEntries(NAMES.map(n=>[n,0]));
  for(const v of Object.values(p))cnt[v]++;
  const max=Math.max(1,...Object.values(cnt)),min=Math.min(...Object.values(cnt));
  $("bars").innerHTML=NAMES.map(n=>`<div class="bar"><b>${n}</b><i style="width:${cnt[n]/max*100}%"></i><span>${cnt[n]}</span></div>`).join("");
  $("next").innerHTML=`الدور على: <strong>${NAMES.filter(n=>cnt[n]===min).join(" أو ")}</strong><div style="opacity:.85;font-size:14px">أقل واحد دافع (${min} ${min===1?"مرة":"مرات"})</div>`;
  const list=Object.entries(p).sort((a,b)=>b[0].localeCompare(a[0]));
  $("log").innerHTML=list.length?list.map(([d,n])=>`<li><span class="d">${esc(fmt(d))}</span><span class="n">${esc(n)}</span></li>`).join(""):`<li class="empty">لا يوجد تسجيلات بعد</li>`;
}
