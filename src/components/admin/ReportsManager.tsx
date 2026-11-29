"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatDate } from "@/lib/utils";

type Item = { id: number; title: string; section: string; date: string | null; published: boolean; images: number; videos: number };

export default function ReportsManager({ items, sections }: { items: Item[]; sections: { key: string; title: string; icon: string }[] }) {
  const [section, setSection] = useState("");
  const [images, setImages] = useState("4");
  const [sel, setSel] = useState<number[]>([]);
  const shown = useMemo(() => items.filter((i) => !section || i.section === section), [items, section]);
  const secMap = Object.fromEntries(sections.map((s) => [s.key, s]));
  const toggle = (id: number) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const printable = shown.filter((i) => i.published);
  const bulkHref = (ids: number[]) => `/report/activities?images=${images}${ids.length ? `&ids=${ids.join(",")}` : ""}${section && !ids.length ? `&section=${section}` : ""}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-black text-royal-900">🖨️ تقارير الأنشطة</h1>
          <p className="mt-1 text-slate-500">تقرير رسمي قابل للطباعة لكل نشاط، بالترويسة والتواقيع وصور مصغّرة ورمز QR يقود إلى الفيديو والصور على المنصة.</p>
        </div>
        <Link href="/admin/magazine" className="btn-gold">📖 تصميم مجلة الإنجاز</Link>
      </div>

      <div className="card flex flex-wrap items-end gap-4 p-5">
        <div className="min-w-56">
          <label className="label">البرنامج</label>
          <select className="input" value={section} onChange={(e) => { setSection(e.target.value); setSel([]); }}>
            <option value="">كل البرامج</option>
            {sections.map((s) => <option key={s.key} value={s.key}>{s.icon} {s.title}</option>)}
          </select>
        </div>
        <div>
          <label className="label">عدد الصور في التقرير</label>
          <select className="input" value={images} onChange={(e) => setImages(e.target.value)}>
            {["0", "1", "2", "3", "4", "6"].map((n) => <option key={n} value={n}>{n === "0" ? "بدون صور" : `${n} صور`}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={bulkHref(sel)} target="_blank" className="btn-primary" aria-disabled={!printable.length}>
            {sel.length ? `طباعة المحدد (${sel.length.toLocaleString("ar-EG")})` : `طباعة الكل (${printable.length.toLocaleString("ar-EG")})`}
          </a>
          {sel.length > 0 && <button className="btn-ghost" onClick={() => setSel([])}>إلغاء التحديد</button>}
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-right text-slate-600">
            <tr>
              <th className="p-3"><input type="checkbox" className="h-4 w-4 accent-royal-700" checked={printable.length > 0 && printable.every((i) => sel.includes(i.id))} onChange={(e) => setSel(e.target.checked ? printable.map((i) => i.id) : [])} /></th>
              <th className="p-3">النشاط</th>
              <th className="p-3">البرنامج</th>
              <th className="p-3">التاريخ</th>
              <th className="p-3">الوسائط</th>
              <th className="p-3">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((i) => (
              <tr key={i.id} className="border-t border-slate-100">
                <td className="p-3">
                  <input type="checkbox" className="h-4 w-4 accent-royal-700" disabled={!i.published} checked={sel.includes(i.id)} onChange={() => toggle(i.id)} />
                </td>
                <td className="p-3 font-bold text-royal-900">
                  {i.title}
                  {!i.published && <span className="chip mr-2 bg-slate-100 text-slate-600">غير منشور</span>}
                </td>
                <td className="p-3 text-slate-600">{secMap[i.section]?.icon} {secMap[i.section]?.title}</td>
                <td className="whitespace-nowrap p-3 text-slate-600">{formatDate(i.date)}</td>
                <td className="whitespace-nowrap p-3 text-slate-600">🖼️ {i.images.toLocaleString("ar-EG")} · 🎬 {i.videos.toLocaleString("ar-EG")}</td>
                <td className="whitespace-nowrap p-3">
                  <div className="flex gap-2">
                    <a href={`/report/activity/${i.id}?images=${images}`} target="_blank" className="btn-ghost px-3 py-1.5 text-xs">🖨️ التقرير</a>
                    <Link href={`/admin/qr?activity=${i.id}`} className="btn-ghost px-3 py-1.5 text-xs">🔳 QR</Link>
                    <Link href={`/admin/documents?activity=${i.id}`} className="btn-ghost px-3 py-1.5 text-xs">📎 ملفات</Link>
                  </div>
                </td>
              </tr>
            ))}
            {!shown.length && (
              <tr><td colSpan={6} className="p-8 text-center text-slate-500">لا توجد أنشطة بعد. <Link href="/admin/r/activities?new=1" className="font-bold text-royal-700">وثّق أول نشاط</Link></td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
