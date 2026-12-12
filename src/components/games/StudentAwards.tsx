import Link from "next/link";
import { studentAwards } from "@/lib/puzzle-server";
import { formatDate } from "@/lib/utils";

/** شهادات الطالب ومشاركاته الجماعية — تظهر في ملفه وفي صفحته لدى الإدارة */
export default async function StudentAwards({ studentId }: { studentId: number }) {
  const { certificates, activities } = await studentAwards(studentId);
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="card p-6">
        <h2 className="font-display text-xl font-extrabold text-royal-900">📜 شهادات التقدير</h2>
        <ul className="mt-4 space-y-2">
          {certificates.map((c) => (
            <li key={c.serial}>
              <Link href={`/games/certificate/${c.serial}`} className="block rounded-xl bg-gold-50 p-3 ring-1 ring-gold-200 hover:ring-gold-400">
                <b>{c.title}</b>
                <span className="block text-xs leading-6 text-slate-600">{c.reason}</span>
                <span className="text-xs text-slate-500">{formatDate(c.day)} • عرض وتنزيل ←</span>
              </Link>
            </li>
          ))}
          {!certificates.length && <li className="text-sm text-slate-500">لا توجد شهادات بعد.</li>}
        </ul>
      </div>
      <div className="card p-6">
        <h2 className="font-display text-xl font-extrabold text-royal-900">🤝 مشاركاتي الجماعية</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {activities.map((a, k) => (
            <li key={k} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
              <span><b>{a.title}</b> <span className="text-xs text-slate-500">({a.kind})</span></span>
              <span className="shrink-0 text-xs text-slate-500">{formatDate(a.day)}</span>
            </li>
          ))}
          {!activities.length && <li className="text-slate-500">—</li>}
        </ul>
      </div>
    </div>
  );
}
