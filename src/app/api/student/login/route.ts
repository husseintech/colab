import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { checkPassword, createStudentSession } from "@/lib/auth";
import { ok, fail, readJson, str } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await readJson(req);
  const username = str(body?.username, 50).toLowerCase();
  const password = str(body?.password, 100);
  if (!username || !password) return fail("أدخل الرقم المدرسي وكلمة المرور");
  const [s] = await getDb().select().from(schema.students).where(eq(schema.students.username, username));
  if (!s || !(await checkPassword(password, s.passwordHash))) return fail("الرقم المدرسي أو كلمة المرور غير صحيحة", 401);
  if (!s.active) return fail("هذا الحساب موقوف، راجع إدارة المدرسة", 403);
  await createStudentSession({ id: s.id, username: s.username, name: s.fullName, grade: s.grade });
  return ok({ ok: true, name: s.fullName });
}
