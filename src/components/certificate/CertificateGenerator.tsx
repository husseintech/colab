"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import Certificate, { type CertData } from "./Certificate";
import { cn } from "@/lib/utils";

const PRESETS = [
  { title: "شهادة شكر وتقدير", reason: "تقديراً لروحه التعاونية المتميزة وإسهامه الفاعل في إنجاح مبادرة قيمة التعاون داخل المدرسة" },
  { title: "شهادة فارس التعاون", reason: "لتميّزه في العمل الجماعي ومساعدة زملائه، واختياره ضمن فرسان التعاون على لوحة الشرف" },
  { title: "شهادة قرين معطاء", reason: "لعطائه الأكاديمي المتميز ضمن مبادرة «أقران العطاء» ومساندته زملاءه في التحصيل الدراسي" },
  { title: "شهادة تطوع", reason: "لمشاركته الفاعلة في فريق المنصور التطوعي وخدمة المجتمع المحلي في يطا" },
  { title: "شهادة شراكة مجتمعية", reason: "لدوره المميز في دعم المدرسة وتعزيز الشراكة بين المدرسة والمجتمع المحلي" },
];

const ROLES = ["الطالب", "المعلم", "المعلمة", "ولي الأمر", "الأستاذ", "السيد", "الصف"];

type Issued = CertData & { id: number };

const today = () => new Date().toISOString().slice(0, 10);

