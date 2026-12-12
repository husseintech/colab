import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getAdmin } from "@/lib/auth";
import { getStudentProfile } from "@/lib/queries";
import { GAME_MAP } from "@/games/registry";
import { BADGE_MAP } from "@/lib/badges";
import StudentAwards from "@/components/games/StudentAwards";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "صفحة الطالب" };

export default async function StudentPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdmin())) redirect("/admin/login");
  const id = parseInt((await params).id, 10);
  if (!Number.isFinite(id)) notFound();
  const [s] = await getDb()
    .select({ fullName: schema.students.fullName, grade: schema.students.grade, username: schema.students.username })
    .from(schema.students)
    .where(eq(schema.students.id, id));
  if (!s) notFound();
  const p = await getStudentProfile(id);
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/students" className="text-sm font-bold text-royal-600">→ حسابات الطلبة</Link>
        <h1 className="mt-1 font-display text-3xl font-black text-royal-900">🎒 {s.fullName}</h1>
        <p className="text-slate-500">الصف {s.grade} • الرقم المدرسي {s.username} • النقاط {p.totals.points} • مرات اللعب {p.totals.games}</p>
      </div>
      <StudentAwards studentId={id} />
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-xl font-extrabold text-royal-900">🎮 ألعابه</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {p.perGame.map((g) => (
              <li key={g.gameSlug} className="flex justify-between rounded-xl bg-slate-50 p-3">
                <span>{GAME_MAP[g.gameSlug]?.title ?? g.gameSlug}</span>
                <span>أفضل {g.best} • {g.plays} مرة</span>
              </li>
            ))}
            {!p.perGame.length && <li className="text-slate-500">لم يلعب بعد.</li>}
          </ul>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-xl font-extrabold text-royal-900">🎖️ شاراته</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {p.badges.map((b) => (
              <span key={b.badgeCode} className="chip bg-gold-50 px-3 py-1.5 ring-1 ring-gold-200">{BADGE_MAP[b.badgeCode]?.icon} {BADGE_MAP[b.badgeCode]?.title}</span>
            ))}
            {!p.badges.length && <span className="text-sm text-slate-500">—</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
