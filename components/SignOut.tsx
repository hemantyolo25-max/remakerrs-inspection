"use client";
import { useRouter } from "next/navigation";
import { useT } from "./Lang";
import { supabaseBrowser } from "@/lib/supabase/client";
export default function SignOut() {
  const router = useRouter(); const { t } = useT();
  return <button className="text-sm font-medium rounded-lg px-3 min-h-[40px] bg-white/70 text-brand-dark hover:bg-white transition active:scale-95 whitespace-nowrap" onClick={async () => { await supabaseBrowser().auth.signOut(); router.push("/login"); router.refresh(); }}>{t("Sign out")}</button>;
}