export default function CertificateGenerator({ existing }: { existing: Issued | null }) {
  const [names, setNames] = useState(existing?.recipientName ?? "");
  const [role, setRole] = useState(existing?.recipientRole ?? "الطالب");
  const [title, setTitle] = useState(existing?.title ?? PRESETS[0].title);
  const [reason, setReason] = useState(existing?.reason ?? PRESETS[0].reason);
  const [template, setTemplate] = useState(existing?.template ?? "royal");
  const [issuedAt, setIssuedAt] = useState(existing?.issuedAt ?? today());
  const [issued, setIssued] = useState<Issued[]>(existing ? [existing] : []);
  const [qrs, setQrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const exportRef = useRef<HTMLDivElement>(null);

  const first = names.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)[0] ?? "اسم المكرَّم";
  const preview: CertData = { serial: "MNS-0000-XXXXXX", recipientName: first, recipientRole: role, title, reason, template, issuedAt };

  // توليد رموز QR للتحقق لكل شهادة صادرة
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const out: Record<string, string> = {};
      for (const c of issued) {
        out[c.serial] = await QRCode.toDataURL(`${window.location.origin}/verify?serial=${c.serial}`, { margin: 0, width: 220, color: { dark: "#121a3d" } });
      }
      if (!cancelled) setQrs(out);
    })();
    return () => {
      cancelled = true;
    };
  }, [issued]);

  async function issue() {
    setErr("");
    if (!names.trim()) return setErr("أدخل اسم المكرَّم (أو عدة أسماء، اسم في كل سطر)");
    setBusy("issue");
    try {
      const r = await fetch("/api/admin/issue-certificate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientNames: names, recipientRole: role, title, reason, template, issuedAt }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setIssued(j);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  async function nodeToPng(node: HTMLElement) {
    const { toPng } = await import("html-to-image");
    await document.fonts.ready;
    return toPng(node, { pixelRatio: 2, cacheBust: true, width: 1123, height: 794 });
  }

  function nodes() {
    return Array.from(exportRef.current?.querySelectorAll<HTMLElement>("[data-cert]") ?? []);
  }

  async function downloadPng(i: number) {
    setBusy(`png${i}`);
    try {
      const url = await nodeToPng(nodes()[i]);
      const a = document.createElement("a");
      a.href = url;
      a.download = `شهادة-${issued[i].recipientName}.png`;
      a.click();
    } catch (e) {
      setErr("تعذّر إنشاء الصورة: " + (e as Error).message);
    } finally {
      setBusy("");
    }
  }

  async function downloadPdf(indexes: number[]) {
    setBusy("pdf");
    try {
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const all = nodes();
      for (let k = 0; k < indexes.length; k++) {
        const img = await nodeToPng(all[indexes[k]]);
        if (k > 0) pdf.addPage();
        pdf.addImage(img, "PNG", 0, 0, 297, 210);
      }
      pdf.save(indexes.length === 1 ? `شهادة-${issued[indexes[0]].recipientName}.pdf` : `شهادات-التعاون-${issuedAt}.pdf`);
    } catch (e) {
      setErr("تعذّر إنشاء ملف PDF: " + (e as Error).message);
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="font-display text-3xl font-black text-royal-900">📜 مولد الشهادات الفوري</h1>
        <p className="mt-1 text-slate-500">صمّم شهادات الشكر والتقدير وأصدرها برقم تسلسلي ورمز تحقق، ثم اطبعها أو حمّلها صورةً أو PDF.</p>
      </div>

      <div className="no-print grid gap-6 xl:grid-cols-5">
        <div className="card space-y-4 p-6 xl:col-span-2">
          <div>
            <label className="label">نوع الشهادة (قوالب جاهزة)</label>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.title}
                  type="button"
                  onClick={() => { setTitle(p.title); setReason(p.reason); }}
                  className={cn("rounded-lg px-3 py-1.5 text-xs font-bold ring-1", title === p.title ? "bg-royal-700 text-white ring-royal-700" : "bg-white ring-slate-200")}
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">أسماء المكرَّمين (اسم في كل سطر لإصدار مجموعة)</label>
            <textarea className="input min-h-28" value={names} onChange={(e) => setNames(e.target.value)} placeholder="أحمد محمد العمور" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">الصفة</label>
              <input className="input" list="roles" value={role} onChange={(e) => setRole(e.target.value)} />
              <datalist id="roles">{ROLES.map((r) => <option key={r} value={r} />)}</datalist>
            </div>
            <div>
              <label className="label">تاريخ الإصدار</label>
              <input className="input" type="date" value={issuedAt} onChange={(e) => setIssuedAt(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label">عنوان الشهادة</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <label className="label">نص التكريم</label>
            <textarea className="input min-h-24" value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>
          <div>
            <label className="label">اللون</label>
            <div className="flex gap-2">
              {[
                ["royal", "أزرق ملكي", "bg-royal-800"],
                ["emerald", "أخضر زمردي", "bg-emerald-800"],
                ["gold", "ذهبي", "bg-gold-700"],
              ].map(([k, l, c]) => (
                <button key={k} type="button" onClick={() => setTemplate(k)} className={cn("flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold ring-1", template === k ? "ring-2 ring-royal-600" : "ring-slate-200")}>
                  <span className={cn("h-4 w-4 rounded-full", c)} /> {l}
                </button>
              ))}
            </div>
          </div>
          {err && <p className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{err}</p>}
          <button className="btn-gold w-full py-3" onClick={issue} disabled={!!busy}>{busy === "issue" ? "جارٍ الإصدار..." : "✔ إصدار الشهادة وحفظها في السجل"}</button>
        </div>

        <div className="xl:col-span-3">
          <div className="card overflow-hidden p-3">
            <div className="mb-2 text-sm font-bold text-slate-500">معاينة مباشرة</div>
            <div className="relative w-full overflow-hidden" style={{ aspectRatio: "1123 / 794" }}>
              <div className="absolute right-0 top-0">
                <ScaledPreview>
                  <Certificate data={preview} />
                </ScaledPreview>
              </div>
            </div>
          </div>
        </div>
      </div>

      {issued.length > 0 && (
        <div className="space-y-4">
          <div className="no-print card flex flex-wrap items-center justify-between gap-3 p-5">
            <div className="font-bold text-emerald-700">✔ تم إصدار {issued.length} شهادة وحفظها في السجل.</div>
            <div className="flex flex-wrap gap-2">
              <button className="btn-primary" onClick={() => window.print()}>🖨 طباعة الكل</button>
              <button className="btn-ghost" onClick={() => downloadPdf(issued.map((_, i) => i))} disabled={!!busy}>
                {busy === "pdf" ? "جارٍ التجهيز..." : "⬇ تحميل الكل PDF"}
              </button>
            </div>
          </div>
          <div className="no-print grid gap-3 md:grid-cols-2">
            {issued.map((c, i) => (
              <div key={c.serial} className="card flex items-center justify-between gap-3 p-4">
                <div>
                  <div className="font-bold">{c.recipientName}</div>
                  <div className="font-mono text-xs text-slate-500" dir="ltr">{c.serial}</div>
                </div>
                <div className="flex gap-1.5">
                  <button className="rounded-lg bg-royal-50 px-3 py-1.5 text-xs font-bold text-royal-700" onClick={() => downloadPng(i)} disabled={!!busy}>صورة PNG</button>
                  <button className="rounded-lg bg-gold-100 px-3 py-1.5 text-xs font-bold text-gold-800" onClick={() => downloadPdf([i])} disabled={!!busy}>PDF</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* منطقة التصدير والطباعة (بالحجم الحقيقي) */}
      <div ref={exportRef} className="print-area" style={{ position: "absolute", left: -99999, top: 0 }}>
        {issued.map((c) => (
          <div key={c.serial} data-cert style={{ width: 1123, height: 794, breakAfter: "page" }}>
            <Certificate data={c} qr={qrs[c.serial]} />
          </div>
        ))}
      </div>
      <style>{`
        @media print {
          @page { size: A4 landscape; margin: 0; }
          body * { visibility: hidden; }
          .print-area, .print-area * { visibility: visible; }
          .print-area { position: absolute !important; left: 0 !important; top: 0 !important; }
          .print-area [data-cert] { zoom: 0.995; }
        }
      `}</style>
    </div>
  );
}

/** حاوية تقيس العرض المتاح وتصغّر الشهادة لتناسبه */
function ScaledPreview({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    const el = ref.current?.parentElement?.parentElement;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 1123));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ transform: `scale(${scale})`, transformOrigin: "top right", width: 1123, height: 794 }}>
      {children}
    </div>
  );
}
