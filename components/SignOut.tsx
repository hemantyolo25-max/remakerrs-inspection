"use client";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
export default function SignOut() {
  const router = useRouter();
  return <button className="text-sm font-medium rounded-lg px-3 min-h-[40px] bg-white/70 text-brand-dark hover:bg-white transition active:scale-95" onClick={async () => { await supabaseBrowser().auth.signOut(); router.push("/login"); router.refresh(); }}>Sign out</button>;
}
