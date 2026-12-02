import { eq } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import { getDb } from "@/db";
import { getResource, sanitize } from "@/lib/resource-tables";
import { ok, fail, readJson, requireAdmin, int } from "@/lib/api";
import { deleteUnusedBlobs } from "@/lib/media-server";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ resource: string; id: string }> };
type Cols = Record<string, PgColumn>;
type Media = { imageUrls?: string[]; videoUrls?: string[] };

const mediaOf = (row?: Media) => [...(row?.imageUrls ?? []), ...(row?.videoUrls ?? [])];

async function resolve(params: Ctx["params"]) {
  const p = await params;
  const r = getResource(p.resource);
  const id = int(p.id, -1);
  return { r, id };
}

export async function GET(_req: Request, { params }: Ctx) {
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  const { r, id } = await resolve(params);
  if (!r || id < 0) return fail("غير موجود", 404);
  const cols = r.table as unknown as Cols;
  const [row] = await getDb().select().from(r.table).where(eq(cols.id, id));
  return row ? ok(row) : fail("غير موجود", 404);
}

export async function PATCH(req: Request, { params }: Ctx) {
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  const { r, id } = await resolve(params);
  if (!r || id < 0) return fail("غير موجود", 404);
  const body = await readJson(req);
  if (!body) return fail("بيانات غير صالحة");
  const { values, errors } = sanitize(r.res, body, true);
  if (errors.length) return fail(errors.join("، "));
  if (!Object.keys(values).length) return fail("لا توجد حقول للتحديث");
  const cols = r.table as unknown as Cols;
  const isActivity = r.res.key === "activities";
  const [before] = isActivity ? await getDb().select().from(r.table).where(eq(cols.id, id)) : [];
  const [row] = await getDb().update(r.table).set(values).where(eq(cols.id, id)).returning();
  if (!row) return fail("غير موجود", 404);
  if (isActivity) {
    const kept = new Set(mediaOf(row as Media));
    await deleteUnusedBlobs(mediaOf(before as Media).filter((u) => !kept.has(u)));
  }
  return ok(row);
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  const { r, id } = await resolve(params);
  if (!r || id < 0) return fail("غير موجود", 404);
  const cols = r.table as unknown as Cols;
  const [row] = await getDb().delete(r.table).where(eq(cols.id, id)).returning();
  if (r.res.key === "activities") await deleteUnusedBlobs(mediaOf(row as Media));
  return ok({ deleted: true });
}
