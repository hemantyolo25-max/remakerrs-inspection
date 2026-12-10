"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { compress } from "@/lib/image";
import { AREAS, CHECKS, STAFF_ROLES } from "@/lib/constants";

type Staff = { name: string; role: string; file: Blob; preview: string; uniform_ok: boolean; hairnet_ok: boolean; shoes_ok: boolean; grooming_ok: boolean; explanation: string; feedback: string };
const STEPS = ["Staff", "Inventory", "Behaviour", "Outlet", "Submit"];

export default function InspectionForm({ outlets, items }: { outlets: { id: string; name: string }[]; items: { id: string; name: string }[] }) {
  const sb = supabaseBrowser(); const router = useRouter();
  const [step, setStep] = useState(0); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState("");
  const [outletId, setOutletId] = useState(""); const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [staff, setStaff] = useState<Staff[]>([]); const [nm, setNm] = useState(""); const [nr, setNr] = useState("housekeeping");
  const [inv, setInv] = useState<Record<string, { have: string; need: string }>>({});
  const [beh, setBeh] = useState({ mgr: "", obs: "", rec: "" });
  const [photos, setPhotos] = useState<Record<string, { blob: Blob; preview: string }[]>>({}); const [notes, setNotes] = useState<Record<string, string>>({});

  function pick(cb: (b: Blob, url: string) => void) {
    const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.setAttribute("capture", "environment");
    i.onchange = async () => { const f = i.files?.[0]; if (!f) return; const b = await compress(f); cb(b, URL.createObjectURL(b)); };
    i.click();
  }
  const addStaff = () => {
    if (!nm.trim()) return setMsg("Enter the staff name first.");
    pick((file, preview) => setStaff((s) => [...s, { name: nm.trim(), role: nr, file, preview, uniform_ok: true, hairnet_ok: true, shoes_ok: true, grooming_ok: true, explanation: "", feedback: "" }]));
    setNm("");
  };
  const upd = (i: number, p: Partial<Staff>) => setStaff((s) => s.map((x, j) => (j === i ? { ...x, ...p } : x)));

  async function submit() {
    setMsg("");
    if (!outletId) { setStep(0); return setMsg("Choose an outlet first."); }
    const bad = staff.find((s) => CHECKS.some((c) => !s[c.key]) && !s.explanation.trim());
    if (bad) { setStep(0); return setMsg(`Add an explanation for ${bad.name}.`); }
    setBusy(true);
    try {
      const { data: { user } } = await sb.auth.getUser();
      const id = crypto.randomUUID(); const base = `${outletId}/${id}`;
      const up = async (path: string, blob: Blob) => { const { error } = await sb.storage.from("inspection-photos").upload(path, blob, { contentType: "image/jpeg" }); if (error) throw error; return path; };
      // score: 70% uniform checks passed, 30% inventory items at or above needed
      const checks = staff.flatMap((s) => CHECKS.map((c) => s[c.key]));
      const entered = Object.values(inv).filter((v) => v.need !== "" && v.need != null);
      const invOk = entered.filter((v) => Number(v.have || 0) >= Number(v.need)).length;
      const score = Math.round(70 * (checks.length ? checks.filter(Boolean).length / checks.length : 1) + 30 * (entered.length ? invOk / entered.length : 1));
      const e1 = (await sb.from("inspections").insert({ id, outlet_id: outletId, inspector_id: user!.id, inspected_on: date, manager_feedback: beh.mgr, supervisor_observation: beh.obs, improvement_notes: beh.rec, score })).error;
      if (e1) throw e1;
      const staffRows = await Promise.all(staff.map(async (s, i) => ({ inspection_id: id, staff_name: s.name, staff_role: s.role, photo_path: await up(`${base}/staff-${i}.jpg`, s.file), uniform_ok: s.uniform_ok, hairnet_ok: s.hairnet_ok, shoes_ok: s.shoes_ok, grooming_ok: s.grooming_ok, explanation: s.explanation, staff_feedback: s.feedback })));
      if (staffRows.length) { const { error } = await sb.from("inspection_staff").insert(staffRows); if (error) throw error; }
      const invRows = Object.entries(inv).map(([item_id, v]) => ({ inspection_id: id, item_id, in_stock: v.have === "" ? null : Number(v.have), required: v.need === "" ? null : Number(v.need) }));
      if (invRows.length) { const { error } = await sb.from("inspection_inventory").insert(invRows); if (error) throw error; }
      const photoRows = (await Promise.all(Object.entries(photos).flatMap(([area, list]) => list.map(async (p, i) => ({ inspection_id: id, area, note: notes[area] ?? null, photo_path: await up(`${base}/${area.replace(/\W+/g, "-")}-${i}.jpg`, p.blob) })))));
      if (photoRows.length) { const { error } = await sb.from("inspection_photos").insert(photoRows); if (error) throw error; }
      router.push(`/inspections/${id}`);
    } catch (e: any) { setMsg(e.message ?? "Could not submit. Check your signal and try again."); setBusy(false); }
  }

  return (
    <div>
      <div className="card">
        <label className="lbl">Outlet</label>
        <select className="inp" value={outletId} onChange={(e) => setOutletId(e.target.value)}><option value="">Choose outlet</option>{outlets.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select>
        <label className="lbl">Date</label><input className="inp" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div className="flex gap-2 flex-wrap mb-3">{STEPS.map((t, i) => <button key={t} className={i === step ? "btn" : "ghost"} onClick={() => setStep(i)}>{t}</button>)}</div>
      {msg && <p className="text-red-700 text-sm mb-2">{msg}</p>}

      {step === 0 && (<>
        <div className="card">
          <label className="lbl">Staff name</label><input className="inp" value={nm} onChange={(e) => setNm(e.target.value)} />
          <label className="lbl">Role</label><select className="inp" value={nr} onChange={(e) => setNr(e.target.value)}>{STAFF_ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}</select>
          <button className="btn mt-3" onClick={addStaff}>Take photo and add</button>
        </div>
        {staff.map((s, i) => (
          <div key={i} className="card">
            <div className="flex justify-between"><b>{s.name}</b><span className="text-sm text-stone-500">{STAFF_ROLES.find((r) => r.value === s.role)?.label}</span></div>
            <img src={s.preview} alt="" className="w-20 h-20 object-cover rounded-lg mt-2" />
            <div className="flex flex-wrap gap-2 mt-2">{CHECKS.map((c) => (
              <label key={c.key} className={`flex items-center gap-2 border rounded-lg px-2 py-1 text-sm ${s[c.key] ? "" : "border-red-600 bg-red-50"}`}>
                <input type="checkbox" checked={s[c.key]} onChange={(e) => upd(i, { [c.key]: e.target.checked } as any)} />{c.label}</label>))}</div>
            <label className="lbl">Explanation (required if anything is unticked)</label><textarea className="inp" value={s.explanation} onChange={(e) => upd(i, { explanation: e.target.value })} />
            <label className="lbl">Staff feedback / improvement note</label><textarea className="inp" value={s.feedback} onChange={(e) => upd(i, { feedback: e.target.value })} />
            <button className="ghost mt-2" onClick={() => setStaff((x) => x.filter((_, j) => j !== i))}>Remove</button>
          </div>))}
      </>)}

      {step === 1 && (
        <div className="card">
          <div className="grid grid-cols-[1fr_70px_70px] gap-2 text-sm text-stone-500"><span>Item</span><span>In stock</span><span>Needed</span></div>
          {items.map((it) => (
            <div key={it.id} className="grid grid-cols-[1fr_70px_70px] gap-2 items-center py-1 border-t">
              <span>{it.name}</span>
              <input className="inp !py-1" type="number" min={0} value={inv[it.id]?.have ?? ""} onChange={(e) => setInv((v) => ({ ...v, [it.id]: { have: e.target.value, need: v[it.id]?.need ?? "" } }))} />
              <input className="inp !py-1" type="number" min={0} value={inv[it.id]?.need ?? ""} onChange={(e) => setInv((v) => ({ ...v, [it.id]: { need: e.target.value, have: v[it.id]?.have ?? "" } }))} />
            </div>))}
        </div>)}

      {step === 2 && (
        <div className="card">
          <label className="lbl">Manager feedback</label><textarea className="inp" value={beh.mgr} onChange={(e) => setBeh({ ...beh, mgr: e.target.value })} />
          <label className="lbl">What the supervisor observed</label><textarea className="inp" value={beh.obs} onChange={(e) => setBeh({ ...beh, obs: e.target.value })} />
          <label className="lbl">What the outlet should do to improve</label><textarea className="inp" value={beh.rec} onChange={(e) => setBeh({ ...beh, rec: e.target.value })} />
        </div>)}

      {step === 3 && AREAS.map((a) => (
        <div className="card" key={a}><b>{a}</b>
          <div className="flex flex-wrap gap-2 mt-2">
            {(photos[a] ?? []).map((p, i) => <img key={i} src={p.preview} alt={a} className="w-20 h-20 object-cover rounded-lg" />)}
            <button className="ghost" onClick={() => pick((blob, preview) => setPhotos((x) => ({ ...x, [a]: [...(x[a] ?? []), { blob, preview }] })))}>Take photo</button>
          </div>
          <input className="inp mt-2" placeholder="Note" value={notes[a] ?? ""} onChange={(e) => setNotes({ ...notes, [a]: e.target.value })} />
        </div>))}

      {step === 4 && (
        <div className="card"><p>{staff.length} staff, {Object.keys(photos).length} outlet areas photographed.</p>
          <button className="btn mt-3" disabled={busy} onClick={submit}>{busy ? "Uploading…" : "Submit report"}</button>
          <p className="text-sm text-stone-500 mt-2">Submitted reports cannot be edited.</p></div>)}
    </div>
  );
}
