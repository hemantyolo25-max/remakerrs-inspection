import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import SignOut from "@/components/SignOut";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const { data: me } = await sb.from("profiles").select("full_name, role").eq("id", user!.id).single();
  const role = me?.role;
  return (
    <div className="max-w-3xl mx-auto px-4 pb-16">
      <header className="flex items-center justify-between py-3">
        <b>Remakerrs Inspection</b>
        <span className="text-sm text-stone-500">{me?.full_name} · {role ?? "no role"} · <SignOut /></span>
      </header>
      <nav className="flex gap-2 mb-4">
        <Link className="ghost" href="/">{role === "admin" ? "Dashboard" : "Reports"}</Link>
        {role !== "manager" && <Link className="ghost" href="/inspections/new">New inspection</Link>}
        {role === "admin" && <Link className="ghost" href="/admin">Admin</Link>}
      </nav>
      {role ? children : <div className="card">Your account has no role yet. Ask the admin to activate it.</div>}
    </div>
  );
}
