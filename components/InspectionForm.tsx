"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { compress } from "@/lib/image";
import { todayIN } from "@/lib/format";
import { AREAS, CHECKS, STAFF_ROLES } from "@/lib/constants";
import Icon from "./Icon";
import { useT } from "./Lang";

type Photo = { id: string; blob: Blob; preview: string };
type Staff = { photo: Photo; name: string; role: string; uniform_ok: boolean; hairnet_ok: boolean; shoes_ok: boolean; grooming_ok: boolean; explanation: string; feedback: string };
type Rows = [table: string, rows: Record<string, unknown>[]][];
const STEPS = ["Staff", "Inventory", "Notes", "Photos", "Submit"];

export default function InspectionForm({ outlets, items, today, initialOutlet }: { outlets: { id: string; name: string; address: string | null }[]; items: { id: string; name: string }[]; today: string; initialOutlet: string }) {
  const sb = supabaseBrowser(); const router = useRouter(); const { t } = useT();
  const [step, setStep] = useState(0); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState("");
  const [outletId, setOutletId] = useState(initialOutlet); const [date, setDate] = useState(today);
  const [staff, setStaff] = useState<Staff[]>([]); const [nm, setNm] = useState(""); const [nr, setNr] = useState("housekeeping");
  const [inv, setInv] = useState<Record<string, { have: string; need: string }>>({});
  const [beh, setBeh] = useState({ mgr: "", obs: "", rec: "" });
  const [photos, setPhotos] = useState<Record<string, Photo[]>>({}); const [notes, setNotes] = useState<Record<string, string>>({});
  // One report id for the life of this form. A retry reuses it, the photos already uploaded and the rows already
  // being saved, so a dropped signal can never create a second report.
  const reportId = useRef(""); const uploaded = useRef(new Set<string>()); const saving = useRef<Rows | null>(null); const done = useRef(false);
  const [locked, setLocked] = useState(false);

  const areaPhotos = Object.values(photos).flat().length;
  const dirty = !!(staff.length || areaPhotos || Object.keys(inv).length || beh.mgr || beh.obs || beh.rec);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { if (!done.current) e.preventDefault(); };
    window.addEventListener("beforeunload", warn); return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const go = (n: number) => { setMsg(""); setStep(n); window.scrollTo({ top: 0 }); };
  const stop = (n: number, m: string) => { setStep(n); setMsg(m); window.scrollTo({ top: 0 }); };

  function pick(cb: (p: Photo) => void) {
    const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.setAttribute("capture", "environment");
    i.onchange = async () => {
      const f = i.files?.[0]; if (!f) return;
      try { const blob = await compress(f); setMsg(""); cb({ id: crypto.randomUUID(), blob, preview: URL.createObjectURL(blob) }); } catch { setMsg(t("That photo could not be read. Please take it again.")); }
    };
    i.click();
  }
  const addStaff = () => {
    const name = nm.trim(); if (!name) return setMsg(t("Enter the staff name first."));
    pick((photo) => { setStaff((s) => [...s, { photo, name, role: nr, uniform_ok: true, hairnet_ok: true, shoes_ok: true, grooming_ok: true, explanation: "", feedback: "" }]); setNm(""); });
  };
  const upd = (i: number, p: Partial<Staff>) => setStaff((s) => s.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const setI = (id: string, p: Partial<{ have: string; need: string }>) => setInv((v) => ({ ...v, [id]: { have: "", need: "", ...v[id], ...p } }));
  const path = (p: Photo) => `${outletId}/${reportId.current}/${p.id}.jpg`;

  function buildRows(userId: string): Rows {
    const id = reportId.current;
    // score: 70% uniform checks passed, 30% inventory items at or above needed
    const checks = staff.flatMap((s) => CHECKS.map((c) => s[c.key]));
    const entered = Object.entries(inv).filter(([, v]) => v.need !== "");
    const short = entered.filter(([, v]) => Number(v.have || 0) < Number(v.need));
    const score = Math.round(70 * (checks.length ? checks.filter(Boolean).length / checks.length : 1) + 30 * (entered.length ? (entered.length - short.length) / entered.length : 1));
    const todo = [
      ...staff.filter((s) => CHECKS.some((c) => !s[c.key])).map((s) => `${s.name}: ${CHECKS.filter((c) => !s[c.key]).map((c) => c.label).join(", ")}`),
      ...short.map(([k, v]) => `Restock ${items.find((i) => i.id === k)?.name ?? "item"} (have ${v.have || 0}, need ${v.need})`),
      ...(beh.rec.trim() ? [beh.rec.trim()] : []),
    ];
    return [
      ["inspections", [{ id, outlet_id: outletId, inspector_id: userId, inspected_on: date, manager_feedback: beh.mgr, supervisor_observation: beh.obs, improvement_notes: beh.rec, score }]],
      ["inspection_staff", staff.map((s) => ({ id: s.photo.id, inspection_id: id, staff_name: s.name, staff_role: s.role, photo_path: path(s.photo), uniform_ok: s.uniform_ok, hairnet_ok: s.hairnet_ok, shoes_ok: s.shoes_ok, grooming_ok: s.grooming_ok, explanation: s.explanation, staff_feedback: s.feedback }))],
      ["inspection_inventory", Object.entries(inv).filter(([, v]) => v.have !== "" || v.need !== "").map(([item_id, v]) => ({ inspection_id: id, item_id, in_stock: v.have === "" ? null : Number(v.have), required: v.need === "" ? null : Number(v.need) }))],
      ["inspection_photos", Object.entries(photos).flatMap(([area, l]) => l.map((p) => ({ id: p.id, inspection_id: id, area, note: notes[area]?.trim() || null, photo_path: path(p) })))],
      ["actions", todo.map((title) => ({ id: crypto.randomUUID(), inspection_id: id, outlet_id: outletId, title, due_on: todayIN(7) }))],
    ];
  }

  async function submit() {
    setMsg("");
    if (!saving.current) {
      if (!outletId) return stop(0, t("Choose a café first."));
      if (!date) return stop(0, t("Choose the inspection date."));
      const bad = staff.find((s) => CHECKS.some((c) => !s[c.key]) && !s.explanation.trim());
      if (bad) return stop(0, t("Add an explanation for {n}.", { n: bad.name }));
      if (!dirty) return stop(0, t("Add at least one staff member, item, note or photo."));
      const lost = AREAS.find((a) => notes[a]?.trim() && !photos[a]?.length);
      if (lost) return stop(3, t("Take a photo for {n}, or clear its note.", { n: t(lost) }));
    }
    setBusy(true);
    try {
      const { data: { user } } = await sb.auth.getUser();
      if (!user) throw new Error(t("You are signed out, or there is no signal. Check your connection and try again."));
      reportId.current ||= crypto.randomUUID();
      // Photos go first: they are slow, and nothing shows up as a report until they are all safe.
      const all = [...staff.map((s) => s.photo), ...Object.values(photos).flat()];
      for (let i = 0; i < all.length; i += 3) await Promise.all(all.slice(i, i + 3).map(async (p) => {
        const to = path(p); if (uploaded.current.has(to)) return;
        const { error } = await sb.storage.from("inspection-photos").upload(to, p.blob, { contentType: "image/jpeg" });
        if (error && !/exists|duplicate/i.test(error.message)) throw error;
        uploaded.current.add(to);
      }));
      saving.current ??= buildRows(user.id);
      for (const [table, rows] of saving.current) {
        if (!rows.length) continue;
        const { error } = await sb.from(table).insert(rows);
        if (error && error.code !== "23505") { // 23505: saved by an earlier try
          if (table === "inspections" && error.code) saving.current = null; else setLocked(true);
          throw error;
        }
      }
      done.current = true;
      router.push(`/inspections/${reportId.current}?new=1`); router.refresh();
    } catch (e: any) {
      const m = String(e?.message ?? "");
      setMsg(/fetch|network|load failed|HTTP 5|timeout/i.test(m) || !m ? t("The signal dropped. Your report is still here. Tap Submit again and it will carry on where it stopped.") : /row-level/i.test(m) ? t("You don't have permission to submit for this café. Ask the admin for access.") : m);
      setBusy(false);
    }
  }

  const outlet = outlets.find((o) => o.id === outletId);
  return (
    <div>
      <h1 className="text-2xl font-bold mb-3">{t("New inspection")}</h1>
      <ol className="flex gap-1.5 mb-4">{STEPS.map((s, i) => (
        <li key={s} className="flex-1"><button disabled={locked || busy} onClick={() => go(i)} aria-current={i === step ? "step" : undefined} className="w-full text-left min-h-[40px]">
          <span className={`block h-1.5 rounded-full transition ${i <= step ? "bg-sky-500" : "bg-sky-200"}`} /><span className={`block text-xs mt-1.5 ${i === step ? "text-brand font-semibold" : "text-mute"}`}>{t(s)}</span></button></li>))}</ol>
      {msg && <p role="alert" className="card !py-3 !bg-red-50 !border-red-200 text-red-800">{msg}</p>}

      {step === 0 && (<>
        <div className="card">
          <label className="lbl !mt-0" htmlFor="outlet">{t("Café")}</label>
          <select id="outlet" className="inp" value={outletId} onChange={(e) => setOutletId(e.target.value)}><option value="">{t("Choose café")}</option>{outlets.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select>
          {outlet?.address && <p className="text-sm text-mute mt-1">{outlet.address}</p>}
          <label className="lbl" htmlFor="date">{t("Date")}</label><input id="date" className="inp" type="date" max={today} value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="card"><h2 className="h2">{t("Add staff")}</h2>
          <label className="lbl" htmlFor="nm">{t("Name")}</label><input id="nm" className="inp" value={nm} onChange={(e) => setNm(e.target.value)} />
          <label className="lbl" htmlFor="nr">{t("Role")}</label><select id="nr" className="inp" value={nr} onChange={(e) => setNr(e.target.value)}>{STAFF_ROLES.map((r) => <option key={r.value} value={r.value}>{t(r.label)}</option>)}</select>
          <button className="ghost w-full mt-4" onClick={addStaff}><Icon name="camera" />{t("Take photo and add")}</button>
        </div>
        {staff.map((s, i) => { const failed = CHECKS.some((c) => !s[c.key]); return (
          <div key={s.photo.id} className="card">
            <div className="flex gap-3 items-center"><img src={s.photo.preview} alt="" className="w-16 h-16 object-cover rounded-xl" />
              <div className="flex-1 min-w-0"><b className="block">{s.name}</b><span className="text-sm text-mute">{t(STAFF_ROLES.find((r) => r.value === s.role)?.label ?? "")}</span></div>
              <button className="ghost small" onClick={() => setStaff((x) => x.filter((_, j) => j !== i))}>{t("Remove")}</button></div>
            <div className="mt-3">{CHECKS.map((c) => (
              <button key={c.key} type="button" role="switch" aria-checked={s[c.key]} onClick={() => upd(i, { [c.key]: !s[c.key] } as Partial<Staff>)} className="w-full flex items-center gap-3 text-left py-2 min-h-[46px] border-t border-sky-100">
                <span className="flex-1">{t(c.label)}</span><span className={`pill transition ${s[c.key] ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{s[c.key] ? t("Pass") : t("Fail")}</span></button>))}</div>
            <p className="text-sm text-mute">{t("Tap Pass to change it to Fail.")}</p>
            {failed && <label className="lbl">{t("What was wrong? (required)")}<textarea className="inp mt-1" rows={2} value={s.explanation} onChange={(e) => upd(i, { explanation: e.target.value })} /></label>}
            <label className="lbl">{t("Feedback for this person")}<textarea className="inp mt-1" rows={2} value={s.feedback} onChange={(e) => upd(i, { feedback: e.target.value })} /></label>
          </div>); })}
      </>)}

      {step === 1 && (
        <div className="card">
          <div className="grid grid-cols-[1fr_76px_76px] gap-2 text-sm font-medium text-mute pb-2"><span>{t("Item")}</span><span>{t("In stock")}</span><span>{t("Needed")}</span></div>
          {items.map((it) => (
            <div key={it.id} className="grid grid-cols-[1fr_76px_76px] gap-2 items-center py-1.5 border-t border-sky-100">
              <span className="text-sm">{t(it.name)}</span>
              <input className="inp" type="number" inputMode="decimal" min={0} aria-label={t("{n} in stock", { n: t(it.name) })} value={inv[it.id]?.have ?? ""} onChange={(e) => setI(it.id, { have: e.target.value })} />
              <input className="inp" type="number" inputMode="decimal" min={0} aria-label={t("{n} needed", { n: t(it.name) })} value={inv[it.id]?.need ?? ""} onChange={(e) => setI(it.id, { need: e.target.value })} />
            </div>))}
        </div>)}

      {step === 2 && (
        <div className="card">
          {([["obs", "What did you observe?"], ["rec", "What should the café improve?"], ["mgr", "Manager's feedback"]] as const).map(([k, label], i) => (
            <label key={k} className={`lbl ${i ? "" : "!mt-0"}`}>{t(label)}<textarea className="inp mt-1" rows={3} value={beh[k]} onChange={(e) => setBeh({ ...beh, [k]: e.target.value })} /></label>))}
        </div>)}

      {step === 3 && AREAS.map((a) => (
        <div className="card" key={a}><div className="flex items-center justify-between gap-2"><b>{t(a)}</b>
          <button className="ghost small" onClick={() => pick((p) => setPhotos((x) => ({ ...x, [a]: [...(x[a] ?? []), p] })))}><Icon name="camera" />{t("Take photo")}</button></div>
          {!!photos[a]?.length && <div className="flex flex-wrap gap-2 mt-3">{photos[a].map((p) => (
            <div key={p.id} className="relative"><img src={p.preview} alt={t(a)} className="w-24 h-24 object-cover rounded-xl" />
              <button aria-label={t("Remove {n} photo", { n: t(a) })} className="absolute top-0 right-0 w-9 h-9 rounded-xl bg-white/90 text-red-700 font-bold" onClick={() => setPhotos((x) => ({ ...x, [a]: x[a].filter((q) => q.id !== p.id) }))}>✕</button></div>))}</div>}
          <input className="inp mt-3" placeholder={t("Note")} aria-label={t("Note for {n}", { n: t(a) })} value={notes[a] ?? ""} onChange={(e) => setNotes({ ...notes, [a]: e.target.value })} />
        </div>))}

      {step === 4 && (
        <div className="card"><h2 className="h2">{outlet?.name ?? t("No café chosen")}</h2>
          <ul className="mt-2 text-mute"><li>{t("{n} staff checked, {m} failed", { n: staff.length, m: staff.filter((s) => CHECKS.some((c) => !s[c.key])).length })}</li>
            <li>{t("{n} items short", { n: Object.values(inv).filter((v) => v.need !== "" && Number(v.have || 0) < Number(v.need)).length })}</li><li>{t("{n} café photos", { n: areaPhotos })}</li></ul>
          <p className="text-sm text-mute mt-3">{t("You can send the PDF after submitting. Submitted reports cannot be edited.")}</p></div>)}

      <div className="flex gap-2">
        {step > 0 && <button className="ghost flex-1" disabled={busy || locked} onClick={() => go(step - 1)}>{t("Back")}</button>}
        {step < 4 ? <button className="btn flex-[2]" onClick={() => go(step + 1)}>{t("Next: {n}", { n: t(STEPS[step + 1]) })}</button>
          : <button className="btn flex-[2]" disabled={busy} onClick={submit}>{busy ? t("Uploading…") : t("Submit report")}</button>}
      </div>
    </div>
  );
}
