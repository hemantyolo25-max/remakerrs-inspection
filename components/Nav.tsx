"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";
import { useT } from "./Lang";

export default function Nav({ role }: { role: string }) {
  const path = usePathname(); const { t: tr } = useT();
  const tabs = [
    { href: "/", label: "Home", icon: "home" },
    ...(role !== "manager" ? [{ href: "/inspections/new", label: "Inspect", icon: "plus" }] : []),
    { href: "/follow-ups", label: "Follow-ups", icon: "list" },
    ...(role === "admin" ? [{ href: "/admin", label: "Admin", icon: "gear" }] : []),
  ];
  return (
    <nav aria-label="Main" className="fixed bottom-0 inset-x-0 z-20 bg-white border-t border-sky-100 pb-[env(safe-area-inset-bottom)] sm:static sm:border-0 sm:bg-transparent">
      <div className="max-w-3xl mx-auto flex sm:gap-2 sm:px-4 sm:pt-4">
        {tabs.map((t) => {
          const on = path === t.href;
          return (
            <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined}
              className={`flex-1 sm:flex-none flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 sm:px-4 sm:min-h-[46px] text-xs sm:text-base font-medium transition sm:rounded-xl ${on ? "text-brand sm:bg-brand sm:text-white" : "text-mute hover:text-brand sm:hover:bg-white"}`}>
              <span className={`px-4 py-0.5 rounded-full transition sm:p-0 ${on ? "bg-brand-soft sm:bg-transparent" : ""}`}><Icon name={t.icon} className="w-6 h-6 sm:w-5 sm:h-5" /></span>{tr(t.label)}
            </Link>);
        })}
      </div>
    </nav>
  );
}
