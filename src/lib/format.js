export function formatPlate(raw){
  const d = raw.replace(/\D/g,"").slice(0,8);
  if (d.length <= 7){            // 12-345-67
    if (d.length<=2) return d;
    if (d.length<=5) return d.slice(0,2)+"-"+d.slice(2);
    return d.slice(0,2)+"-"+d.slice(2,5)+"-"+d.slice(5);
  }
  return d.slice(0,3)+"-"+d.slice(3,5)+"-"+d.slice(5);   // 123-45-678
}

export const plateDigits = p => p.replace(/\D/g,"");

export const fmtCoord = l => `${l.lat.toFixed(5)}, ${l.lng.toFixed(5)}`;

export const normName = t => t.replace(/["'׳״]/g,"").replace(/\s+/g," ").trim();

export const userLabel = (rank,id,name) => { const who=[rank,name].filter(Boolean).join(" "); return who ? `${who}, מספר אישי ${id}` : `מספר אישי ${id}`; };

export const NO_PLATE = "ללא לוחית רישוי";

export const isNoPlate = d => d.noPlate || !plateDigits(d.plate);

export const plateValue = d => isNoPlate(d) ? `${NO_PLATE} – סיבה: ${(d.noPlateReason||"").trim()}` : d.plate;

export const destValue = d => d.dest==="אחר" ? (d.destOther||"").trim() : (d.dest||"");

export const fmtDT = iso => iso ? new Date(iso).toLocaleString("he-IL",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}) : "";

/* ---------- Step 1: photos ---------- */
export function compressImage(file, max=960, q=0.72){
  return new Promise((resolve,reject)=>{
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = ()=>{
      const k = Math.min(1, max/Math.max(img.width,img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width*k); c.height = Math.round(img.height*k);
      c.getContext("2d").drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg",q));
    };
    img.onerror = ()=>{ URL.revokeObjectURL(url); reject(new Error("bad image")); };
    img.src = url;
  });
}

export const fmtTime = iso => new Date(iso).toLocaleTimeString("he-IL",{hour:"2-digit",minute:"2-digit"});

export const fmtDateTime = iso => new Date(iso).toLocaleString("he-IL",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});

export const newRef = () => "GR-" + String(new Date().getFullYear()).slice(2) + "-" + String(Math.floor(10000+Math.random()*89999));

export function esc(t){ return String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c])); }

export const isTouchPhone = () => { try{ return window.matchMedia("(pointer:coarse)").matches && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent); }catch(e){ return false; } };
