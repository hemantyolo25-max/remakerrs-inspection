import "./globals.css";
import { getT } from "@/lib/lang-server";
import { LangProvider } from "@/components/Lang";
export const metadata = { title: "Remakerrs Business Inspection", manifest: "/manifest.json", icons: { icon: "/icon-192.png", apple: "/icon-192.png" } };
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#7dd3fc" };
export default async function Root({ children }: { children: React.ReactNode }) {
  const { lang } = await getT();
  return (<html lang={lang}><body><LangProvider lang={lang}>{children}</LangProvider></body></html>);
}
