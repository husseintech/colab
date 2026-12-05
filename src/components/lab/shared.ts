"use client";

import { useCallback, useEffect, useState } from "react";
import type { Activity } from "@/lib/lab/activities";

export type Entry = { activity: string; key: string; value: string; by: number; at: string };
export type LabState = { hidden: string[]; me: number; group: { code: string; name: string }; members: { id: number; name: string; grade: string }[]; entries: Entry[] };

export const shortName = (n: string) => n.split(/\s+/).slice(0, 2).join(" ");

/** يجلب حالة الغرفة ويحدّثها دورياً ليظهر عمل الزملاء */
export function useLab(code: string) {
  const [state, setState] = useState<LabState | null>(null);
  const [error, setError] = useState<{ status: number; message: string } | null>(null);
  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/lab/${code}`, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) return setError({ status: r.status, message: j.error });
      setError(null);
      setState(j);
    } catch {
      /* انقطاع مؤقت — نعيد المحاولة */
    }
  }, [code]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    const t = setInterval(() => document.visibilityState === "visible" && load(), 4000);
    return () => clearInterval(t);
  }, [load]);
  const send = useCallback(
    async (body: Record<string, unknown>) => {
      try {
        const r = await fetch(`/api/lab/${code}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        const j = await r.json();
        await load();
        return { ok: r.ok, ...j } as { ok: boolean; correct?: boolean; error?: string };
      } catch {
        return { ok: false, error: "تعذر الاتصال، حاول مرة أخرى" } as { ok: boolean; correct?: boolean; error?: string };
      }
    },
    [code, load],
  );
  return { state, error, send };
}

export function progress(a: Activity, entries: Entry[]) {
  const mine = entries.filter((e) => e.activity === a.id);
  const done = mine.filter((e) => e.key.startsWith("t:"));
  const reports = mine.filter((e) => e.key.startsWith("r:"));
  const contributors = new Set([...done, ...reports].map((e) => e.by)).size;
  const complete = done.length >= a.tasks.length && reports.length > 0;
  // نجمة للتركيب، نجمة للتقرير، نجمة للتعاون (عضوان فأكثر)
  const stars = (done.length >= a.tasks.length ? 1 : 0) + (reports.length ? 1 : 0) + (complete && contributors >= 2 ? 1 : 0);
  return { done: done.length, total: a.tasks.length, reports, contributors, complete, stars };
}
