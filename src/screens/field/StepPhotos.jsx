import { useState } from "react";
import { CarOutline, Icon } from "../../components/icons";
import { Req } from "../../components/ui";
import { ANGLES } from "../../lib/constants";
import { compressImage } from "../../lib/format";

export function StepPhotos({ photos, setPhotos }){
  const [busy,setBusy] = useState({});
  const [err,setErr] = useState("");
  const count = ANGLES.filter(a=>photos[a.key]).length;
  async function pick(key, file){
    if (!file) return;
    setErr(""); setBusy(b=>({...b,[key]:true}));
    try{
      const url = await compressImage(file);
      setPhotos(p=>({...p,[key]:{url}}));
    }catch(e){ setErr("לא ניתן לקרוא את הקובץ. יש לצלם שוב או לבחור קובץ תמונה."); }
    setBusy(b=>{ const n={...b}; delete n[key]; return n; });
  }
  function clear(key){
    setPhotos(p => { const n={...p}; delete n[key]; return n; });
  }
  return (<>
    <div className="head"><span className="hic"><Icon n="carscope"/></span><div className="htxt"><span className="code">STEP 01 / 03</span><h2>צילום הרכב</h2></div></div>
    <p className="guide"><Icon n="info"/>אנא צלם/י או העלה/י את 4 הזוויות הנדרשות של הרכב להמשך התהליך.</p>
    <div className="counter" aria-live="polite">
      <span className="cam"><Icon n="camera"/></span><span>4 תמונות רכב<Req/></span>
      <div className="seg4">{ANGLES.map(a=><i key={a.key} className={photos[a.key]?"on":""}/>)}</div>
      <b>{count}/4</b>
    </div>
    {err && <div className="alert err" role="alert"><Icon n="alert"/>{err}</div>}
    <div className="photos">
      {ANGLES.map(a=>{
        const ph = photos[a.key];
        return (
          <div key={a.key} className="slot">
          <p className="snote">אנא צלם/י או העלה/י תמונה ברורה כולל לוחית רישוי.</p>
          <div className={"shot"+(ph?" has":"")}>
            {ph ? (<>
              <img src={ph.url} alt={"תמונת "+a.label}/>
              <span className="tag"><Icon n="check"/>{a.label}</span>
              <button className="x" aria-label={"מחיקת תמונת "+a.label} onClick={()=>clear(a.key)}><Icon n="x"/></button>
            </>) : (<>
              <div className="ph">
                <CarOutline angle={a.key}/><span className="ang">{a.label}</span>
                <div className="acts">
                  <label className="act cam" htmlFor={"cam-"+a.key}><Icon n="camera"/>צלם
                    <input id={"cam-"+a.key} type="file" accept="image/*" capture="environment" aria-label={"צילום "+a.label}
                      onChange={e=>{ pick(a.key,e.target.files[0]); e.target.value=""; }}/>
                  </label>
                  <label className="act gal" htmlFor={"gal-"+a.key}><Icon n="upload"/>העלה
                    <input id={"gal-"+a.key} type="file" accept="image/*" aria-label={"העלאת תמונת "+a.label}
                      onChange={e=>{ pick(a.key,e.target.files[0]); e.target.value=""; }}/>
                  </label>
                </div>
              </div>
              {busy[a.key] && <div className="busy"><span className="spin"/></div>}
            </>)}
          </div>
          </div>
        );
      })}
    </div>
  </>);
}
