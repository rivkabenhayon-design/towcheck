export const ANGLES = [
  { key:"front", label:"חזית" },
  { key:"back",  label:"אחור" },
  { key:"right", label:"צד ימין" },
  { key:"left",  label:"צד שמאל" },
];

export const REASONS = [
  { key:"aten",     code:"את\"ן", label:"אירוע תנועה", desc:"גרירה במסגרת אכיפת תנועה" },
  { key:"forfeit",  code:"חלט",   label:"חילוט",               desc:"תפיסת הרכב לצורך חילוט רכוש" },
  { key:"criminal", code:"פלל",   label:"פלילי",               desc:"תפיסת הרכב במסגרת תיק פלילי" },
];

export const reasonLabel = k => REASONS.find(r=>r.key===k)?.label ?? "";

export const MAKES = {
  "טויוטה":["קורולה","יאריס","C-HR","RAV4","פריוס","היילקס","אחר"],
  "יונדאי":["i10","i20","i25","איוניק","טוסון","קונה","אחר"],
  "קיה":["פיקנטו","ריו","סיד","ספורטאז'","נירו","סטוניק","אחר"],
  "סקודה":["פאביה","סקאלה","אוקטביה","קאמיק","קודיאק","אחר"],
  "מאזדה":["2","3","6","CX-3","CX-5","CX-30","אחר"],
  "מיצובישי":["ספייס סטאר","אטראז'","ASX","אאוטלנדר","טרייטון","אחר"],
  "סוזוקי":["אלטו","סוויפט","בלנו","ויטרה","SX4","אחר"],
  "ניסאן":["מיקרה","ג'וק","קשקאי","אקס-טרייל","אחר"],
  "פולקסווגן":["פולו","גולף","טיגואן","טי-רוק","פאסאט","אחר"],
  "רנו":["קליאו","מגאן","קפצ'ור","אוסטרל","אחר"],
  "פיג'ו":["208","2008","308","3008","אחר"],
  "שברולט":["ספארק","קרוז","טראקס","אחר"],
  "סיאט":["איביזה","לאון","ארונה","אטקה","אחר"],
  "הונדה":["ג'אז","סיוויק","HR-V","CR-V","אחר"],
  "BYD":["אטו 3","דולפין","סיל","אחר"],
  "טסלה":["Model 3","Model Y","אחר"],
  "אחר / לא ידוע":["לא ידוע"],
};

export const COLORS = [
  { key:"לבן", hex:"#f4f4f2" }, { key:"שחור", hex:"#16171a" }, { key:"כסוף", hex:"#b9bec6" },
  { key:"אפור", hex:"#6b7079" }, { key:"כחול", hex:"#1f4fa3" }, { key:"אדום", hex:"#c22a22" },
  { key:"ירוק", hex:"#2f7a45" }, { key:"צהוב", hex:"#f2c11c" }, { key:"כתום", hex:"#e6761e" },
  { key:"חום", hex:"#6e4a2c" }, { key:"בז'", hex:"#d8c39b" }, { key:"בורדו", hex:"#6d1a2a" },
  { key:"שרוף", hex:"radial-gradient(circle at 35% 30%,#8a5a2b 0,#3a2416 35%,#120c08 70%)" },
  { key:"אחר", hex:"repeating-conic-gradient(#d6dbe4 0 25%,#ffffff 0 50%) 0 0/12px 12px" },
];

/* Ranks. DEMO: the rank picked at login decides the module; in production rank and role come from the server. */
export const NCO_RANKS = ["שוטר","רש\"ט","סמ\"ש","סמ\"ר","רס\"ל","רס\"ר","רס\"מ","רס\"ב","רנ\"ג"];

export const OFFICER_RANKS = ["ממ\"ש","מפקח","פקד","רפ\"ק","סנ\"צ","נצ\"מ"];

export const OFFICER_RANK_TITLE = { "ממ\"ש":"ממ\"ש (מפקח משנה)" };

export const roleForRank = r => OFFICER_RANKS.includes(r) ? "officer" : NCO_RANKS.includes(r) ? "field" : null;

export const ROLE_LABEL = { field:"שוטר/ת שטח", officer:"קצין/ה מאשר/ת" };

export const PRESENCE = { onsite:"נוכח בשטח ליד הרכב", remote:"מדווח מרחוק" };

export const EVENT_LABEL = 'מספר אירוע / פלא"א';

export const DESTS = ["מגרש אחסנה מרכזי","תחנת משטרה","שמורת סביבה","אחר"];

export const STEPS = ["צילום הרכב","זיהוי ומיקום","עילה ושיגור"];

export const STEP_ICONS = ["carscope","map","hook"];

/* ---------- shared report helpers ---------- */
export const STATUS = {
  pending:  { label:"ממתין לאישור", cls:"wait", icon:"officer" },
  approved: { label:"אושר למבצע",  cls:"ok",   icon:"checkcircle" },
  rejected: { label:"נדחה",        cls:"no",   icon:"xcircle" },
};

/* ---------- field officer: sent ---------- */
/* Duty officer line. DEMO number: replace with the sector's real duty-officer number. */
export const DUTY_OFFICER_PHONE = "050-0000000";

export const REJECT_CHIPS = ["תמונות לא ברורות","מספר רישוי שגוי","עילה לא מתאימה","מיקום שגוי","חסר מספר תיק"];
