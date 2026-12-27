import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import Icon from "@/components/Icon";
import { tone } from "@/lib/format";
import { actionText, niceDate } from "@/lib/i18n";
import { getT } from "@/lib/lang-server";

export const dynamic = "force-dynamic";

export default async function Outlet({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { t, lang } = await getT();
  const sb = await supabaseServer();
  const [{ data: o }, { data: ins }, { data: acts }] = await Promise.all([
    sb.from("outlets").select("*").eq("id", id).maybeSingle(),
    sb.from("inspections").select("id,inspected_on,score").eq("outlet_id", id).order("inspected_on", { ascending: false }).order("created_at", { ascending: false }).limit(50),
    sb.from("actions").select("id,title,due_on").eq("outlet_id", id).eq("status", "open").order("due_on"),
  ]);
  if (!o) notFound();
  return (
    <>
      <Link href="/" className="inline-flex items-center gap-1 text-brand font-medium min-h-[40px]"><Icon name="back" />{t("All cafés")}</Link>
      <div className="card">
        <h1 className="text-2xl font-bold">{o.name}</h1>
        <p className="text-mute mt-1">{o.address || t("No address added yet")}</p>
        {o.contact_name && <p className="mt-2">{t("Manager")}: <b className="font-semibold">{o.contact_name}</b></p>}
        <div className="flex flex-wrap gap-2 mt-4">
          <Link className="btn" href={`/inspections/new?outlet=${o.id}`}><Icon name="plus" />{t("Inspect")}</Link>
          {(o.phone || o.contact_phone) && <a className="ghost" href={`tel:${o.phone || o.contact_phone}`}><Icon name="phone" />{o.phone || o.contact_phone}</a>}
          {o.address && <a className="ghost" target="_blank" rel="noopener" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${o.name}, ${o.address}`)}`}><Icon name="pin" />{t("Map")}</a>}
        </div>
      </div>
      {!!acts?.length && <div className="card"><h2 className="h2 mb-1">{t("Open follow-ups")}</h2>
        <ul>{acts.map((a) => <li key={a.id} className="py-2 border-t border-sky-100 first:border-0">{actionText(a.title, lang)}{a.due_on && <span className="text-sm text-mute"> · {t("due {n}", { n: niceDate(a.due_on, lang) })}</span>}</li>)}</ul>
        <Link href="/follow-ups" className="ghost small mt-2">{t("Update follow-ups")}</Link></div>}
      <div className="card"><h2 className="h2 mb-1">{t("Past inspections")}</h2>
        {ins?.length ? <ul>{ins.map((i) => (
          <li key={i.id} className="border-t border-sky-100 first:border-0"><Link href={`/inspections/${i.id}`} className="flex items-center gap-3 py-3 -mx-2 px-2 rounded-lg transition hover:bg-sky-50">
            <span className="w-32 shrink-0">{niceDate(i.inspected_on, lang)}</span>
            <span className="flex-1 h-2 rounded-full bg-sky-100 overflow-hidden"><span className="block h-full bg-sky-500 rounded-full" style={{ width: `${i.score ?? 0}%` }} /></span>
            <span className={`pill ${tone(i.score)}`}>{i.score ?? "–"}</span></Link></li>))}</ul> : <p className="text-mute">{t("No inspections yet.")}</p>}
      </div>
    </>
  );
}
