import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";
import SubmitButton from "@/components/SubmitButton";
import { getT } from "@/lib/lang-server";

export const dynamic = "force-dynamic";
type Table = "outlets" | "inventory_items";

const finish = (error: { message: string } | null, ok: string, n = ""): never => {
  revalidatePath("/", "layout");
  redirect(`/admin?${error ? "err" : "ok"}=${encodeURIComponent(error ? error.message : ok)}&n=${encodeURIComponent(n)}`);
};
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

async function add(table: Table, f: FormData) {
  "use server";
  const name = str(f, "name");
  if (!name) return;
  const { error } = await (await supabaseServer()).from(table).insert({ name });
  finish(error, "{n} added.", name);
}
async function toggle(table: Table, id: string, active: boolean) {
  "use server";
  const { error } = await (await supabaseServer()).from(table).update({ active: !active }).eq("id", id);
  finish(error, active ? "Hidden." : "Showing again.");
}
async function saveOutlet(id: string, f: FormData) {
  "use server";
  const row: Record<string, string | null> = { name: str(f, "name") };
  for (const k of ["address", "phone", "contact_name", "contact_phone", "contact_email"]) row[k] = str(f, k) || null;
  if (!row.name) return;
  const { error } = await (await supabaseServer()).from("outlets").update(row).eq("id", id);
  finish(error, "{n} saved.", row.name);
}
async function assign(f: FormData) {
  "use server";
  const user_id = str(f, "user_id"), outlet_id = str(f, "outlet_id");
  if (!user_id || !outlet_id) return;
  const { error } = await (await supabaseServer()).from("user_outlets").upsert({ user_id, outlet_id });
  finish(error, "Access given.");
}
async function unassign(user_id: string, outlet_id: string) {
  "use server";
  const { error } = await (await supabaseServer()).from("user_outlets").delete().eq("user_id", user_id).eq("outlet_id", outlet_id);
  finish(error, "Access removed.");
}
async function setRole(id: string, f: FormData) {
  "use server";
  const { error } = await (await supabaseServer()).from("profiles").update({ role: str(f, "role") }).eq("id", id);
  finish(error, "Role saved.");
}
async function setActive(id: string, active: boolean) {
  "use server";
  const { error } = await (await supabaseServer()).from("profiles").update({ active }).eq("id", id);
  finish(error, active ? "Account approved." : "Account blocked.");
}

const FIELDS = [["name", "Café name", "text"], ["address", "Address", "text"], ["phone", "Café phone", "tel"], ["contact_name", "Manager or owner name", "text"], ["contact_phone", "Manager or owner WhatsApp number", "tel"], ["contact_email", "Manager or owner email", "email"]] as const;

