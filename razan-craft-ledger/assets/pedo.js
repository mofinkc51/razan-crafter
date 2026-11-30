/* ---------- แลกของ Pedo: trade-in lists from the NPC Pedo ----------
   Loaded before app.js. Uses S.stock (shared "มีแล้ว" counts), prices and pictures from the main app at call time. */
const PEDO_SEC=[["Item","ไอเทม"],["Equipment","อุปกรณ์"],["Coin","เหรียญ"]];
const PEDO_SEC_TH=Object.fromEntries(PEDO_SEC);
const pNorm=s=>s.toLowerCase().replace(/\s+/g," ").trim();
const PEDO=(window.RAZAN_PEDO||[]).map(([sec,cat,grp,res,ing],id)=>({id,sec,cat,grp,res,k:pNorm(res),ing:ing.map(([n,q])=>({n,k:pNorm(n),q}))}));
const PEDO_KEYS=new Set(),PEDO_BY_RES=new Map(),PEDO_NAME=new Map();
for(const t of PEDO){PEDO_KEYS.add(t.k);PEDO_NAME.set(t.k,t.res);if(!PEDO_BY_RES.has(t.k))PEDO_BY_RES.set(t.k,t);for(const g of t.ing){PEDO_KEYS.add(g.k);if(!PEDO_NAME.has(g.k))PEDO_NAME.set(g.k,g.n)}}

/* how many times this trade can be done with what you have */
const pedoCan=t=>Math.min(...t.ing.map(g=>Math.floor(stockOf(g.k)/g.q)));
const pedoShort=(t,n)=>t.ing.reduce((s,g)=>s+Math.max(0,g.q*n-stockOf(g.k)),0);
function pedoValue(t,n){let m={j:0,b:0},priced=0;for(const g of t.ing){const p=pmoney(g.k);if(p){m=madd(m,p,g.q*n);priced++}}return {m,priced,all:priced===t.ing.length}}
const pBadge=(k,name,sm)=>badge({k,name},sm);
const pCatKey=t=>t.sec+"|"+t.cat;
const PEDO_CATS=[...new Set(PEDO.map(pCatKey))];
let PEDO_OPEN=(()=>{try{return new Set(JSON.parse(localStorage.getItem("razan-pedo-open")||"[]"))}catch(e){return new Set()}})();
const pedoSaveOpen=()=>{try{localStorage.setItem("razan-pedo-open",JSON.stringify([...PEDO_OPEN]))}catch(e){}};

