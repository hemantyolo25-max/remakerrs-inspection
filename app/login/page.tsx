"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function Login() {
  const sb = supabaseBrowser(); const router = useRouter();
  const [email, setEmail] = useState(""); const [code, setCode] = useState("");
  const [sent, setSent] = useState(false); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    const { error } = sent ? await sb.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" }) : await sb.auth.signInWithOtp({ email: email.trim() });
    setBusy(false);
    if (error) return setErr(error.message);
    if (sent) { router.push("/"); router.refresh(); } else setSent(true);
  }
  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-200 via-sky-50 to-white">
      <div className="max-w-sm mx-auto px-5 pt-16">
        <img src="/icon-192.png" alt="" className="w-16 h-16 rounded-2xl shadow-card mb-5" />
        <h1 className="text-2xl font-bold">Remakerrs Business Inspection</h1>
        <p className="text-mute mt-1 mb-6">{sent ? `Enter the code we sent to ${email.trim()}.` : "Sign in with your work email."}</p>
        <form className="card !p-5" onSubmit={go}>
          {!sent ? (<><label className="lbl !mt-0" htmlFor="email">Email</label>
            <input id="email" className="inp" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></>)
            : (<><label className="lbl !mt-0" htmlFor="code">Code from your email</label>
            <input id="code" className="inp tracking-widest text-lg" inputMode="numeric" autoComplete="one-time-code" required autoFocus value={code} onChange={(e) => setCode(e.target.value)} /></>)}
          {err && <p role="alert" className="text-red-700 text-sm mt-2">{err}</p>}
          <button className="btn w-full mt-4" disabled={busy}>{busy ? "Please wait…" : sent ? "Sign in" : "Send code"}</button>
          {sent && <button type="button" className="w-full mt-2 min-h-[40px] text-brand font-medium" onClick={() => { setSent(false); setCode(""); setErr(""); }}>Use a different email</button>}
        </form>
      </div>
    </main>
  );
}
