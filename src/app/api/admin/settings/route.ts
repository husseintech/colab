import { getDb, schema } from "@/db";
import { ok, fail, readJson, requireAdmin, str } from "@/lib/api";
import { SETTING_KEYS, getSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  return ok(await getSettings());
}

export async function PUT(req: Request) {
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  const body = await readJson(req);
  if (!body) return fail("بيانات غير صالحة");
  const db = getDb();
  for (const key of SETTING_KEYS) {
    if (key in body) {
      const value = str(body[key], 5000);
      await db
        .insert(schema.settings)
        .values({ key, value })
        .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: new Date() } });
    }
  }
  return ok(await getSettings());
}
