import { eq, count } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { checkPassword, createAdminSession, hashPassword } from "@/lib/auth";
import { ok, fail, readJson, str } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await readJson(req);
  const username = str(body?.username, 100).toLowerCase();
  const password = str(body?.password, 200);
  if (!username || !password) return fail("أدخل اسم المستخدم وكلمة المرور");

  const db = getDb();
  let [admin] = await db.select().from(schema.admins).where(eq(schema.admins.username, username));

  // التهيئة الأولى: إن لم يوجد أي حساب إدارة، يُنشأ من متغيرات البيئة
  if (!admin) {
    const [{ c }] = await db.select({ c: count() }).from(schema.admins);
    const envUser = (process.env.ADMIN_USERNAME ?? "").trim().toLowerCase();
    const envPass = process.env.ADMIN_PASSWORD ?? "";
    if (c === 0 && envUser && envPass && username === envUser && password === envPass) {
      [admin] = await db
        .insert(schema.admins)
        .values({ username: envUser, passwordHash: await hashPassword(envPass), fullName: "إدارة المدرسة" })
        .returning();
    }
  }

  if (!admin || !(await checkPassword(password, admin.passwordHash))) {
    return fail("بيانات الدخول غير صحيحة", 401);
  }
  await createAdminSession({ id: admin.id, username: admin.username, name: admin.fullName });
  return ok({ ok: true, name: admin.fullName });
}
