import { Icon, SignIcon } from "../../components/icons";
import { HeadFacts, Panel, PlateTag, Req } from "../../components/ui";
import { ANGLES, DESTS, EVENT_LABEL, PRESENCE, REASONS, reasonLabel } from "../../lib/constants";
import { destValue, fmtCoord, plateValue } from "../../lib/format";

/* ---------- Step 3: reason + review ---------- */
export function StepReason({ d, set, photos, goTo, user }){
  return (<>
    <div className="head"><span className="hic"><Icon n="hook"/></span><div className="htxt"><span className="code">STEP 03 / 03</span><h2>עילת גרירה ושיגור</h2></div></div>
    <p className="guide"><Icon n="info"/>אנא בדוק/י את נכונות הנתונים ואשר/י את העברת הדו"ח לבחינת קצין.</p>
    <Panel title="פרטי האירוע" icon="doc" ok={d.eventNo.trim().length>=3 && destValue(d).length>=2}>
      <label className="f" htmlFor="event-no"><span>{EVENT_LABEL}<Req/></span>
        <div className="ifield">
          <span className="lic"><Icon n="doc"/></span>
          <input id="event-no" className="inp" autoComplete="off" dir="ltr" style={{textAlign:"right",fontFamily:"var(--mono)"}}
            placeholder="לדוגמה: 123456/2026" value={d.eventNo} onChange={e=>set({eventNo:e.target.value.slice(0,40)})}/>
        </div>
      </label>
      <label className="f" htmlFor="dest"><span>יעד גרירה – לאן הרכב מופנה<Req/></span>
        <div className="ifield">
          <span className="lic night"><Icon n="tow"/></span>
          <select id="dest" className="inp" value={d.dest} onChange={e=>set({dest:e.target.value})}>
            <option value="" disabled>בחירת יעד…</option>
            {DESTS.map(x=><option key={x} value={x}>{x==="אחר" ? "אחר (הזנה חופשית)" : x}</option>)}
          </select>
        </div>
      </label>
      {d.dest==="אחר" && (
        <label className="f" htmlFor="dest-other"><span>פירוט היעד<Req/></span>
          <input id="dest-other" className="inp" placeholder="לדוגמה: מגרש עירוני, רחוב התעשייה 5" value={d.destOther} onChange={e=>set({destOther:e.target.value.slice(0,80)})}/>
        </label>
      )}
    </Panel>
    <h3 className="sec-title"><span className="pic"><Icon n="hook"/></span>עילת גרירה<Req/></h3>
    <div className="reasons" role="radiogroup" aria-label="עילת גרירה">
      {REASONS.map(r=>(
        <button key={r.key} id={"reason-"+r.key} className="reason" role="radio" aria-checked={d.reason===r.key} onClick={()=>set({reason:r.key})}>
          <span className="cd"><SignIcon kind={r.key}/></span><b>{r.label}<span className="rcode">{r.code}</span></b><span className="radio"/><span className="d">{r.desc}</span>
        </button>
      ))}
    </div>
    <Panel title="הערות מבצעיות לקצין" icon="edit" tone="night" req={false} ok={!!d.notes.trim()}>
      <div className="ifield">
        <span className="lic night"><Icon n="edit"/></span>
        <input id="notes" className="inp" aria-label="הערות מבצעיות לקצין" placeholder="נזק קיים ברכב, הנחיות לגורר…" value={d.notes} onChange={e=>set({notes:e.target.value})}/>
      </div>
    </Panel>

    <section className="panel">
      <div className="panel-h"><span className="pic night"><Icon n="tow"/></span>סיכום אירוע גרירה</div>
      <div style={{padding:"12px 16px 0"}}>
        <HeadFacts r={{ by:user?.id, byName:user?.rank, byPerson:user?.name, openedAt:d.openedAt, dest:destValue(d) || "טרם נבחר", eventNo:d.eventNo.trim() || "טרם הוזן" }}/>
      </div>
      <p className="pnote">אנא ודא/י שכל הפרטים נכונים לפני השליחה.</p>
      <div className="panel-b">
        <div className="thumbs">
          {ANGLES.map(a=> <div key={a.key}>{photos[a.key] && <img src={photos[a.key].url} alt=""/>}<span>{a.label}</span></div>)}
        </div>
        <dl className="sum">
          <dt>רישוי</dt><dd><PlateTag p={plateValue(d)}/></dd>
          <dt>רכב</dt><dd>{d.make} {d.model} · {d.color}</dd>
          <dt>מיקום</dt><dd>{d.address || (d.loc && fmtCoord(d.loc))}</dd>
          <dt>נוכחות</dt><dd>{PRESENCE[d.presence] || "—"}</dd>
          <dt>עילה</dt><dd>{d.reason ? reasonLabel(d.reason) : <span className="hint">לא נבחרה</span>}</dd>
        </dl>
        <div className="row">
          <button className="link" onClick={()=>goTo(0)}><Icon n="edit"/>תמונות</button>
          <button className="link" onClick={()=>goTo(1)}><Icon n="edit"/>פרטי רכב ומיקום</button>
        </div>
      </div>
    </section>
  </>);
}
