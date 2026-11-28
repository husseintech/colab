import Link from "next/link";
import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getSettings, getSurveyResults } from "@/lib/queries";
import { RESPONDENT_TYPES } from "@/lib/site";
import BarChart from "@/components/BarChart";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "نتائج الاستبانة" };

export default async function SurveyAdmin() {
  const [results, settings, recent] = await Promise.all([
    getSurveyResults(),
    getSettings(),
    getDb().select().from(schema.surveyResponses).orderBy(desc(schema.surveyResponses.id)).limit(100),
  ]);
  const sorted = [...results.options].sort((a, b) => b.votes - a.votes);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-black text-royal-900">📈 نتائج استفتاء الشراكة المدرسية</h1>
          <p className="mt-1 text-slate-500">
            إجمالي المشاركين: <b>{results.total}</b> — الاستفتاء{" "}
            <b className={settings.survey_open === "true" ? "text-emerald-700" : "text-rose-700"}>{settings.survey_open === "true" ? "مفتوح" : "مغلق"}</b>
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/r/survey-options" className="btn-ghost">🗳️ تعديل الخيارات</Link>
          <Link href="/admin/settings" className="btn-ghost">⚙️ فتح/إغلاق الاستفتاء</Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="mb-5 font-display text-xl font-extrabold text-royal-900">ترتيب الأولويات</h2>
          <BarChart data={sorted.map((o) => ({ label: o.title, value: o.votes }))} color="bg-gradient-to-l from-royal-500 to-royal-700" />
        </div>
        <div className="card p-6">
          <h2 className="mb-5 font-display text-xl font-extrabold text-royal-900">فئات المشاركين</h2>
          <BarChart data={Object.entries(RESPONDENT_TYPES).map(([k, v]) => ({ label: v, value: results.byType[k] ?? 0 }))} color="bg-gradient-to-l from-emerald-500 to-emerald-700" />
        </div>
      </div>

      <div className="card overflow-x-auto">
        <h2 className="p-6 pb-2 font-display text-xl font-extrabold text-royal-900">آخر المشاركات ومقترحاتها</h2>
        <table className="w-full min-w-[600px] text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 text-right">التاريخ</th>
              <th className="px-4 py-3 text-right">الفئة</th>
              <th className="px-4 py-3 text-right">الاسم</th>
              <th className="px-4 py-3 text-right">مقترح إضافي</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {recent.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 whitespace-nowrap">{formatDate(r.createdAt)}</td>
                <td className="px-4 py-3">{RESPONDENT_TYPES[r.respondentType] ?? r.respondentType}</td>
                <td className="px-4 py-3">{r.name || "—"}</td>
                <td className="px-4 py-3">{r.notes || "—"}</td>
              </tr>
            ))}
            {!recent.length && <tr><td colSpan={4} className="p-8 text-center text-slate-400">لا توجد مشاركات بعد.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
