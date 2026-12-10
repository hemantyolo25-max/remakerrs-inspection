"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function Login() {
  const sb = supabaseBrowser(); const router = useRouter();
  const [email, setEmail] = useState(""); const [code, setCode] = useState("");
  const [sent, setSent] = useState(false); const [err, setErr] = useState("");
  async function send() {
    setErr(""); const { error } = await sb.auth.signInWithOtp({ email });
    if (error) setErr(error.message); else setSent(true);
  }
  async function verify() {
    setErr(""); const { error } = await sb.auth.verifyOtp({ email, token: code, type: "email" });
    if (error) setErr(error.message); else { router.push("/"); router.refresh(); }
  }
  return (
    <main className="max-w-sm mx-auto p-6 pt-16">
      <h1 className="text-xl font-bold mb-1">Remakerrs Business Inspection</h1>
      <p className="text-stone-500 mb-4">Sign in with your work email.</p>
      <div className="card">
        <label className="lbl">Email</label>
        <input className="inp" type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={sent} />
        {sent && (<><label className="lbl">6-digit code from your email</label>
          <input className="inp" inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} /></>)}
        {err && <p className="text-red-700 text-sm mt-2">{err}</p>}
        <button className="btn mt-4" onClick={sent ? verify : send}>{sent ? "Sign in" : "Send code"}</button>
      </div>
    </main>
  );
}
