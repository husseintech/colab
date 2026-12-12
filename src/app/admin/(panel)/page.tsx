import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getAdmin } from "@/lib/auth";
import { getStats, getSectionCounts } from "@/lib/queries";
import { SECTIONS } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const admin = await getAdmin();
  const db = getDb();
  const [stats, counts, [pt], [pv], [ps], [st], [sr]] = await Promise.all([
    getStats(),
    getSectionCounts(),
    db.select({ n: count() }).from(schema.peerTutors).where(eq(schema.peerTutors.status, "pending")),
    db.select({ n: count() }).from(schema.volunteers).where(eq(schema.volunteers.status, "pending")),
    db.select({ n: count() }).from(schema.shuraSubmissions).where(eq(schema.shuraSubmissions.status, "new")),
    db.select({ n: count() }).from(schema.students),
    db.select({ n: count() }).from(schema.surveyResponses),
  ]);

  const cards = [
    { l: "الأنشطة الموثقة", v: stats.activities, i: "🗂️", href: "/admin/r/activities" },
    { l: "جلسات أقران العطاء", v: stats.peerSessions, i: "🎓", href: "/admin/r/peer-sessions" },
    { l: "الشهادات الصادرة", v: stats.certificates, i: "📜", href: "/admin/r/certificates" },
    { l: "طلبة الألعاب والتطوع", v: stats.participants, i: "🤝", href: "/admin/students" },
    { l: "حسابات الطلبة", v: st.n, i: "🎮", href: "/admin/students" },
    { l: "المشاركون في الاستبانة", v: sr.n, i: "🗳️", href: "/admin/survey" },
  ];
  const pending = [
    { l: "طلبات أقران العطاء", v: pt.n, href: "/admin/r/peer-tutors" },
    { l: "طلبات التطوع", v: pv.n, href: "/admin/r/volunteers" },
    { l: "رسائل الشورى الجديدة", v: ps.n, href: "/admin/r/shura" },
  ];

  return (
    <div className="space-y-8">
      {admin && (
        <div className="card flex flex-wrap items-center justify-between gap-3 border-r-4 border-gold-400 p-5">
          <div>
            <div className="font-display text-xl font-extrabold text-royal-900">👋 أهلاً وسهلاً، {admin.name}</div>
            <p className="mt-1 text-sm text-slate-500">
              أنت داخل الآن إلى لوحة الإدارة بحساب: <b dir="ltr" className="inline-block text-royal-800">{admin.username}</b>
            </p>
          </div>
          <Link href="/admin/admins" className="btn-ghost">✏️ تعديل الاسم</Link>
        </div>
      )}

      <div>
        <h1 className="font-display text-3xl font-black text-royal-900">📊 لوحة المعلومات</h1>
        <p className="mt-1 text-slate-500">نظرة شاملة على مبادرة قيمة التعاون.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {cards.map((c) => (
          <Link key={c.l} href={c.href} className="card p-5 transition hover:shadow-md">
            <div className="text-2xl">{c.i}</div>
            <div className="mt-2 font-display text-3xl font-black text-royal-900">{c.v.toLocaleString("ar-EG")}</div>
            <div className="text-xs font-semibold text-slate-500">{c.l}</div>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6">
          <h2 className="font-display text-xl font-extrabold text-royal-900">⏳ بانتظار المراجعة</h2>
          <ul className="mt-4 space-y-2">
            {pending.map((p) => (
              <li key={p.l}>
                <Link href={p.href} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 hover:bg-royal-50">
                  <span className="font-semibold">{p.l}</span>
                  <span className={`chip ${p.v ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>{p.v.toLocaleString("ar-EG")}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-6 lg:col-span-2">
          <h2 className="font-display text-xl font-extrabold text-royal-900">📂 الأنشطة حسب الأقسام</h2>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {SECTIONS.map((s) => (
              <div key={s.key} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 text-sm">
                <span>{s.icon} {s.title}</span>
                <b className="text-royal-800">{(counts[s.key] ?? 0).toLocaleString("ar-EG")}</b>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="font-display text-xl font-extrabold text-royal-900">⚡ إجراءات سريعة</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/admin/r/activities?new=1" className="btn-primary">+ توثيق نشاط جديد</Link>
          <Link href="/admin/magazine" className="btn-gold">📖 تصميم مجلة الإنجاز</Link>
          <Link href="/admin/reports" className="btn-ghost">🖨️ تقارير الأنشطة</Link>
          <Link href="/admin/documents" className="btn-ghost">📎 رفع ملف الخطة والملفات</Link>
          <a href="/gallery" target="_blank" className="btn-ghost">🎞️ معرض الإنجاز (رابط الرقابة)</a>
          <Link href="/admin/certificates" className="btn-ghost">📜 إصدار شهادة</Link>
          <Link href="/admin/qr" className="btn-ghost">🔳 طباعة رموز QR</Link>
          <Link href="/admin/students" className="btn-ghost">🎮 إضافة طلبة</Link>
          <Link href="/admin/r/honor?new=1" className="btn-ghost">🏆 إضافة فارس الأسبوع</Link>
        </div>
      </div>
    </div>
  );
}
