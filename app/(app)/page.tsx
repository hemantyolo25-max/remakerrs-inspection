import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import OutletList from "@/components/OutletList";
import { daysSince, todayIN } from "@/lib/format";
import { niceDate } from "@/lib/i18n";
import { getT } from "@/lib/lang-server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { t, lang } = await getT();
  const sb = await supabaseServer();
  const [{ data: outlets }, { data: ins }, { count: open }] = await Promise.all([
    sb.from("outlets").select("*").eq("active", true).order("name"),
    sb.from("inspections").select("id,outlet_id,inspected_on,score,inspection_staff(uniform_ok,hairnet_ok,shoes_ok,grooming_ok)")
      .order("inspected_on", { ascending: false }).order("created_at", { ascending: false }).limit(1000),
    sb.from("actions").select("id", { count: "exact", head: true }).eq("status", "open"),
  ]);
  const rows: any[] = ins ?? [];
  const fails = (i: any) => i.inspection_staff.filter((s: any) => !(s.uniform_ok && s.hairnet_ok && s.shoes_ok && s.grooming_ok)).length;
  const month = todayIN().slice(0, 7);
  const staffTotal = rows.reduce((n, i) => n + i.inspection_staff.length, 0);
  const staffFail = rows.reduce((n, i) => n + fails(i), 0);
  const list = (outlets ?? []).map((o: any) => {
    const l = rows.find((i) => i.outlet_id === o.id);
    return { id: o.id, name: o.name, address: o.address ?? null, last: l ? niceDate(l.inspected_on, lang) : null, score: l?.score ?? null, fails: l ? fails(l) : 0, staff: l?.inspection_staff.length ?? 0, due: !l || daysSince(l.inspected_on) > 30 };
  });
  const stats = [
    [rows.filter((i) => i.inspected_on.startsWith(month)).length, "Inspections this month"],
    [staffTotal ? Math.round((100 * (staffTotal - staffFail)) / staffTotal) + "%" : "–", "Staff passed uniform check"],
    [list.filter((o) => o.due).length, "Cafés due (over 30 days)"],
  ] as const;
  return (
    <>
      <h1 className="sr-only">{t("Home")}</h1>
      <div className="grid grid-cols-2 gap-3 mb-4">
        {stats.map(([n, label]) => <div key={label} className="card !mb-0"><b className="text-3xl block text-brand">{n}</b><span className="text-sm text-mute">{t(label)}</span></div>)}
        <Link href="/follow-ups" className="card !mb-0 transition hover:border-sky-300 active:scale-[.98]"><b className={`text-3xl block ${open ? "text-red-700" : "text-brand"}`}>{open ?? 0}</b><span className="text-sm text-mute">{t("Open follow-ups")}</span></Link>
      </div>
      <OutletList rows={list} />
    </>
  );
}