function viewPedo(){
  U.pedoSec=U.pedoSec||"";U.pedoN=U.pedoN||{};
  const q=pNorm(U.pedoQ||"");
  const match=t=>!q||t.k.includes(q)||t.ing.some(g=>g.k.includes(q))||pNorm(t.cat+" "+t.grp).includes(q);
  let list=PEDO.filter(t=>(!U.pedoSec||t.sec===U.pedoSec)&&match(t)&&(!U.pedoReady||pedoCan(t)>0));
  const counts=Object.fromEntries(PEDO_SEC.map(([s])=>[s,PEDO.filter(t=>t.sec===s).length]));
  const ready=PEDO.filter(t=>pedoCan(t)>0).length;
  const head=`<div class="intro"><div><h2>แลกของ Pedo ${hi("@pedo")}</h2><p>Pedo รับแลกของสะสมเป็นไอเทมหายาก ไม่มีค่าใช้จ่าย มีของครบก็แลกได้ทันที ใส่จำนวนของที่มีอยู่แล้ว เว็บจะบอกว่าแลกได้กี่ครั้ง</p></div></div>
   <div class="pedobar"><input class="inp" id="pedoq" data-f="pedoq" type="search" placeholder="ค้นหาของที่ได้ หรือของที่ต้องใช้…" value="${esc(U.pedoQ||"")}" autocomplete="off">
    <div class="chips"><button class="chip" data-act="pedosec" data-v="" aria-pressed="${!U.pedoSec}">ทั้งหมด<span class="cnt">${PEDO.length}</span></button>${PEDO_SEC.map(([s,th])=>`<button class="chip" data-act="pedosec" data-v="${s}" aria-pressed="${U.pedoSec===s}">${th}<span class="cnt">${counts[s]}</span></button>`).join("")}</div>
    <label class="chk"><input type="checkbox" id="pedoready" ${U.pedoReady?"checked":""}> แลกได้ตอนนี้ (${ready}) ${hi("pedoready")}</label>
    <div class="pall"><button class="btn ghost sm" data-act="pedoall" data-v="1">ขยายทั้งหมด</button><button class="btn ghost sm" data-act="pedoall" data-v="">ย่อทั้งหมด</button></div></div>`;
  const filtering=!!(q||U.pedoReady);
  const byCat=new Map();for(const t of list){const k=pCatKey(t);if(!byCat.has(k))byCat.set(k,[]);byCat.get(k).push(t)}
  let body="";
  for(const [k,ts] of byCat){const open=filtering||PEDO_OPEN.has(k),t0=ts[0],rd=ts.filter(t=>pedoCan(t)>0).length;
    body+=`<section class="psec ${open?"open":""}"><button class="pcat" data-act="pedocat" data-c="${esc(k)}" aria-expanded="${open}"${filtering?' disabled title="กำลังค้นหาหรือกรอง จึงเปิดทุกหมวดที่พบ"':""}>
      <span class="chev" aria-hidden="true"></span><span class="pct">${esc(t0.cat)}</span><span class="psub">${PEDO_SEC_TH[t0.sec]}</span>
      <span class="pmeta"><span class="num">${ts.length} รายการ</span>${rd?`<span class="pst ok">แลกได้ ${rd}</span>`:""}</span></button>`;
    if(open){let lastGrp="";body+=`<div class="pgrid">`;for(const t of ts){if(t.grp&&t.grp!==lastGrp){body+=`<div class="pgrp">${esc(t.grp)}</div>`;lastGrp=t.grp}body+=pedoCard(t)}body+="</div>"}
    body+="</section>"}
  const empty=`<div class="empty-note">${q?`ไม่พบรายการที่มี “${esc(U.pedoQ)}”`:U.pedoReady?"ยังไม่มีรายการที่ของครบ ใส่จำนวนของที่มีในแต่ละรายการก่อน":"ไม่มีรายการ"}</div>`;
  return `<section class="page"><div class="pwrap">${head}<div class="pedolist">${body||empty}</div></div></section>`}

function pedoCard(t){const open=U.pedoOpen===t.id,n=Math.max(1,U.pedoN[t.id]||1),can=pedoCan(t),short=pedoShort(t,n);
  const anyStock=t.ing.some(g=>stockOf(g.k)>0);
  const status=can>0?`<span class="pst ok">แลกได้ ${can} ครั้ง</span>`:anyStock?`<span class="pst part">ขาด ${short} ชิ้น</span>`:"";
  const chips=t.ing.map(g=>{const have=stockOf(g.k),enough=have>=g.q*n,src=PEDO_BY_RES.get(g.k);
    return `<span class="ping ${have?enough?"full":"some":""}">${pBadge(g.k,g.n,1)}<span class="pn">${esc(g.n)}</span><b class="num">×${g.q*n}</b>${have?`<small class="num">มี ${have}</small>`:""}${src&&src.id!==t.id?`<button class="plink" data-act="pedogo" data-id="${src.id}" title="ดูว่าแลก ${esc(g.n)} ได้จากอะไร">แลกได้จาก Pedo</button>`:""}</span>`}).join("");
  let detail="";
  if(open){const v=pedoValue(t,n),r=pmoney(t.k);
    detail=`<div class="pdetail">
     <div class="pqty"><span class="ghint">จำนวนครั้งที่จะแลก</span><button class="btn ghost sm" data-act="pedon" data-id="${t.id}" data-d="-1" aria-label="ลด">−</button><input class="inp num" data-pn="${t.id}" data-f="pn${t.id}" inputmode="numeric" value="${n}" aria-label="จำนวนครั้ง"><button class="btn ghost sm" data-act="pedon" data-id="${t.id}" data-d="1" aria-label="เพิ่ม">+</button></div>
     <div class="tbl ptbl"><div class="tr h"><span>ของที่ต้องใช้</span><span class="r">ต้องใช้</span><span class="r">มีแล้ว ${hi("pedostock")}</span><span class="r">ยังขาด</span></div>
      ${t.ing.map(g=>{const need=g.q*n,have=stockOf(g.k),miss=Math.max(0,need-have);return `<div class="tr ${miss?"":"done"}"><span class="pn2">${pBadge(g.k,g.n,1)}${esc(g.n)}</span><span class="r num">${need}</span><span class="r"><input class="inp num pstock" data-ps="${esc(g.k)}" data-f="ps${t.id}-${esc(g.k)}" inputmode="numeric" value="${have||""}" placeholder="0" aria-label="มี ${esc(g.n)} กี่ชิ้น"></span><span class="r num ${miss?"miss":"okc"}">${miss||"ครบ"}</span></div>`}).join("")}</div>
     <div class="pfoot">${v.priced?`<span>มูลค่าของที่ใช้แลก ${v.all?"":"(ใส่ราคาแล้ว "+v.priced+"/"+t.ing.length+" ชิ้น) "}<b>${fmtM(v.m)}</b></span>`:`<span class="ghint">ใส่ราคาวัตถุดิบในสมุดราคา เพื่อดูมูลค่าของที่ใช้แลก</span>`}${r?`<span>ราคา ${esc(t.res)} ที่ใส่ไว้ <b>${fmtM(mul(r,n))}</b></span>`:""}
      <button class="btn ghost" data-act="pedocopy" data-id="${t.id}">คัดลอกของที่ยังขาด</button></div></div>`}
  return `<article class="pcard ${open?"open":""} ${can>0?"ready":""}" id="pedo-${t.id}">
   <button class="phead" data-act="pedoopen" data-id="${t.id}" aria-expanded="${open}"><span class="pres">${pBadge(t.k,t.res)}<span><b>${esc(t.res)}</b>${n>1?` <span class="ghint">× ${n}</span>`:""}</span></span>${status}<span class="chev" aria-hidden="true"></span></button>
   <div class="pings"><span class="parrow" aria-hidden="true">ใช้</span>${chips}</div>${detail}</article>`}

