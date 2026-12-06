import { useState, useEffect } from "react";
import { Icon, SignIcon } from "../../components/icons";
import { Footer, PlateTag, StatusPill, useDownloads } from "../../components/ui";
import { reasonLabel } from "../../lib/constants";
import { fmtTime, userLabel } from "../../lib/format";
import { toCSV } from "../../lib/reports";
import { Review } from "./Review";
import { Summary } from "./Summary";

export function OfficerTerminal({ user, reports, onDecide, onReset }){
  const [tab,setTab] = useState("pending");
  const [view,setView] = useState({ mode:"list" });
  const counts = { pending:0, approved:0, rejected:0 };
  reports.forEach(r=>counts[r.status]++);
  const list = reports.filter(r=>tab==="all"||r.status===tab).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  const cur = view.ref && reports.find(r=>r.ref===view.ref);
  useEffect(()=>{ window.scrollTo(0,0); },[view.mode, view.ref]);
  const dl = useDownloads();
  const [xmsg,setXmsg] = useState("");
  useEffect(()=>{ if(!xmsg) return; const t=setTimeout(()=>setXmsg(""),3000); return ()=>clearTimeout(t); },[xmsg]);
  async function exportCSV(){
    if (!list.length) return setXmsg("אין דיווחים לייצוא בלשונית זו");
    const csv = toCSV(list), name = `towcheck-${new Date().toISOString().slice(0,10)}.csv`;
    if (dl){
      try{ await dl.save({ filename:name, data:csv }); setXmsg("הקובץ נשמר"); }
      catch(e){ if (e?.code!=="declined") setXmsg("לא ניתן לשמור קובץ כאן"); }
      return;
    }
    if (!window.claude){
      const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"})); a.download=name; a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),2000); setXmsg("הקובץ הורד"); return;
    }
    try{ await navigator.clipboard.writeText(csv); setXmsg("הורדה לא זמינה כאן: הטבלה הועתקה, אפשר להדביק באקסל"); }
    catch(e){ setXmsg("לא ניתן לשמור או להעתיק כאן"); }
  }

  if (view.mode==="review" && cur) return (
    <Review key={cur.ref} r={cur} user={user} onBack={()=>setView({mode:"list"})}
      onDecide={(ref,status,why)=>{ onDecide(ref,status,why); if(status==="approved") setView({mode:"summary",ref}); }}
      onSummary={()=>setView({mode:"summary",ref:cur.ref})}/>
  );
  if (view.mode==="summary" && cur) return <Summary r={cur} onBack={()=>setView({mode:"review",ref:cur.ref})}/>;

  const TABS = [["pending","ממתינים"],["approved","אושרו"],["rejected","נדחו"],["all","הכל"]];
  return (
    <div className="wrap" style={{paddingBottom:40}}>
      <div className="stats" role="group" aria-label="תמונת מצב">
        <div className="w"><span className="sic"><Icon n="officer"/></span><b>{counts.pending}</b><span>ממתינים</span></div>
        <div className="a"><span className="sic"><Icon n="checkcircle"/></span><b>{counts.approved}</b><span>אושרו למבצע</span></div>
        <div className="r"><span className="sic"><Icon n="xcircle"/></span><b>{counts.rejected}</b><span>נדחו</span></div>
      </div>
      <div className="qhead"><h2>יומן אירועי גרירה</h2>
        <button className="link xls" onClick={exportCSV}><Icon n="doc"/>ייצוא ל־Excel (CSV)</button></div>
      {xmsg && <div className="alert warn" role="status"><Icon n="info"/>{xmsg}</div>}
      <div className="tabs" role="tablist" aria-label="סינון יומן">
        {TABS.map(([k,l])=><button key={k} role="tab" className="tab" aria-selected={tab===k} onClick={()=>setTab(k)}>{l}<b>{k==="all"?reports.length:counts[k]}</b></button>)}
      </div>
      <div className="log">
        {list.length ? list.map(r=>(
          <button key={r.ref} className={"lrow "+r.status} onClick={()=>setView({mode:"review",ref:r.ref})}>
            <span className="sgn"><SignIcon kind={r.reason}/></span>
            <span className="lmeta">
              <span className="l1"><PlateTag p={r.plate}/><span style={{fontWeight:700}}>{reasonLabel(r.reason)}</span>{r.eventNo && <span className="evno small">{r.eventNo}</span>}</span>
              <span className="l2"><Icon n="map"/>{r.location}</span>
              <span className="l2"><Icon n="patrol"/>{userLabel(r.byName,r.by,r.byPerson)}</span>
            </span>
            <span className="side"><StatusPill s={r.status}/><span className="tm">{fmtTime(r.createdAt)}</span></span>
          </button>
        )) : <div className="panel empty">{tab==="pending" ? "אין דיווחים שממתינים לאישור" : "אין דיווחים להצגה"}</div>}
      </div>
      <button className="reset" onClick={onReset}>איפוס נתוני ההדגמה</button>
      <Footer/>
    </div>
  );
}
