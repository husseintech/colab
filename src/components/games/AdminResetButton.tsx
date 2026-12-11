"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** يظهر للإدارة فقط في صفحة المتصدرين: حذف نتائج اللعبة المعروضة (أو كلها) */
export default function AdminResetButton({ game, title }: { game: string; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function reset() {
    const what = game === "all" ? "كل الألعاب" : `لعبة «${title}»`;
    if (!confirm(`حذف نتائج ${what} نهائياً وبدء متصدرين جدد؟`)) return;
    setBusy(true);
    const r = await fetch("/api/admin/leaderboard", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ game }) });
    setBusy(false);
    if (r.ok) router.refresh();
    else alert((await r.json()).error ?? "تعذّر الحذف");
  }
  return (
    <button onClick={reset} disabled={busy} className="rounded-full bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100 disabled:opacity-50">
      {busy ? "جارٍ الحذف..." : `🗑 حذف المتصدرين — ${game === "all" ? "كل الألعاب" : title}`}
    </button>
  );
}
