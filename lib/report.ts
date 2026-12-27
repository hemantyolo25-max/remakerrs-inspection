import { niceDate, translator, type Lang } from "./i18n";
/** Fixed labels are kept in English here and translated when shown, so one report can be sent in either language. */
export type ReportData = {
  outlet: { name: string; address: string | null; phone: string | null; contactName: string | null; contactPhone: string | null };
  date: string; score: number | null; inspector: string | null;
  staff: { name: string; role: string; failed: string[]; explanation: string | null; feedback: string | null; photo: string | null }[];
  inventory: { name: string; have: number | null; need: number | null; short: boolean }[];
  manager: string | null; observed: string | null; improve: string | null;
  photos: { area: string; note: string | null; url: string | null }[];
  actions: { title: string; due: string | null; status: string }[];
};
export const summary = (r: ReportData, lang: Lang) => {
  const t = translator(lang), short = r.inventory.filter((i) => i.short), failed = r.staff.filter((s) => s.failed.length);
  return [`*${t("Inspection report: {n}", { n: r.outlet.name })}*`, t("Date: {n}", { n: niceDate(r.date, lang) }), t("Score: {n}/100", { n: r.score ?? "-" }), t("Staff who failed the uniform check: {n} of {m}", { n: failed.length, m: r.staff.length }),
    t("Short items: {n}", { n: short.map((i) => t(i.name)).join(", ") || t("none") }), r.observed && t("Observed: {n}", { n: r.observed }), r.improve && t("Please improve: {n}", { n: r.improve })].filter(Boolean).join("\n");
};
