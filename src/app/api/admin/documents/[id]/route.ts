import { eq } from "drizzle-orm";
import { del } from "@vercel/blob";
import { getDb, schema } from "@/db";
import { ok, fail, readJson, requireAdmin, int } from "@/lib/api";
import { cleanDocument } from "@/lib/documents-server";

import { ensureDocumentsTable } from "@/lib/documents-server";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  await ensureDocumentsTable();
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  const id = int((await params).id, -1);
  const body = await readJson(req);
  if (id < 0 || !body) return fail("بيانات غير صالحة");
  const { values, error } = cleanDocument(body, true);
  if (error) return fail(error);
  const [row] = await getDb().update(schema.documents).set(values).where(eq(schema.documents.id, id)).returning();
  return row ? ok(row) : fail("غير موجود", 404);
}

export async function DELETE(_req: Request, { params }: Ctx) {
  await ensureDocumentsTable();
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  const id = int((await params).id, -1);
  const [row] = await getDb().delete(schema.documents).where(eq(schema.documents.id, id)).returning();
  if (!row) return fail("غير موجود", 404);
  // حذف الملف من المخزن إن كان مرفوعاً على المنصة
  if (row.url.includes(".blob.vercel-storage.com")) {
    try {
      await del(row.url);
    } catch {
      /* تجاهل: قد يكون الملف محذوفاً مسبقاً */
    }
  }
  return ok({ deleted: true });
}
