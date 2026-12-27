"use client";
import Link from "next/link";
import { useState } from "react";
import { useT } from "./Lang";
import { tone } from "@/lib/format";

export type Row = { id: string; name: string; address: string | null; last: string | null; score: number | null; fails: number; staff: number; due: boolean };
export default function OutletList({ rows }: { rows: Row[] }) {
  const [q, setQ] = useState(""); const [due, setDue] = useState(false); const { t } = useT();
  const list = rows.filter((r) => (!due || r.due) && `${r.name} ${r.address ?? ""}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <section className="card !p-0 overflow-hidden">
      <div className="p-4 flex gap-2">
        <input className="inp" type="search" placeholder={t("Search cafés")} aria-label={t("Search cafés")} value={q} onChange={(e) => setQ(e.target.value)} />
        <button className={due ? "btn !px-4" : "ghost"} aria-pressed={due} onClick={() => setDue(!due)}>{t("Due")}</button>
      </div>
      <ul>{list.map((r) => (
        <li key={r.id} className="border-t border-sky-100">
          <Link href={`/outlets/${r.id}`} className="flex items-center gap-3 px-4 py-3 transition hover:bg-sky-50 active:bg-sky-100">
            <span className="flex-1 min-w-0"><b className="block font-semibold truncate">{r.name}</b>
              <span className="block text-sm text-mute">{r.last ? t("Last inspected {n}", { n: r.last }) : t("Not inspected yet")}{r.fails ? <span className="text-red-700"> · {t("{n} of {m} staff failed", { n: r.fails, m: r.staff })}</span> : null}</span></span>
            {r.score != null && <span className={`pill ${tone(r.score)}`}>{r.score}</span>}
          </Link></li>))}</ul>
      {!list.length && <p className="px-4 pb-5 text-mute">{rows.length ? t("No cafés match.") : t("No cafés assigned to you yet. Ask the admin to give you access.")}</p>}
    </section>
  );
}
