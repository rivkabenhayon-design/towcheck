import { useState, useEffect } from "react";
import { Icon } from "../../components/icons";
import { Footer, HeadFacts, PlateTag, useDownloads } from "../../components/ui";
import { ANGLES, PRESENCE, reasonLabel } from "../../lib/constants";
import { fmtDateTime, userLabel } from "../../lib/format";
import { summaryHTML, summaryText } from "../../lib/reports";

export function Summary({ r, onBack }){
  const dl = useDownloads();
  const [toast,setToast] = useState("");
  const outside = !window.claude;   // hosted on its own site (not inside the artifact viewer)
  useEffect(()=>{ if(!toast) return; const t=setTimeout(()=>setToast(""),2600); return ()=>clearTimeout(t); },[toast]);

  async function download(){
    const html = summaryHTML(r);
    if (dl){
      try{ await dl.save({ filename:`towcheck-summary-${r.ref}.html`, data:html }); setToast("הסיכום נשמר"); }
      catch(e){ if (e?.code!=="declined") setToast("לא ניתן לשמור קובץ כאן"); }
      return;
    }
    if (outside){
      const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([html],{type:"text/html"})); a.download=`towcheck-summary-${r.ref}.html`; a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),2000); setToast("הסיכום הורד");
    }
  }
  async function copy(){
    const txt = summaryText(r);
    try{ await navigator.clipboard.writeText(txt); setToast("הסיכום הועתק"); }
    catch(e){ const ta=document.getElementById("sum-text"); if(ta){ ta.hidden=false; ta.select(); } setToast("סמנו והעתיקו ידנית"); }
  }
  const canDownload = !!dl || outside;

  return (<>
    <div className="wrap">
      <div className="pane fwd">
        <button className="backlink" onClick={onBack}><Icon n="prev"/>חזרה לדיווח</button>
        <article className="docsheet">
          <div className="dh">
            <span className="hic"><Icon n="tow"/></span>
            <div><h2>סיכום דיווח גרירה</h2><small>TowCheck · {r.ref}</small></div>
          </div>
          <div style={{padding:"14px 18px 0"}}><HeadFacts r={r}/></div>
          <div className="db">
            <span className="stamp"><Icon n="checkcircle"/><span>אושר למבצע<small>{fmtDateTime(r.decidedAt)}</small></span></span>
            <dl className="sum">
              <dt>רישוי</dt><dd><PlateTag p={r.plate}/></dd>
              <dt>רכב</dt><dd>{r.make} {r.model} · {r.color}</dd>
              <dt>עילה</dt><dd>{reasonLabel(r.reason)}</dd>
              <dt>מיקום</dt><dd>{r.location}</dd>
              {r.presence && <><dt>נוכחות</dt><dd>{PRESENCE[r.presence]}</dd></>}
              {r.coords && <><dt>נ"צ</dt><dd style={{fontFamily:"var(--mono)"}}>{r.coords}</dd></>}
              <dt>מדווח/ת</dt><dd>{userLabel(r.byName,r.by,r.byPerson)} · {fmtDateTime(r.createdAt)}</dd>
              <dt>מאשר/ת</dt><dd>{userLabel(r.decidedByName,r.decidedBy,r.decidedByPerson)} · {fmtDateTime(r.decidedAt)}</dd>
              {r.notes && <><dt>הערות</dt><dd>{r.notes}</dd></>}
            </dl>
            <div className="thumbs">
              {ANGLES.map(a=> <div key={a.key}>{r.photos[a.key]?.url && <img src={r.photos[a.key].url} alt=""/>}<span>{a.label}</span></div>)}
            </div>
            <div className="sigs" aria-label="חתימות">
              <div className="sig"><span className="role">שוטר/ת מדווח/ת</span><span className="nm">{[r.byName,r.byPerson].filter(Boolean).join(" ") || "—"}</span>
                <div className="line"/><small>מספר אישי {r.by} · {fmtDateTime(r.createdAt)}</small></div>
              <div className="sig"><span className="role">קצין/ה מאשר/ת</span><span className="nm">{[r.decidedByName,r.decidedByPerson].filter(Boolean).join(" ") || "—"}</span>
                <div className="line"/><small>מספר אישי {r.decidedBy} · {fmtDateTime(r.decidedAt)}</small></div>
            </div>
            <textarea id="sum-text" className="inp" readOnly hidden value={summaryText(r)}/>
          </div>
        </article>
      </div>
      <Footer/>
    </div>
    <div className="dock"><div className="dock-in">
      <div className={"btns"+(canDownload?" pair":"")}>
        <button className="btn btn-sec" onClick={copy}><Icon n="doc"/>העתקה</button>
        {canDownload && <button className="btn btn-pri" onClick={download}><Icon n="send"/>הורדת סיכום</button>}
      </div>
      <div className="status">{outside ? <><button className="link" style={{minHeight:30,padding:"2px 12px"}} onClick={()=>window.print()}>הדפסה</button></> : "קובץ HTML מוכן להדפסה מהדפדפן"}</div>
    </div></div>
    {toast && <div className="toast" role="status"><Icon n="checkcircle"/>{toast}</div>}
  </>);
}
