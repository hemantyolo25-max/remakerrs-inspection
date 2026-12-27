"use client";
import { useRef, useState } from "react";
import Icon from "./Icon";
import { summary, type ReportData } from "@/lib/report";
import { waNumber } from "@/lib/format";

export default function ReportActions({ report }: { report: ReportData }) {
  const made = useRef<File | null>(null);
  const [busy, setBusy] = useState(""); const [msg, setMsg] = useState("");
  const wa = waNumber(report.outlet.contactPhone);
  async function make() {
    if (made.current) return made.current;
    const { buildPdf } = await import("@/lib/pdf");
    const { file, missing } = await buildPdf(report);
    if (missing) setMsg(`${missing} photo${missing > 1 ? "s" : ""} could not be loaded. Refresh this page and make the PDF again before sending it.`);
    else made.current = file;
    return file;
  }
  const save = (f: File) => { const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
  async function run(kind: "send" | "save") {
    setBusy(kind); setMsg("");
    try {
      const f = await make();
      if (kind === "save") save(f);
      else if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], title: f.name });
      else { save(f); setMsg("This browser can't share files directly, so the PDF was downloaded. Attach it in WhatsApp or email."); }
    } catch (e: any) {
      if (e?.name === "NotAllowedError") setMsg("The PDF is ready. Tap Send PDF once more.");
      else if (e?.name !== "AbortError") setMsg("Could not make the PDF. Check your signal and try again.");
    }
    setBusy("");
  }
  return (
    <div className="mt-4">
      <div className="grid grid-cols-2 gap-2">
        <button className="btn col-span-2" disabled={!!busy} onClick={() => run("send")}><Icon name="send" />{busy === "send" ? "Making PDF…" : "Send PDF"}</button>
        <button className="ghost" disabled={!!busy} onClick={() => run("save")}><Icon name="down" />{busy === "save" ? "Making PDF…" : "Download"}</button>
        <a className="ghost !px-2 whitespace-nowrap" target="_blank" rel="noopener" href={`https://wa.me/${wa}?text=${encodeURIComponent(summary(report))}`}><Icon name="chat" />Text summary</a>
      </div>
      {msg ? <p role="status" className="text-sm mt-2 text-amber-800">{msg}</p>
        : <p className="text-sm text-mute mt-2">{report.outlet.contactName || wa ? `Send to ${report.outlet.contactName ?? "the manager"}${report.outlet.contactPhone ? `, ${report.outlet.contactPhone}` : ""}. ` : ""}Send PDF opens your phone's share menu, where you choose WhatsApp or email.</p>}
    </div>
  );
}
