export type ReportData = {
  outlet: { name: string; address: string | null; phone: string | null; contactName: string | null; contactPhone: string | null };
  date: string; score: number | null; inspector: string | null;
  staff: { name: string; role: string; failed: string[]; explanation: string | null; feedback: string | null; photo: string | null }[];
  inventory: { name: string; have: number | null; need: number | null; short: boolean }[];
  manager: string | null; observed: string | null; improve: string | null;
  photos: { area: string; note: string | null; url: string | null }[];
  actions: { title: string; due: string | null; status: string }[];
};
export const summary = (r: ReportData) => {
  const short = r.inventory.filter((i) => i.short), failed = r.staff.filter((s) => s.failed.length);
  return [`*Inspection report: ${r.outlet.name}*`, `Date: ${r.date}`, `Score: ${r.score ?? "-"}/100`, `Staff who failed the uniform check: ${failed.length} of ${r.staff.length}`,
    `Short items: ${short.map((i) => i.name).join(", ") || "none"}`, r.observed && `Observed: ${r.observed}`, r.improve && `Please improve: ${r.improve}`].filter(Boolean).join("\n");
};
