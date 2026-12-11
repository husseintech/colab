import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { DOC_KINDS, DOC_PLACEMENTS } from "./documents";
import { int, str } from "./api";

/** يتحقق من حقول الملف الخارجي ويعيد القيم الصالحة فقط */
export function cleanDocument(body: Record<string, unknown>, partial: boolean) {
  const v: Record<string, unknown> = {};
  const has = (k: string) => k in body;
  if (!partial || has("title")) {
    const t = str(body.title, 300);
    if (!t) return { values: v, error: "عنوان الملف مطلوب" };
    v.title = t;
  }
  if (!partial || has("url")) {
    const u = str(body.url, 1000);
    if (!/^https:\/\//.test(u)) return { values: v, error: "رابط الملف غير صالح" };
    v.url = u;
  }
  if (has("description")) v.description = str(body.description, 3000);
  if (has("kind")) v.kind = str(body.kind) in DOC_KINDS ? str(body.kind) : "other";
  if (has("placement")) v.placement = str(body.placement) in DOC_PLACEMENTS ? str(body.placement) : "appendix";
  if (has("mimeType")) v.mimeType = str(body.mimeType, 200);
  if (has("sizeBytes")) v.sizeBytes = Math.max(0, int(body.sizeBytes));
  if (has("sortOrder")) v.sortOrder = int(body.sortOrder);
  if (has("isPublic")) v.isPublic = body.isPublic === true || body.isPublic === "true";
  if (has("activityId")) {
    const a = int(body.activityId, 0);
    v.activityId = a > 0 ? a : null;
  }
  return { values: v, error: "" };
}

let speedEnsured: Promise<boolean> | null = null;
/** يضيف عمود مكافأة السرعة تلقائياً عند أول استخدام (إضافة فقط). يعيد false إن تعذّر. */
export function ensureSpeedColumn() {
  if (!speedEnsured) {
    speedEnsured = getDb()
      .execute(sql`ALTER TABLE "game_scores" ADD COLUMN IF NOT EXISTS "speed_bonus" integer DEFAULT 0 NOT NULL`)
      .then(() => true)
      .catch(() => {
        speedEnsured = null;
        return false;
      });
  }
  return speedEnsured;
}

let ensured: Promise<void> | null = null;
/**
 * يُنشئ جدول الملفات الخارجية تلقائياً عند أول استخدام إن لم يكن موجوداً
 * (إضافة فقط — لا يمس أي بيانات قائمة). يغني عن تشغيل الترحيل يدوياً على Neon.
 */
export function ensureDocumentsTable() {
  if (!ensured) {
    ensured = (async () => {
      const db = getDb();
      await db.execute(sql`CREATE TABLE IF NOT EXISTS "documents" (
        "id" serial PRIMARY KEY NOT NULL,
        "title" text NOT NULL,
        "description" text DEFAULT '' NOT NULL,
        "kind" text DEFAULT 'other' NOT NULL,
        "url" text NOT NULL,
        "mime_type" text DEFAULT '' NOT NULL,
        "size_bytes" integer DEFAULT 0 NOT NULL,
        "activity_id" integer REFERENCES "activities"("id") ON DELETE SET NULL,
        "placement" text DEFAULT 'appendix' NOT NULL,
        "is_public" boolean DEFAULT false NOT NULL,
        "sort_order" integer DEFAULT 0 NOT NULL,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL
      )`);
      await db.execute(sql`CREATE INDEX IF NOT EXISTS "documents_activity_idx" ON "documents" USING btree ("activity_id")`);
    })().catch((e) => {
      ensured = null;
      throw e;
    });
  }
  return ensured;
}
