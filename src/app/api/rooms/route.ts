import { and, desc, eq, gt, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getStudent } from "@/lib/auth";
import { ok } from "@/lib/api";
import { ensurePuzzleTables, rows as query } from "@/lib/puzzle-server";
import { roomTiming } from "@/lib/rooms";

export const dynamic = "force-dynamic";

/** الغرف الحالية والقادمة (آخر ساعتين) */
export async function GET() {
  const student = await getStudent();
  const r = schema.gameRooms;
  const rows = await getDb()
    .select({
      code: r.code,
      title: r.title,
      kind: r.kind,
      subject: r.subject,
      grade: r.grade,
      secondsPerQ: r.secondsPerQ,
      startAt: r.startAt,
      count: sql<number>`jsonb_array_length(${r.questions})::int`,
      players: sql<number>`(select count(*) from room_players p where p.room_id = ${r.id})::int`,
    })
    .from(r)
    .where(and(eq(r.cancelled, false), gt(r.startAt, sql`now() - interval '2 hours'`)))
    .orderBy(desc(r.startAt))
    .limit(30);
  const now = Date.now();
  const list = rows
    .map((x) => ({ ...x, phase: roomTiming(x.startAt.getTime(), x.secondsPerQ, x.count, now).phase }))
    .filter((x) => !student || !x.grade || x.grade === student.grade);
  await ensurePuzzleTables();
  const puzzles = await query<{ code: string; title: string; grade: string; status: string; startAt: string; count: number; players: number }>(sql`
    select code, title, grade, status, start_at as "startAt", cols * rows as count,
      (select count(*) from puzzle_players p where p.room_id = r.id)::int as players
    from puzzle_rooms r
    where start_at > now() - interval '2 hours' or status = 'playing' and started_at > now() - interval '2 hours'
    order by start_at desc limit 20`);
  const boards = puzzles
    .filter((x) => !student || !x.grade || x.grade === student.grade)
    .map((x) => ({
      ...x,
      startAt: new Date(x.startAt),
      kind: "puzzle",
      subject: "values",
      secondsPerQ: 0,
      phase: x.status === "done" ? "finished" : x.status === "playing" || new Date(x.startAt).getTime() <= now ? "question" : "waiting",
    }));
  const all = [...list, ...boards].sort((a, b) => b.startAt.getTime() - a.startAt.getTime());
  return ok({ now, rooms: all });
}
