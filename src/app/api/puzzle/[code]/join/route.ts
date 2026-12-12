import { sql } from "drizzle-orm";
import { getStudent } from "@/lib/auth";
import { ok, fail } from "@/lib/api";
import { getRoom, rebalance, rows } from "@/lib/puzzle-server";
import { MAX_PLAYERS } from "@/lib/puzzle";

export const dynamic = "force-dynamic";

export async function POST(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const student = await getStudent();
  if (!student) return fail("سجّل دخول الطالب أولاً", 401);
  const room = await getRoom((await params).code);
  if (!room) return fail("الغرفة غير موجودة", 404);
  if (room.status === "done") return fail("اكتملت هذه اللوحة");
  if (room.grade && room.grade !== student.grade) return fail(`هذه الغرفة مخصصة لطلبة الصف ${room.grade}`, 403);
  await rows(sql`
    insert into puzzle_players (room_id, student_id)
    select ${room.id}, ${student.id} where (select count(*) from puzzle_players where room_id = ${room.id}) < ${MAX_PLAYERS}
    on conflict (room_id, student_id) do update set seen_at = now()`);
  const [me] = await rows(sql`select 1 as x from puzzle_players where room_id = ${room.id} and student_id = ${student.id}`);
  if (!me) return fail(`اكتمل عدد اللاعبين (${MAX_PLAYERS})`);
  if (room.status === "playing") await rebalance(room.id);
  return ok({ ok: true });
}
