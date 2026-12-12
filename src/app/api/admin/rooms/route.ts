import { desc, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { ok, fail, readJson, requireAdmin, str, int } from "@/lib/api";
import { ROOM_KINDS, ROOM_SUBJECTS } from "@/lib/rooms";
import { buildQuestions } from "@/lib/room-questions";
import { GRADES } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function GET() {
  const { res } = await requireAdmin();
  if (res) return res;
  const r = schema.gameRooms;
  const rows = await getDb()
    .select({
      id: r.id,
      code: r.code,
      title: r.title,
      kind: r.kind,
      subject: r.subject,
      grade: r.grade,
      secondsPerQ: r.secondsPerQ,
      startAt: r.startAt,
      cancelled: r.cancelled,
      count: sql<number>`jsonb_array_length(${r.questions})::int`,
      players: sql<number>`(select count(*) from room_players p where p.room_id = ${r.id})::int`,
    })
    .from(r)
    .orderBy(desc(r.startAt))
    .limit(100);
  return ok(rows);
}

export async function POST(req: Request) {
  const { res } = await requireAdmin();
  if (res) return res;
  const b = await readJson(req);
  if (!b) return fail("بيانات غير صالحة");
  const kind = str(b.kind, 10);
  const subject = str(b.subject, 10);
  const grade = str(b.grade, 20);
  if (!(kind in ROOM_KINDS) || kind === "puzzle") return fail("نوع اللعبة غير صالح");
  if (!(subject in ROOM_SUBJECTS)) return fail("المادة غير صالحة");
  if (grade && !GRADES.includes(grade)) return fail("الصف غير صالح");
  const count = Math.max(3, Math.min(30, int(b.count, 10)));
  const secondsPerQ = Math.max(8, Math.min(90, int(b.secondsPerQ, 20)));
  const start = new Date(str(b.startAt, 40));
  if (isNaN(start.getTime())) return fail("موعد البدء غير صالح");
  const title = str(b.title, 120) || `${ROOM_KINDS[kind as keyof typeof ROOM_KINDS].label} — ${ROOM_SUBJECTS[subject as keyof typeof ROOM_SUBJECTS]}`;
  const questions = buildQuestions(subject, count, grade);

  const db = getDb();
  for (let i = 0; i < 8; i++) {
    const code = String(Math.floor(10000 + Math.random() * 90000));
    const [row] = await db
      .insert(schema.gameRooms)
      .values({ code, title, kind, subject, grade, secondsPerQ, questions, startAt: start })
      .onConflictDoNothing({ target: schema.gameRooms.code })
      .returning({ id: schema.gameRooms.id, code: schema.gameRooms.code });
    if (row) return ok(row, 201);
  }
  return fail("تعذر توليد رمز الغرفة، أعد المحاولة", 500);
}
