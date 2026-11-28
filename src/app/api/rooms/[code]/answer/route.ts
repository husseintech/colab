import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getStudent } from "@/lib/auth";
import { ok, fail, readJson, int } from "@/lib/api";
import { roomTiming, pointsFor } from "@/lib/rooms";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ code: string }> };

export async function POST(req: Request, { params }: Ctx) {
  const student = await getStudent();
  if (!student) return fail("سجّل الدخول أولاً", 401);
  const b = await readJson(req);
  const qIndex = int(b?.qIndex, -1);
  const choice = int(b?.choice, -1);
  const db = getDb();
  const [room] = await db.select().from(schema.gameRooms).where(eq(schema.gameRooms.code, (await params).code)).limit(1);
  if (!room || room.cancelled) return fail("الغرفة غير موجودة", 404);
  const now = Date.now();
  const t = roomTiming(room.startAt.getTime(), room.secondsPerQ, room.questions.length, now);
  const limit = room.secondsPerQ * 1000;
  // سماح 400ms لتأخر الشبكة بعد انتهاء الوقت
  const late = t.phase === "reveal" && t.index === qIndex && t.within - limit < 400;
  if (!((t.phase === "question" && t.index === qIndex) || late)) return fail("انتهى وقت هذا السؤال", 409);
  const q = room.questions[qIndex];
  if (!q || choice < 0 || choice >= q.options.length) return fail("إجابة غير صالحة");

  const correct = choice === q.answer;
  const within = Math.min(limit, t.phase === "question" ? t.within : limit);
  const points = pointsFor(correct, within, limit);
  const inserted = await db
    .insert(schema.roomAnswers)
    .values({ roomId: room.id, studentId: student.id, qIndex, choice, correct, points, answeredMs: within })
    .onConflictDoNothing()
    .returning({ id: schema.roomAnswers.id });
  if (!inserted.length) return fail("سبقت إجابتك على هذا السؤال", 409);
  return ok({ accepted: true, points: 0 }); // لا نكشف صحة الإجابة قبل نهاية الوقت
}