document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b||!b.dataset.act.startsWith("pedo"))return;const a=b.dataset.act,id=+b.dataset.id;
  if(a==="pedosec")U.pedoSec=b.dataset.v;
  else if(a==="pedocat"){const c=b.dataset.c;PEDO_OPEN.has(c)?PEDO_OPEN.delete(c):PEDO_OPEN.add(c);pedoSaveOpen()}
  else if(a==="pedoall"){PEDO_OPEN=b.dataset.v?new Set(PEDO_CATS):new Set();pedoSaveOpen()}
  else if(a==="pedoopen")U.pedoOpen=U.pedoOpen===id?null:id;
  else if(a==="pedogo"){e.stopPropagation();U.pedoQ="";U.pedoSec="";U.pedoReady=false;U.pedoOpen=id;PEDO_OPEN.add(pCatKey(PEDO[id]));pedoSaveOpen();render();
    const el=document.getElementById("pedo-"+id);if(el){el.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});el.classList.add("flash");setTimeout(()=>el.classList.remove("flash"),1200)}return}
  else if(a==="pedon"){U.pedoN[id]=Math.max(1,(U.pedoN[id]||1)+(+b.dataset.d))}
  else if(a==="pedocopy"){const t=PEDO[id],n=Math.max(1,U.pedoN[id]||1);const lines=t.ing.map(g=>[g.n,Math.max(0,g.q*n-stockOf(g.k))]).filter(x=>x[1]>0).map(([nm,m])=>`${nm} x${m}`);
    const txt=lines.length?`แลก ${t.res}${n>1?" x"+n:""} ยังขาด:\n`+lines.join("\n"):`${t.res}: ของครบแล้ว`;
    (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>toast("คัดลอกแล้ว"),()=>toast("คัดลอกไม่ได้ ลองเลือกข้อความเอง"));return}
  else return;
  render()});
document.addEventListener("input",e=>{const t=e.target;
  if(t.id==="pedoq"){U.pedoQ=t.value;render()}
  else if(t.id==="pedoready"){U.pedoReady=t.checked;render()}
  else if(t.dataset.ps!==undefined){setStock(t.dataset.ps,t.value.replace(/\D/g,""));render()}
  else if(t.dataset.pn!==undefined){const v=parseInt(t.value.replace(/\D/g,""),10);if(v>0){U.pedoN[+t.dataset.pn]=Math.min(v,999);render()}}});
