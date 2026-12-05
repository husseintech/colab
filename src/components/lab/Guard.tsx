"use client";

import Link from "next/link";

export default function Guard({ error }: { error: { status: number; message: string } | null }) {
  if (!error) return <div className="p-16 text-center text-slate-400">جارٍ التحميل...</div>;
  return (
    <div className="card mx-auto max-w-md p-8 text-center">
      <p className="font-bold text-rose-700">{error.message}</p>
      <Link href={error.status === 401 ? "/games/login" : "/games/lab"} className="btn-primary mt-4">
        {error.status === 401 ? "تسجيل الدخول" : "إلى مدخل المختبر"}
      </Link>
    </div>
  );
}
