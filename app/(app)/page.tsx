import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const sb = await supabaseServer();
  const { data: outlets } = await sb.from("outlets").select("id,name").eq("active", true).order("name");
  const { data: ins } = await sb.from("inspections")
    .select("id,outlet_id,inspected_on,score,inspection_staff(uniform_ok,hairnet_ok,shoes_ok,grooming_ok)")
    .order("inspected_on", { ascending: false }).limit(300);
  const rows = ins ?? [];
  const fails = (i: any) => i.inspection_staff.filter((s: any) => !(s.uniform_ok && s.hairnet_ok && s.shoes_ok && s.grooming_ok)).length;
  const month = new Date().toISOString().slice(0, 7);
  const thisMonth = rows.filter((i) => i.inspected_on.startsWith(month)).length;
  const staffTotal = rows.reduce((n, i) => n + i.inspection_staff.length, 0);
  const staffFail = rows.reduce((n, i) => n + fails(i), 0);
  const stale = (outlets ?? []).filter((o) => { const l = rows.find((i) => i.outlet_id === o.id); return !l || Date.now() - new Date(l.inspected_on).getTime() > 30 * 864e5; }).length;
  return (
    <>
      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="card !mb-0"><b className="text-2xl block">{thisMonth}</b>This month</div>
        <div className="card !mb-0"><b className="text-2xl block">{staffTotal ? Math.round(100 * (staffTotal - staffFail) / staffTotal) + "%" : "–"}</b>Uniform pass</div>
        <div className="card !mb-0"><b className="text-2xl block">{stale}</b>Not seen in 30d</div>
      </div>
      <div className="card overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="text-left text-stone-500"><th className="py-1">Outlet</th><th>Last</th><th>Score</th><th>Fails</th><th></th></tr></thead>
        <tbody>{(outlets ?? []).map((o) => { const l = rows.find((i) => i.outlet_id === o.id); return (
          <tr key={o.id} className="border-t"><td className="py-2">{o.name}</td><td>{l?.inspected_on ?? "Never"}</td><td>{l?.score ?? "–"}</td>
            <td className={l && fails(l) ? "text-red-700 font-semibold" : ""}>{l ? `${fails(l)}/${l.inspection_staff.length}` : "–"}</td>
            <td>{l && <Link className="underline" href={`/inspections/${l.id}`}>Open</Link>}</td></tr>); })}</tbody>
      </table></div>
    </>
  );
}
