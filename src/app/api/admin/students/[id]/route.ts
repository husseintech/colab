import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { hashPassword } from "@/lib/auth";
import { ok, fail, readJson, requireAdmin, str, int } from "@/lib/api";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  const id = int((await params).id, -1);
  const body = await readJson(req);
  if (!body || id < 0) return fail("بيانات غير صالحة");
  const set: Partial<typeof schema.students.$inferInsert> = {};
  if ("fullName" in body) set.fullName = str(body.fullName, 120);
  if ("grade" in body) set.grade = str(body.grade, 50);
  if ("active" in body) set.active = Boolean(body.active);
  if (typeof body.password === "string" && body.password) {
    if (body.password.length < 4) return fail("كلمة المرور قصيرة (4 أحرف على الأقل)");
    set.passwordHash = await hashPassword(body.password);
  }
  if (!Object.keys(set).length) return fail("لا توجد تغييرات");
  const [row] = await getDb()
    .update(schema.students)
    .set(set)
    .where(eq(schema.students.id, id))
    .returning({ id: schema.students.id });
  return row ? ok(row) : fail("غير موجود", 404);
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  const id = int((await params).id, -1);
  await getDb().delete(schema.students).where(eq(schema.students.id, id));
  return ok({ deleted: true });
}
