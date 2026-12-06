import { useState, useEffect } from "react";
import { Icon } from "./icons";
import { ROLE_LABEL, STATUS, STEPS, STEP_ICONS } from "../lib/constants";
import { NO_PLATE } from "../lib/format";
import { headFacts } from "../lib/reports";

export const PlateTag = ({ p }) => String(p).startsWith(NO_PLATE) ? <span className="no-plate">{p}</span> : <span className="mini-plate">{p}</span>;

export const Req = () => <span className="req" aria-hidden="true">*</span>;

export const Opt = () => null;   /* optional fields: no tag, no asterisk */

export function HeadFacts({ r, dark }){
  return (
    <dl className={"headfacts"+(dark?" dark":"")}>
      {headFacts(r).map(f=>(
        <div key={f.k} className="hf"><dt><Icon n={f.icon}/>{f.k}</dt><dd className={f.mono?"evno":""}>{f.v}</dd></div>
      ))}
    </dl>
  );
}

export const Legend = () => <p className="legend"><span className="req">*</span> שדה חובה | שדות ללא כוכבית הינם רשות</p>;

/* ---------- Command bar + step strip ---------- */
export function Clock(){
  const [t,setT] = useState(new Date());
  useEffect(()=>{ const i=setInterval(()=>setT(new Date()),15000); return ()=>clearInterval(i); },[]);
  return <span className="clock">{t.toLocaleTimeString("he-IL",{hour:"2-digit",minute:"2-digit"})}</span>;
}

export function Bar({ title, user, onLogout }){
  return (
    <div className="bar"><div className="bar-in">
      <div className="emblem"><Icon n="tow"/></div>
      <h1>{title}<small>TowCheck · ניהול ואישור גרירות</small></h1>
      <Clock/>
      <button className="bar-btn" onClick={onLogout} aria-label="יציאה" title="יציאה"><Icon n="logout"/><span>יציאה</span></button>
    </div>
    <div className="who" aria-label="משתמש מחובר">
      <Icon n="user"/><span>מחובר/ת: <b>{user.rank} {user.name}</b> ({ROLE_LABEL[user.role]})</span>
      <span className="sep">|</span><span>מספר אישי: <span className="num">{user.id}</span></span>
    </div></div>
  );
}

export const ECG = "M0 20 H72 l5-10 5 22 5-17 4 5 H172 l5-10 5 22 5-17 4 5 H300";

export function Steps({ step, onJump }){
  const pos = [16.67,50,83.33][step];
  return (
    <nav className="steps" aria-label="שלבי הדיווח">
      <div className="steps-in">
        <div className="ecg" aria-hidden="true">
          <svg className="base" viewBox="0 0 300 40" preserveAspectRatio="none"><path d={ECG}/></svg>
          <svg className="lit" viewBox="0 0 300 40" preserveAspectRatio="none" style={{clipPath:`inset(0 0 0 ${100-pos}%)`,WebkitClipPath:`inset(0 0 0 ${100-pos}%)`}}><path d={ECG}/></svg>
        </div>
        <ol>
          {STEPS.map((s,i)=>(
            <li key={s} className={(i<step?"done":i===step?"cur":"")+(i<step&&onJump?" jump":"")} aria-current={i===step?"step":undefined}
              onClick={i<step&&onJump ? ()=>onJump(i) : undefined} role={i<step&&onJump?"button":undefined} tabIndex={i<step&&onJump?0:undefined}
              onKeyDown={i<step&&onJump ? e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); onJump(i); } } : undefined}
              aria-label={i<step&&onJump ? "חזרה לשלב "+s : undefined}>
              <span className="node"><Icon n={i<step?"check":STEP_ICONS[i]}/></span>
              <span className="t">{s}</span>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}

export function Panel({ title, icon, tone="", ok, note, req=true, children }){
  return (
    <section className="panel">
      <div className="panel-h"><span className={"pic "+tone}><Icon n={icon}/></span><span>{title}{req ? <Req/> : <Opt/>}</span>
        {ok && <span className="st ok"><Icon n="check"/>תקין</span>}
      </div>
      {note && <p className="pnote">{note}</p>}
      <div className="panel-b">{children}</div>
    </section>
  );
}

export const Footer = () => <footer className="appfoot">TowCheck © 2026 · מערכת ניהול גרירות שטח</footer>;

export const StatusPill = ({ s }) => <span className={"pill "+STATUS[s].cls}><Icon n={STATUS[s].icon}/>{STATUS[s].label}</span>;

/* ---------- officer terminal ---------- */
export function useDownloads(){
  const [dl,setDl] = useState(undefined);   // undefined = checking, null = unavailable
  useEffect(()=>{
    if (!window.claude?.use){ setDl(null); return; }
    window.claude.use("downloads").then(x=>setDl(x||null)).catch(()=>setDl(null));
  },[]);
  return dl;
}
