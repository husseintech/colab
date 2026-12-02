import "server-only";
import { del } from "@vercel/blob";
import { getDb, schema } from "@/db";
import { ensureDocumentsTable } from "./documents-server";

/**
 * يحذف من مخزن الملفات ما أُزيل من نشاط، بشرط ألا يكون مستخدماً في نشاط آخر أو وثيقة أو إعداد.
 * الروابط الخارجية (يوتيوب، درايف...) لا تُمس. أي خطأ هنا لا يُفشل الحفظ.
 */
export async function deleteUnusedBlobs(removed: string[]) {
  const candidates = [...new Set(removed)].filter((u) => u.includes(".blob.vercel-storage.com"));
  if (!candidates.length) return;
  try {
    await ensureDocumentsTable();
    const db = getDb();
    const [acts, docs, sets] = await Promise.all([
      db.select({ images: schema.activities.imageUrls, videos: schema.activities.videoUrls }).from(schema.activities),
      db.select({ url: schema.documents.url }).from(schema.documents),
      db.select({ value: schema.settings.value }).from(schema.settings),
    ]);
    const used = [...acts.flatMap((a) => [...a.images, ...a.videos]), ...docs.map((d) => d.url), ...sets.map((s) => s.value)].join("\n");
    const unused = candidates.filter((u) => !used.includes(u));
    if (unused.length) await del(unused);
  } catch (e) {
    console.error("تعذر حذف الملفات من المخزن", e);
  }
}
