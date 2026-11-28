import { eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getStudent } from "@/lib/auth";
import { ok, fail } from "@/lib/api";
import { roomTiming } from "@/lib/rooms";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ code: string }> };

export async function POST(_req: Request, { params }: Ctx) {
  const student = await getStudent();
  if (!student) return fail("سجّل دخول الطالب أولاً", 401);
  const code = (await params).code;
  const db = getDb();
  const [room] = await db.select().from(schema.gameRooms).where(eq(schema.gameRooms.code, code)).limit(1);
  if (!room || room.cancelled) return fail("الغرفة غير موجودة أو أُلغيت", 404);
  if (room.grade && room.grade !== student.grade) return fail(`هذه الغرفة مخصصة لطلبة الصف ${room.grade}`, 403);
  const t = roomTiming(room.startAt.getTime(), room.secondsPerQ, room.questions.length, Date.now());
  if (t.phase === "finished") return fail("انتهت هذه الغرفة");

  // فريق تلقائي بالتناوب حسب عدد الداخلين
  await db.execute(sql`
    insert into room_players (room_id, student_id, team)
    values (${room.id}, ${student.id}, (select count(*)::int % 2 from room_players where room_id = ${room.id}))
    on conflict (room_id, student_id) do nothing`);
  return ok({ ok: true });
}
