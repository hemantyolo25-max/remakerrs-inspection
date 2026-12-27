"use client";
import { createContext, useContext } from "react";
import { useRouter } from "next/navigation";
import { translator, type Lang } from "@/lib/i18n";

const Ctx = createContext<Lang>("en");
export const LangProvider = ({ lang, children }: { lang: Lang; children: React.ReactNode }) => <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
export const useT = () => { const lang = useContext(Ctx); return { lang, t: translator(lang) }; };
/** Remembers the choice on this phone. The page refreshes in place, so a half-filled inspection is kept. */
export function LangToggle() {
  const { lang } = useT(); const router = useRouter(); const next: Lang = lang === "hi" ? "en" : "hi";
  return <button type="button" lang={next} aria-label={next === "hi" ? "हिंदी में बदलें" : "Change to English"} className="text-sm font-semibold rounded-lg px-3 min-h-[40px] bg-white/70 text-brand-dark hover:bg-white transition active:scale-95 whitespace-nowrap"
    onClick={() => { document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`; router.refresh(); }}>{next === "hi" ? "हिंदी" : "English"}</button>;
}
