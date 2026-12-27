import Link from "next/link";
import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";
import ReportActions from "@/components/ReportActions";
import SubmitButton from "@/components/SubmitButton";
import Icon from "@/components/Icon";
import { CHECKS, STAFF_ROLES } from "@/lib/constants";
import { todayIN, tone } from "@/lib/format";
import { actionText, niceDate } from "@/lib/i18n";
import { getT } from "@/lib/lang-server";
import type { ReportData } from "@/lib/report";

export const dynamic = "force-dynamic";

async function addAction(inspection_id: string, outlet_id: string, f: FormData) {
  "use server";
  const title = String(f.get("title") ?? "").trim();
  if (!title) return;
  const { error } = await (await supabaseServer()).from("actions").insert({ inspection_id, outlet_id, title, due_on: String(f.get("due") || "") || null });
  if (error) throw new Error("Could not add the follow-up.");
  revalidatePath(`/inspections/${inspection_id}`);
}

export default async function Report({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  const { id } = await params; const isNew = (await searchParams).new;
  const { t, lang } = await getT();
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const { data: r } = await sb.from("inspections").select("*, outlets(*), inspection_staff(*), inspection_photos(*), inspection_inventory(in_stock,required,inventory_items(name,sort)), actions(id,title,due_on,status)").eq("id", id).single();
  if (!r) notFound();
  const [{ data: who }, { data: me }] = await Promise.all([
    sb.from("profiles").select("full_name").eq("id", r.inspector_id).maybeSingle(),
    sb.from("profiles").select("role").eq("id", user!.id).maybeSingle(),
  ]);
  const paths = [...r.inspection_staff, ...r.inspection_photos].map((p: any) => p.photo_path).filter(Boolean);
  const { data: signed } = paths.length ? await sb.storage.from("inspection-photos").createSignedUrls(paths, 3600) : { data: [] as any[] };
  const url = (p: string | null) => (p && signed?.find((s: any) => s.path === p)?.signedUrl?.replace(process.env.NEXT_PUBLIC_SUPABASE_URL!, "/sb")) || null;
  const o = r.outlets;
  const report: ReportData = {
    outlet: { name: o?.name ?? "Café", address: o?.address ?? null, phone: o?.phone ?? null, contactName: o?.contact_name ?? null, contactPhone: o?.contact_phone ?? null },
    date: r.inspected_on, score: r.score, inspector: who?.full_name ?? null,
    staff: r.inspection_staff.map((s: any) => ({ name: s.staff_name, role: STAFF_ROLES.find((x) => x.value === s.staff_role)?.label ?? "", failed: CHECKS.filter((c) => !s[c.key]).map((c) => c.label), explanation: s.explanation, feedback: s.staff_feedback, photo: url(s.photo_path) })),
    inventory: [...r.inspection_inventory].sort((a: any, b: any) => (a.inventory_items?.sort ?? 0) - (b.inventory_items?.sort ?? 0)).filter((i: any) => i.in_stock != null || i.required != null)
      .map((i: any) => ({ name: i.inventory_items?.name ?? "Item", have: i.in_stock, need: i.required, short: i.required != null && Number(i.in_stock ?? 0) < Number(i.required) })),
    manager: r.manager_feedback, observed: r.supervisor_observation, improve: r.improvement_notes,
    photos: r.inspection_photos.map((p: any) => ({ area: p.area, note: p.note, url: url(p.photo_path) })),
    actions: (r.actions ?? []).map((a: any) => ({ title: a.title, due: a.due_on, status: a.status })),
  };
  const short = report.inventory.filter((i) => i.short);
  return (
    <>
      <Link href={`/outlets/${r.outlet_id}`} className="inline-flex items-center gap-1 text-brand font-medium min-h-[40px]"><Icon name="back" />{report.outlet.name}</Link>
      {isNew && <p role="status" className="card !py-3 !bg-emerald-50 !border-emerald-200 text-emerald-900">{t("Report saved. You can send it to the café now.")}</p>}
      <div className="card">
        <div className="flex items-start gap-3"><div className="flex-1 min-w-0"><h1 className="text-2xl font-bold">{report.outlet.name}</h1>
          {report.outlet.address && <p className="text-mute">{report.outlet.address}</p>}
          {report.outlet.phone && <a className="text-brand font-medium" href={`tel:${report.outlet.phone}`}>{report.outlet.phone}</a>}
          <p className="text-mute text-sm mt-1">{niceDate(report.date, lang)}{report.inspector && ` · ${report.inspector}`}</p></div>
          <div className={`rounded-2xl px-4 py-2 text-center ${tone(r.score)}`}><b className="block text-3xl leading-tight">{r.score ?? "–"}</b><span className="text-xs">{t("out of 100")}</span></div></div>
        {!report.outlet.address && me?.role === "admin" && <Link href="/admin" className="text-brand text-sm font-medium">{t("Add this café's address and manager")}</Link>}
        <ReportActions report={report} />
      </div>

      <div className="card"><h2 className="h2 mb-1">{t("Follow-ups")}</h2>
        {report.actions.length ? <ul>{report.actions.map((a, i) => <li key={i} className="flex items-center gap-2 py-2 border-t border-sky-100 first:border-0"><span className="flex-1">{actionText(a.title, lang)}{a.due && a.status === "open" && <span className="text-sm text-mute"> · {t("due {n}", { n: niceDate(a.due, lang) })}</span>}</span><span className={`pill ${a.status === "open" ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>{a.status === "open" ? t("Open") : t("Fixed")}</span></li>)}</ul> : <p className="text-mute">{t("None.")}</p>}
        {me?.role !== "manager" && <details className="mt-2"><summary className="ghost small cursor-pointer list-none"><Icon name="plus" />{t("Add follow-up")}</summary>
          <form action={addAction.bind(null, r.id, r.outlet_id)}><label className="lbl">{t("What needs fixing")}<input name="title" required className="inp mt-1" /></label><label className="lbl">{t("Fix by")}<input name="due" type="date" defaultValue={todayIN(7)} className="inp mt-1" /></label><SubmitButton className="btn mt-3">{t("Add")}</SubmitButton></form></details>}
      </div>

      {!!report.staff.length && <div className="card"><h2 className="h2 mb-1">{t("Staff uniform and grooming")}</h2>
        {report.staff.map((s, i) => (
          <div key={i} className="flex gap-3 py-3 border-t border-sky-100 first:border-0">
            {s.photo && <a href={s.photo} target="_blank" rel="noopener"><img src={s.photo} alt={t("Photo of {n}", { n: s.name })} className="w-20 h-20 object-cover rounded-xl" /></a>}
            <div className="min-w-0"><b>{s.name}</b> <span className="text-sm text-mute">{t(s.role)}</span>
              <div className={`font-semibold ${s.failed.length ? "text-red-700" : "text-emerald-700"}`}>{s.failed.length ? t("Fail: {n}", { n: s.failed.map((f) => t(f)).join(", ") }) : t("Pass")}</div>
              {s.explanation && <div className="text-sm">{s.explanation}</div>}{s.feedback && <div className="text-sm text-mute">{t("Feedback: {n}", { n: s.feedback })}</div>}</div>
          </div>))}</div>}
      <div className="card"><h2 className="h2 mb-1">{t("Inventory shortages")}</h2>
        {short.length ? <ul>{short.map((i) => <li key={i.name} className="flex justify-between gap-3 py-2 border-t border-sky-100 first:border-0"><span>{t(i.name)}</span><span className="text-red-700 font-medium">{t("have {n}, need {m}", { n: i.have ?? 0, m: i.need ?? 0 })}</span></li>)}</ul> : <p className="text-emerald-700">{report.inventory.length ? t("Everything entered is in stock.") : t("No inventory was entered.")}</p>}</div>
      {(r.manager_feedback || r.supervisor_observation || r.improvement_notes) && <div className="card"><h2 className="h2">{t("Notes")}</h2>
        {([["What the café should improve", r.improvement_notes], ["What we observed", r.supervisor_observation], ["Manager's feedback", r.manager_feedback]] as const).map(([label, v]) => v && <p key={label} className="mt-2 whitespace-pre-line"><b className="block text-sm text-mute font-medium">{t(label)}</b>{v}</p>)}</div>}
      {!!report.photos.length && <div className="card"><h2 className="h2 mb-2">{t("Café photos")}</h2><div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {report.photos.map((p, i) => <figure key={i}>{p.url && <a href={p.url} target="_blank" rel="noopener"><img src={p.url} alt={t(p.area)} className="w-full aspect-[4/3] object-cover rounded-xl" /></a>}<figcaption className="text-sm mt-1"><b>{t(p.area)}</b> {p.note}</figcaption></figure>)}</div></div>}
    </>
  );
}
