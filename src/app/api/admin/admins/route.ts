import { asc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { hashPassword } from "@/lib/auth";
import { ok, fail, readJson, requireAdmin, str } from "@/lib/api";
import { normUsername } from "@/lib/normalize";

export const dynamic = "force-dynamic";

export async function GET() {
  const { admin, res } = await requireAdmin();
  if (res) return res;
  const rows = await getDb()
    .select({ id: schema.admins.id, username: schema.admins.username, fullName: schema.admins.fullName, createdAt: schema.admins.createdAt })
    .from(schema.admins)
    .orderBy(asc(schema.admins.id));
  return ok({ me: admin!.id, rows });
}

export async function POST(req: Request) {
  const { res } = await requireAdmin();
  if (res) return res;
  const b = await readJson(req);
  const username = normUsername(str(b?.username, 100));
  const fullName = str(b?.fullName, 120) || "مدير النظام";
  const password = typeof b?.password === "string" ? b.password : "";
  if (!username) return fail("أدخل اسم المستخدم");
  if (password.length < 8) return fail("كلمة المرور 8 أحرف على الأقل");
  const created = await getDb()
    .insert(schema.admins)
    .values({ username, fullName, passwordHash: await hashPassword(password) })
    .onConflictDoNothing({ target: schema.admins.username })
    .returning({ id: schema.admins.id });
  if (!created.length) return fail("اسم المستخدم مستخدم مسبقاً");
  return ok(created[0], 201);
}