export default async function Admin({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string; n?: string }> }) {
  const { ok, err, n = "" } = await searchParams;
  const { t } = await getT();
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const [{ data: outlets }, { data: items }, { data: people }, { data: links }] = await Promise.all([
    sb.from("outlets").select("*").order("name"),
    sb.from("inventory_items").select("id,name,active").order("sort").order("name"),
    sb.from("profiles").select("id,full_name,role,active").order("active").order("full_name"),
    sb.from("user_outlets").select("user_id,outlet_id"),
  ]);
  if (people?.find((p) => p.id === user?.id)?.role !== "admin") redirect("/");
  const needsSql = !!outlets?.length && !("address" in outlets[0]);
  const nameOf = (id: string) => outlets?.find((o) => o.id === id)?.name ?? t("Café");
  return (
    <>
      <h1 className="text-2xl font-bold mb-4">{t("Admin")}</h1>
      {ok && <p role="status" className="card !py-3 !bg-emerald-50 !border-emerald-200 text-emerald-900">{t(ok, { n })}</p>}
      {err && <p role="alert" className="card !py-3 !bg-red-50 !border-red-200 text-red-800">{t("Not saved: {n}", { n: err })}</p>}
      {needsSql && <p className="card !bg-amber-50 !border-amber-200 text-amber-900">{t("One setup step is left before you can save café details: run supabase/03_update.sql in the Supabase SQL editor.")}</p>}

      <section className="card"><h2 className="h2">{t("Cafés")}</h2><p className="text-sm text-mute">{t("Tap a café to add its address, phone and manager. These appear on the PDF report.")}</p>
        <form action={add.bind(null, "outlets")} className="flex gap-2 my-3"><input name="name" required className="inp" placeholder={t("New café name")} aria-label={t("New café name")} /><SubmitButton>{t("Add")}</SubmitButton></form>
        {(outlets ?? []).map((o: any) => (
          <details key={o.id} className="border-t border-sky-100 group">
            <summary className="flex items-center gap-2 py-3 cursor-pointer list-none"><span className={`flex-1 font-medium ${o.active ? "" : "line-through text-mute"}`}>{o.name}</span>
              <span className={`text-sm ${o.address && o.contact_phone ? "text-mute" : "text-brand font-medium"}`}>{o.address && o.contact_phone ? t("Edit") : t("Add details")}</span></summary>
            <form action={saveOutlet.bind(null, o.id)} className="pb-3">
              {FIELDS.map(([k, label, type]) => <label key={k} className="lbl">{t(label)}<input name={k} type={type} defaultValue={o[k] ?? ""} required={k === "name"} disabled={needsSql && k !== "name"} className="inp mt-1 font-normal" /></label>)}
              <SubmitButton className="btn w-full mt-4">{t("Save café")}</SubmitButton></form>
            <form action={toggle.bind(null, "outlets", o.id, o.active)} className="pb-4"><SubmitButton className="ghost small w-full">{o.active ? t("Hide this café") : t("Show this café")}</SubmitButton></form>
          </details>))}
      </section>

      <section className="card"><h2 className="h2 mb-1">{t("People")}</h2>
        {(people ?? []).map((p) => (
          <div key={p.id} className="py-3 border-t border-sky-100 first:border-0">
            <div className="flex items-center gap-2 mb-2"><b className="flex-1 font-semibold break-all">{p.full_name}</b>
              {p.id !== user?.id && <form action={setActive.bind(null, p.id, !p.active)}><SubmitButton className={p.active ? "ghost small" : "btn small"}>{p.active ? t("Block") : t("Approve")}</SubmitButton></form>}</div>
            {p.id !== user?.id && <form action={setRole.bind(null, p.id)} className="flex gap-2">
              <select name="role" defaultValue={p.role} aria-label={t("Role for {n}", { n: p.full_name })} className="inp">{["supervisor", "manager", "admin"].map((r) => <option key={r} value={r}>{t(r)}</option>)}</select>
              <SubmitButton className="ghost">{t("Save")}</SubmitButton></form>}
            <div className="flex flex-wrap gap-2 mt-2">{(links ?? []).filter((l) => l.user_id === p.id).map((l) => (
              <form key={l.outlet_id} action={unassign.bind(null, l.user_id, l.outlet_id)}><button className="pill bg-brand-soft text-brand-dark min-h-[36px] gap-1" aria-label={t("Remove access to {n}", { n: nameOf(l.outlet_id) })}>{nameOf(l.outlet_id)} ✕</button></form>))}</div>
          </div>))}
        <h3 className="font-semibold mt-3">{t("Give someone access to a café")}</h3>
        <form action={assign} className="grid sm:grid-cols-[1fr_1fr_auto] gap-2 mt-2">
          <select name="user_id" aria-label={t("Person")} className="inp">{(people ?? []).map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select>
          <select name="outlet_id" aria-label={t("Café")} className="inp">{(outlets ?? []).map((o: any) => <option key={o.id} value={o.id}>{o.name}</option>)}</select>
          <SubmitButton>{t("Give access")}</SubmitButton></form>
      </section>

      <section className="card"><h2 className="h2">{t("Inventory items")}</h2>
        <form action={add.bind(null, "inventory_items")} className="flex gap-2 my-3"><input name="name" required className="inp" placeholder={t("New item")} aria-label={t("New item")} /><SubmitButton>{t("Add")}</SubmitButton></form>
        {(items ?? []).map((o) => (
          <form key={o.id} action={toggle.bind(null, "inventory_items", o.id, o.active)} className="flex items-center justify-between gap-2 py-1.5 border-t border-sky-100">
            <span className={o.active ? "" : "line-through text-mute"}>{t(o.name)}</span><SubmitButton className="ghost small" label={t(o.active ? "Hide {n}" : "Show {n}", { n: t(o.name) })}>{o.active ? t("Hide") : t("Show")}</SubmitButton></form>))}
      </section>
    </>
  );
}
