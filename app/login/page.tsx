"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LangToggle, useT } from "@/components/Lang";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function Login() {
  const sb = supabaseBrowser(); const router = useRouter(); const { t } = useT();
  const [email, setEmail] = useState(""); const [code, setCode] = useState("");
  const [sent, setSent] = useState(false); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    const { error } = sent ? await sb.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" }) : await sb.auth.signInWithOtp({ email: email.trim() });
    setBusy(false);
    if (error) return setErr(/fetch|network/i.test(error.message) ? "Invalid login. Check your signal and try again." : error.message);
    if (sent) { router.push("/"); router.refresh(); } else setSent(true);
  }
  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-200 via-sky-50 to-white">
      <div className="max-w-sm mx-auto px-5 pt-16">
        <div className="flex justify-between items-start"><img src="/icon-192.png" alt="" className="w-16 h-16 rounded-2xl shadow-card mb-5" /><LangToggle /></div>
        <h1 className="text-2xl font-bold">{t("Remakerrs Business Inspection")}</h1>
        <p className="text-mute mt-1 mb-6">{sent ? t("Enter the code we sent to {n}.", { n: email.trim() }) : t("Sign in with your work email.")}</p>
        <form className="card !p-5" onSubmit={go}>
          {!sent ? (<><label className="lbl !mt-0" htmlFor="email">{t("Email")}</label>
            <input id="email" className="inp" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></>)
            : (<><label className="lbl !mt-0" htmlFor="code">{t("Code from your email")}</label>
            <input id="code" className="inp tracking-widest text-lg" inputMode="numeric" autoComplete="one-time-code" required autoFocus value={code} onChange={(e) => setCode(e.target.value)} /></>)}
          {err && <p role="alert" className="text-red-700 text-sm mt-2">{t(err)}</p>}
          <button className="btn w-full mt-4" disabled={busy}>{busy ? t("Please wait…") : sent ? t("Sign in") : t("Send code")}</button>
          {sent && <button type="button" className="w-full mt-2 min-h-[40px] text-brand font-medium" onClick={() => { setSent(false); setCode(""); setErr(""); }}>{t("Use a different email")}</button>}
        </form>
      </div>
    </main>
  );
}
