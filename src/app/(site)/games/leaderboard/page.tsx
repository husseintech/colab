import Link from "next/link";
import type { Metadata } from "next";
import { getLeaderboard } from "@/lib/queries";
import { getAdmin } from "@/lib/auth";
import AdminResetButton from "@/components/games/AdminResetButton";
import { GAMES, GAME_MAP } from "@/games/registry";
import PageHero from "@/components/PageHero";
import EmptyState from "@/components/EmptyState";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "لوحة المتصدرين" };

function CertLink({ s, pos, game }: { s: { fullName: string; grade: string; points: number }; pos: number; game?: string }) {
  const q = new URLSearchParams({ name: s.fullName, grade: String(s.grade), rank: String(pos), points: String(s.points), game: game ? GAME_MAP[game].title : "" });
  return (
    <Link href={`/admin/certificate?${q}`} target="_blank" className="mt-1 inline-block rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-gold-800 ring-1 ring-gold-300">
      🎓 شهادة تقدير
    </Link>
  );
}

export default async function Leaderboard({ searchParams }: { searchParams: Promise<{ game?: string }> }) {
  const { game } = await searchParams;
  const slug = game && GAME_MAP[game] ? game : undefined;
  const [rows, admin] = await Promise.all([getLeaderboard(slug, 50), getAdmin()]);
  const podium = rows.slice(0, 3);
  const rest = rows.slice(3);

  return (
    <>
      <PageHero
        icon="🏅"
        title="لوحة المتصدرين"
        subtitle="تُحتسب أفضل نتيجة لكل طالب في كل لعبة مع مكافأة سرعة الإجابة: الأدق والأسرع يتصدّر. تنافس شريف… وتعاون دائم!"
        tone="from-gold-500 via-gold-600 to-royal-800"
        crumbs={[{ href: "/games", label: "الألعاب" }, { href: "/games/leaderboard", label: "المتصدرون" }]}
      />
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="flex flex-wrap gap-2">
          <Link href="/games/leaderboard" className={cn("chip px-4 py-2 text-sm", !slug ? "bg-royal-700 text-white" : "bg-white ring-1 ring-slate-200")}>
            جميع الألعاب
          </Link>
          {GAMES.filter((g) => g.available).map((g) => (
            <Link
              key={g.slug}
              href={`/games/leaderboard?game=${g.slug}`}
              className={cn("chip px-4 py-2 text-sm", slug === g.slug ? "bg-royal-700 text-white" : "bg-white ring-1 ring-slate-200")}
            >
              {g.icon} {g.title}
            </Link>
          ))}
        </div>

        {admin && (
          <div className="mt-4">
            <AdminResetButton game={slug ?? "all"} title={slug ? GAME_MAP[slug].title : ""} />
          </div>
        )}

        {!rows.length ? (
          <div className="mt-8">
            <EmptyState icon="🏁" title="لا توجد نتائج بعد" hint="العب الآن وكن أول من يتصدر اللوحة!" />
          </div>
        ) : (
          <>
            <div className="mt-10 grid grid-cols-3 items-end gap-3">
              {[1, 0, 2].map((pos) => {
                const s = podium[pos];
                if (!s) return <div key={pos} />;
                const h = pos === 0 ? "h-40" : pos === 1 ? "h-32" : "h-24";
                return (
                  <div key={s.id} className="text-center">
                    <div className="text-5xl">{["🥇", "🥈", "🥉"][pos]}</div>
                    <div className="mt-2 font-display font-extrabold text-royal-900">{s.fullName}</div>
                    <div className="text-xs text-slate-500">الصف {s.grade}</div>
                    {admin && <CertLink s={s} pos={pos + 1} game={slug} />}
                    <div className={cn("mt-3 grid place-items-center rounded-t-2xl bg-gradient-to-b text-white", h, pos === 0 ? "from-gold-400 to-gold-600" : pos === 1 ? "from-slate-300 to-slate-500" : "from-amber-600 to-amber-800")}>
                      <span className="font-display text-2xl font-black">{s.points.toLocaleString("ar-EG")}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            {rest.length > 0 && (
              <ol className="card mt-6 divide-y divide-slate-100">
                {rest.map((s, i) => (
                  <li key={s.id} className="flex items-center gap-4 px-5 py-3">
                    <span className="w-8 text-center font-bold text-slate-400">{(i + 4).toLocaleString("ar-EG")}</span>
                    <span className="flex-1">
                      <span className="font-bold text-royal-900">{s.fullName}</span>
                      <span className="ms-2 text-xs text-slate-500">الصف {s.grade}</span>
                    </span>
                    <span className="text-xs text-slate-500">🎖️ {s.badges.toLocaleString("ar-EG")}</span>
                    {admin && <CertLink s={s} pos={i + 4} game={slug} />}
                    <span className="w-16 text-left font-display font-black text-gold-700">{s.points.toLocaleString("ar-EG")}</span>
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
      </div>
    </>
  );
}
