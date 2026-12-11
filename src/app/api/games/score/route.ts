import { and, count, eq, gte, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getStudent } from "@/lib/auth";
import { ok, fail, readJson, str, int } from "@/lib/api";
import { GAME_MAP } from "@/games/registry";
import { BADGE_MAP, earnedBadges } from "@/lib/badges";
import { ensureSpeedColumn } from "@/lib/documents-server";

export const dynamic = "force-dynamic";

/** حفظ نتيجة لعبة للطالب المسجّل ومنح الشارات المستحقة */
export async function POST(req: Request) {
  const student = await getStudent();
  if (!student) return fail("سجّل الدخول لحفظ نقاطك", 401);
  const body = await readJson(req);
  const slug = str(body?.gameSlug, 60);
  const game = GAME_MAP[slug];
  if (!game || !game.available) return fail("لعبة غير معروفة", 404);

  const maxScore = game.maxScore;
  const score = Math.max(0, Math.min(maxScore, int(body?.score)));
  const durationSec = Math.max(0, Math.min(3600, int(body?.durationSec)));
  // مكافأة السرعة: لا تتجاوز نصف الدرجة القصوى
  const speedBonus = Math.max(0, Math.min(Math.floor(maxScore / 2), int(body?.speedBonus)));

  const db = getDb();
  const hasSpeed = await ensureSpeedColumn();
  // حماية بسيطة من الإرسال المتكرر: نتيجة واحدة كل 10 ثوانٍ
  const [{ recent }] = await db
    .select({ recent: count() })
    .from(schema.gameScores)
    .where(
      and(
        eq(schema.gameScores.studentId, student.id),
        gte(schema.gameScores.createdAt, sql`now() - interval '10 seconds'`),
      ),
    );
  if (recent > 0) return fail("انتظر قليلاً قبل إرسال نتيجة جديدة", 429);

  await db.insert(schema.gameScores).values({ studentId: student.id, gameSlug: slug, score, maxScore, durationSec, ...(hasSpeed ? { speedBonus } : {}) });

  const [totals] = await db
    .select({ games: count(), points: sql<number>`coalesce(sum(${schema.gameScores.score}),0)::int` })
    .from(schema.gameScores)
    .where(eq(schema.gameScores.studentId, student.id));

  const codes = earnedBadges({ score, maxScore }, totals);
  const newBadges = codes.length
    ? await db
        .insert(schema.studentBadges)
        .values(codes.map((badgeCode) => ({ studentId: student.id, badgeCode })))
        .onConflictDoNothing()
        .returning({ badgeCode: schema.studentBadges.badgeCode })
    : [];

  return ok(
    {
      saved: true,
      score,
      maxScore,
      speedBonus: hasSpeed ? speedBonus : 0,
      totals,
      newBadges: newBadges.map((b) => BADGE_MAP[b.badgeCode]).filter(Boolean),
    },
    201,
  );
}
