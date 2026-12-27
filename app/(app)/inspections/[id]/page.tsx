import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { CHECKS, STAFF_ROLES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function Report({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: r } = await sb.from("inspections").select("*, outlets(name), inspection_staff(*), inspection_photos(*), inspection_inventory(in_stock,required,inventory_items(name))").eq("id", id).single();
  if (!r) notFound();
  const paths = [...r.inspection_staff.map((s: any) => s.photo_path), ...r.inspection_photos.map((p: any) => p.photo_path)].filter(Boolean);
  const { data: signed } = paths.length ? await sb.storage.from("inspection-photos").createSignedUrls(paths, 3600) : { data: [] as any[] };
  const url = (p: string) => signed?.find((s: any) => s.path === p)?.signedUrl?.replace(process.env.NEXT_PUBLIC_SUPABASE_URL!, "/sb");
  const short = r.inspection_inventory.filter((i: any) => i.required != null && Number(i.in_stock ?? 0) < Number(i.required));
  const failed = r.inspection_staff.filter((s: any) => CHECKS.some((c) => !s[c.key]));
  const summary = `Remakerrs inspection - ${r.outlets?.name} - ${r.inspected_on}\nScore: ${r.score}/100\nUniform fails: ${failed.length}/${r.inspection_staff.length}\nShort items: ${short.map((i: any) => i.inventory_items.name).join(", ") || "none"}\nObserved: ${r.supervisor_observation || "-"}\nOutlet should: ${r.improvement_notes || "-"}`;
  return (
    <>
      <Link href="/" className="underline text-sm">Back</Link>
      <div className="card mt-2"><h1 className="text-lg font-bold">{r.outlets?.name}</h1><p className="text-stone-500 text-sm">{r.inspected_on} · Score {r.score}/100</p>
        <a className="btn inline-block mt-3" target="_blank" rel="noopener" href={`https://wa.me/?text=${encodeURIComponent(summary)}`}>Send summary on WhatsApp</a></div>
      <div className="card"><h2 className="font-semibold mb-2">Staff uniform</h2>
        {r.inspection_staff.map((s: any) => { const bad = CHECKS.filter((c) => !s[c.key]); return (
          <div key={s.id} className="flex gap-3 py-2 border-t first:border-0">
            {s.photo_path && <img src={url(s.photo_path)} alt="" className="w-16 h-16 object-cover rounded-lg" />}
            <div><b>{s.staff_name}</b> <span className="text-sm text-stone-500">{STAFF_ROLES.find((x) => x.value === s.staff_role)?.label}</span>
              <div className={bad.length ? "text-red-700 font-semibold" : "text-green-700 font-semibold"}>{bad.length ? "Fail: " + bad.map((b) => b.label).join(", ") : "Pass"}</div>
              {s.explanation && <div className="text-sm text-stone-600">{s.explanation}</div>}
              {s.staff_feedback && <div className="text-sm text-stone-600">Feedback: {s.staff_feedback}</div>}</div>
          </div>); })}</div>
      <div className="card"><h2 className="font-semibold mb-2">Inventory shortages</h2>
        {short.length ? short.map((i: any) => <p key={i.inventory_items.name} className="text-red-700">{i.inventory_items.name}: have {i.in_stock ?? 0}, need {i.required}</p>) : <p className="text-green-700">No shortages entered.</p>}</div>
      <div className="card"><h2 className="font-semibold mb-2">Behaviour and feedback</h2>
        <p><b>Manager:</b> {r.manager_feedback || "–"}</p><p><b>Observed:</b> {r.supervisor_observation || "–"}</p><p><b>Outlet should:</b> {r.improvement_notes || "–"}</p></div>
      <div className="card"><h2 className="font-semibold mb-2">Outlet photos</h2>
        {r.inspection_photos.map((p: any) => <div key={p.id} className="mb-2"><b>{p.area}</b> {p.note}<br /><img src={url(p.photo_path)} alt={p.area} className="w-28 h-28 object-cover rounded-lg" /></div>)}</div>
    </>
  );
}
