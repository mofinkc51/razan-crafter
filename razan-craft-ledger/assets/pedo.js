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
function pedoValue(t,n){let m=M0(),priced=0;for(const g of t.ing){const p=pmoney(g.k);if(p){m=madd(m,p,g.q*n);priced++}}return {m,priced,all:priced===t.ing.length}}
const pBadge=(k,name,sm)=>badge({k,name},sm);
const pCatKey=t=>t.sec+"|"+t.cat;
const PEDO_CATS=[...new Set(PEDO.map(pCatKey))];
const PEDO_USED_IN=new Map();for(const t of PEDO)for(const g of t.ing){if(!PEDO_USED_IN.has(g.k))PEDO_USED_IN.set(g.k,[]);PEDO_USED_IN.get(g.k).push(t)}
// groups folded by the person in the "ทั้งหมด" list, remembered per browser
let PEDO_FOLD=(()=>{try{return new Set(JSON.parse(localStorage.getItem("razan-pedo-fold")||"[]"))}catch(e){return new Set()}})();
const pedoSaveFold=()=>{try{localStorage.setItem("razan-pedo-fold",JSON.stringify([...PEDO_FOLD]))}catch(e){}};
const pRecipe=k=>{const it=ITEMS.get(k);return it&&it.recipe?it.recipe:null};
const pStatus=t=>{const c=pedoCan(t);if(c>0)return `<span class="pst ok">แลกได้ ${c}</span>`;return t.ing.some(g=>stockOf(g.k)>0)?`<span class="pst part">ขาด ${pedoShort(t,1)}</span>`:`<span class="pcnt">${t.ing.length} อย่าง</span>`};

function viewPedo(){
  U.pedoTab=U.pedoTab??"";U.pedoN=U.pedoN||{};
  const q=pNorm(U.pedoQ||"");
  const match=t=>!q||t.k.includes(q)||t.ing.some(g=>g.k.includes(q));
  const inTab=t=>U.pedoTab===""||(U.pedoTab==="@ready"?pedoCan(t)>0:pCatKey(t)===U.pedoTab);
  const list=PEDO.filter(t=>inTab(t)&&match(t));
  const ready=PEDO.filter(t=>pedoCan(t)>0).length;
  const railBtnP=(key,label,n,sub)=>`<button data-act="pedotab" data-t="${esc(key)}" aria-current="${U.pedoTab===key}">${esc(label)}${sub?` <small>${sub}</small>`:""} <span class="n">${n}</span></button>`;
  let rail=`<nav class="rail" aria-label="หมวดแลกของ"><button data-act="pedotab" data-t="" aria-current="${U.pedoTab===""}">ทั้งหมด <span class="n">${PEDO.length}</span></button>
    <button data-act="pedotab" data-t="@ready" aria-current="${U.pedoTab==="@ready"}" class="readybtn">แลกได้ตอนนี้ <span class="n">${ready}</span></button>`;
  let lastSec="";for(const c of PEDO_CATS){const [sec,cat]=c.split("|");if(sec!==lastSec){rail+=`<h6>${PEDO_SEC_TH[sec]}</h6>`;lastSec=sec}rail+=railBtnP(c,cat,PEDO.filter(t=>pCatKey(t)===c).length)}
  rail+=`</nav>`;
  if(!PEDO[U.pedoSel])U.pedoSel=(list[0]||PEDO[0]).id;
  let html="",grp=null;const grouped=U.pedoTab===""||U.pedoTab==="@ready";
  for(const t of list){const g=grouped?pCatKey(t):"";
    if(grouped&&g!==grp){const folded=!q&&PEDO_FOLD.has(g),n=list.filter(x=>pCatKey(x)===g).length;
      html+=`<button class="grp pgrphead" data-act="pedofold" data-c="${esc(g)}" aria-expanded="${!folded}" ${q?"disabled":""}><span class="chev" aria-hidden="true"></span>${esc(t.cat)} <span class="n">${n}</span></button>`;grp=g}
    if(grouped&&!q&&PEDO_FOLD.has(g))continue;
    html+=`<button class="row" data-act="pedosel" data-id="${t.id}" aria-current="${t.id===U.pedoSel}">${pBadge(t.k,t.res)}<span class="nm">${esc(t.res)}</span>${pStatus(t)}</button>`}
  if(!list.length)html=`<div class="empty-note">${q?`ไม่พบรายการที่มี “${esc(U.pedoQ)}”`:U.pedoTab==="@ready"?"ยังไม่มีรายการที่ของครบ เปิดรายการแล้วใส่จำนวนของที่มีในช่อง “มีแล้ว”":"ไม่มีรายการ"}</div>`;
  const index=`<section class="index"><div class="search"><input class="inp" id="pedoq" data-f="pedoq" type="search" placeholder="ค้นหาของที่ได้ หรือของที่ต้องใช้…" value="${esc(U.pedoQ||"")}" autocomplete="off">
    ${grouped?`<div class="chips"><button class="chip" data-act="pedoall" data-v="1">ขยายทุกหมวด</button><button class="chip" data-act="pedoall" data-v="">ย่อทุกหมวด</button></div>`:""}</div><div class="list">${html}</div></section>`;
  return rail+index+`<section class="detail" id="detail" ${U.showDetail?"":'data-closed="1"'}>${pedoDetail()}</section>`}

