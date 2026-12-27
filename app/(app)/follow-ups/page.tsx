import Link from "next/link";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";
import SubmitButton from "@/components/SubmitButton";
import { todayIN } from "@/lib/format";
import { actionText, niceDate } from "@/lib/i18n";
import { getT } from "@/lib/lang-server";

export const dynamic = "force-dynamic";

async function setStatus(id: string, status: "open" | "fixed") {
  "use server";
  const { error } = await (await supabaseServer()).from("actions").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error("Could not update the follow-up.");
  revalidatePath("/follow-ups");
}

export default async function FollowUps() {
  const { t, lang } = await getT();
  const sb = await supabaseServer();
  const cols = "id,title,due_on,inspection_id,outlets(name)";
  const [{ data: open }, { data: done }] = await Promise.all([
    sb.from("actions").select(cols).eq("status", "open").order("due_on").limit(300),
    sb.from("actions").select(cols).eq("status", "fixed").order("updated_at", { ascending: false }).limit(15),
  ]);
  const today = todayIN();
  const Item = ({ a, fixed }: { a: any; fixed?: boolean }) => (
    <li className="flex items-center gap-3 py-3 border-t border-sky-100 first:border-0">
      <Link href={`/inspections/${a.inspection_id}`} className="flex-1 min-w-0"><b className={`block font-semibold ${fixed ? "text-mute" : ""}`}>{actionText(a.title, lang)}</b>
        <span className="text-sm text-mute">{a.outlets?.name}</span>{!fixed && a.due_on && <span className={`text-sm ${a.due_on < today ? "text-red-700 font-semibold" : "text-mute"}`}> · {t(a.due_on < today ? "overdue since {n}" : "due {n}", { n: niceDate(a.due_on, lang) })}</span>}</Link>
      <form action={setStatus.bind(null, a.id, fixed ? "open" : "fixed")}><SubmitButton className={fixed ? "ghost small" : "btn small"}>{fixed ? t("Reopen") : t("Fixed")}</SubmitButton></form>
    </li>);
  return (
    <>
      <h1 className="text-2xl font-bold mb-1">{t("Follow-ups")}</h1>
      <p className="text-mute mb-4">{t("Problems found in inspections. Mark each one when the café has fixed it.")}</p>
      <div className="card">{open?.length ? <ul>{open.map((a) => <Item key={a.id} a={a} />)}</ul> : <p className="text-mute">{t("Nothing open. New problems appear here after an inspection.")}</p>}</div>
      {!!done?.length && <div className="card"><h2 className="h2">{t("Recently fixed")}</h2><ul>{done.map((a) => <Item key={a.id} a={a} fixed />)}</ul></div>}
    </>
  );
}
