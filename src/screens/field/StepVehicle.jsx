import { useState } from "react";
import { Icon } from "../../components/icons";
import { Panel, Req } from "../../components/ui";
import { COLORS, MAKES, PRESENCE } from "../../lib/constants";
import { NO_PLATE, formatPlate, isNoPlate, plateDigits } from "../../lib/format";

/* ---------- Step 2: vehicle + location ---------- */
export function StepVehicle({ d, set, front }){
  const hasFront = !!front;
  const [ocr,setOcr] = useState("idle");          // idle | busy | done | none | error
  const [ocrConf,setOcrConf] = useState("");
  const [locState,setLocState] = useState("idle"); // idle | loading | filled | partial | noaddr | error
  const plateOk = [7,8].includes(plateDigits(d.plate).length);
  const locOk = d.address.trim().length>=4;

  async function runOcr(){
    if (!front) return;
    setOcr("busy");
    try{
      const res = await fetch("/api/plate-ocr", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ image: front }) });
      if (!res.ok) throw new Error("ocr");
      const j = await res.json();
      if (j.plate){ set({plate:formatPlate(j.plate)}); setOcrConf(j.confidence||""); setOcr("done"); }
      else setOcr("none");
    }catch(e){ setOcr("error"); }
  }
  async function lookupAddress(loc){
    try{
      const res = await fetch(`/api/geocode?lat=${loc.lat}&lng=${loc.lng}`);
      if (!res.ok) throw new Error("geo");
      const j = await res.json();
      set({address:j.address}); setLocState(j.hasNumber ? "filled" : "partial");
    }catch(e){ setLocState("noaddr"); }
  }
  function getGPS(){
    if (!("geolocation" in navigator)) return setLocState("error");
    setLocState("loading");
    let done=false;
    const t=setTimeout(()=>{ if(!done){ done=true; setLocState("error"); } },10000);
    try{
      navigator.geolocation.getCurrentPosition(
        p=>{ if(done) return; done=true; clearTimeout(t);
          const loc={lat:p.coords.latitude,lng:p.coords.longitude,acc:Math.round(p.coords.accuracy),at:new Date().toISOString()};
          set({loc}); setLocState("geocoding"); lookupAddress(loc); },
        ()=>{ if(done) return; done=true; clearTimeout(t); setLocState("error"); },
        { enableHighAccuracy:true, timeout:9000, maximumAge:0 });
    }catch(e){ done=true; clearTimeout(t); setLocState("error"); }
  }
  function sampleLoc(){
    set({loc:{lat:32.07452,lng:34.79205,acc:12,at:new Date().toISOString(),demo:true}, address:"דרך מנחם בגין 125, תל אביב"});
    setLocState("idle");
  }

  return (<>
    <div className="head"><span className="hic"><Icon n="map"/></span><div className="htxt"><span className="code">STEP 02 / 03</span><h2>זיהוי רכב ומיקום</h2></div></div>
    <p className="guide"><Icon n="info"/>אנא הזן/י את פרטי הרכב, מזהה הרישוי והמיקום המדויק.</p>
    <div className="chips" aria-hidden="true">
      <span className="chip"><span className="dot yellow"><Icon n="plateic"/></span>לוחית</span>
      <span className="chip"><span className="dot blue"><Icon n="gps"/></span>GPS</span>
      <span className="chip"><span className="dot fire"><Icon n="key"/></span>יצרן ודגם</span>
    </div>

    <Panel title="לוחית זיהוי" icon="plateic" tone="yellow" req={false} ok={plateOk || (isNoPlate(d) && (d.noPlateReason||"").trim().length>=3)}>
      <div className="plate-guide" role="note"><span className="pg-ic"><Icon n="scan"/></span>סרוק לוחית זיהוי עם צילום או כתוב מספר</div>
      <div className={"plate"+(d.noPlate?" off":"")}>
        <div className="il">
          <svg viewBox="0 0 20 13" aria-hidden="true"><rect width="20" height="13" fill="#fff"/><rect y="1.5" width="20" height="1.6" fill="#0038b8"/><rect y="9.9" width="20" height="1.6" fill="#0038b8"/><path d="M10 4l2 3.4h-4zM10 9l-2-3.4h4z" fill="none" stroke="#0038b8" strokeWidth=".7"/></svg>
          IL
        </div>
        <input id="plate" inputMode="numeric" autoComplete="off" placeholder="12-345-67" aria-label="מספר רישוי"
          value={d.noPlate ? "" : d.plate} disabled={d.noPlate} onChange={e=>{ set({plate:formatPlate(e.target.value)}); setOcr("idle"); }}/>
      </div>
      <button className="btn btn-sec btn-sm" onClick={runOcr} disabled={d.noPlate || !hasFront || ocr==="busy"}>
        {ocr==="busy" ? <><span className="spin"/> סורק את תמונת החזית…</> : <><Icon n="scan"/> סריקת לוחית (OCR)</>}
      </button>
      {ocr==="done" && <div className="alert warn"><Icon n="info"/>המספר זוהה מתמונת החזית{ocrConf==="low" ? " (ודאות נמוכה)" : ""}. יש לוודא שהוא תואם ללוחית ולתקן אם צריך.</div>}
      {ocr==="none" && <div className="alert err" role="alert"><Icon n="alert"/>לא זוהתה לוחית קריאה בתמונת החזית. אפשר לצלם שוב מקרוב או להקליד את המספר.</div>}
      {ocr==="error" && <div className="alert err" role="alert"><Icon n="alert"/>הסריקה נכשלה (אין חיבור או שהשירות לא זמין). יש להקליד את המספר ידנית.</div>}
      {!hasFront && <div className="hint" style={{textAlign:"center"}}>הסריקה זמינה אחרי צילום החזית</div>}
      <div className="hint" style={{textAlign:"center"}}>הזנה ידנית: 7 או 8 ספרות, מקפים נוספים אוטומטית</div>
      <label className={"chk"+(d.noPlate?" on":"")} htmlFor="no-plate">
        <input id="no-plate" type="checkbox" checked={!!d.noPlate} onChange={e=>{ set({noPlate:e.target.checked, plate:e.target.checked?"":d.plate}); setOcr("idle"); }}/>
        רכב ללא לוחית רישוי
      </label>
      {plateDigits(d.plate) && !plateOk && !d.noPlate && <div className="alert err" role="alert"><Icon n="alert"/>מספר רישוי חלקי. אנא השלם/י ל־7 או 8 ספרות, או מחק/י את השדה.</div>}
      {isNoPlate(d) && (
        <label className="f" htmlFor="no-plate-why"><span>סיבה להיעדר לוחית רישוי<Req/></span>
          <textarea id="no-plate-why" className="inp" rows={2} placeholder="לדוגמה: הלוחית נתלשה בתאונה" value={d.noPlateReason} onChange={e=>set({noPlateReason:e.target.value})}/>
          <span className="hint">יירשם בדו"ח: {NO_PLATE} – סיבה: …</span>
        </label>
      )}
    </Panel>

    <Panel title="מיקום הזירה" icon="map" tone="blue" ok={locOk && !!d.presence} note="אנא אחזר/י מיקום GPS ווודא/י שהכתובת מדויקת.">
      {d.loc ? (
        <div className="coords">
          <Icon n="gps"/>
          <div className="txt">
            <b className="addr">{locState==="geocoding" ? <><span className="spin"/> מאתר כתובת…</> : (d.address.trim() || "כתובת לא אותרה, יש להקליד ידנית")}</b>
            <small>{d.loc.demo ? "מיקום לדוגמה" : `GPS · דיוק ±${d.loc.acc} מ'`} · {new Date(d.loc.at).toLocaleTimeString("he-IL",{hour:"2-digit",minute:"2-digit"})}</small>
          </div>
          <button className="icon-btn" onClick={getGPS} disabled={locState==="loading"||locState==="geocoding"} aria-label="אחזור GPS מחדש"><Icon n="refresh"/></button>
        </div>
      ) : (
        <button className="btn btn-sec btn-sm" onClick={getGPS} disabled={locState==="loading"}>
          {locState==="loading" ? <><span className="spin"/> מאתר מיקום GPS…</> : <><Icon n="gps"/> אחזור GPS נוכחי</>}
        </button>
      )}
      {locState==="error" && !d.loc && (<>
        <div className="alert err" role="alert"><Icon n="alert"/>לא התקבלה גישה למיקום. יש לאשר הרשאת מיקום או להזין כתובת ידנית.</div>
        <button className="btn btn-sec btn-sm" onClick={sampleLoc}><Icon n="pin"/> מיקום לדוגמה (הדגמה)</button>
      </>)}
      {locState==="filled" && <div className="alert warn"><Icon n="info"/>הכתובת אותרה לפי GPS. יש לוודא שהיא מדויקת ולתקן אם צריך.</div>}
      {locState==="partial" && <div className="alert warn"><Icon n="info"/>אותרו רחוב ועיר, אך לא מספר בית. יש להשלים את המספר בשדה הכתובת.</div>}
      {locState==="noaddr" && <div className="alert err" role="alert"><Icon n="alert"/>לא ניתן היה לאתר כתובת למיקום. יש להקליד רחוב, מספר ועיר.</div>}
      <label className="f" htmlFor="address"><span>כתובת<Req/> <span className="hint">רחוב, מספר ועיר · ניתנת לעריכה</span></span>
        <div className="ifield">
          <span className="lic night"><Icon n="pin"/></span>
          <input id="address" className="inp" placeholder="רחוב, מספר, עיר" value={d.address} onChange={e=>set({address:e.target.value})}/>
        </div>
      </label>
      <div className="f" style={{gap:8}}>
        <span>נוכחותך האישית בזירה:<Req/></span>
        <div className="presence" role="radiogroup" aria-label="נוכחותך האישית בזירה">
          {Object.entries(PRESENCE).map(([k,l])=>(
            <button key={k} type="button" id={"presence-"+k} role="radio" aria-checked={d.presence===k} onClick={()=>set({presence:k})}>
              <span className="pr-ic"><Icon n={k==="onsite"?"pin":"radio"}/></span>{l}
            </button>
          ))}
        </div>
      </div>
    </Panel>

    <Panel title="מותג וצבע" icon="key" ok={!!(d.make && d.model && d.color)} note="אנא בחר/י יצרן, דגם וצבע הרכב.">
      <div className="two">
        <label className="f" htmlFor="make"><span>יצרן<Req/></span>
          <select id="make" className="inp" value={d.make} onChange={e=>set({make:e.target.value, model:""})}>
            <option value="" disabled>בחירה…</option>
            {Object.keys(MAKES).map(m=><option key={m} value={m}>{m}</option>)}
          </select>
        </label>
        <label className="f" htmlFor="model"><span>דגם<Req/></span>
          <select id="model" className="inp" value={d.model} disabled={!d.make} onChange={e=>set({model:e.target.value})}>
            <option value="" disabled>{d.make ? "בחירה…" : "בחרו יצרן"}</option>
            {(MAKES[d.make]||[]).map(m=><option key={m} value={m}>{m}</option>)}
          </select>
        </label>
      </div>
      <div className="f" style={{gap:4}}>
        <span>צבע<Req/> {d.color && <span className="hint">· {d.color}</span>}</span>
        <div className="swatches" role="radiogroup" aria-label="צבע הרכב">
          {COLORS.map(c=>(
            <button key={c.key} id={"color-"+c.key} className="sw" role="radio" aria-checked={d.color===c.key} onClick={()=>set({color:c.key})}>
              <i style={{background:c.hex}}/><span>{c.key}</span>
            </button>
          ))}
        </div>
      </div>
    </Panel>
  </>);
}
