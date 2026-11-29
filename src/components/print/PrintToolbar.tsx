"use client";

import { useEffect, useState } from "react";

/** شريط أعلى صفحات الطباعة: زر الطباعة/الحفظ PDF، وينتظر انتهاء تجهيز ملفات PDF المرفقة إن وُجدت */
export default function PrintToolbar({ title, back, hint }: { title: string; back?: string; hint?: string }) {
  const [pending, setPending] = useState(0);

  useEffect(() => {
    const read = () => setPending((window as unknown as { __printPending?: number }).__printPending ?? 0);
    read();
    window.addEventListener("print-pending", read);
    return () => window.removeEventListener("print-pending", read);
  }, []);

  return (
    <div className="no-print fixed inset-x-0 top-0 z-50 flex flex-wrap items-center justify-between gap-3 bg-royal-950/95 px-4 py-3 text-white shadow-lg backdrop-blur">
      <div className="min-w-0">
        <div className="truncate font-display font-extrabold">{title}</div>
        <div className="text-xs text-royal-200">
          {hint ?? "اختر «حفظ بتنسيق PDF» من نافذة الطباعة للحصول على ملف، وفعّل «رسومات الخلفية»."}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {pending > 0 && <span className="text-sm text-gold-300">⏳ جارٍ تجهيز الملفات المرفقة ({pending.toLocaleString("ar-EG")})…</span>}
        {back && (
          <a href={back} className="rounded-lg px-4 py-2 text-sm font-bold ring-1 ring-white/30 hover:bg-white/10">
            رجوع
          </a>
        )}
        <button
          onClick={() => window.print()}
          disabled={pending > 0}
          className="rounded-lg bg-gold-400 px-5 py-2 text-sm font-black text-royal-950 hover:bg-gold-300 disabled:opacity-50"
        >
          🖨️ طباعة / حفظ PDF
        </button>
      </div>
    </div>
  );
}
