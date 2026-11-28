import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";

export const ADMIN_COOKIE = "colab_admin";
export const STUDENT_COOKIE = "colab_student";

export type AdminSession = { role: "admin"; id: number; username: string; name: string };
export type StudentSession = { role: "student"; id: number; username: string; name: string; grade: string };

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET مفقود أو قصير جداً (16 حرفاً على الأقل)");
    }
    return new TextEncoder().encode("dev-only-insecure-secret-change-me");
  }
  return new TextEncoder().encode(s);
}

async function sign(payload: Record<string, unknown>, days: number) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${days}d`)
    .sign(secret());
}

async function verify<T>(token: string | undefined): Promise<T | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as unknown as T;
  } catch {
    return null;
  }
}

const cookieBase = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export async function createAdminSession(s: Omit<AdminSession, "role">) {
  const token = await sign({ ...s, role: "admin" }, 7);
  (await cookies()).set(ADMIN_COOKIE, token, { ...cookieBase, maxAge: 60 * 60 * 24 * 7 });
}

export async function createStudentSession(s: Omit<StudentSession, "role">) {
  const token = await sign({ ...s, role: "student" }, 30);
  (await cookies()).set(STUDENT_COOKIE, token, { ...cookieBase, maxAge: 60 * 60 * 24 * 30 });
}

export async function getAdmin(): Promise<AdminSession | null> {
  const s = await verify<AdminSession>((await cookies()).get(ADMIN_COOKIE)?.value);
  return s?.role === "admin" ? s : null;
}

export async function getStudent(): Promise<StudentSession | null> {
  const s = await verify<StudentSession>((await cookies()).get(STUDENT_COOKIE)?.value);
  return s?.role === "student" ? s : null;
}

export async function clearCookie(name: string) {
  (await cookies()).delete(name);
}

export const hashPassword = (p: string) => bcrypt.hash(p, 10);
export const checkPassword = (p: string, h: string) => bcrypt.compare(p, h);
