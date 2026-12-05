import { desc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getStudent } from "@/lib/auth";
import { ok, fail, readJson, str } from "@/lib/api";
import { randomCode } from "@/lib/utils";
import { ensureLabTables } from "@/lib/lab/server";
import { MAX_MEMBERS } from "@/lib/lab/activities";

export const dynamic = "force-dynamic";

/** غرفي */
export async function GET() {
  const student = await getStudent();
  if (!student) return fail("سجّل دخول الطالب أولاً", 401);
  await ensureLabTables();
  const { labGroups: g, labMembers: m } = schema;
  const groups = await getDb()
    .select({ code: g.code, name: g.name, members: sql<number>`(select count(*)::int from lab_members x where x.group_id = ${g.id})` })
    .from(m)
    .innerJoin(g, eq(g.id, m.groupId))
    .where(eq(m.studentId, student.id))
    .orderBy(desc(m.id));
  return ok({ groups });
}

/** إنشاء غرفة { name } أو الانضمام { code } */
export async function POST(req: Request) {
  const student = await getStudent();
  if (!student) return fail("سجّل دخول الطالب أولاً", 401);
  await ensureLabTables();
  const db = getDb();
  const b = await readJson(req);
  const code = str(b?.code, 12).toUpperCase();

  if (code) {
    const [group] = await db.select().from(schema.labGroups).where(eq(schema.labGroups.code, code)).limit(1);
    if (!group) return fail("لا توجد غرفة بهذا الرمز", 404);
    await db.execute(sql`
      insert into lab_members (group_id, student_id)
      select ${group.id}, ${student.id}
      where (select count(*) from lab_members where group_id = ${group.id}) < ${MAX_MEMBERS}
      on conflict (group_id, student_id) do nothing`);
    const res = await db.execute(sql`select 1 from lab_members where group_id = ${group.id} and student_id = ${student.id}`);
    if (!res.rows.length) return fail(`الغرفة مكتملة (${MAX_MEMBERS} طلاب)`, 409);
    return ok({ code: group.code });
  }

  const name = str(b?.name, 60);
  if (!name) return fail("اكتب اسم المجموعة");
  const mine = await db.execute(sql`select count(*)::int as n from lab_members where student_id = ${student.id}`);
  if (Number(mine.rows[0]?.n) >= 10) return fail("وصلت للحد الأعلى من الغرف");
  const [group] = await db.insert(schema.labGroups).values({ code: randomCode(5), name }).returning();
  await db.insert(schema.labMembers).values({ groupId: group.id, studentId: student.id });
  return ok({ code: group.code }, 201);
}
