"use client";

import Link from "next/link";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="bg-geo flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="text-7xl">⚠️</div>
      <h1 className="mt-4 font-display text-3xl font-black text-royal-900">حدث خطأ غير متوقع</h1>
      <p className="mt-2 max-w-md text-slate-600">
        تعذّر تحميل هذه الصفحة. تأكد من إعداد قاعدة البيانات (DATABASE_URL) ثم أعد المحاولة.
      </p>
      {error.digest && <p className="mt-1 font-mono text-xs text-slate-400" dir="ltr">{error.digest}</p>}
      <div className="mt-6 flex gap-3">
        <button onClick={reset} className="btn-primary">إعادة المحاولة</button>
        <Link href="/" className="btn-ghost">الرئيسية</Link>
      </div>
    </div>
  );
}
