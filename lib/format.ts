const TZ = "Asia/Kolkata";
/** Today's date in India as YYYY-MM-DD, whatever time zone the server or phone uses. */
export const todayIN = (plusDays = 0) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(Date.now() + plusDays * 864e5);
/** 2026-12-27 -> 27 Dec 2026 */
export const niceDate = (d?: string | null) => (d ? new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" }).format(new Date(d.slice(0, 10) + "T00:00:00Z")) : "");
export const daysSince = (d: string) => Math.round((Date.parse(todayIN()) - Date.parse(d)) / 864e5);
export const tone = (score?: number | null) => (score == null ? "bg-sky-50 text-mute" : score >= 85 ? "bg-emerald-50 text-emerald-800" : score >= 65 ? "bg-amber-50 text-amber-800" : "bg-red-50 text-red-700");
/** Digits for wa.me. Ten-digit Indian numbers get 91 in front. */
export const waNumber = (p?: string | null) => { const d = (p ?? "").replace(/\D/g, "").replace(/^0+/, ""); return d.length === 10 ? "91" + d : d.length >= 11 ? d : ""; };
