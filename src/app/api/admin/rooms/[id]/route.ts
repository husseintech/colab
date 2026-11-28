import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { ok, fail, readJson, requireAdmin, int } from "@/lib/api";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const { res } = await requireAdmin();
  if (res) return res;
  const id = int((await params).id);
  const b = await readJson(req);
  await getDb().update(schema.gameRooms).set({ cancelled: b?.cancelled === true }).where(eq(schema.gameRooms.id, id));
  return ok({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { res } = await requireAdmin();
  if (res) return res;
  const id = int((await params).id);
  if (!id) return fail("معرّف غير صالح");
  await getDb().delete(schema.gameRooms).where(eq(schema.gameRooms.id, id));
  return ok({ ok: true });
}
