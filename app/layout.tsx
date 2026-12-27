import "./globals.css";
export const metadata = { title: "Remakerrs Business Inspection", manifest: "/manifest.json", icons: { icon: "/icon-192.png", apple: "/icon-192.png" } };
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#7dd3fc" };
export default function Root({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
