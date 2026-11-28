import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

let _db: NeonHttpDatabase<typeof schema> | null = null;

/** يُنشئ الاتصال بقاعدة بيانات Neon عند أول استخدام فقط (لا يحتاج البناء إلى متغيرات البيئة). */
export function getDb() {
  if (!_db) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL غير مُعرّف في متغيرات البيئة");
    _db = drizzle(neon(url), { schema });
  }
  return _db;
}

export { schema };
