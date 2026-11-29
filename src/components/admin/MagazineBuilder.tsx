"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

type Texts = { magazine_title: string; magazine_subtitle: string; magazine_intro: string; magazine_closing: string };
type Summary = { activities: number; images: number; videos: number; planItems: number; planDocs: string[]; appendix: number; activityDocs: number };

export default function MagazineBuilder({
  initial,
  sections,
  summary,
}: {
  initial: Texts;
  sections: { key: string; title: string; icon: string; count: number }[];
  summary: Summary;
}) {
  const router = useRouter();
  const [t, setT] = useState<Texts>(initial);
  const [images, setImages] = useState("4");
  const [stats, setStats] = useState(true);
  const [planTable, setPlanTable] = useState(summary.planDocs.length === 0);
  const [appendix, setAppendix] = useState(true);
  const [picked, setPicked] = useState<string[]>(sections.map((s) => s.key));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof Texts, v: string) => setT((x) => ({ ...x, [k]: v }));
  const fmt = (n: number) => n.toLocaleString("ar-EG");

  async function build() {
    setBusy(true);
    setErr("");
    // افتح النافذة فوراً (قبل أي انتظار) حتى لا يحجبها المتصفح
    const win = window.open("about:blank", "_blank");
    const r = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(t) });
    setBusy(false);
    if (!r.ok) {
      win?.close();
      setErr((await r.json()).error ?? "تعذر حفظ النصوص");
      return;
    }
    const all = picked.length === sections.length;
    const q = new URLSearchParams({
      images,
      stats: stats ? "1" : "0",
      planTable: planTable ? "1" : "0",
      appendix: appendix ? "1" : "0",
      ...(all ? {} : { sections: picked.join(",") }),
    });
    const url = `/report/magazine?${q}`;
    if (win) win.location.href = url;
    else router.push(url);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-black text-royal-900">📖 مجلة الإنجاز</h1>
        <p className="mt-1 max-w-3xl text-slate-500">
          ملف مطبوع كامل للمبادرة بتصميم مجلة: غلاف احترافي بالشعار، كلمة المدير، الإنجاز بالأرقام، ملف الخطة، ثم كل الأنشطة مرتبة حسب المجالات والبرامج — لكل نشاط صفحة بصور مصغّرة ورمز QR في أسفلها يقود إلى الفيديو والصور على المنصة، وأخيراً الملاحق.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
        {[
          { v: summary.activities, l: "نشاط منشور", i: "🗂️" },
          { v: summary.images, l: "صورة", i: "🖼️" },
          { v: summary.videos, l: "فيديو (عبر QR)", i: "🎬" },
          { v: summary.planDocs.length, l: "ملف خطة مرفوع", i: "🗓️" },
          { v: summary.planItems, l: "بند في جدول الخطة", i: "📋" },
          { v: summary.activityDocs, l: "ملف مرتبط بنشاط", i: "📎" },
          { v: summary.appendix, l: "ملحق", i: "📑" },
        ].map((c) => (
          <div key={c.l} className="card p-4">
            <div className="text-xl">{c.i}</div>
            <div className="font-display text-2xl font-black text-royal-900">{fmt(c.v)}</div>
            <div className="text-xs font-semibold text-slate-500">{c.l}</div>
          </div>
        ))}
      </div>

      {summary.planDocs.length === 0 && (
        <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          لم يُرفع ملف الخطة بعد. <Link href="/admin/documents" className="font-bold underline">ارفعه من صفحة الملفات الخارجية</Link> ليظهر داخل المجلة بعد المقدمة — أو فعّل «جدول الخطة من المنصة» بالأسفل.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card space-y-4 p-6">
          <h2 className="font-display text-xl font-extrabold text-royal-900">✍️ نصوص المجلة</h2>
          <div>
            <label className="label">عنوان المجلة (على الغلاف)</label>
            <input className="input" value={t.magazine_title} onChange={(e) => set("magazine_title", e.target.value)} />
          </div>
          <div>
            <label className="label">العنوان الفرعي</label>
            <textarea className="input min-h-20" value={t.magazine_subtitle} onChange={(e) => set("magazine_subtitle", e.target.value)} />
          </div>
          <div>
            <label className="label">كلمة مدير المدرسة (فقرة في كل سطر)</label>
            <textarea className="input min-h-56 leading-8" value={t.magazine_intro} onChange={(e) => set("magazine_intro", e.target.value)} />
          </div>
          <div>
            <label className="label">عبارة الختام (الغلاف الخلفي)</label>
            <input className="input" value={t.magazine_closing} onChange={(e) => set("magazine_closing", e.target.value)} />
          </div>
          <p className="text-xs text-slate-500">النبذة والأهداف تُؤخذ من «إعدادات الموقع».</p>
        </div>

        <div className="space-y-6">
          <div className="card space-y-4 p-6">
            <h2 className="font-display text-xl font-extrabold text-royal-900">⚙️ محتوى المجلة</h2>
            <div>
              <label className="label">عدد الصور المصغّرة في صفحة كل نشاط</label>
              <select className="input" value={images} onChange={(e) => setImages(e.target.value)}>
                {["0", "1", "2", "3", "4", "6"].map((n) => (
                  <option key={n} value={n}>{n === "0" ? "بدون صور" : `${n} صور`}{n === "4" ? " (مُوصى به)" : ""}</option>
                ))}
              </select>
            </div>
            {[
              { v: stats, s: setStats, l: "صفحة «الإنجاز بالأرقام»" },
              { v: planTable, s: setPlanTable, l: "جدول الخطة الإجرائية من المنصة" },
              { v: appendix, s: setAppendix, l: "الملاحق (الملفات الخارجية)" },
            ].map((o) => (
              <label key={o.l} className="flex cursor-pointer items-center gap-3 font-semibold">
                <input type="checkbox" className="h-5 w-5 accent-royal-700" checked={o.v} onChange={(e) => o.s(e.target.checked)} />
                {o.l}
              </label>
            ))}
          </div>

          <div className="card p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold text-royal-900">📂 البرامج المشمولة</h2>
              <button className="text-sm font-bold text-royal-600" onClick={() => setPicked(picked.length === sections.length ? [] : sections.map((s) => s.key))}>
                {picked.length === sections.length ? "إلغاء الكل" : "تحديد الكل"}
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {sections.map((s) => (
                <label key={s.key} className={cn("flex cursor-pointer items-center gap-2 rounded-xl p-2.5 text-sm ring-1", picked.includes(s.key) ? "bg-royal-50 ring-royal-200" : "ring-slate-200")}>
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-royal-700"
                    checked={picked.includes(s.key)}
                    onChange={() => setPicked((p) => (p.includes(s.key) ? p.filter((x) => x !== s.key) : [...p, s.key]))}
                  />
                  <span className="flex-1">{s.icon} {s.title}</span>
                  <span className="chip bg-white text-slate-600">{fmt(s.count)}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card flex flex-wrap items-center justify-between gap-4 bg-gradient-to-l from-royal-800 to-royal-950 p-6 text-white">
        <div>
          <div className="font-display text-xl font-black">جاهز لتصميم المجلة؟</div>
          <p className="text-sm text-royal-200">تُفتح المجلة في نافذة جديدة، ومنها: طباعة ← «حفظ بتنسيق PDF» ← الورق A4، الهوامش «بلا»، وتفعيل «رسومات الخلفية».</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/documents" className="rounded-xl px-5 py-2.5 font-bold ring-1 ring-white/30 hover:bg-white/10">📎 الملفات الخارجية</Link>
          <button onClick={build} disabled={busy || !picked.length} className="btn-gold px-8 text-lg">
            {busy ? "جارٍ التجهيز…" : "✨ تصميم المجلة"}
          </button>
        </div>
      </div>
      {err && <p className="rounded-xl bg-rose-50 p-3 font-semibold text-rose-700">{err}</p>}
    </div>
  );
}
