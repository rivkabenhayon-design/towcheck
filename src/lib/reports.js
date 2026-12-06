import { ANGLES, EVENT_LABEL, PRESENCE, STATUS, reasonLabel } from "./constants";
import { esc, fmtDT, fmtDateTime, userLabel } from "./format";

/* the four critical facts that head every summary, report and export */
export function headFacts(r){
  return [
    { icon:"patrol", k:"שוטר מדווח", v: userLabel(r.byName,r.by,r.byPerson) },
    { icon:"clock",  k:"תאריך ושעה", v: [r.openedAt && `פתיחת אירוע ${fmtDT(r.openedAt)}`, r.createdAt ? `הגשת בקשה ${fmtDT(r.createdAt)}` : "הגשת בקשה: בעת השליחה"].filter(Boolean).join(" · ") },
    { icon:"tow",    k:"יעד גרירה",  v: r.dest || "—" },
    { icon:"doc",    k:EVENT_LABEL,  v: r.eventNo || "—", mono:true },
  ];
}

export function summaryText(r){
  return [
    `TowCheck · סיכום דיווח גרירה ${r.ref}`,
    ...headFacts(r).map(f=>`${f.k}: ${f.v}`),
    `סטטוס: ${STATUS[r.status].label}`,
    `מספר רישוי: ${r.plate}`,
    `רכב: ${r.make} ${r.model} · ${r.color}`,
    `עילת גרירה: ${reasonLabel(r.reason)}`,
    `מיקום: ${r.location}${r.coords && r.coords!==r.location ? ` (נ"צ ${r.coords})` : ""}`,
    r.presence ? `נוכחות השוטר בזירה: ${PRESENCE[r.presence]}` : null,
    `דווח ע"י: ${userLabel(r.byName,r.by,r.byPerson)} · ${fmtDateTime(r.createdAt)}`,
    r.notes ? `הערות השוטר: ${r.notes}` : null,
    r.decidedAt ? `${r.status==="approved"?"אושר":"נדחה"} ע"י הקצין: ${userLabel(r.decidedByName,r.decidedBy,r.decidedByPerson)} · ${fmtDateTime(r.decidedAt)}` : null,
    r.rejectReason ? `סיבת דחייה: ${r.rejectReason}` : null,
  ].filter(Boolean).join("\n");
}

export function summaryHTML(r){
  const imgs = ANGLES.map(a=> r.photos[a.key]?.url ? `<figure><img src="${r.photos[a.key].url}" alt=""><figcaption>${a.label}</figcaption></figure>` : "").join("");
  const rows = summaryText(r).split("\n").slice(5).map(l=>{ const i=l.indexOf(":"); return `<tr><th>${esc(l.slice(0,i))}</th><td>${esc(l.slice(i+1).trim())}</td></tr>`; }).join("");
  return `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>TowCheck · סיכום ${r.ref}</title>
<style>body{font-family:Arial,sans-serif;max-width:760px;margin:24px auto;padding:0 16px;color:#0a1430}h1{font-size:22px;margin:0 0 4px}.ref{font-family:monospace;color:#b34a00}
table{width:100%;border-collapse:collapse;margin:16px 0}th,td{border:1px solid #ccd;padding:8px;text-align:right;vertical-align:top}th{background:#f2f4f8;width:30%}table.head{border:2px solid #0a1430;margin:10px 0 14px}table.head th{background:#0a1430;color:#fff}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}figure{margin:0}img{width:100%;border-radius:8px}figcaption{font-size:12px;color:#556}
.stamp{display:inline-block;border:3px solid #0f9d63;color:#0f9d63;padding:4px 12px;border-radius:8px;font-weight:bold;transform:rotate(-3deg)}</style></head>
<body><div style="font-weight:900;color:#ff6a00;letter-spacing:.04em">TowCheck</div><h1>סיכום דיווח גרירה</h1><table class="head">${headFacts(r).map(f=>`<tr><th>${esc(f.k)}</th><td>${esc(f.v)}</td></tr>`).join("")}</table><div class="ref">${r.ref}</div>${r.status==="approved"?'<p><span class="stamp">אושר למבצע</span></p>':""}
<table>${rows}</table><div class="grid">${imgs}</div>
<h2 style="font-size:17px;margin-top:24px">חתימות</h2>
<table><tr><th>שוטר/ת מדווח/ת</th><td>${esc(userLabel(r.byName,r.by,r.byPerson))}<br><small>${esc(fmtDateTime(r.createdAt))}</small><br><br>חתימה: ____________________</td></tr>
<tr><th>קצין/ה מאשר/ת</th><td>${esc(userLabel(r.decidedByName,r.decidedBy,r.decidedByPerson))}<br><small>${r.decidedAt?esc(fmtDateTime(r.decidedAt)):""}</small><br><br>חתימה: ____________________</td></tr></table>
<p style="margin-top:28px;font-size:12px;color:#667;text-align:center">TowCheck © 2026 · מערכת ניהול גרירות שטח</p></body></html>`;
}

export const CSV_COLS = [
  ["שוטר מדווח", r=>userLabel(r.byName,r.by,r.byPerson)],
  ["פתיחת אירוע", r=>fmtDT(r.openedAt)],
  ["הגשת בקשה", r=>fmtDT(r.createdAt)],
  ["יעד גרירה", r=>r.dest||""],
  [EVENT_LABEL, r=>r.eventNo||""],
  ["מספר דיווח", r=>r.ref],
  ["סטטוס", r=>STATUS[r.status].label],
  ["מספר רישוי", r=>r.plate],
  ["יצרן ודגם", r=>`${r.make||""} ${r.model||""}`.trim()],
  ["צבע", r=>r.color||""],
  ["עילת גרירה", r=>reasonLabel(r.reason)],
  ["מיקום", r=>r.location||""],
  ['נ"צ', r=>r.coords||""],
  ["נוכחות השוטר בזירה", r=>PRESENCE[r.presence]||""],
  ["הערות", r=>r.notes||""],
  ["קצין מאשר", r=>r.decidedBy ? userLabel(r.decidedByName,r.decidedBy,r.decidedByPerson) : ""],
  ["מועד החלטה", r=>fmtDT(r.decidedAt)],
  ["סיבת דחייה", r=>r.rejectReason||""],
];

export function toCSV(list){
  const q = v => { const t=String(v??""); return /[",\n\r]/.test(t) ? `"${t.replace(/"/g,'""')}"` : t; };
  // BOM so Excel opens Hebrew correctly
  return "\uFEFF" + [CSV_COLS.map(c=>q(c[0])).join(","), ...list.map(r=>CSV_COLS.map(c=>q(c[1](r))).join(","))].join("\r\n");
}
