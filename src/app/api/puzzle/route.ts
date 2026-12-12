import { sql } from "drizzle-orm";
import { getStudent } from "@/lib/auth";
import { ok } from "@/lib/api";
import { ensurePuzzleTables, rows } from "@/lib/puzzle-server";

export const dynamic = "force-dynamic";

/** اللوحات المفتوحة حالياً */
export async function GET() {
  await ensurePuzzleTables();
  const student = await getStudent();
  const list = await rows<{ code: string; title: string; image: string; grade: string; status: string; players: number }>(sql`
    select r.code, r.title, r.image, r.grade, r.status,
      (select count(*) from puzzle_players p where p.room_id = r.id)::int as players
    from puzzle_rooms r
    where r.status <> 'done' and r.created_at > now() - interval '2 days'
    order by r.id desc limit 20`);
  return ok({ rooms: list.filter((r) => !student || !r.grade || r.grade === student.grade) });
}