function pedoDetail(){const t=PEDO[U.pedoSel];if(!t)return `<div class="empty-note">เลือกรายการทางซ้ายเพื่อดูรายละเอียด</div>`;
  const n=Math.max(1,U.pedoN[t.id]||1),can=pedoCan(t),short=pedoShort(t,n),v=pedoValue(t,n),sell=pmoney(t.k),rec=pRecipe(t.k);
  const rows=t.ing.map(g=>{const need=g.q*n,have=stockOf(g.k),miss=Math.max(0,need-have),src=PEDO_BY_RES.get(g.k),r=pRecipe(g.k),pm=pmoney(g.k);
    const links=(src&&src.id!==t.id?`<button class="plink" data-act="pedosel" data-id="${src.id}">แลกได้จาก Pedo</button>`:"")+(r?`<button class="plink craft" data-act="openrec" data-id="${r.id}">คราฟได้</button>`:"");
    return `<div class="tr ${miss?"":"done"}"><span class="nmcell">${pBadge(g.k,g.n,1)}<span class="pnm">${esc(g.n)}</span>${links}</span><span class="r num">×${need.toLocaleString()}</span>
      <span class="r"><input class="inp num pstock" data-ps="${esc(g.k)}" data-f="ps-${esc(g.k)}" inputmode="numeric" value="${have||""}" placeholder="0" aria-label="มี ${esc(g.n)} กี่ชิ้น"></span>
      <span class="r num ${miss?"miss":"okc"}">${miss?miss.toLocaleString():"ครบ"}</span><span>${pbox(g.k,"pp-"+g.k,"ใส่ราคา")}</span><span class="r num sum">${pm?fmtM(mul(pm,need)):"—"}</span></div>`}).join("");
  const usedBy=(PEDO_USED_IN.get(t.k)||[]).filter(x=>x.id!==t.id);
  let worth="";if(sell&&v.all&&v.priced){const d=mcmp(v.m,mul(sell,n));worth=d===null?`<div class="sub">ราคา ${esc(t.res)} ที่ใส่ไว้ ${fmtM(mul(sell,n))} · คนละสกุล ตั้งอัตราแลกเปลี่ยนในสมุดราคาเพื่อเทียบ</div>`:`<div class="sub ${d<=0?"ok":"warn"}">${d<=0?"แลกคุ้มกว่าซื้อ":"ซื้อตรงถูกกว่า"} ${mgap(v.m,mul(sell,n))} (ราคาที่ใส่ไว้ ${fmtM(mul(sell,n))})</div>`}
  return `<div class="dwrap">
  <button class="btn ghost back" data-act="pedoclose">← กลับไปที่รายการ</button>
  <div class="dhead">${pBadge(t.k,t.res)}<div class="dtitle"><h2>${esc(t.res)}</h2><div class="crumbs"><span>แลกกับ Pedo</span><span>· ${PEDO_SEC_TH[t.sec]}</span><span>· ${esc(t.cat)}</span>${rec?'<span class="tag">คราฟได้ด้วย</span>':""}</div></div>
   <div class="qty" title="จำนวนครั้งที่จะแลก"><button data-act="pedon" data-id="${t.id}" data-d="-1" aria-label="ลด">−</button><input class="num" data-pn="${t.id}" data-f="pn" inputmode="numeric" value="${n}" aria-label="จำนวนครั้งที่จะแลก"><button data-act="pedon" data-id="${t.id}" data-d="1" aria-label="เพิ่ม">+</button></div>
   ${rec?`<button class="btn" data-act="openrec" data-id="${rec.id}">ดูสูตรคราฟ</button>`:""}<button class="btn" data-act="pedocopy" data-id="${t.id}">คัดลอกของที่ยังขาด</button></div>
  <div class="totals">
   <div><label>มูลค่าของที่ใช้แลก ${hi("pedoval")}</label><div class="big">${v.priced?bigM(v.m):"—"}</div><div class="sub">${v.priced?(v.all?"ครบทุกชิ้น":"ใส่ราคาแล้ว "+v.priced+"/"+t.ing.length+" ชิ้น"):"ใส่ราคาในตารางด้านล่าง"}</div>${worth}</div>
   <div><label>แลกได้ตอนนี้ ${hi("pedostock")}</label><div class="mid">${can} ครั้ง</div><div class="sub">${can>0?"จากของที่มีอยู่":"ใส่จำนวนของที่มีในช่อง “มีแล้ว”"}</div></div>
   <div><label>${n>1?"แลก "+n+" ครั้ง ":""}ยังขาด</label><div class="mid ${short?"":"okc"}">${short?short.toLocaleString()+" ชิ้น":"ครบแล้ว"}</div><div class="sub">ไม่มีค่าใช้จ่าย มีของครบก็แลกได้</div></div>
  </div>
  <div class="sec"><h3>ของที่ต้องใช้ ${hi("pedotbl")}<span class="hint">${n>1?"คูณ "+n+" ครั้งแล้ว":"ต่อการแลก 1 ครั้ง"}</span></h3>
   <div class="tbl ptbl2"><div class="tr h"><span>ของ</span><span class="r">ต้องใช้</span><span class="r">มีแล้ว</span><span class="r">ยังขาด</span><span>ราคา/ชิ้น</span><span class="r">รวม</span></div>${rows}</div></div>
  ${usedBy.length?`<div class="sec"><h3>${esc(t.res)} ใช้แลกอะไรได้อีก</h3><div class="chips">${usedBy.map(x=>`<button class="chip" data-act="pedosel" data-id="${x.id}">${esc(x.res)} <span class="ghint">ใช้ ×${x.ing.find(g=>g.k===t.k).q}</span></button>`).join("")}</div></div>`:""}
  </div>`}

