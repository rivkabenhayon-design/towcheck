import { ANGLES, roleForRank } from "./constants";

export const SESSION = "towcheck.session.v3";

export function loadSession(){
  try{ const v = JSON.parse(localStorage.getItem(SESSION)||"null"); if (v && v.id && v.name && v.rank && roleForRank(v.rank)===v.role) return v; }catch(e){}
  return null;
}

export function saveSession(u){ try{ u ? localStorage.setItem(SESSION, JSON.stringify(u)) : localStorage.removeItem(SESSION); }catch(e){} }

/* sample photo placeholders so the demo report has something to review */
export function samplePhoto(label, hue){
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hue},25%,78%)"/><stop offset="1" stop-color="hsl(${hue},20%,52%)"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><rect y="215" width="400" height="85" fill="rgba(0,0,0,.18)"/><path d="M90 205v-40l30-45h160l30 45v40z" fill="#c9ced8" stroke="#2b3550" stroke-width="5" stroke-linejoin="round"/><path d="M128 125h144l22 38H106z" fill="#7d8cab"/><circle cx="135" cy="210" r="22" fill="#1d2233"/><circle cx="265" cy="210" r="22" fill="#1d2233"/><text x="200" y="40" font-family="Arial" font-size="22" fill="#fff" text-anchor="middle">תמונת דוגמה · ${label}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

export function makeSample(){
  const photos = Object.fromEntries(ANGLES.map((a,i)=>[a.key,{url:samplePhoto(a.label,210+i*12)}]));
  const t = Date.now();
  return [
    { ref:"GR-26-10482", eventNo:"418273/2026", dest:"מגרש אחסנה מרכזי", openedAt:new Date(t-52*60000).toISOString(), plate:"58-214-03", reason:"aten", by:"1234567", byName:"רס\"ר", byPerson:"רבקה בן חיון", make:"יונדאי", model:"i20", color:"כסוף",
      location:"דרך מנחם בגין 125, תל אביב (דוגמה)", presence:"onsite", coords:"32.07452, 34.79205", gps:true,
      notes:"חונה על מדרכה בסמוך למעבר חציה (דוגמה)", photos, status:"pending", createdAt:new Date(t-38*60000).toISOString() },
    { ref:"GR-26-10477", eventNo:"4471/2026", dest:"תחנת משטרה", openedAt:new Date(t-3.3*3600000).toISOString(), plate:"402-17-339", reason:"forfeit", by:"1234567", byName:"רס\"ר", byPerson:"רבקה בן חיון", make:"טויוטה", model:"קורולה", color:"לבן",
      location:"שדרות רוטשילד 40, תל אביב (דוגמה)", presence:"remote", coords:"", gps:false,
      notes:"צו חילוט בתיק 4471/26 (דוגמה)", photos, status:"approved", decidedBy:"7654321", decidedByName:"פקד", decidedByPerson:"אבי מזרחי",
      createdAt:new Date(t-3*3600000).toISOString(), decidedAt:new Date(t-2.6*3600000).toISOString() },
  ];
}

/* reports are kept in this browser so the field → officer flow survives logout and reload */
export const STORE = "towcheck.reports.v5";

export function loadReports(){
  try{ const raw = localStorage.getItem(STORE); if (raw){ const v = JSON.parse(raw); if (Array.isArray(v)) return v; } }catch(e){}
  return makeSample();
}

export function saveReports(list){
  try{ localStorage.setItem(STORE, JSON.stringify(list)); return; }catch(e){}
  try{ // storage full: keep photos only on the newest 6 reports
    localStorage.setItem(STORE, JSON.stringify(list.map((r,i)=> i<6 ? r : {...r, photos:{}})));
  }catch(e){}
}
