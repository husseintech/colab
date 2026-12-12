import Link from "next/link";
import type { Metadata } from "next";
import { getStudent } from "@/lib/auth";
import { getLeaderboard } from "@/lib/queries";
import { GAMES } from "@/games/registry";
import PageHero from "@/components/PageHero";
import StudentBar from "@/components/games/StudentBar";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "مركز الألعاب التعليمية" };

export default async function GamesHub() {
  const [student, top] = await Promise.all([getStudent(), getLeaderboard(undefined, 5)]);
  return (
    <>
      <PageHero
        icon="🎮"
        title="مركز الألعاب التعليمية"
        subtitle="تعلّم بالمتعة! العب، واجمع النقاط والشارات، وتصدّر لوحة فرسان المعرفة."
        tone="from-emerald-600 via-teal-700 to-royal-800"
        crumbs={[{ href: "/games", label: "الألعاب" }]}
      />
      <div className="mx-auto max-w-7xl px-4 py-10">
        <StudentBar student={student} />

        <Link href="/games/rooms" className="card group mt-6 flex flex-wrap items-center gap-5 overflow-hidden bg-gradient-to-l from-emerald-600 via-teal-700 to-royal-800 p-6 text-white transition hover:shadow-xl">
          <span className="text-6xl transition group-hover:scale-110">🏁</span>
          <div className="min-w-60 flex-1">
            <div className="font-display text-2xl font-black">غرف التحدي الجماعي — جديد!</div>
            <p className="mt-1 text-sm leading-7 opacity-90">العبوا معاً في موعد محدد: سباق السرعة، الفرق المتنافسة، وتحدي التعاون. أسئلة في الرياضيات والضرب والقسمة والعربية والإنجليزية والعلوم والقيم، والأسرع والأدق يتصدّر.</p>
          </div>
          <span className="btn-gold">ادخل الغرف ←</span>
        </Link>

        <Link href="/games/puzzle" className="card group mt-4 flex flex-wrap items-center gap-5 overflow-hidden bg-gradient-to-l from-amber-500 via-orange-600 to-emerald-700 p-6 text-white transition hover:shadow-xl">
          <span className="text-6xl transition group-hover:scale-110">🧩</span>
          <div className="min-w-60 flex-1">
            <div className="font-display text-2xl font-black">ركّبها معاً — البازل الجماعي</div>
            <p className="mt-1 text-sm leading-7 opacity-90">قطف الزيتون، تنظيف المدرسة، رفع العلم… لكل طالب قطعه، ولا تكتمل اللوحة إلا بالتعاون. وفي النهاية شهادة تقدير للجميع.</p>
          </div>
          <span className="btn-gold">ادخل ←</span>
        </Link>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-2">
            {GAMES.map((g) => {
              const inner = (
                <>
                  <div className={`bg-pattern grid h-40 place-items-center bg-gradient-to-br ${g.color} text-7xl`}>
                    <span className="drop-shadow-lg transition group-hover:scale-110">{g.icon}</span>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between">
                      <span className="chip bg-royal-50 text-royal-700">{g.subject}</span>
                      <span className="text-xs text-slate-500">الصفوف: {g.grades}</span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-extrabold text-royal-900">{g.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{g.description}</p>
                    <div className="mt-4">
                      {g.available ? (
                        <span className="btn-primary w-full">▶ العب الآن</span>
                      ) : (
                        <span className="btn w-full bg-slate-100 text-slate-500">🔒 قريباً</span>
                      )}
                    </div>
                  </div>
                </>
              );
              return g.available ? (
                <Link key={g.slug} href={`/games/${g.slug}`} className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-xl">
                  {inner}
                </Link>
              ) : (
                <div key={g.slug} className="card group overflow-hidden opacity-80">{inner}</div>
              );
            })}
          </div>

          <aside className="card h-fit p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold text-royal-900">🏅 المتصدرون</h2>
              <Link href="/games/leaderboard" className="text-sm font-bold text-royal-600 hover:underline">الكل ←</Link>
            </div>
            {top.length ? (
              <ol className="mt-4 space-y-2">
                {top.map((s, i) => (
                  <li key={s.id} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                    <span className="w-8 text-center text-2xl">{["🥇", "🥈", "🥉"][i] ?? (i + 1).toLocaleString("ar-EG")}</span>
                    <span className="flex-1">
                      <span className="block font-bold text-royal-900">{s.fullName}</span>
                      <span className="text-xs text-slate-500">الصف {s.grade}</span>
                    </span>
                    <span className="font-display font-black text-gold-700">{s.points.toLocaleString("ar-EG")}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 text-sm text-slate-500">لا توجد نتائج بعد — كن أول المتصدرين!</p>
            )}
            <div className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm leading-7 text-emerald-900">
              🤝 <b>روح التعاون:</b> ساعد زميلك على فهم اللعبة، فالفوز الحقيقي أن نتقدم معاً!
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