document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b||!b.dataset.act.startsWith("pedo"))return;const a=b.dataset.act,id=+b.dataset.id;
  if(a==="pedotab"){U.pedoTab=b.dataset.t;render._scrolled=false}
  else if(a==="pedosel"){U.pedoSel=id;U.showDetail=true;const t=PEDO[id];if(t&&U.pedoTab!==""&&U.pedoTab!=="@ready"&&pCatKey(t)!==U.pedoTab)U.pedoTab=pCatKey(t);PEDO_FOLD.delete(pCatKey(t));pedoSaveFold();render._scrolled=false;render();document.getElementById("detail")?.scrollTo(0,0);return}
  else if(a==="pedoclose")U.showDetail=false;
  else if(a==="pedofold"){const c=b.dataset.c;PEDO_FOLD.has(c)?PEDO_FOLD.delete(c):PEDO_FOLD.add(c);pedoSaveFold()}
  else if(a==="pedoall"){PEDO_FOLD=b.dataset.v?new Set():new Set(PEDO_CATS);pedoSaveFold()}
  else if(a==="pedon"){U.pedoN[id]=Math.max(1,(U.pedoN[id]||1)+(+b.dataset.d))}
  else if(a==="pedocopy"){const t=PEDO[id],n=Math.max(1,U.pedoN[id]||1);const lines=t.ing.map(g=>[g.n,Math.max(0,g.q*n-stockOf(g.k))]).filter(x=>x[1]>0).map(([nm,m])=>`${nm} x${m}`);
    const txt=lines.length?`แลก ${t.res}${n>1?" x"+n:""} ยังขาด:\n`+lines.join("\n"):`${t.res}: ของครบแล้ว`;
    (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>toast("คัดลอกแล้ว"),()=>toast("คัดลอกไม่ได้ ลองเลือกข้อความเอง"));return}
  else return;
  render()});
document.addEventListener("input",e=>{const t=e.target;
  if(t.id==="pedoq"){U.pedoQ=t.value;render()}
  else if(t.dataset.ps!==undefined){setStock(t.dataset.ps,t.value.replace(/\D/g,""));render()}
  else if(t.dataset.pn!==undefined){const v=parseInt(t.value.replace(/\D/g,""),10);if(v>0){U.pedoN[+t.dataset.pn]=Math.min(v,999);render()}}});
