import { asc, desc } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import { getDb } from "@/db";
import { getResource, sanitize } from "@/lib/resource-tables";
import { ok, fail, readJson, requireAdmin } from "@/lib/api";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ resource: string }> };
type Cols = Record<string, PgColumn>;

export async function GET(_req: Request, { params }: Ctx) {
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  const r = getResource((await params).resource);
  if (!r) return fail("مورد غير معروف", 404);
  const cols = r.table as unknown as Cols;
  const order = r.res.orderBy && cols[r.res.orderBy] ? [asc(cols[r.res.orderBy]), asc(cols.id)] : [desc(cols.id)];
  const rows = await getDb()
    .select()
    .from(r.table)
    .orderBy(...order);
  return ok(rows);
}

export async function POST(req: Request, { params }: Ctx) {
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  const r = getResource((await params).resource);
  if (!r) return fail("مورد غير معروف", 404);
  if (!r.res.allowCreate) return fail("لا يمكن الإضافة لهذا المورد من هنا", 405);
  const body = await readJson(req);
  if (!body) return fail("بيانات غير صالحة");
  const { values, errors } = sanitize(r.res, body, false);
  if (errors.length) return fail(errors.join("، "));
  const [row] = await getDb().insert(r.table).values(values).returning();
  return ok(row, 201);
}
