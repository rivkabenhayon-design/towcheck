import { useState } from "react";
import { Icon } from "../../components/icons";
import { Footer, Legend } from "../../components/ui";
import { ANGLES, EVENT_LABEL, STEPS } from "../../lib/constants";
import { destValue, fmtCoord, isNoPlate, plateDigits, plateValue } from "../../lib/format";
import { StepPhotos } from "./StepPhotos";
import { StepReason } from "./StepReason";
import { StepVehicle } from "./StepVehicle";

/* ---------- Wizard ---------- */
export const EMPTY = { openedAt:"", dest:"", destOther:"", eventNo:"", presence:"", plate:"", noPlate:false, noPlateReason:"", loc:null, address:"", make:"", model:"", color:"", reason:"", notes:"" };

export function ReportWizard({ onSubmit, step, setStep, initial, user }){
  const [photos,setPhotos] = useState(()=>initial?.photos ? {...initial.photos} : {});
  const [d,setD] = useState(()=>initial?.draft ? {...EMPTY, ...initial.draft} : {...EMPTY, openedAt:new Date().toISOString()});
  const [dir,setDir] = useState("fwd");
  const [sending,setSending] = useState(false);
  const set = patch => setD(prev=>({...prev,...patch}));

  const photoCount = ANGLES.filter(a=>photos[a.key]).length;
  const plateOk = [7,8].includes(plateDigits(d.plate).length);
  const locOk = !!d.loc || d.address.trim().length>=4;
  const missing = [
    [ photoCount<4 && `${4-photoCount} תמונות` ],
    [ (!d.noPlate && plateDigits(d.plate) && !plateOk) && "מספר רישוי חלקי", (isNoPlate(d) && (d.noPlateReason||"").trim().length<3) && "סיבה להיעדר לוחית", !locOk && "מיקום", !d.presence && "נוכחות בזירה", !d.make && "יצרן", !d.model && "דגם", !d.color && "צבע" ],
    [ d.eventNo.trim().length<3 && EVENT_LABEL, destValue(d).length<2 && "יעד גרירה", !d.reason && "עילת גרירה" ],
  ].map(a=>a.filter(Boolean));
  const canNext = missing[step].length===0;

  function goTo(n){ setDir(n>step?"fwd":"back"); setStep(n); window.scrollTo({top:0,behavior:"smooth"}); }
  function send(){
    if (!canNext) return;
    setSending(true);
    setTimeout(()=>onSubmit({ ...d, draft:{...d}, photos, plate: plateValue(d), dest: destValue(d),
      location: d.address.trim() || fmtCoord(d.loc),
      coords: d.loc ? fmtCoord(d.loc) : "", gps: !!d.loc && !d.loc.demo,
    }), 900);
  }

  return (<>
    <div className="wrap">
      <div className="toprow">
        {step>0 ? <button className="backlink back-top" onClick={()=>goTo(step-1)} disabled={sending}><Icon n="prev"/>חזרה ל{STEPS[step-1]}</button> : <span/>}
        <Legend/>
      </div>
      {initial && <div className="edit-banner" role="status"><Icon n="edit"/><span>עריכת בקשה <b className="refx">{initial.ref}</b>. השליחה בוטלה. אנא תקן/י ושלח/י מחדש לבדיקת קצין.</span></div>}
      <div key={step} className={"pane "+dir}>
        {step===0 && <StepPhotos photos={photos} setPhotos={setPhotos}/>}
        {step===1 && <StepVehicle d={d} set={set} hasFront={!!photos.front}/>}
        {step===2 && <StepReason d={d} set={set} photos={photos} goTo={goTo} user={user}/>}
      </div>
      <Footer/>
    </div>
    <div className="dock"><div className="dock-in">
      <div className={"btns"+(step>0?" pair":"")}>
        {step>0 && <button className="btn btn-sec" onClick={()=>goTo(step-1)} disabled={sending}><Icon n="prev"/>חזור</button>}
        {step<2
          ? <button className="btn btn-pri" disabled={!canNext} onClick={()=>goTo(step+1)}>הבא<Icon n="next"/></button>
          : <button className="btn btn-pri" disabled={!canNext || sending} onClick={send}>
              {sending ? <><span className="spin"/> משגר…</> : <><Icon n="officer"/>{initial ? "שלח מחדש לבדיקת קצין" : "שלח לבדיקת קצין"}</>}
            </button>}
      </div>
      <div className={"status"+(canNext?" ready":"")}>
        {canNext ? <><Icon n="check"/>{step<2 ? "השלב הושלם" : "מוכן לשיגור"}</> : <>חסר: {missing[step].join(" · ")}</>}
      </div>
    </div></div>
  </>);
}
