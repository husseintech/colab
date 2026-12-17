import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";

/**
 * رفع الصور إلى Google Drive بحساب المسؤول (OAuth بصلاحية drive.file فقط:
 * لا يصل التطبيق إلا إلى الملفات التي ينشئها هو).
 * الرمز المحفوظ (refresh token) يُخزَّن في جدول خاص ولا يُعرض في أي صفحة.
 */
const SCOPE = "https://www.googleapis.com/auth/drive.file";
const FOLDER_NAME = "قيمة التعاون - ملفات المنصة";

export const googleConfigured = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

let ensured: Promise<void> | null = null;
function ensureTable() {
  if (!ensured) {
    ensured = getDb()
      .execute(sql`CREATE TABLE IF NOT EXISTS "google_auth" ("key" text PRIMARY KEY NOT NULL, "value" text NOT NULL DEFAULT '')`)
      .then(() => undefined)
      .catch((e) => {
        ensured = null;
        throw e;
      });
  }
  return ensured;
}

async function getKey(key: string): Promise<string> {
  await ensureTable();
  const res = (await getDb().execute(sql`SELECT "value" FROM "google_auth" WHERE "key" = ${key}`)) as unknown as
    | { rows?: { value: string }[] }
    | { value: string }[];
  const rows = Array.isArray(res) ? res : res.rows ?? [];
  return rows[0]?.value ?? "";
}

async function setKey(key: string, value: string) {
  await ensureTable();
  await getDb().execute(
    sql`INSERT INTO "google_auth" ("key","value") VALUES (${key}, ${value}) ON CONFLICT ("key") DO UPDATE SET "value" = EXCLUDED."value"`,
  );
}

/** نطاق الموقع الحالي (خلف وكيل Vercel) */
export function originOf(req: Request) {
  const h = req.headers;
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? new URL(req.url).host;
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export const redirectUri = (origin: string) => `${origin}/api/admin/google/callback`;

export function authUrl(origin: string, state: string) {
  const p = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: redirectUri(origin),
    response_type: "code",
    scope: SCOPE,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${p}`;
}

export async function exchangeCode(code: string, origin: string) {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      redirect_uri: redirectUri(origin),
      grant_type: "authorization_code",
    }),
  });
  const j = (await r.json()) as { refresh_token?: string; error_description?: string; error?: string };
  if (!r.ok || !j.refresh_token) throw new Error(j.error_description || j.error || "لم يُرجع Google رمز الربط");
  await setKey("refresh_token", j.refresh_token);
  await setKey("folder_id", ""); // مجلد جديد للحساب الجديد
}

export async function isConnected() {
  if (!googleConfigured()) return false;
  try {
    return !!(await getKey("refresh_token"));
  } catch {
    return false;
  }
}

async function accessToken() {
  const refresh = await getKey("refresh_token");
  if (!refresh) throw new Error("NOT_CONNECTED");
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      refresh_token: refresh,
      grant_type: "refresh_token",
    }),
  });
  const j = (await r.json()) as { access_token?: string; error?: string; error_description?: string };
  if (!r.ok || !j.access_token) throw new Error(j.error_description || j.error || "تعذر تجديد صلاحية Google");
  return j.access_token;
}

/** مجلد الرفع: يُنشأ مرة واحدة ويُشارَك «لكل من لديه الرابط» لتظهر الصور في الموقع */
async function ensureFolder(token: string) {
  const existing = await getKey("folder_id");
  if (existing) return existing;
  const c = await fetch("https://www.googleapis.com/drive/v3/files?fields=id", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ name: FOLDER_NAME, mimeType: "application/vnd.google-apps.folder" }),
  });
  const f = (await c.json()) as { id?: string };
  if (!c.ok || !f.id) throw new Error("تعذر إنشاء مجلد Drive");
  const p = await fetch(`https://www.googleapis.com/drive/v3/files/${f.id}/permissions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ role: "reader", type: "anyone" }),
  });
  if (!p.ok) throw new Error("تعذرت مشاركة مجلد Drive");
  await setKey("folder_id", f.id);
  return f.id;
}

/** يبدأ جلسة رفع قابلة للاستئناف؛ يرفع المتصفح الملف مباشرة إلى Google (لا حدّ لحجم طلب Vercel) */
export async function createUploadSession(name: string, mimeType: string, size: number, origin: string) {
  const token = await accessToken();
  const folder = await ensureFolder(token);
  const r = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": mimeType,
      "X-Upload-Content-Length": String(size),
      Origin: origin,
    },
    body: JSON.stringify({ name, parents: [folder] }),
  });
  const loc = r.headers.get("location");
  if (!r.ok || !loc) throw new Error("تعذر بدء الرفع إلى Drive");
  return loc;
}
