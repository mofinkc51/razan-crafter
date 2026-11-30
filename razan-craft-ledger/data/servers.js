/* ---------- เซิร์ฟเวอร์: talesoftail (ข้อมูลหลัก) กับ tailtopia (เฉพาะส่วนที่ต่าง) ----------
   ข้อมูลใน data/recipes.js คือ talesoftail ทั้งหมด
   tailtopia ใช้ข้อมูลเดียวกัน แล้วปรับตามรายการด้านล่าง:
     add     : สูตรที่มีเฉพาะเซิร์ฟนี้ (รูปแบบแถวเดียวกับ recipes.js) ต่อท้ายรายการเสมอ
     replace : สูตรชื่อเดียวกันแต่ส่วนผสมต่าง  { "ชื่อไอเทม": [แถวใหม่] }
     remove  : ชื่อสูตรที่เซิร์ฟนี้คราฟไม่ได้
   ของที่ผู้ใช้กรอก (ราคา ของที่มี รายการคราฟ เซ็ต) แยกเก็บตามเซิร์ฟ ส่วนรูปใช้ร่วมกัน
   โหลดก่อน app.js เพื่อปรับ window.RAZAN_RECIPES ก่อนสร้างรายการ */
window.RAZAN_SERVERS=[
  {id:"tot",name:"talesoftail"},
  {id:"ttp",name:"tailtopia"},
];
window.RAZAN_SERVER_DIFF={
  ttp:{
    add:[
      ["Murad","Material","","","w",[["Fire Orb",12],["CZIS Ore",2],["Magma Ore",6],["Magma Stone",4],["Red Rock",8],["Burning Snow",8]]],
      ["Berock","Material","","","w",[["Rune Stone",3],["Heavy Stone",6],["Earth plate",2],["Stone",12],["Forest Talisman",2],["Big Shield Piece",3],["Carron Gold",5]]],
    ],
    replace:{},
    remove:[],
  },
};
(function(){
  let id="tot";try{id=localStorage.getItem("razan-server")||"tot"}catch(e){}
  if(!window.RAZAN_SERVERS.some(s=>s.id===id))id="tot";
  window.RAZAN_SERVER=id;
  const d=window.RAZAN_SERVER_DIFF[id];if(!d)return;
  const key=n=>n.toLowerCase().replace(/\s+/g," ").trim();
  const gone=new Set((d.remove||[]).map(key)),rep={};for(const [n,row] of Object.entries(d.replace||{}))rep[key(n)]=row;
  window.RAZAN_RECIPES=(window.RAZAN_RECIPES||[]).filter(r=>!gone.has(key(r[0]))).map(r=>rep[key(r[0])]||r).concat(d.add||[]);
})();
