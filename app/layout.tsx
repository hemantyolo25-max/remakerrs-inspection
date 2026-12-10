import "./globals.css";
export const metadata = { title: "Remakerrs Business Inspection", manifest: "/manifest.json" };
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#1f5c4a" };
export default function Root({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
