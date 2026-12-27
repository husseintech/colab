import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getAdmin } from "@/lib/auth";
import { fail, int } from "@/lib/api";
import { driveDownloadUrl } from "@/lib/utils";

import { ensureDocumentsTable } from "@/lib/documents-server";

export const dynamic = "force-dynamic";

/** يمرّر الملف من نفس النطاق (لعرض صفحات PDF داخل المجلة دون مشاكل CORS) */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureDocumentsTable();
  const id = int((await params).id, -1);
  const [doc] = await getDb().select().from(schema.documents).where(eq(schema.documents.id, id));
  if (!doc) return fail("غير موجود", 404);
  if (!doc.isPublic && !(await getAdmin())) return fail("غير مصرح", 401);
  if (!/^https:\/\//.test(doc.url)) return fail("رابط غير صالح");
  const r = await fetch(driveDownloadUrl(doc.url));
  if (!r.ok || !r.body) return fail("تعذر جلب الملف", 502);
  // Drive يعيد صفحة HTML بدل الملف إن كان خاصاً أو محذوفاً
  if (r.headers.get("content-type")?.startsWith("text/html")) return fail("الملف غير متاح للعموم على Google Drive", 502);
  return new Response(r.body, {
    headers: {
      "Content-Type": doc.mimeType || r.headers.get("content-type") || "application/octet-stream",
      "Cache-Control": "private, max-age=600",
    },
  });
}
