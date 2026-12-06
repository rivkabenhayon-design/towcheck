import { useState, useEffect } from "react";
import { Bar, Steps } from "./components/ui";
import { newRef } from "./lib/format";
import { STORE, loadReports, loadSession, makeSample, saveReports, saveSession } from "./lib/storage";
import { Login } from "./screens/Login";
import { ReportWizard } from "./screens/field/ReportWizard";
import { Sent } from "./screens/field/Sent";
import { OfficerTerminal } from "./screens/officer/OfficerTerminal";

/* ---------- App ---------- */
export default function App(){
  const [user,setUser] = useState(loadSession);
  const [reports,setReports] = useState(loadReports);
  const [sent,setSent] = useState(null);
  const [formKey,setFormKey] = useState(0);
  const [step,setStep] = useState(0);
  const [editing,setEditing] = useState(null);
  useEffect(()=>{ saveReports(reports); },[reports]);
  // pick up reports filed in another tab of this browser
  useEffect(()=>{
    const f = e=>{ if(e.key===STORE) setReports(loadReports()); };
    window.addEventListener("storage",f); return ()=>window.removeEventListener("storage",f);
  },[]);

  if (!user) return <Login onLogin={u=>{ saveSession(u); setReports(loadReports()); setUser(u); window.scrollTo(0,0); }}/>;
  const logout = ()=>{ saveSession(null); setUser(null); setSent(null); setEditing(null); setStep(0); setFormKey(k=>k+1); };

  if (user.role==="officer") return (<>
    <header className="top"><Bar title="מסוף קצין · אישור גרירות" user={user} onLogout={logout}/></header>
    <OfficerTerminal user={user} reports={reports}
      onDecide={(ref,status,why)=>setReports(rs=>rs.map(r=>(r.ref===ref && r.status==="pending")?{...r,status,rejectReason:why||"",decidedBy:user.id,decidedByName:user.rank,decidedByPerson:user.name,decidedAt:new Date().toISOString()}:r))}
      onReset={()=>setReports(makeSample())}/>
  </>);

  function submit(data){
    const rep = {...data, ref:editing?.ref || newRef(), by:user.id, byName:user.rank, byPerson:user.name, status:"pending", createdAt:new Date().toISOString(), resubmitted:!!editing};
    setReports(rs=>[rep,...rs.filter(r=>r.ref!==rep.ref)]); setSent(rep); setEditing(null); window.scrollTo(0,0);
  }
  // cancel a sent request: allowed only while no officer has approved or rejected it
  function cancelSent(){
    const fresh = loadReports();
    const cur = fresh.find(r=>r.ref===sent.ref);
    if (!cur || cur.status!=="pending"){ setReports(fresh); return "locked"; }
    setReports(fresh.filter(r=>r.ref!==cur.ref));
    setEditing({ ref:cur.ref, draft:cur.draft || {}, photos:cur.photos || {} });
    setSent(null); setStep(2); setFormKey(k=>k+1); window.scrollTo(0,0);
    return "ok";
  }
  const mine = reports.filter(r=>r.by===user.id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  return (<>
    <header className="top">
      <Bar title="דיווח גרירה" user={user} onLogout={logout}/>
      {!sent && <Steps step={step} onJump={i=>{ setStep(i); window.scrollTo({top:0,behavior:"smooth"}); }}/>}
    </header>
    {sent ? <Sent report={sent} live={reports.find(r=>r.ref===sent.ref)} mine={mine} onCancel={cancelSent} onNew={()=>{ setSent(null); setEditing(null); setStep(0); setFormKey(k=>k+1); }}/>
          : <ReportWizard key={formKey} step={step} setStep={setStep} onSubmit={submit} initial={editing} user={user}/>}
  </>);
}
