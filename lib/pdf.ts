import type { jsPDF } from "jspdf";
import type { ReportData } from "./report";
import { actionText, niceDate, translator, type Lang } from "./i18n";

const W = 210, H = 297, M = 14, CW = W - 2 * M;
const BLUE = "#0277b5", INK = "#0f2a3d", MUTE = "#526b7d", RED = "#b91c1c", GREEN = "#047857", PALE = "#e0f2fe";
const tidy = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/…/g, "...").replace(/\r/g, "").replace(/\t/g, " ");
const latin = (s: string) => /^[\x20-\x7e\xa0-\xff\n]*$/.test(s);

async function photo(url: string): Promise<{ data: string; w: number; h: number } | null> {
  try {
    const res = await fetch(url); if (!res.ok) return null;
    const bmp = await createImageBitmap(await res.blob());
    const k = Math.min(1, 700 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    return { data: c.toDataURL("image/jpeg", 0.78), w: c.width, h: c.height };
  } catch { return null; }
}

/** Builds the report. `missing` counts photos that could not be loaded. */
export async function buildPdf(r: ReportData, lang: Lang): Promise<{ file: File; missing: number }> {
  const { jsPDF } = await import("jspdf");
  const t = translator(lang);
  const doc: jsPDF = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const [staffPics, areaPics] = await Promise.all([
    Promise.all(r.staff.map((s) => (s.photo ? photo(s.photo) : null))),
    Promise.all(r.photos.map((p) => (p.url ? photo(p.url) : null))),
  ]);
  const missing = r.staff.filter((s, i) => s.photo && !staffPics[i]).length + areaPics.filter((p) => !p).length;
  let y = 0;
  const room = (h: number) => { if (y + h > H - 18) { doc.addPage(); y = 18; } };

  type Opt = { size?: number; bold?: boolean; color?: string };
  const cv = document.createElement("canvas"), cx = cv.getContext("2d")!;
  const PX = 12; // canvas pixels per mm
  const font = (o: Opt) => `${o.bold ? "700" : "400"} ${(o.size ?? 10) * 0.3528 * PX}px "Noto Sans", "Noto Sans Devanagari", Roboto, system-ui, sans-serif`;
  function wrap(raw: string, w: number, o: Opt): string[] {
    const s = tidy(raw);
    if (latin(s)) { doc.setFont("helvetica", o.bold ? "bold" : "normal").setFontSize(o.size ?? 10); return doc.splitTextToSize(s, w); }
    cx.font = font(o); const out: string[] = [];
    for (const para of s.split("\n")) {
      let line = "";
      for (const word of para.split(" ")) { const t = line ? line + " " + word : word; if (line && cx.measureText(t).width > w * PX) { out.push(line); line = word; } else line = t; }
      out.push(line);
    }
    return out;
  }
  // The PDF's built-in fonts only cover English letters, so Hindi, Marathi and emoji lines are drawn as pictures.
  function line(s: string, x: number, yy: number, o: Opt) {
    if (latin(s)) { doc.setFont("helvetica", o.bold ? "bold" : "normal").setFontSize(o.size ?? 10).setTextColor(o.color ?? INK).text(s, x, yy); return; }
    const mm = (o.size ?? 10) * 0.3528;
    cx.font = font(o); cv.width = Math.ceil(cx.measureText(s).width) + 4; cv.height = Math.ceil(mm * PX * 1.9);
    cx.font = font(o); cx.fillStyle = o.color ?? INK; cx.fillText(s, 0, mm * PX * 1.3);
    doc.addImage(cv.toDataURL("image/png"), "PNG", x, yy - mm * 1.3, cv.width / PX, cv.height / PX);
  }
  // share: 0.5 centres the text on x, 1 ends it at x
  function aligned(s: string, x: number, yy: number, o: Opt, share: number) {
    let w: number;
    if (latin(s)) { doc.setFont("helvetica", o.bold ? "bold" : "normal").setFontSize(o.size ?? 10); w = doc.getTextWidth(s); } else { cx.font = font(o); w = cx.measureText(s).width / PX; }
    line(s, x - w * share, yy, o);
  }
  const lh = (o: Opt) => (o.size ?? 10) * 0.3528 * 1.4;
  function para(s: string, o: Opt = {}, x = M, w = CW) { for (const l of wrap(s, w, o)) { room(lh(o)); line(l, x, y + lh(o) * 0.72, o); y += lh(o); } }
  function heading(s: string, need = 24) { room(need); y += 6; para(s, { size: 13, bold: true, color: BLUE }); y += 1.5; }

  // Cover band: cafe details on the left, score on the right
  const left = CW - 42, name = wrap(r.outlet.name, left, { size: 19, bold: true });
  const info = [r.outlet.address, r.outlet.phone && t("Phone: {n}", { n: r.outlet.phone }), r.outlet.contactName && t("Attention: {n}", { n: r.outlet.contactName })].filter(Boolean).flatMap((s) => wrap(s as string, left, { size: 10 }));
  const band = Math.max(46, 20 + name.length * 9 + info.length * 5 + 4);
  doc.setFillColor("#a5defb").rect(0, 0, W, band, "F");
  line(t("Business inspection report"), M, 12, { size: 10, color: "#075985" });
  let by = 21; for (const l of name) { line(l, M, by, { size: 19, bold: true }); by += 9; }
  by -= 1.5; for (const l of info) { line(l, M, by, { size: 10 }); by += 5; }
  doc.setFillColor("#ffffff").roundedRect(W - M - 34, 9, 34, 28, 3, 3, "F");
  doc.setFont("helvetica", "bold").setFontSize(28).setTextColor(BLUE).text(String(r.score ?? "-"), W - M - 17, 24, { align: "center" });
  aligned(t("out of 100"), W - M - 17, 31, { size: 9, color: MUTE }, 0.5);
  y = band + 6;
  para(t(r.inspector ? "Inspected on {n} by {m}" : "Inspected on {n}", { n: niceDate(r.date, lang), m: r.inspector ?? "" }), { color: MUTE });

  const failed = r.staff.filter((s) => s.failed.length), short = r.inventory.filter((i) => i.short), open = r.actions.filter((a) => a.status === "open");
  y += 3; doc.setFillColor(PALE).roundedRect(M, y, CW, 19, 3, 3, "F");
  ([[t("{n} of {m}", { n: r.staff.length - failed.length, m: r.staff.length }), "staff passed the uniform check"], [String(short.length), "items short in stock"], [String(open.length), "follow-ups to fix"]] as const)
    .forEach(([n, label], i) => { const x = M + 5 + (i * CW) / 3; line(n, x, y + 8.5, { size: 15, bold: true, color: BLUE }); line(t(label), x, y + 14.5, { size: 9, color: INK }); });
  y += 21;

  if (r.actions.length) {
    heading(t("What needs to be fixed"));
    r.actions.forEach((a) => { para(actionText(a.title, lang) + (a.status !== "open" ? ` (${t("fixed")})` : a.due ? ` (${t("by {n}", { n: niceDate(a.due, lang) })})` : ""), a.status === "open" ? {} : { color: GREEN }); y += 0.8; });
  }
  if (r.improve || r.observed || r.manager) {
    heading(t("Notes"));
    ([["What the café should improve", r.improve], ["What we observed", r.observed], ["Manager's feedback", r.manager]] as const).forEach(([label, v]) => { if (v) { room(12); para(t(label), { bold: true }); para(v); y += 2; } });
  }
  if (r.staff.length) {
    heading(t("Staff uniform and grooming"), 48);
    r.staff.forEach((s, i) => {
      room(34); const top = y, page = doc.getNumberOfPages(), pic = staffPics[i], x = M + 32;
      if (pic) { const k = Math.min(28 / pic.w, 28 / pic.h); doc.addImage(pic.data, "JPEG", M, top, pic.w * k, pic.h * k); }
      else if (s.photo) line(t("Photo unavailable"), M, top + 6, { size: 8, color: MUTE });
      para(s.name, { size: 11, bold: true }, x, CW - 32); para(t(s.role), { size: 9, color: MUTE }, x, CW - 32);
      para(s.failed.length ? t("Fail: {n}", { n: s.failed.map((f) => t(f)).join(", ") }) : t("Pass"), { bold: true, color: s.failed.length ? RED : GREEN }, x, CW - 32);
      if (s.explanation) para(s.explanation, {}, x, CW - 32);
      if (s.feedback) para(t("Feedback: {n}", { n: s.feedback }), {}, x, CW - 32);
      y = doc.getNumberOfPages() === page ? Math.max(y, top + 30) + 2 : y + 3;
    });
  }
  if (r.inventory.length) {
    heading(t("Inventory"), 38);
    const cols = [M + 3, M + 110, M + 134, M + 158];
    const row = (c: string[], o: Opt[]) => c.forEach((s, i) => line(i ? s : wrap(s, 102, o[i])[0], cols[i], y + 5, o[i]));
    const head = () => { doc.setFillColor(PALE).rect(M, y, CW, 7.5, "F"); row([t("Item"), t("In stock"), t("Needed"), t("Status")], Array(4).fill({ size: 9, bold: true, color: INK })); y += 7.5; };
    room(20); head();
    r.inventory.forEach((i) => {
      const before = doc.getNumberOfPages(); room(7.5); if (doc.getNumberOfPages() !== before) head();
      const st = i.short ? t("Short") : i.need == null ? "-" : t("OK");
      row([tidy(t(i.name)), i.have == null ? "-" : String(i.have), i.need == null ? "-" : String(i.need), st], [{}, {}, {}, { bold: true, color: i.short ? RED : i.need == null ? MUTE : GREEN }]);
      y += 7.5; doc.setDrawColor("#dbeafe").setLineWidth(0.2).line(M, y, W - M, y);
    });
  }
  if (r.photos.length) {
    heading(t("Café photos"), 74);
    const bw = (CW - 8) / 3, bh = 48;
    for (let i = 0; i < r.photos.length; i += 3) {
      const set = r.photos.slice(i, i + 3), notes = set.map((p) => (p.note ? wrap(p.note, bw, { size: 8 }) : [])), h = bh + 8 + Math.max(0, ...notes.map((n) => n.length)) * 4;
      room(h);
      set.forEach((p, j) => {
        const x = M + j * (bw + 4), pic = areaPics[i + j];
        doc.setFillColor("#f0f9ff").rect(x, y, bw, bh, "F");
        if (pic) { const k = Math.min(bw / pic.w, bh / pic.h); doc.addImage(pic.data, "JPEG", x + (bw - pic.w * k) / 2, y + (bh - pic.h * k) / 2, pic.w * k, pic.h * k); }
        else line(t("Photo unavailable"), x + 4, y + 10, { size: 8, color: MUTE });
        line(t(p.area), x, y + bh + 5, { size: 9, bold: true });
        notes[j].forEach((l, n) => line(l, x, y + bh + 9 + n * 4, { size: 8, color: MUTE }));
      });
      y += h + 3;
    }
  }
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    line(t("Remakerrs Business Inspection"), M, H - 9, { size: 8, color: MUTE }); aligned(t("Page {n} of {m}", { n: p, m: pages }), W - M, H - 9, { size: 8, color: MUTE }, 1);
  }
  const fileName = `Inspection ${r.outlet.name} ${niceDate(r.date, "en")}`.replace(/[^\p{L}\p{M}\p{N} _-]+/gu, " ").replace(/\s+/g, " ").trim() + ".pdf";
  return { file: new File([doc.output("blob")], fileName, { type: "application/pdf" }), missing };
}
