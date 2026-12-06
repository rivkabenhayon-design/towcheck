import { useState, useEffect } from "react";
import { Icon, SignIcon } from "../../components/icons";
import { Footer, HeadFacts, Legend, Opt, Panel, PlateTag, StatusPill } from "../../components/ui";
import { ANGLES, PRESENCE, REJECT_CHIPS, STATUS, reasonLabel } from "../../lib/constants";
import { fmtDateTime, userLabel } from "../../lib/format";

export function Lightbox({ r, start, onClose }){
  const shots = ANGLES.filter(a=>r.photos[a.key]?.url);
  const [i,setI] = useState(Math.max(0, shots.findIndex(a=>a.key===start)));
  useEffect(()=>{
    const k = e=>{ if(e.key==="Escape") onClose(); if(e.key==="ArrowLeft") setI(x=>Math.min(shots.length-1,x+1)); if(e.key==="ArrowRight") setI(x=>Math.max(0,x-1)); };
    window.addEventListener("keydown",k); return ()=>window.removeEventListener("keydown",k);
  },[]);
  const cur = shots[i];
  if (!cur) return null;
  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label={"תמונת "+cur.label}>
      <div className="lbt"><Icon n="camera"/><span>{cur.label} · {r.plate}</span>
        <button className="bar-btn" onClick={onClose} aria-label="סגירה"><Icon n="x"/></button></div>
      <div className="stage" onClick={onClose}><img src={r.photos[cur.key].url} alt={"תמונת "+cur.label} onClick={e=>e.stopPropagation()}/></div>
      <div className="lbn">
        {shots.map((a,j)=><button key={a.key} aria-current={j===i} aria-label={a.label} onClick={()=>setI(j)}><img src={r.photos[a.key].url} alt=""/></button>)}
      </div>
    </div>
  );
}

