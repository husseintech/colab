import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { checkPassword, createStudentSession } from "@/lib/auth";
import { ok, fail, readJson, str } from "@/lib/api";
import { normUsername, passwordCandidates } from "@/lib/normalize";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await readJson(req);
  const username = normUsername(str(body?.username, 50));
  const password = typeof body?.password === "string" ? body.password.slice(0, 100) : "";
  if (!username || !password) return fail("أدخل الرقم المدرسي وكلمة المرور");
  const [s] = await getDb().select().from(schema.students).where(eq(schema.students.username, username));
  let valid = false;
  if (s) for (const c of passwordCandidates(password)) if (await checkPassword(c, s.passwordHash)) { valid = true; break; }
  if (!s) return fail(`لا يوجد طالب بالرقم المدرسي «${username}» — تأكد من الرقم أو راجع الإدارة`, 401);
  if (!valid) return fail(`كلمة المرور غير صحيحة للرقم «${username}» (طولها ${password.length} حرفاً) — أعد المحاولة أو اطلب من الإدارة تغييرها`, 401);
  if (!s.active) return fail("هذا الحساب موقوف، راجع إدارة المدرسة", 403);
  await createStudentSession({ id: s.id, username: s.username, name: s.fullName, grade: s.grade });
  return ok({ ok: true, name: s.fullName });
}
