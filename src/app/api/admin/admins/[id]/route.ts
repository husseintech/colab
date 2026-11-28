import { count, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { checkPassword, createAdminSession, hashPassword } from "@/lib/auth";
import { ok, fail, readJson, requireAdmin, str, int } from "@/lib/api";
import { normUsername, passwordCandidates } from "@/lib/normalize";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const { admin, res } = await requireAdmin();
  if (res) return res;
  const id = int((await params).id, -1);
  const b = await readJson(req);
  if (!b || id < 0) return fail("بيانات غير صالحة");
  const db = getDb();
  const [target] = await db.select().from(schema.admins).where(eq(schema.admins.id, id));
  if (!target) return fail("الحساب غير موجود", 404);
  const isMe = id === admin!.id;

  const set: Partial<typeof schema.admins.$inferInsert> = {};
  if (typeof b.fullName === "string" && b.fullName.trim()) set.fullName = str(b.fullName, 120);
  if (typeof b.username === "string" && b.username.trim()) {
    const u = normUsername(str(b.username, 100));
    if (u !== target.username) {
      const [dup] = await db.select({ id: schema.admins.id }).from(schema.admins).where(eq(schema.admins.username, u));
      if (dup) return fail("اسم المستخدم مستخدم مسبقاً");
      set.username = u;
    }
  }
  if (typeof b.password === "string" && b.password) {
    if (b.password.length < 8) return fail("كلمة المرور الجديدة 8 أحرف على الأقل");
    if (isMe) {
      const cur = typeof b.currentPassword === "string" ? b.currentPassword : "";
      let valid = false;
      for (const c of passwordCandidates(cur)) if (await checkPassword(c, target.passwordHash)) { valid = true; break; }
      if (!valid) return fail("كلمة المرور الحالية غير صحيحة");
    }
    set.passwordHash = await hashPassword(b.password);
  }
  if (!Object.keys(set).length) return fail("لا توجد تغييرات");
  const [row] = await db.update(schema.admins).set(set).where(eq(schema.admins.id, id)).returning();
  if (isMe) await createAdminSession({ id: row.id, username: row.username, name: row.fullName });
  return ok({ id: row.id });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { admin, res } = await requireAdmin();
  if (res) return res;
  const id = int((await params).id, -1);
  if (id === admin!.id) return fail("لا يمكنك حذف حسابك الحالي");
  const db = getDb();
  const [{ c }] = await db.select({ c: count() }).from(schema.admins);
  if (c <= 1) return fail("لا يمكن حذف آخر حساب إدارة");
  await db.delete(schema.admins).where(eq(schema.admins.id, id));
  return ok({ deleted: true });
}
