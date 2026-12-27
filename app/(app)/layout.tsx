import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import SignOut from "@/components/SignOut";
import Nav from "@/components/Nav";
import { LangToggle } from "@/components/Lang";
import { getT } from "@/lib/lang-server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { t } = await getT();
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: me } = await sb.from("profiles").select("full_name, role, active").eq("id", user.id).single();
  const ok = me?.role && me.active;
  return (
    <>
      <header className="bg-gradient-to-r from-sky-300 to-sky-200 text-ink">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0"><b className="block leading-snug">{t("Remakerrs Inspection")}</b>
            <span className="block text-sm text-brand-dark truncate">{me?.full_name}{ok ? ` · ${t(me.role)}` : ""}</span></div>
          <div className="flex gap-2 shrink-0"><LangToggle /><SignOut /></div>
        </div>
      </header>
      {ok && <Nav role={me.role} />}
      <main className="max-w-3xl mx-auto px-4 pt-4 pb-28 sm:pb-12">
        {ok ? children : <div className="card"><h1 className="h2">{t("Waiting for approval")}</h1><p className="text-mute mt-1">{t("You are signed in, but an admin needs to approve your account first. Ask them to open Admin and tap Approve next to your name.")}</p></div>}
      </main>
    </>
  );
}
