import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function add(table: "outlets" | "inventory_items", formData: FormData) {
  "use server";
  const name = String(formData.get("name") || "").trim();
  if (name) await (await supabaseServer()).from(table).insert({ name });
  revalidatePath("/admin");
}
async function toggle(table: "outlets" | "inventory_items", id: string, active: boolean) {
  "use server";
  await (await supabaseServer()).from(table).update({ active: !active }).eq("id", id);
  revalidatePath("/admin");
}
async function assign(formData: FormData) {
  "use server";
  const sb = await supabaseServer();
  const user_id = String(formData.get("user_id")), outlet_id = String(formData.get("outlet_id"));
  if (user_id && outlet_id) await sb.from("user_outlets").upsert({ user_id, outlet_id });
  revalidatePath("/admin");
}
async function setRole(formData: FormData) {
  "use server";
  await (await supabaseServer()).from("profiles").update({ role: String(formData.get("role")) }).eq("id", String(formData.get("user_id")));
  revalidatePath("/admin");
}

export default async function Admin() {
  const sb = await supabaseServer();
  const [{ data: outlets }, { data: items }, { data: people }] = await Promise.all([
    sb.from("outlets").select("id,name,active").order("name"),
    sb.from("inventory_items").select("id,name,active").order("sort").order("name"),
    sb.from("profiles").select("id,full_name,role").order("full_name"),
  ]);
  return (
    <>
      <div className="card"><h2 className="font-semibold">People</h2>
        {(people ?? []).map((p) => (
          <form key={p.id} action={setRole} className="flex gap-2 items-center py-1 border-t first:border-0">
            <input type="hidden" name="user_id" value={p.id} /><span className="flex-1">{p.full_name}</span>
            <select name="role" defaultValue={p.role} className="inp !w-auto">{["supervisor", "manager", "admin"].map((r) => <option key={r}>{r}</option>)}</select>
            <button className="ghost">Save</button></form>))}
        <h3 className="font-semibold mt-4">Give a person access to an outlet</h3>
        <form action={assign} className="flex gap-2 flex-wrap mt-2">
          <select name="user_id" className="inp !w-auto">{(people ?? []).map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select>
          <select name="outlet_id" className="inp !w-auto">{(outlets ?? []).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select>
          <button className="btn">Assign</button></form></div>
      {([["Outlets", "outlets", outlets], ["Inventory items", "inventory_items", items]] as const).map(([title, table, list]) => (
        <div className="card" key={table}><h2 className="font-semibold">{title}</h2>
          <form action={add.bind(null, table)} className="flex gap-2 my-2"><input name="name" className="inp" placeholder="New name" /><button className="btn">Add</button></form>
          {(list ?? []).map((o: any) => (
            <form key={o.id} action={toggle.bind(null, table, o.id, o.active)} className="flex justify-between py-1 border-t">
              <span className={o.active ? "" : "line-through text-stone-400"}>{o.name}</span><button className="underline text-sm">{o.active ? "Hide" : "Show"}</button></form>))}
        </div>))}
    </>
  );
}
