import { desc, sql, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { insertStudents } from "@/lib/students";
import { ok, fail, readJson, requireAdmin, str } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  const s = schema.students;
  const g = schema.gameScores;
  const rows = await getDb()
    .select({
      id: s.id,
      username: s.username,
      fullName: s.fullName,
      grade: s.grade,
      active: s.active,
      createdAt: s.createdAt,
      points: sql<number>`coalesce(sum(${g.score}), 0)::int`,
      games: sql<number>`count(${g.id})::int`,
    })
    .from(s)
    .leftJoin(g, eq(g.studentId, s.id))
    .groupBy(s.id)
    .orderBy(desc(s.id));
  return ok(rows);
}

/**
 * إنشاء حساب طالب أو عدة حسابات.
 * - فردي: { username, fullName, grade, password }
 * - جماعي: { bulk: "الرقم المدرسي, الاسم, الصف, كلمة المرور" سطر لكل طالب }
 */
export async function POST(req: Request) {
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  const body = await readJson(req);
  if (!body) return fail("بيانات غير صالحة");

  type Row = { username: string; fullName: string; grade: string; password: string };
  let input: Row[] = [];
  if (typeof body.bulk === "string" && body.bulk.trim()) {
    input = body.bulk
      .split(/\r?\n/)
      .map((l) => l.split(/[,،\t]/).map((x) => x.trim()))
      .filter((p) => p[0] && p[1])
      .map((p) => ({ username: p[0], fullName: p[1], grade: p[2] ?? "", password: p[3] || p[0] }));
  } else {
    input = [
      {
        username: str(body.username, 50),
        fullName: str(body.fullName, 120),
        grade: str(body.grade, 50),
        password: str(body.password, 100),
      },
    ];
  }
  input = input.filter((r) => r.username && r.fullName).slice(0, 500);
  if (!input.length) return fail("أدخل الرقم المدرسي واسم الطالب");
  for (const r of input) {
    if (r.password.length < 4) return fail(`كلمة مرور الطالب ${r.fullName} قصيرة (4 أحرف على الأقل)`);
  }

  const result = await insertStudents(input);
  return ok(result, 201);
}

/** حذف جميع حسابات الطلبة دفعة واحدة (مع نقاطهم وشاراتهم وسجلاتهم). يتطلب تأكيداً صريحاً. */
export async function DELETE(req: Request) {
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  const body = await readJson(req);
  if (!body || body.confirm !== "حذف الكل") return fail("لم يتم التأكيد");
  const deleted = await getDb().delete(schema.students).returning({ id: schema.students.id });
  return ok({ deleted: deleted.length });
}
