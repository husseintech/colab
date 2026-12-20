"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { fileContentType } from "@/lib/content-type";
import { DOC_KINDS, DOC_PLACEMENTS, DOC_TYPE_ICON, docType, formatBytes } from "@/lib/documents";
import { cn } from "@/lib/utils";

export type Doc = {
  id: number;
  title: string;
  description: string;
  kind: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  activityId: number | null;
  placement: string;
  isPublic: boolean;
  sortOrder: number;
  createdAt: string;
};

const ACCEPT = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  ".doc,.docx,.xls,.xlsx,.ppt,.pptx",
].join(",");

function guessKind(name: string, mime: string) {
  if (/خطة|خطه|plan/i.test(name)) return "plan";
  if (/حضور|توقيع|كشف/i.test(name)) return "attendance";
  if (/كتاب|تعميم|letter/i.test(name)) return "letter";
  if (/تقرير|report/i.test(name)) return "report";
  if (mime.startsWith("image/")) return "image";
  return "other";
}

export default function DocumentsManager({
  initial,
  activities,
  focusActivity,
}: {
  initial: Doc[];
  activities: { id: number; title: string }[];
  focusActivity: number | null;
}) {
  const [docs, setDocs] = useState<Doc[]>(initial);
  const [status, setStatus] = useState<{ busy: boolean; text: string; err: string }>({ busy: false, text: "", err: "" });
  const [filter, setFilter] = useState<number | "all">(focusActivity ?? "all");
  const [link, setLink] = useState({ title: "", url: "" });
  const planRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const shown = useMemo(() => (filter === "all" ? docs : docs.filter((d) => d.activityId === filter)), [docs, filter]);
  const planDocs = docs.filter((d) => d.kind === "plan");

  async function create(values: Partial<Doc>) {
    const r = await fetch("/api/admin/documents", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || "تعذر الحفظ");
    setDocs((d) => [j as Doc, ...d]);
  }

  async function onFiles(files: File[], asPlan: boolean) {
    if (!files.length) return;
    setStatus({ busy: true, text: "", err: "" });
    try {
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const safe = f.name.replace(/[^\w.\-]+/g, "_") || "file";
        const blob = await upload(`documents/${safe}`, f, {
          access: "public",
          contentType: fileContentType(f),
          handleUploadUrl: "/api/admin/upload",
          multipart: f.size > 20 * 1024 * 1024,
          onUploadProgress: ({ percentage }) => setStatus((s) => ({ ...s, text: `جارٍ رفع ${i + 1}/${files.length}: ${Math.round(percentage)}%` })),
        });
        const title = f.name.replace(/\.[^.]+$/, "");
        const kind = asPlan ? "plan" : guessKind(f.name, f.type);
        await create({
          title,
          url: blob.url,
          mimeType: fileContentType(f),
          sizeBytes: f.size,
          kind,
          placement: kind === "plan" ? "after_intro" : typeof filter === "number" ? "activity" : "appendix",
          activityId: typeof filter === "number" ? filter : null,
          isPublic: kind !== "attendance",
          sortOrder: 0,
        });
      }
      setStatus({ busy: false, text: `✓ تم رفع ${files.length.toLocaleString("ar-EG")} ملف`, err: "" });
    } catch (e) {
      setStatus({ busy: false, text: "", err: (e as Error).message || "فشل الرفع" });
    }
  }

  async function addLink(e: React.FormEvent) {
    e.preventDefault();
    try {
      await create({
        title: link.title,
        url: link.url,
        kind: "other",
        placement: "appendix",
        activityId: typeof filter === "number" ? filter : null,
        isPublic: true,
      });
      setLink({ title: "", url: "" });
      setStatus({ busy: false, text: "✓ تمت إضافة الرابط", err: "" });
    } catch (err) {
      setStatus({ busy: false, text: "", err: (err as Error).message });
    }
  }

  async function save(d: Doc) {
    const r = await fetch(`/api/admin/documents/${d.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
    const j = await r.json();
    if (!r.ok) return alert(j.error);
    setDocs((all) => all.map((x) => (x.id === d.id ? (j as Doc) : x)));
  }

  async function remove(d: Doc) {
    if (!confirm(`حذف «${d.title}» نهائياً؟`)) return;
    const r = await fetch(`/api/admin/documents/${d.id}`, { method: "DELETE" });
    if (r.ok) setDocs((all) => all.filter((x) => x.id !== d.id));
  }

  const patch = (id: number, v: Partial<Doc>) => setDocs((all) => all.map((x) => (x.id === id ? { ...x, ...v } : x)));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-black text-royal-900">📎 الملفات الخارجية</h1>
          <p className="mt-1 max-w-3xl text-slate-500">
            ارفع ملف الخطة بعد تعديله، والتقارير والكتب الرسمية وكشوف الحضور وأي تصاميم. تدخل هذه الملفات في مجلة الإنجاز حسب موضعها، ويظهر «المنشور» منها للرقابة في معرض الإنجاز.
          </p>
        </div>
        <Link href="/admin/magazine" className="btn-gold">📖 تصميم مجلة الإنجاز</Link>
      </div>

      {/* ملف الخطة */}
      <div className="card border-r-4 border-gold-400 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-extrabold text-royal-900">🗓️ ملف الخطة</h2>
            <p className="mt-1 text-sm text-slate-500">
              يُدرج كاملاً داخل المجلة بعد المقدمة. <b>ارفعه بصيغة PDF</b> (من Word: ملف ← حفظ باسم ← PDF) لتظهر صفحاته مطبوعة داخل المجلة؛ ملفات Word تُضاف كرمز QR فقط.
            </p>
            {planDocs.length > 0 && (
              <ul className="mt-2 text-sm">
                {planDocs.map((d) => (
                  <li key={d.id} className="font-semibold text-emerald-700">
                    ✓ {d.title} <a href={d.url} target="_blank" rel="noreferrer" className="text-royal-600">↗</a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <label className={cn("btn-primary cursor-pointer", status.busy && "pointer-events-none opacity-60")}>
            {planDocs.length ? "⬆️ رفع نسخة جديدة من الخطة" : "⬆️ رفع ملف الخطة"}
            <input
              ref={planRef}
              type="file"
              accept="application/pdf,.doc,.docx"
              className="hidden"
              onChange={(e) => {
                const f = Array.from(e.target.files ?? []);
                if (planRef.current) planRef.current.value = "";
                onFiles(f, true);
              }}
            />
          </label>
        </div>
        {planDocs.length > 1 && (
          <p className="mt-3 rounded-lg bg-amber-50 p-2 text-sm text-amber-800">
            لديك أكثر من ملف خطة؛ ستدخل كلها في المجلة. احذف النسخ القديمة أو اجعل موضعها «لا يدخل في المجلة».
          </p>
        )}
      </div>

      {/* رفع ملفات أخرى */}
      <div className="card grid gap-6 p-6 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-lg font-extrabold text-royal-900">⬆️ رفع ملفات</h2>
          <p className="mt-1 text-sm text-slate-500">PDF، صور، Word، Excel، PowerPoint — حتى 300 ميغابايت للملف.</p>
          <label className={cn("btn-emerald mt-3 cursor-pointer", status.busy && "pointer-events-none opacity-60")}>
            📂 اختيار ملفات من الجهاز
            <input
              ref={fileRef}
              type="file"
              multiple
              accept={ACCEPT}
              className="hidden"
              onChange={(e) => {
                const f = Array.from(e.target.files ?? []);
                if (fileRef.current) fileRef.current.value = "";
                onFiles(f, false);
              }}
            />
          </label>
          {typeof filter === "number" && <p className="mt-2 text-xs text-emerald-700">ستُربط الملفات المرفوعة بالنشاط المحدد في التصفية.</p>}
        </div>
        <form onSubmit={addLink} className="space-y-2">
          <h2 className="font-display text-lg font-extrabold text-royal-900">🔗 أو إضافة رابط خارجي</h2>
          <input className="input" placeholder="عنوان الملف" required value={link.title} onChange={(e) => setLink((l) => ({ ...l, title: e.target.value }))} />
          <input className="input" dir="ltr" placeholder="https://drive.google.com/..." required value={link.url} onChange={(e) => setLink((l) => ({ ...l, url: e.target.value }))} />
          <button className="btn-ghost">إضافة الرابط</button>
        </form>
        {(status.text || status.err) && (
          <p className={cn("rounded-xl p-3 text-sm font-semibold lg:col-span-2", status.err ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700")}>
            {status.err || status.text}
          </p>
        )}
      </div>

      {/* القائمة */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-bold text-slate-700">عرض:</span>
        <select className="input w-auto" value={filter} onChange={(e) => setFilter(e.target.value === "all" ? "all" : parseInt(e.target.value, 10))}>
          <option value="all">كل الملفات ({docs.length.toLocaleString("ar-EG")})</option>
          {activities.map((a) => (
            <option key={a.id} value={a.id}>ملفات نشاط: {a.title}</option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {shown.map((d) => {
          const t = docType(d.mimeType, d.url);
          return (
            <div key={d.id} className="card p-4">
              <div className="flex flex-wrap items-start gap-4">
                <a href={d.url} target="_blank" rel="noreferrer" className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-royal-50 text-3xl" title="فتح الملف">
                  {DOC_TYPE_ICON[t]}
                </a>
                <div className="grid min-w-0 flex-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                  <div className="md:col-span-2">
                    <label className="label">العنوان</label>
                    <input className="input" value={d.title} onChange={(e) => patch(d.id, { title: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">النوع</label>
                    <select className="input" value={d.kind} onChange={(e) => patch(d.id, { kind: e.target.value })}>
                      {Object.entries(DOC_KINDS).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">الموضع في المجلة</label>
                    <select className="input" value={d.placement} onChange={(e) => patch(d.id, { placement: e.target.value })}>
                      {Object.entries(DOC_PLACEMENTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="label">النشاط المرتبط</label>
                    <select className="input" value={d.activityId ?? ""} onChange={(e) => patch(d.id, { activityId: e.target.value ? parseInt(e.target.value, 10) : null })}>
                      <option value="">— غير مرتبط بنشاط —</option>
                      {activities.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="label">وصف مختصر (اختياري)</label>
                    <input className="input" value={d.description} onChange={(e) => patch(d.id, { description: e.target.value })} />
                  </div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <label className="flex cursor-pointer items-center gap-2 font-semibold">
                    <input type="checkbox" className="h-4 w-4 accent-royal-700" checked={d.isPublic} onChange={(e) => patch(d.id, { isPublic: e.target.checked })} />
                    منشور في معرض الإنجاز (للرقابة)
                  </label>
                  <label className="flex items-center gap-2">
                    الترتيب
                    <input type="number" className="input w-20 py-1" value={d.sortOrder} onChange={(e) => patch(d.id, { sortOrder: parseInt(e.target.value, 10) || 0 })} />
                  </label>
                  <span className="text-xs text-slate-400">{formatBytes(d.sizeBytes)}</span>
                  {d.placement !== "none" && t !== "pdf" && t !== "image" && (
                    <span className="text-xs text-amber-700">يدخل المجلة كرمز QR (حوّله إلى PDF لطباعة محتواه)</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button className="btn-primary px-4 py-1.5 text-sm" onClick={() => save(d)}>حفظ</button>
                  <button className="btn-danger px-4 py-1.5 text-sm" onClick={() => remove(d)}>حذف</button>
                </div>
              </div>
            </div>
          );
        })}
        {!shown.length && <p className="card p-10 text-center text-slate-500">لا توجد ملفات بعد.</p>}
      </div>
    </div>
  );
}
