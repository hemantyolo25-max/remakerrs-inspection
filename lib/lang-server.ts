import { cookies } from "next/headers";
import { translator, type Lang } from "./i18n";
export async function getT() {
  const lang: Lang = (await cookies()).get("lang")?.value === "hi" ? "hi" : "en";
  return { lang, t: translator(lang) };
}
