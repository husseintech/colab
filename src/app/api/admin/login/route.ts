import { eq, count } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { checkPassword, createAdminSession, hashPassword } from "@/lib/auth";
import { ok, fail, readJson, str } from "@/lib/api";
import { normUsername, passwordCandidates } from "@/lib/normalize";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await readJson(req);
  const username = normUsername(str(body?.username, 100));
  const password = typeof body?.password === "string" ? body.password.slice(0, 200) : "";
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

  // استعادة الدخول عند نسيان كلمة المرور:
  // إن وُضع المتغير ADMIN_RESET_PASSWORD في Vercel، فالدخول باسم ADMIN_USERNAME وبهذه الكلمة
  // يعيد تعيين كلمة مرور الحساب إليها (ويُنشئ الحساب إن لم يوجد). احذف المتغير بعد الدخول.
  const resetUser = (process.env.ADMIN_USERNAME ?? "").trim().toLowerCase();
  const resetPass = process.env.ADMIN_RESET_PASSWORD ?? "";
  if (resetUser && resetPass.length >= 6 && username === resetUser && passwordCandidates(password).includes(resetPass)) {
    const passwordHash = await hashPassword(resetPass);
    if (admin) {
      [admin] = await db.update(schema.admins).set({ passwordHash }).where(eq(schema.admins.id, admin.id)).returning();
    } else {
      [admin] = await db
        .insert(schema.admins)
        .values({ username: resetUser, passwordHash, fullName: "إدارة المدرسة" })
        .returning();
    }
    await createAdminSession({ id: admin.id, username: admin.username, name: admin.fullName });
    return ok({ ok: true, name: admin.fullName });
  }

  let valid = false;
  if (admin) for (const c of passwordCandidates(password)) if (await checkPassword(c, admin.passwordHash)) { valid = true; break; }
  if (!admin || !valid) {
    return fail("بيانات الدخول غير صحيحة", 401);
  }
  await createAdminSession({ id: admin.id, username: admin.username, name: admin.fullName });
  return ok({ ok: true, name: admin.fullName });
}
