import { getDb, schema } from "@/db";
import { ok, fail, readJson, requireAdmin } from "@/lib/api";
import { getDocuments } from "@/lib/queries";
import { cleanDocument } from "@/lib/documents-server";

import { ensureDocumentsTable } from "@/lib/documents-server";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureDocumentsTable();
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  return ok(await getDocuments());
}

export async function POST(req: Request) {
  await ensureDocumentsTable();
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  const body = await readJson(req);
  if (!body) return fail("بيانات غير صالحة");
  const { values, error } = cleanDocument(body, false);
  if (error) return fail(error);
  const [row] = await getDb().insert(schema.documents).values(values as typeof schema.documents.$inferInsert).returning();
  return ok(row, 201);
}
