import "server-only";
import { NextResponse } from "next/server";
import { getAdmin } from "./auth";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

/** يرجع خطأ 401 إن لم يكن المستخدم مديراً */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) return { admin: null, res: fail("غير مصرح: يلزم تسجيل دخول الإدارة", 401) };
  return { admin, res: null };
}

export function str(v: unknown, max = 2000) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function int(v: unknown, def = 0) {
  const n = typeof v === "number" ? v : parseInt(String(v ?? ""), 10);
  return Number.isFinite(n) ? n : def;
}

export function dateOrNull(v: unknown) {
  const s = str(v, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

export function strArray(v: unknown) {
  if (Array.isArray(v)) return v.map((x) => str(x, 1000)).filter(Boolean);
  if (typeof v === "string")
    return v
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean);
  return [];
}
