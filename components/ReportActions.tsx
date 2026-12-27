"use client";
import { useRef, useState } from "react";
import Icon from "./Icon";
import { useT } from "./Lang";
import type { Lang } from "@/lib/i18n";
import { summary, type ReportData } from "@/lib/report";
import { waNumber } from "@/lib/format";

export default function ReportActions({ report }: { report: ReportData }) {
  const { t, lang } = useT(); const made = useRef<Partial<Record<Lang, File>>>({}); const [chosen, setChosen] = useState<Lang | null>(null); const out = chosen ?? lang;
  const [busy, setBusy] = useState(""); const [msg, setMsg] = useState("");
  const wa = waNumber(report.outlet.contactPhone);
  async function make() {
    if (made.current[out]) return made.current[out]!;
    const { buildPdf } = await import("@/lib/pdf");
    const { file, missing } = await buildPdf(report, out);
    if (missing) setMsg(t("{n} photos could not be loaded. Refresh this page and make the PDF again before sending it.", { n: missing }));
    else made.current[out] = file;
    return file;
  }
  const save = (f: File) => { const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
  async function run(kind: "send" | "save") {
    setBusy(kind); setMsg("");
    try {
      const f = await make();
      if (kind === "save") save(f);
      else if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], title: f.name });
      else { save(f); setMsg(t("This browser can't share files directly, so the PDF was downloaded. Attach it in WhatsApp or email.")); }
    } catch (e: any) {
      if (e?.name === "NotAllowedError") setMsg(t("The PDF is ready. Tap Send PDF once more."));
      else if (e?.name !== "AbortError") setMsg(t("Could not make the PDF. Check your signal and try again."));
    }
    setBusy("");
  }
  return (
    <div className="mt-4">
      <div role="group" aria-label={t("PDF language")} className="flex items-center gap-2 mb-3"><span className="text-sm text-mute flex-1">{t("PDF language")}</span>
        {(["en", "hi"] as const).map((l) => <button key={l} lang={l} disabled={!!busy} aria-pressed={out === l} onClick={() => { setChosen(l); setMsg(""); }} className={`min-h-[40px] px-4 rounded-xl text-sm font-semibold transition active:scale-95 ${out === l ? "bg-brand-soft text-brand-dark ring-1 ring-sky-400" : "text-mute hover:bg-sky-50"}`}>{l === "en" ? "English" : "हिंदी"}</button>)}</div>
      <div className="grid grid-cols-2 gap-2">
        <button className="btn col-span-2" disabled={!!busy} onClick={() => run("send")}><Icon name="send" />{busy === "send" ? t("Making PDF…") : t("Send PDF")}</button>
        <button className="ghost" disabled={!!busy} onClick={() => run("save")}><Icon name="down" />{busy === "save" ? t("Making PDF…") : t("Download")}</button>
        <a className="ghost !px-2 whitespace-nowrap" target="_blank" rel="noopener" href={`https://wa.me/${wa}?text=${encodeURIComponent(summary(report, out))}`}><Icon name="chat" />{t("Text summary")}</a>
      </div>
      {msg ? <p role="status" className="text-sm mt-2 text-amber-800">{msg}</p>
        : <p className="text-sm text-mute mt-2">{report.outlet.contactName || wa ? t("Send to {n}.", { n: [report.outlet.contactName ?? t("the manager"), report.outlet.contactPhone].filter(Boolean).join(", ") }) + " " : ""}{t("Send PDF opens your phone's share menu, where you choose WhatsApp or email.")}</p>}
    </div>
  );
}