export function Review({ r, user, onBack, onDecide, onSummary }){
  const [lb,setLb] = useState(null);
  const [rejecting,setRejecting] = useState(false);
  const [why,setWhy] = useState("");
  const [picked,setPicked] = useState([]);
  const toggle = c => setPicked(p=>p.includes(c)?p.filter(x=>x!==c):[...p,c]);
  const fullWhy = [...picked, why.trim()].filter(Boolean).join(" · ");
  const pending = r.status==="pending";

  return (<>
    <div className="wrap">
      <div className="pane fwd">
        <div className="toprow">
          <button className="backlink" onClick={onBack}><Icon n="prev"/>חזרה ליומן</button>
          {pending && <Legend/>}
        </div>
        <div className="rhead">
          <div className="r1"><span className="ref">{r.ref}</span><StatusPill s={r.status}/></div>
          <h2><span className="item-tow"><Icon n="tow"/></span>בדיקת דיווח גרירה <PlateTag p={r.plate}/></h2>
          <HeadFacts r={r} dark/>
        </div>

        <Panel title="תמונות הרכב" icon="camera" ok={ANGLES.every(a=>r.photos[a.key]?.url)}>
          <div className="rphotos">
            {ANGLES.map(a=>(
              r.photos[a.key]?.url
                ? <button key={a.key} className="rph" onClick={()=>setLb(a.key)} aria-label={"הגדלת תמונת "+a.label}><img src={r.photos[a.key].url} alt=""/><span><Icon n="camera"/>{a.label}</span></button>
                : <div key={a.key} className="rph"><div className="none">אין תמונה · {a.label}</div></div>
            ))}
          </div>
          <div className="hint" style={{textAlign:"center"}}>הקישו על תמונה להגדלה</div>
        </Panel>

        <Panel title="פרטי האירוע" icon="hook" tone="night" ok>
          <dl className="kv">
            <dt><Icon n="plateic"/>רישוי</dt><dd><PlateTag p={r.plate}/></dd>
            <dt><Icon n="car"/>רכב</dt><dd>{r.make} {r.model} · {r.color}</dd>
            <dt><Icon n="hook"/>עילה</dt><dd style={{display:"flex",alignItems:"center",gap:8}}><span style={{width:26,height:26,display:"inline-grid"}}><SignIcon kind={r.reason}/></span>{reasonLabel(r.reason)}</dd>
            <dt><Icon n="map"/>כתובת</dt><dd>{r.location}</dd>
            {r.presence && <><dt><Icon n="patrol"/>נוכחות</dt><dd>{PRESENCE[r.presence]}</dd></>}
            {r.coords && <><dt><Icon n="gps"/>נ"צ</dt><dd style={{fontFamily:"var(--mono)",direction:"ltr",textAlign:"right"}}>{r.coords}{r.gps?"":" (ידני/דוגמה)"}</dd></>}
            {r.notes && <><dt><Icon n="edit"/>הערות</dt><dd>{r.notes}</dd></>}
          </dl>
        </Panel>

        {r.status==="approved" && (
          <div className="verdict ok"><b><Icon n="checkcircle"/>אושר למבצע</b>ע"י הקצין: {userLabel(r.decidedByName,r.decidedBy,r.decidedByPerson)} · {fmtDateTime(r.decidedAt)}</div>
        )}
        {r.status==="rejected" && (
          <div className="verdict no"><b><Icon n="xcircle"/>הדיווח נדחה</b>סיבה: {r.rejectReason}<span className="hint">ע"י הקצין: {userLabel(r.decidedByName,r.decidedBy,r.decidedByPerson)} · {fmtDateTime(r.decidedAt)}</span></div>
        )}

        {pending && rejecting && (
          <Panel title="סיבת דחייה" icon="alert" ok={fullWhy.length>=3}>
            <div className="rchips">
              {REJECT_CHIPS.map(c=><button key={c} className="rchip" aria-pressed={picked.includes(c)} onClick={()=>toggle(c)}>{c}</button>)}
            </div>
            <label className="f" htmlFor="reject-why"><span>פירוט<Opt/> <span className="hint">יוצג לשוטר המדווח</span></span>
              <textarea id="reject-why" className="inp" placeholder="לדוגמה: נדרש צילום חוזר של הצד הימני" value={why} onChange={e=>setWhy(e.target.value)}/>
            </label>
          </Panel>
        )}
      </div>
      <Footer/>
    </div>

    <div className="dock"><div className="dock-in">
      {pending && !rejecting && (
        <div className="btns pair">
          <button className="btn btn-no" onClick={()=>setRejecting(true)}><Icon n="xcircle"/>דחיית דיווח</button>
          <button className="btn btn-ok" onClick={()=>onDecide(r.ref,"approved")}><Icon n="tow"/>אישור גרירה</button>
        </div>
      )}
      {pending && rejecting && (
        <div className="btns pair">
          <button className="btn btn-sec" onClick={()=>{ setRejecting(false); setPicked([]); setWhy(""); }}>ביטול</button>
          <button className="btn btn-no" disabled={fullWhy.length<3} onClick={()=>onDecide(r.ref,"rejected",fullWhy)}><Icon n="xcircle"/>אישור הדחייה</button>
        </div>
      )}
      {!pending && (
        <div className="btns pair">
          <button className="btn btn-sec" onClick={onBack}><Icon n="prev"/>ליומן</button>
          {r.status==="approved"
            ? <button className="btn btn-pri" onClick={onSummary}><Icon n="doc"/>סיכום דיווח</button>
            : <button className="btn btn-sec" disabled><Icon n="xcircle"/>נדחה</button>}
        </div>
      )}
      <div className="status">{pending ? (rejecting ? "בחרו או כתבו סיבת דחייה" : "בדקו תמונות ופרטים לפני ההחלטה") : STATUS[r.status].label}</div>
    </div></div>
    {lb && <Lightbox r={r} start={lb} onClose={()=>setLb(null)}/>}
  </>);
}
