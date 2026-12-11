import { eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getAdmin, getStudent } from "@/lib/auth";
import { ok, fail } from "@/lib/api";
import { roomTiming, COOP_GOAL } from "@/lib/rooms";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ code: string }> };

type PlayerRow = {
  student_id: number;
  team: number;
  full_name: string;
  pts: number;
  ok: number;
  ms: number;
  cur: number | null;
};

const shortName = (n: string) => n.split(/\s+/).slice(0, 2).join(" ");

export async function GET(_req: Request, { params }: Ctx) {
  const student = await getStudent();
  // الإدارة تعرض الغرفة على شاشة العرض/التوثيق دون الانضمام كلاعب
  if (!student && !(await getAdmin())) return fail("سجّل الدخول أولاً", 401);
  const db = getDb();
  const [room] = await db.select().from(schema.gameRooms).where(eq(schema.gameRooms.code, (await params).code)).limit(1);
  if (!room || room.cancelled) return fail("الغرفة غير موجودة أو أُلغيت", 404);

  const now = Date.now();
  const count = room.questions.length;
  const t = roomTiming(room.startAt.getTime(), room.secondsPerQ, count, now);
  const idx = t.phase === "waiting" ? -1 : t.index;

  const res = await db.execute(sql`
    select p.student_id, p.team, s.full_name,
      coalesce(sum(a.points), 0)::int as pts,
      (count(a.id) filter (where a.correct))::int as ok,
      coalesce(sum(a.answered_ms) filter (where a.correct), 0)::bigint::float8 as ms,
      max(a.choice) filter (where a.q_index = ${idx}) as cur
    from room_players p
    join students s on s.id = p.student_id
    left join room_answers a on a.room_id = p.room_id and a.student_id = p.student_id
    where p.room_id = ${room.id}
    group by p.student_id, p.team, s.full_name`);
  const rows = ((res as unknown as { rows?: PlayerRow[] }).rows ?? (res as unknown as PlayerRow[])) as PlayerRow[];

  const ranked = [...rows].sort((a, b) => b.pts - a.pts || b.ok - a.ok || a.ms - b.ms);
  const me = rows.find((r) => r.student_id === student?.id) ?? null;
  const myRank = me ? ranked.findIndex((r) => r.student_id === student?.id) + 1 : 0;

  const teams = [0, 1].map((tm) => {
    const m = rows.filter((r) => r.team === tm);
    return { team: tm, players: m.length, points: m.reduce((s, r) => s + r.pts, 0) };
  });
  const totalCorrect = rows.reduce((s, r) => s + r.ok, 0);
  const answeredNow = idx >= 0 ? rows.filter((r) => r.cur !== null).length : 0;
  // إنجاز تعاوني: نسبة الصحيح من الإجابات الممكنة حتى الآن
  const doneQs = t.phase === "finished" ? count : t.phase === "reveal" ? t.index + 1 : Math.max(0, idx);
  const possible = rows.length * Math.max(1, doneQs);
  const coop = { ratio: possible ? totalCorrect / possible : 0, goal: COOP_GOAL };

  const showQ = t.phase === "question" || t.phase === "reveal";
  const q = showQ ? room.questions[t.index] : null;
  const revealed = t.phase === "reveal" || t.phase === "finished";

  return ok({
    now,
    room: {
      code: room.code,
      title: room.title,
      kind: room.kind,
      subject: room.subject,
      grade: room.grade,
      startAt: room.startAt.getTime(),
      secondsPerQ: room.secondsPerQ,
      count,
    },
    joined: !!me,
    myTeam: me?.team ?? 0,
    phase: t.phase,
    index: t.phase === "finished" ? count - 1 : t.index,
    msLeft: t.msLeft,
    question: q ? { q: q.q, options: q.options, subject: q.subject, img: q.img } : null,
    correctIndex: t.phase === "reveal" ? room.questions[t.index].answer : null,
    myChoice: me?.cur ?? null,
    answeredNow,
    me: me ? { points: me.pts, correct: me.ok, rank: myRank } : null,
    playersCount: rows.length,
    players: t.phase === "waiting" ? rows.map((r) => ({ name: shortName(r.full_name), team: r.team })) : undefined,
    leaderboard: ranked.slice(0, 10).map((r, i) => ({
      rank: i + 1,
      name: shortName(r.full_name),
      team: r.team,
      points: r.pts,
      correct: r.ok,
      avgSec: r.ok ? Math.round((r.ms / r.ok / 1000) * 10) / 10 : null,
      me: r.student_id === student?.id,
    })),
    teams,
    coop,
  });
}
