import { useState, useEffect } from "react";
import { Icon, TowLoadArt } from "../../components/icons";
import { Footer, PlateTag, StatusPill } from "../../components/ui";
import { DUTY_OFFICER_PHONE, EVENT_LABEL, PRESENCE, reasonLabel } from "../../lib/constants";
import { fmtTime, isTouchPhone, userLabel } from "../../lib/format";

export function NotifyFeed({ inTerminal }){
  // DEMO: no SMS is actually sent; this only simulates the alert for the walkthrough.
  const [stage,setStage] = useState(0);
  useEffect(()=>{ const a=setTimeout(()=>setStage(1),900), b=setTimeout(()=>setStage(2),1900); return ()=>{ clearTimeout(a); clearTimeout(b); }; },[]);
  return (
    <ul className="feed" aria-live="polite">
      <li className={stage>=1?"ok":"run"}>
        {stage>=1 ? <Icon n="checkcircle"/> : <span className="spin"/>}
        <span>{stage>=1 ? "נשלחה התראת SMS לקציני התורן בגזרה" : "שולח התראת SMS לקציני התורן בגזרה…"}<em className="sim">סימולציה</em></span>
      </li>
      <li className={stage>=2 ? (inTerminal?"ok":"bad") : "wait"}>
        {stage>=2 ? <Icon n={inTerminal?"checkcircle":"alert"}/> : <span className="dot"/>}
        <span>{stage<2 ? "מוודא קליטה בטרמינל הקצין…" : inTerminal ? "הבקשה מופיעה בטרמינל הקצין המאשר" : "הבקשה לא נמצאה בטרמינל. אנא שלח/י שוב."}</span>
      </li>
    </ul>
  );
}

export function CallOfficer(){
  const [info,setInfo] = useState("");
  const tel = "tel:" + DUTY_OFFICER_PHONE.replace(/[^\d+]/g,"");
  function onClick(e){
    if (isTouchPhone()){ setInfo("phone"); return; }   // phone: let tel: open the dialer
    e.preventDefault(); setInfo("desktop");              // desktop: no dialer, show the number instead
  }
  async function copy(){
    try{ await navigator.clipboard.writeText(DUTY_OFFICER_PHONE); setInfo("copied"); }
    catch(e){ const el=document.getElementById("duty-num"); if(el){ const r=document.createRange(); r.selectNodeContents(el); const sel=getSelection(); sel.removeAllRanges(); sel.addRange(r); } setInfo("select"); }
  }
  return (
    <div className="callbox">
      <a className="btn btn-call" href={tel} onClick={onClick}><span aria-hidden="true">📞</span>התקשר לקצין</a>
      <div className="callnum"><span>קצין תורן:</span><b id="duty-num" className="evno">{DUTY_OFFICER_PHONE}</b>
        <button type="button" className="link" onClick={copy}><Icon n="doc"/>העתקה</button></div>
      {info==="desktop" && <div className="callinfo" role="status"><Icon n="info"/>חיוג ישיר זמין בטלפון נייד. מהמחשב יש לחייג ידנית למספר שלמעלה.</div>}
      {info==="phone" && <div className="callinfo" role="status"><Icon n="info"/>אם החייגן לא נפתח, יש לחייג ידנית למספר שלמעלה.</div>}
      {info==="copied" && <div className="callinfo" role="status"><Icon n="checkcircle"/>המספר הועתק</div>}
      {info==="select" && <div className="callinfo" role="status"><Icon n="info"/>המספר סומן. אפשר להעתיק ידנית.</div>}
    </div>
  );
}

export function Sent({ report, live, mine, onNew, onCancel }){
  const cur = live || report;
  const pending = cur.status==="pending";
  const [msg,setMsg] = useState("");
  return (
    <div className="wrap">
      <section className="panel done-panel pane fwd">
        <div className="panel-b">
          <TowLoadArt/>
          <h2>{pending ? "הדיווח שוגר לבדיקת קצין" : cur.status==="approved" ? "הבקשה אושרה למבצע" : "הבקשה נדחתה"}</h2>
          {pending
            ? <><div className="waitbar" role="status"><span className="badge-ic"><Icon n="officer"/></span>ממתין לאישור קצין<span className="blink"/></div>
                <NotifyFeed key={report.ref} inTerminal={!!live}/>
                <CallOfficer/></>
            : <div className={"lockbar "+cur.status} role="status"><Icon n="lock"/><span>הבקשה טופלה ע"י הקצין ({userLabel(cur.decidedByName,cur.decidedBy,cur.decidedByPerson)}) ונעולה לעריכה.{cur.rejectReason ? " סיבת דחייה: "+cur.rejectReason : ""}</span></div>}
          {pending && <button className="btn btn-sec cancel-edit" onClick={()=>{ const r = onCancel(); if (r==="locked") setMsg("לא ניתן לערוך: הקצין כבר טיפל בבקשה."); }}>✏️ בטל שליחה וערוך מחדש</button>}
          {pending && <div className="hint" style={{color:"var(--night-t)"}}>אפשרי רק כל עוד הקצין לא אישר או דחה את הבקשה</div>}
          {msg && <div className="alert err" role="alert"><Icon n="lock"/>{msg}</div>}
          <div className="hint">מספר דיווח</div>
          <span className="ref lg">{report.ref}</span>
          <dl className="sum" style={{width:"100%",textAlign:"right"}}>
            <dt>רישוי</dt><dd><PlateTag p={report.plate}/></dd>
            <dt>רכב</dt><dd>{report.make} {report.model} · {report.color}</dd>
            <dt>{EVENT_LABEL}</dt><dd className="evno">{report.eventNo || "—"}</dd>
            <dt>עילה</dt><dd>{reasonLabel(report.reason)}</dd>
            <dt>מיקום</dt><dd>{report.location}</dd>
            {report.presence && <><dt>נוכחות</dt><dd>{PRESENCE[report.presence]}</dd></>}
          </dl>
          <button className="btn btn-pri" onClick={onNew}><span className="duo"><Icon n="plus" className="ic sm"/><Icon n="tow"/></span>דיווח גרירה חדש</button>
          {mine.length>0 && <>
            <div className="hint" style={{justifySelf:"start",marginTop:6}}>הדיווחים שלי</div>
            <div className="mylist">
              {mine.slice(0,6).map(r=>(
                <div key={r.ref} className="mi">
                  <div className="l1"><PlateTag p={r.plate}/><StatusPill s={r.status}/><span className="hint" style={{marginInlineStart:"auto",fontFamily:"var(--mono)"}}>{fmtTime(r.createdAt)}</span></div>
                  {r.rejectReason && <div className="why">סיבת דחייה: {r.rejectReason}</div>}
                </div>
              ))}
            </div>
          </>}
        </div>
      </section>
      <Footer/>
    </div>
  );
}
