import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getStudent } from "@/lib/auth";
import { getStudentProfile } from "@/lib/queries";
import { BADGES } from "@/lib/badges";
import { GAME_MAP } from "@/games/registry";
import StudentAwards from "@/components/games/StudentAwards";
import PageHero from "@/components/PageHero";
import { cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ملفي" };

export default async function Profile() {
  const student = await getStudent();
  if (!student) redirect("/games/login?next=/games/profile");
  const p = await getStudentProfile(student.id);
  const owned = new Set(p.badges.map((b) => b.badgeCode));

  return (
    <>
      <PageHero icon="🎖️" title={`ملف ${student.name}`} subtitle={`الصف ${student.grade}`} tone="from-royal-600 to-emerald-700" crumbs={[{ href: "/games", label: "الألعاب" }, { href: "/games/profile", label: "ملفي" }]} />
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10">
        <div className="grid grid-cols-3 gap-4">
          {[
            { v: p.totals.points, l: "مجموع النقاط", i: "⭐" },
            { v: p.totals.games, l: "مرات اللعب", i: "🎮" },
            { v: p.badges.length, l: "الشارات", i: "🎖️" },
          ].map((x) => (
            <div key={x.l} className="card p-5 text-center">
              <div className="text-3xl">{x.i}</div>
              <div className="font-display text-3xl font-black text-royal-900">{x.v.toLocaleString("ar-EG")}</div>
              <div className="text-sm text-slate-500">{x.l}</div>
            </div>
          ))}
        </div>

        <StudentAwards studentId={student.id} />

        <div className="card p-6">
          <h2 className="font-display text-xl font-extrabold text-royal-900">🎖️ شاراتي</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
            {BADGES.map((b) => (
              <div key={b.code} className={cn("rounded-2xl p-4 text-center ring-1", owned.has(b.code) ? "bg-gold-50 ring-gold-300" : "bg-slate-50 opacity-50 grayscale ring-slate-200")}>
                <div className="text-4xl">{b.icon}</div>
                <div className="mt-1 text-sm font-bold">{b.title}</div>
                <div className="mt-1 text-xs text-slate-500">{b.description}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-6">
            <h2 className="font-display text-xl font-extrabold text-royal-900">🏆 أفضل نتائجي</h2>
            <ul className="mt-4 space-y-2">
              {p.perGame.map((g) => (
                <li key={g.gameSlug} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <span>{GAME_MAP[g.gameSlug]?.icon} {GAME_MAP[g.gameSlug]?.title ?? g.gameSlug}</span>
                  <span className="text-sm"><b className="text-gold-700">{g.best.toLocaleString("ar-EG")}</b> • {g.plays.toLocaleString("ar-EG")} مرة</span>
                </li>
              ))}
              {!p.perGame.length && <li className="text-sm text-slate-500">لم تلعب بعد. <Link href="/games" className="font-bold text-royal-600">ابدأ الآن</Link></li>}
            </ul>
          </div>
          <div className="card p-6">
            <h2 className="font-display text-xl font-extrabold text-royal-900">🕒 آخر المحاولات</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {p.recent.map((r) => (
                <li key={r.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <span>{GAME_MAP[r.gameSlug]?.title ?? r.gameSlug}</span>
                  <span>{r.score.toLocaleString("ar-EG")}/{r.maxScore.toLocaleString("ar-EG")} • {formatDate(r.createdAt)}</span>
                </li>
              ))}
              {!p.recent.length && <li className="text-slate-500">—</li>}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
