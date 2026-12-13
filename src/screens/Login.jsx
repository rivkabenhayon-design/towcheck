import { useState } from "react";
import { Icon } from "../components/icons";
import { Legend, Req } from "../components/ui";
import { NCO_RANKS, OFFICER_RANKS, OFFICER_RANK_TITLE, roleForRank } from "../lib/constants";
import { normName } from "../lib/format";

/* ---------- Login ---------- */
/* Valid password = current month (2 digits) + last 2 digits of current year, e.g. 1226 for Dec 2026 */
function currentPassword(d = new Date()){
  return String(d.getMonth()+1).padStart(2,"0") + String(d.getFullYear()).slice(-2);
}

export function Login({ onLogin }){
  const [name,setName] = useState("");
  const [id,setId] = useState("");
  const [pw,setPw] = useState("");
  const [rank,setRank] = useState("");
  const [err,setErr] = useState("");
  const [busy,setBusy] = useState(false);
  const [show,setShow] = useState(false);
  const role = roleForRank(rank);
  function submit(e){
    e.preventDefault();
    const full = normName(name);
    if (full.split(" ").length < 2 || full.replace(/[\s-]/g,"").length < 4) return setErr("אנא הזן/י שם מלא: שם פרטי ושם משפחה.");
    if (!/^\d{4,9}$/.test(id)) return setErr("אנא הזן/י מספר אישי תקין (ספרות בלבד).");
    if (!/^\d{4}$/.test(pw)) return setErr("אנא הזן/י סיסמה בת 4 ספרות בדיוק.");
    if (pw !== currentPassword()) return setErr("סיסמה שגויה");
    if (!role) return setErr("אנא בחר/י דרגה.");
    setErr(""); setBusy(true);
    setTimeout(()=>onLogin({ id, name:name.replace(/\s+/g," ").trim(), rank, role }), 500);
  }
  return (
    <div className="lpage">
      <header className="lhero">
        <div className="lhero-in">
          <div className="sysbar">
            <span className="live"><i/>מערכת פעילה</span>
            <span>·</span><span>TowCheck</span>
            <span className="sp"/>
            <span className="env">סביבת הדגמה</span>
          </div>
          <div className="ident">
            <div className="seal"><Icon n="tow" className="ic lg"/></div>
            <div className="txt">
              <span className="unit">מערכת דיגיטלית מבצעית לניהול ואישור גרירות</span>
              <h1>Tow<em>Check</em></h1>
              <p>דיווח מהשטח · אישור קצין · מעקב סטטוס</p>
            </div>
          </div>
        </div>
        <div className="tow-art" aria-hidden="true">
          <svg viewBox="0 0 420 104" fill="none" strokeLinejoin="round" strokeLinecap="round">
            <path d="M0 96h420" stroke="rgba(255,255,255,.18)" strokeWidth="1.5" strokeDasharray="18 12"/>
            {/* tow truck */}
            <path d="M24 84V58l14-22h40v48z" fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.4)" strokeWidth="1.5"/>
            <path d="M42 41h30v17H33z" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.35)" strokeWidth="1.2"/>
            <rect x="46" y="31" width="20" height="4" rx="1" fill="#f28c18"/>
            <path d="M78 66h120v18H78z" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.4)" strokeWidth="1.5"/>
            <path d="M176 66l40-30 6 5-34 25" stroke="rgba(255,255,255,.45)" strokeWidth="1.5"/>
            <path d="M219 39v14" stroke="rgba(255,255,255,.45)" strokeWidth="1.2"/>
            {/* towed car, front lifted */}
            <path d="M214 56l10-2 10-12h40l14 12 12 4v20l-86 4z" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.32)" strokeWidth="1.3"/>
            <circle cx="50" cy="86" r="10" fill="#0a2d61" stroke="rgba(255,255,255,.45)" strokeWidth="1.5"/>
            <circle cx="120" cy="86" r="10" fill="#0a2d61" stroke="rgba(255,255,255,.45)" strokeWidth="1.5"/>
            <circle cx="172" cy="86" r="10" fill="#0a2d61" stroke="rgba(255,255,255,.45)" strokeWidth="1.5"/>
            <circle cx="282" cy="86" r="9" fill="#0a2d61" stroke="rgba(255,255,255,.32)" strokeWidth="1.3"/>
          </svg>
        </div>
      </header>

      <div className="lwrap">
        <form className="login-card" onSubmit={submit} noValidate>
          <div className="lc-head"><Icon n="officer"/><h2>כניסה למערכת</h2><span className="code">AUTH</span></div>
          <div className="lc-body">
            <Legend/>
            <label className="f" htmlFor="fullname"><span>שם מלא<Req/></span>
              <div className="ifield">
                <span className="lic night"><Icon n="user"/></span>
                <input id="fullname" className="inp" autoComplete="name" placeholder="שם פרטי ושם משפחה" value={name} onChange={e=>setName(e.target.value)}/>
              </div>
            </label>
            <label className="f" htmlFor="pid"><span>מספר אישי<Req/></span>
              <div className="ifield">
                <span className="lic"><Icon n="idcard"/></span>
                <input id="pid" className="inp" inputMode="numeric" autoComplete="username" dir="ltr" style={{textAlign:"right",fontFamily:"var(--mono)"}}
                  placeholder="1234567" value={id} onChange={e=>setId(e.target.value.replace(/\D/g,"").slice(0,9))}/>
              </div>
            </label>
            <label className="f" htmlFor="pw"><span>סיסמה<Req/> <span className="hint">4 ספרות</span></span>
              <div className="ifield">
                <span className="lic pw"><Icon n="lock"/></span>
                <input id="pw" className="inp has-end" type={show?"text":"password"} inputMode="numeric" maxLength={4} autoComplete="current-password" dir="ltr"
                  style={{textAlign:"right",fontFamily:"var(--mono)",letterSpacing:".3em"}} placeholder="••••" value={pw} onChange={e=>setPw(e.target.value.replace(/\D/g,"").slice(0,4))}/>
                <button type="button" className="eye" onClick={()=>setShow(v=>!v)} aria-label={show?"הסתרת סיסמה":"הצגת סיסמה"}><Icon n={show?"eyeoff":"eye"}/></button>
              </div>
            </label>
            <label className="f" htmlFor="rank"><span>דרגה<Req/></span>
              <div className="ifield">
                <span className="lic night"><Icon n="officer"/></span>
                <select id="rank" className="inp" value={rank} onChange={e=>{ setRank(e.target.value); setErr(""); }}>
                  <option value="" disabled>בחירת דרגה…</option>
                  <optgroup label="דרגות שוטרים ונגדים">{NCO_RANKS.map(r=><option key={r} value={r}>{r}</option>)}</optgroup>
                  <optgroup label="דרגות קצונה">{OFFICER_RANKS.map(r=><option key={r} value={r}>{OFFICER_RANK_TITLE[r]||r}</option>)}</optgroup>
                </select>
              </div>
            </label>
            {role && <div className="route"><Icon n={role==="officer"?"officer":"patrol"}/>הכניסה תוביל ל<b>{role==="officer"?"טרמינל קצין מאשר":"מודול שוטר שטח"}</b></div>}
            <div className="lnote">גרסת הדגמה: כל מספר אישי יתקבל, אך נדרשת סיסמה תקינה.</div>

            {err && <div className="alert err" role="alert"><Icon n="alert"/>{err}</div>}
            <button className="btn btn-go" type="submit" disabled={busy}>
              {busy ? <><span className="spin"/> מאמת פרטים…</> : <>כניסה למערכת <Icon n="next" className="ic arr"/></>}
            </button>
          </div>
        </form>
        <div className="lfoot">TowCheck © 2026 · מערכת ניהול גרירות שטח · גרסת הדגמה</div>
      </div>
    </div>
  );
}
