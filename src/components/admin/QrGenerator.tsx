"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import Logo from "@/components/Logo";

type Item = { key: string; group: string; title: string; path: string; icon: string };

export default function QrGenerator({ items, preselect }: { items: Item[]; preselect: string[] }) {
  const [origin, setOrigin] = useState("");
  const [selected, setSelected] = useState<string[]>(preselect.length ? preselect : items.filter((i) => i.group === "الأقسام").map((i) => i.key));
  const [qrs, setQrs] = useState<Record<string, string>>({});
  const [size, setSize] = useState<"large" | "small">("large");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrigin(window.location.origin);
  }, []);

  const chosen = useMemo(() => items.filter((i) => selected.includes(i.key)), [items, selected]);

  useEffect(() => {
    if (!origin) return;
    let cancelled = false;
    (async () => {
      const out: Record<string, string> = {};
      for (const it of chosen) {
        out[it.key] = await QRCode.toDataURL(origin + it.path, { width: 600, margin: 1, errorCorrectionLevel: "H", color: { dark: "#121a3d", light: "#ffffff" } });
      }
      if (!cancelled) setQrs(out);
    })();
    return () => {
      cancelled = true;
    };
  }, [chosen, origin]);

  const groups = [...new Set(items.map((i) => i.group))];
  const toggle = (k: string) => setSelected((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]));

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="font-display text-3xl font-black text-royal-900">🔳 مولد رموز QR</h1>
        <p className="mt-1 text-slate-500">اختر الأقسام أو الأنشطة، ثم اطبع البطاقات وعلّقها في مرافق المدرسة لتصل لجنة التحكيم مباشرة إلى التوثيق.</p>
      </div>

      <div className="no-print grid gap-6 lg:grid-cols-3">
        <div className="card max-h-[70vh] overflow-y-auto p-5">
          {groups.map((g) => {
            const gi = items.filter((i) => i.group === g);
            const all = gi.every((i) => selected.includes(i.key));
            return (
              <div key={g} className="mb-5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-bold text-royal-900">{g}</span>
                  <button
                    className="text-xs font-bold text-royal-600"
                    onClick={() => setSelected((s) => (all ? s.filter((k) => !gi.some((i) => i.key === k)) : [...new Set([...s, ...gi.map((i) => i.key)])]))}
                  >
                    {all ? "إلغاء الكل" : "تحديد الكل"}
                  </button>
                </div>
                {gi.map((i) => (
                  <label key={i.key} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50">
                    <input type="checkbox" className="h-4 w-4 accent-royal-700" checked={selected.includes(i.key)} onChange={() => toggle(i.key)} />
                    <span>{i.icon}</span>
                    <span className="line-clamp-1">{i.title}</span>
                  </label>
                ))}
                {!gi.length && <p className="text-xs text-slate-400">لا يوجد.</p>}
              </div>
            );
          })}
        </div>
        <div className="space-y-4 lg:col-span-2">
          <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <span className="font-bold">{chosen.length} رمز محدد</span>
            <div className="flex gap-2">
              <select className="input w-auto" value={size} onChange={(e) => setSize(e.target.value as "large" | "small")}>
                <option value="large">بطاقة كبيرة (2 في الصفحة)</option>
                <option value="small">بطاقة صغيرة (6 في الصفحة)</option>
              </select>
              <button className="btn-primary" onClick={() => window.print()} disabled={!chosen.length}>🖨 طباعة</button>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {chosen.map((i) => (
              <div key={i.key} className="card p-4 text-center">
                {qrs[i.key] ? <img src={qrs[i.key]} alt={i.title} className="mx-auto w-40" /> : <div className="mx-auto h-40 w-40 animate-pulse rounded bg-slate-100" />}
                <div className="mt-2 line-clamp-2 text-sm font-bold">{i.title}</div>
                {qrs[i.key] && (
                  <a href={qrs[i.key]} download={`QR-${i.title}.png`} className="mt-2 inline-block text-xs font-bold text-royal-600 hover:underline">⬇ تحميل PNG</a>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* نسخة الطباعة */}
      <div className="qr-print hidden">
        <div className={cn("grid", size === "large" ? "grid-cols-1" : "grid-cols-2")} style={{ gap: size === "large" ? "8mm" : "6mm", padding: "8mm" }}>
          {chosen.map((i) => (
            <div
              key={i.key}
              style={{ breakInside: "avoid", border: "3px solid #1f2f80", borderRadius: 16, padding: size === "large" ? "8mm" : "4mm", textAlign: "center" }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                <Logo className={size === "large" ? "h-14 w-14" : "h-8 w-8"} />
                <div style={{ fontWeight: 800, fontSize: size === "large" ? 22 : 13, color: "#1f2f80" }}>{SITE.name}</div>
              </div>
              <div style={{ fontSize: size === "large" ? 15 : 10, color: "#475569" }}>{SITE.school}</div>
              {qrs[i.key] && <img src={qrs[i.key]} alt="" style={{ width: size === "large" ? "75mm" : "38mm", margin: "4mm auto" }} />}
              <div style={{ fontWeight: 800, fontSize: size === "large" ? 24 : 13 }}>{i.icon} {i.title}</div>
              <div style={{ fontSize: size === "large" ? 14 : 9, color: "#c9921f", marginTop: 4 }}>امسح الرمز للاطلاع على التوثيق الكامل</div>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 0; }
          .qr-print { display: block !important; }
        }
      `}</style>
    </div>
  );
}
